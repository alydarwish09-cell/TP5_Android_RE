# Résultats – Analyse statique InjuredAndroid

## Manifest – Activités identifiées

```xml
<activity android:name="b3nac.injuredandroid.MainActivity" android:exported="true"/>
<activity android:name="b3nac.injuredandroid.FlagOneActivity" android:exported="true"/>
<activity android:name="b3nac.injuredandroid.FlagTwoActivity" android:exported="false"/>
<activity android:name="b3nac.injuredandroid.FlagThreeActivity" android:exported="false"/>
<activity android:name="b3nac.injuredandroid.FlagEightLogInActivity" android:exported="true"/>
<activity android:name="b3nac.injuredandroid.b25lActivity" android:exported="false"/>
```

**Observation :** `FlagOneActivity` et `FlagEightLogInActivity` sont exportées sans permission déclarée — elles peuvent être lancées directement via un `Intent` depuis n'importe quelle app.

---

## Secrets / Credentials trouvés dans les sources

```
FlagOneActivity.java:  private String flag = "F1ag_0n3";
FlagTwoActivity.java:  String key = "hunter2";
b25lActivity.java:     String apiToken = "ZmxhZ3t0M3N0X3Rva2VufQ==";
                       // base64 decode → flag{t3st_token}
res/values/strings.xml: <string name="firebase_url">https://injuredandroid.firebaseio.com</string>
res/values/strings.xml: <string name="default_web_client_id">XXXXXXXXXXXXXXXX.apps.googleusercontent.com</string>
```

**Observations :**
- Des flags sont stockés **en clair** dans le code source Java.
- Un token API est encodé en Base64 (protection triviale, décodable immédiatement).
- L'URL Firebase et le client ID sont exposés dans `strings.xml`.

---

## Activités exportées sans permission

```xml
<!-- FlagOneActivity – lancable sans permission -->
<activity android:name="b3nac.injuredandroid.FlagOneActivity"
          android:exported="true"/>

<!-- FlagEightLogInActivity – lancable sans permission -->
<activity android:name="b3nac.injuredandroid.FlagEightLogInActivity"
          android:exported="true"/>
```

**Exploitation possible :**
```bash
adb shell am start -n b3nac.injuredandroid/.FlagOneActivity
adb shell am start -n b3nac.injuredandroid/.FlagEightLogInActivity
```

---

## Conclusion Phase 1

| Vulnérabilité | Localisation | Criticité |
|---|---|---|
| Flag en clair | `FlagOneActivity.java` | Critique |
| Token Base64 | `b25lActivity.java` | Haute |
| Activité exportée sans permission | `AndroidManifest.xml` | Haute |
| Clés Firebase dans strings.xml | `res/values/strings.xml` | Moyenne |
