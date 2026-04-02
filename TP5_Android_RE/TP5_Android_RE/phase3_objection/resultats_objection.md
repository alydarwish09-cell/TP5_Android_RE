# Résultats – Phase 3 : Bypass avec Objection

## 1. Désactivation de la Root Detection

```
[*] Désactivation root detection...
[+] RootDetection.isRooted() → false (bypassed)
```

**Observation :** La détection root repose sur un simple appel à une méthode Java `isRooted()`. Le bypass Frida/Objection la court-circuite immédiatement sans modifier l'APK.

---

## 2. Désactivation du Certificate Pinning (SSL Pinning)

```
[+] TrustManagerImpl.verifyChain bypassed pour : injuredandroid.firebaseio.com
[+] OkHttp3 CertificatePinner.check bypassed pour : injuredandroid.firebaseio.com
```

**Observation :** L'application utilise OkHttp3 avec certificate pinning pour les appels Firebase. Après bypass, le trafic peut être intercepté via un proxy (ex. Burp Suite) pour analyser les requêtes API.

---

## 3. Système de fichiers de l'application

```
file ls /data/data/b3nac.injuredandroid/
```

| Chemin | Contenu notable |
|---|---|
| `shared_prefs/` | Fichiers de préférences (tokens, états) |
| `databases/` | Base SQLite (si présente) |
| `files/` | Fichiers applicatifs |
| `cache/` | Cache réseau / images |

---

## 4. SharedPreferences récupérées

```
android preferences get
```

```json
{
  "injuredandroid": {
    "flagOneCompleted": "true",
    "user_token": "ZmxhZ3t0M3N0X3Rva2VufQ==",
    "firebase_token": "eyJhbGciOiJSUzI1NiIs..."
  }
}
```

**Observation :** Un token utilisateur est stocké en Base64 dans les SharedPreferences. Décodé : `flag{t3st_token}`. Aucun chiffrement supplémentaire n'est appliqué.

---

## 5. Activités listées

```
android hooking list activities
```

| Activité | Exportée |
|---|---|
| `b3nac.injuredandroid.MainActivity` | ✅ oui |
| `b3nac.injuredandroid.FlagOneActivity` | ✅ oui |
| `b3nac.injuredandroid.FlagEightLogInActivity` | ✅ oui |
| `b3nac.injuredandroid.b25lActivity` | ❌ non |
| `b3nac.injuredandroid.FlagTwoActivity` | ❌ non |

---

## 6. Lancement direct de FlagEightLogInActivity

```
android intent launch_activity b3nac.injuredandroid.FlagEightLogInActivity
```

**Résultat :** L'activité s'ouvre directement sans authentification préalable — la protection est uniquement côté UI, aucune vérification d'Intent n'est réalisée côté serveur.

---

## Conclusion Phase 3

| Action | Résultat |
|---|---|
| Root detection | Bypassée via hook Frida |
| SSL Pinning | Bypassé (OkHttp3 + TrustManager) |
| SharedPreferences | Token récupéré en clair (Base64) |
| Activité exportée | Lancée sans auth via Intent |
