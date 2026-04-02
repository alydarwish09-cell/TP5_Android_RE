#!/usr/bin/env bash
# ============================================================
# Phase 2 – Analyse dynamique avec Frida
# ============================================================

set -euo pipefail

PACKAGE="b3nac.injuredandroid"
APK="InjuredAndroid.apk"
FRIDA_SERVER_VERSION="16.2.1"
FRIDA_ARCH="x86"        # adapter si arm : android-arm64
FRIDA_BIN="frida-server-${FRIDA_SERVER_VERSION}-android-${FRIDA_ARCH}"

# ─── 1. Démarrage de l'émulateur ────────────────────────────
echo "[*] Démarrage de l'émulateur..."
emulator -avd Pixel_4_API_30 -no-snapshot-load &
sleep 15
adb wait-for-device

# ─── 2. Installation de l'APK ────────────────────────────────
echo "[*] Installation de $APK..."
adb install -r "$APK"

# ─── 3. Push et démarrage de frida-server ────────────────────
echo "[*] Push de frida-server sur l'émulateur..."
adb push "$FRIDA_BIN" /data/local/tmp/frida-server
adb shell "chmod 755 /data/local/tmp/frida-server"
adb shell "/data/local/tmp/frida-server &" &
sleep 2

echo "[*] Vérification frida-server..."
frida-ps -U | grep -i "$PACKAGE" || true

# ─── 4. Hook FlagOneActivity.submitFlag ──────────────────────
echo ""
echo "[*] Lancement du hook hook_flag.js sur $PACKAGE..."
frida -U -l hook_flag.js -f "$PACKAGE" --no-pause

# ─── 5. Hook de l'authentification (optionnel) ────────────────
# echo "[*] Lancement du hook hook_login.js..."
# frida -U -l hook_login.js -f "$PACKAGE" --no-pause
