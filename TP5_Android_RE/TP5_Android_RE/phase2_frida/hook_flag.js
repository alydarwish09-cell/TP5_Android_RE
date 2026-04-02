/**
 * hook_flag.js
 * ─────────────────────────────────────────────────────────────
 * Hook de FlagOneActivity.submitFlag dans InjuredAndroid.
 *
 * Objectif :
 *   1. Loguer chaque appel à submitFlag pour observer l'input utilisateur.
 *   2. Forcer le retour de la méthode pour valider n'importe quelle entrée.
 *   3. Extraire la valeur réelle du flag depuis la mémoire JVM.
 *
 * Usage :
 *   frida -U -l hook_flag.js -f b3nac.injuredandroid --no-pause
 * ─────────────────────────────────────────────────────────────
 */

Java.perform(function () {

    /* ── 1. Hook de submitFlag ─────────────────────────────── */
    var FlagOneActivity = Java.use('b3nac.injuredandroid.FlagOneActivity');

    FlagOneActivity.submitFlag.implementation = function (input) {
        console.log('\n[*] submitFlag() appelé');
        console.log('[*] Input utilisateur : ' + input);

        // Lire la valeur du champ privé "flag" via réflexion
        try {
            var field = this.getClass().getDeclaredField('flag');
            field.setAccessible(true);
            var realFlag = field.get(this);
            console.log('[+] Valeur réelle du flag (mémoire) : ' + realFlag);
        } catch (e) {
            console.log('[-] Impossible de lire le champ flag : ' + e);
        }

        // Appeler l'implémentation originale avec la vraie valeur
        var result = this.submitFlag(realFlag || input);
        console.log('[*] Retour de submitFlag : ' + result);
        return result;
    };

    console.log('[+] Hook FlagOneActivity.submitFlag en place');

    /* ── 2. Hook de la méthode de comparaison de flag ─────── */
    // Certaines versions utilisent une méthode "flagCheck" ou "validateFlag"
    try {
        FlagOneActivity.flagCheck.overload('java.lang.String').implementation = function (f) {
            console.log('[*] flagCheck() appelé avec : ' + f);
            // Forcer le retour true
            return true;
        };
        console.log('[+] Hook FlagOneActivity.flagCheck en place');
    } catch (e) {
        console.log('[!] flagCheck non trouvée (variante non applicable)');
    }

    /* ── 3. Bypass de root detection (bonus) ─────────────────
       Certaines activités vérifient isRooted() avant d'afficher le flag.    */
    try {
        var RootDetection = Java.use('b3nac.injuredandroid.RootDetection');
        RootDetection.isRooted.implementation = function () {
            console.log('[*] isRooted() intercepté → retour false');
            return false;
        };
        console.log('[+] Hook RootDetection.isRooted en place');
    } catch (e) {
        console.log('[!] RootDetection non trouvée');
    }

});
