/**
 * objection_commands.js
 * ─────────────────────────────────────────────────────────────
 * Script de démarrage Objection pour InjuredAndroid.
 * Exécute automatiquement les opérations de bypass et d'exploration.
 *
 * Usage :
 *   objection -g b3nac.injuredandroid explore --startup-script objection_commands.js
 * ─────────────────────────────────────────────────────────────
 */

setTimeout(function () {

    // ── 1. Désactiver la détection root ───────────────────────
    send('[*] Désactivation root detection...');

    Java.perform(function () {

        // Méthodes classiques de root detection
        var rootMethods = [
            ['b3nac.injuredandroid.RootDetection', 'isRooted'],
            ['com.scottyab.rootbeer.RootBeer', 'isRooted'],
        ];

        rootMethods.forEach(function (pair) {
            try {
                var cls = Java.use(pair[0]);
                cls[pair[1]].implementation = function () {
                    send('[+] ' + pair[0] + '.' + pair[1] + '() → false (bypassed)');
                    return false;
                };
            } catch (e) { /* classe absente, ignorer */ }
        });

        // ── 2. Désactiver le Certificate Pinning ──────────────
        send('[*] Désactivation SSL Pinning...');

        try {
            var TrustManagerImpl = Java.use('com.android.org.conscrypt.TrustManagerImpl');
            TrustManagerImpl.verifyChain.implementation = function (
                untrustedChain, trustAnchorChain, host, clientAuth, ocspData, tlsSctData) {
                send('[+] TrustManagerImpl.verifyChain bypassed pour : ' + host);
                return untrustedChain;
            };
        } catch (e) {
            send('[!] TrustManagerImpl non trouvée : ' + e);
        }

        // OkHttp3 pinning
        try {
            var CertificatePinner = Java.use('okhttp3.CertificatePinner');
            CertificatePinner.check.overload('java.lang.String', 'java.util.List')
                .implementation = function (hostname, peerCertificates) {
                    send('[+] OkHttp3 CertificatePinner.check bypassed pour : ' + hostname);
                };
        } catch (e) { /* absent */ }

        // ── 3. Dump SharedPreferences ─────────────────────────
        send('[*] Dump des SharedPreferences...');

        var context = Java.use('android.app.ActivityThread')
            .currentApplication().getApplicationContext();
        var prefsDir = context.getFilesDir().getParent() + '/shared_prefs/';

        var File = Java.use('java.io.File');
        var dir = File.$new(prefsDir);
        if (dir.exists()) {
            var files = dir.listFiles();
            if (files) {
                Java.cast(files, Java.use('[Ljava.io.File;'));
                for (var i = 0; i < files.length; i++) {
                    send('[+] SharedPrefs file: ' + files[i].getName());
                }
            }
        }

        // ── 4. Lister les activités disponibles ──────────────
        send('[*] Récupération du PackageManager pour lister les activités...');

        var pm = context.getPackageManager();
        var pkgName = 'b3nac.injuredandroid';
        var PackageManager = Java.use('android.content.pm.PackageManager');
        var GET_ACTIVITIES = PackageManager.GET_ACTIVITIES.value;

        try {
            var pkgInfo = pm.getPackageInfo(pkgName, GET_ACTIVITIES);
            var activities = pkgInfo.activities.value;
            if (activities) {
                for (var j = 0; j < activities.length; j++) {
                    send('[+] Activity: ' + activities[j].name.value +
                         ' | exported: ' + activities[j].exported.value);
                }
            }
        } catch (e) {
            send('[-] Erreur PackageManager : ' + e);
        }

        send('[✓] Initialisation Objection terminée.');
    });

}, 2000); // attendre 2s que l'app soit bien démarrée
