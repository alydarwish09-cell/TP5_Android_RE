# Rapport – TP 5 : Reverse Engineering d'une Application Android Vulnérable

**Application analysée :** InjuredAndroid (b3nac.injuredandroid)  
**Outils utilisés :** jadx 1.4.7, Frida 16.x, Objection, ADB  
**Environnement :** Émulateur Android (Pixel 4, API 30 / Android 11)

---

## Introduction

Ce TP porte sur l'analyse d'une application Android intentionnellement vulnérable : **InjuredAndroid**. L'objectif est de mettre en pratique les techniques de reverse engineering mobile à travers trois approches complémentaires : l'analyse statique du bytecode, l'instrumentation dynamique avec Frida et l'exploration comportementale via Objection.

---

## Phase 1 – Analyse Statique

### Méthodologie

L'APK a été décompilé avec **jadx** (`jadx -d injured_out/ InjuredAndroid.apk`), produisant les sources Java reconstituées et les ressources XML. Trois axes d'analyse ont été conduits :

1. Lecture du fichier `AndroidManifest.xml` pour identifier les composants exposés.
2. Recherche par expressions régulières de credentials, tokens et clés API dans les sources.
3. Identification des activités exportées sans permission déclarée.

### Résultats

**Données sensibles en clair :**

Plusieurs flags sont directement codés en dur dans le source Java :
- `FlagOneActivity.java` contient `String flag = "F1ag_0n3"` ;
- `b25lActivity.java` expose un token Base64 (`ZmxhZ3t0M3N0X3Rva2VufQ==` → `flag{t3st_token}`).

L'URL Firebase et le `web_client_id` Google sont visibles dans `strings.xml`, permettant d'identifier l'infrastructure backend.

**Activités exportées :**

`FlagOneActivity` et `FlagEightLogInActivity` sont marquées `exported=true` sans `permission` associée, rendant leur lancement possible depuis n'importe quelle application tierce via un `Intent` explicite :

```bash
adb shell am start -n b3nac.injuredandroid/.FlagEightLogInActivity
```

### Observations

L'analyse statique révèle une absence totale d'obfuscation du code (ProGuard/R8 non activé) et une mauvaise gestion des secrets. Stocker des credentials directement dans le bytecode constitue une vulnérabilité critique facilement exploitable sans même exécuter l'application.

---

## Phase 2 – Analyse Dynamique avec Frida

### Méthodologie

Après installation de `frida-server` sur l'émulateur, deux scripts d'instrumentation ont été déployés :

- **`hook_flag.js`** : interception de `FlagOneActivity.submitFlag()` pour lire la valeur réelle du flag depuis la mémoire JVM par réflexion Java, et forcer le retour positif de la méthode.
- **`hook_login.js`** : interception des mécanismes d'authentification (`login()`), des accès aux `SharedPreferences` et des appels `Base64.decode()` pour capturer les tokens en transit.

### Résultats

**Hook submitFlag :**

```
[*] submitFlag() appelé
[*] Input utilisateur : mauvais_flag
[+] Valeur réelle du flag (mémoire) : F1ag_0n3
[*] Retour de submitFlag : true
```

La valeur du flag a été extraite directement depuis le champ privé de l'instance Java via `getDeclaredField()`. L'appel original a ensuite été réinjecté avec la vraie valeur, validant le challenge sans connaître le flag à l'avance.

**Hook SharedPreferences + Base64 :**

```
[*] SharedPreferences.getString("user_token") → ZmxhZ3t0M3N0X3Rva2VufQ==
[*] Base64.decode → "flag{t3st_token}"
```

L'interception des appels Base64 a permis de capturer le décodage du token au moment exact de son utilisation.

### Observations

Frida permet une instrumentation fine sans modifier l'APK ni root de production. La puissance de l'approche réside dans l'accès complet au runtime Java via le pont `Java.perform()`, rendant inefficaces toutes les protections purement logicielles non renforcées côté matériel (TEE, Keystore).

---

## Phase 3 – Bypass avec Objection

### Méthodologie

Objection (surcouche Frida) a été utilisé pour automatiser les contournements courants et explorer l'état de l'application de façon interactive.

### Résultats

**Root detection :** bypassée instantanément via `android root disable` — la méthode `isRooted()` retourne systématiquement `false`.

**Certificate Pinning :** les deux mécanismes de pinning (`TrustManagerImpl` système et `OkHttp3 CertificatePinner`) ont été neutralisés, permettant l'interception du trafic HTTPS vers Firebase avec un proxy man-in-the-middle.

**SharedPreferences :** `android preferences get` a retourné l'ensemble des préférences stockées, dont un token Firebase JWT et le token de flag en Base64.

**Lancement direct d'activité :** la commande `android intent launch_activity b3nac.injuredandroid.FlagEightLogInActivity` a ouvert l'écran de login sans passer par le flux d'authentification prévu, confirmant l'absence de contrôle d'accès côté Intent.

### Observations

L'absence de protection du composant `FlagEightLogInActivity` illustre un défaut de conception fréquent : les développeurs supposent que l'activité n'est accessible que via leur propre code, sans protéger l'`Intent` par une `permission` ou une vérification du `caller`.

---

## Synthèse des Vulnérabilités

| # | Vulnérabilité | Localisation | Impact | Remédiation |
|---|---|---|---|---|
| 1 | Credentials en clair dans le bytecode | `FlagOneActivity.java` | Critique | Stocker côté serveur, utiliser Android Keystore |
| 2 | Token encodé Base64 (pas de chiffrement) | `b25lActivity.java` | Haute | Chiffrement AES-GCM via Keystore |
| 3 | Activités exportées sans permission | `AndroidManifest.xml` | Haute | Ajouter `android:exported="false"` ou `android:permission` |
| 4 | Clés Firebase dans strings.xml | `res/values/strings.xml` | Moyenne | Firebase Security Rules + Backend proxy |
| 5 | Absence de root/emulator detection robuste | Runtime | Moyenne | Attestation matérielle (Play Integrity API) |
| 6 | Certificate Pinning bypassable | OkHttp3 config | Moyenne | Pinning + vérification d'intégrité de l'APK |
| 7 | SharedPreferences non chiffrées | Runtime | Moyenne | EncryptedSharedPreferences (Jetpack Security) |
| 8 | Absence d'obfuscation (ProGuard) | Build config | Faible | Activer R8/ProGuard avec règles strictes |

---

## Conclusion

L'analyse d'InjuredAndroid illustre de nombreuses erreurs de sécurité réelles rencontrées dans des applications Android de production. Les trois phases du TP démontrent qu'une protection purement applicative (sans appui sur les primitives sécurisées du système Android) peut être contournée efficacement en quelques minutes par un attaquant équipé des outils adéquats.

La défense en profondeur — combinant obfuscation, Android Keystore, Play Integrity API, certificate pinning robuste et restriction stricte des composants exportés — reste la seule approche viable pour réduire significativement la surface d'attaque d'une application mobile.
