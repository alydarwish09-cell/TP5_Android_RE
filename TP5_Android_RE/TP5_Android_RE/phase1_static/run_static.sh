#!/usr/bin/env bash
# ============================================================
# Phase 1 – Analyse statique de InjuredAndroid.apk avec jadx
# ============================================================

set -euo pipefail

APK="InjuredAndroid.apk"
OUT_DIR="injured_out"
MANIFEST="$OUT_DIR/resources/AndroidManifest.xml"
SOURCES="$OUT_DIR/sources"

# ─── 1. Téléchargement de jadx ───────────────────────────────
echo "[*] Téléchargement de jadx..."
wget -q https://github.com/skylot/jadx/releases/download/v1.4.7/jadx-1.4.7.zip -O jadx.zip
unzip -q jadx.zip -d jadx/
chmod +x jadx/bin/jadx

# ─── 2. Décompilation ────────────────────────────────────────
echo "[*] Décompilation de $APK..."
./jadx/bin/jadx -d "$OUT_DIR" "$APK"

# ─── 3. Lecture du Manifest ──────────────────────────────────
echo ""
echo "[*] ── AndroidManifest.xml – activités ──────────────────"
grep -A3 'activity' "$MANIFEST" | head -80

# ─── 4. Recherche de secrets / credentials ───────────────────
echo ""
echo "[*] ── Recherche de clés API, tokens, mots de passe ─────"
grep -rn 'api_key\|password\|secret\|token\|apikey\|passwd' \
     "$SOURCES" 2>/dev/null | grep -v '\.class' || true

# ─── 5. Activités exportées sans permission ──────────────────
echo ""
echo "[*] ── Activités exportées (exported=true sans permission)"
grep -B2 'exported.*true' "$MANIFEST" 2>/dev/null || true

# ─── 6. Sauvegarde des résultats ────────────────────────────
echo ""
echo "[*] Sauvegarde dans resultats_static.md..."
{
  echo "# Résultats – Analyse statique InjuredAndroid"
  echo ""
  echo "## Manifest – Activités"
  echo '```xml'
  grep -A3 'activity' "$MANIFEST" | head -80
  echo '```'
  echo ""
  echo "## Secrets / Credentials trouvés"
  echo '```'
  grep -rn 'api_key\|password\|secret\|token' "$SOURCES" 2>/dev/null | head -50 || echo "Aucun résultat"
  echo '```'
  echo ""
  echo "## Activités exportées"
  echo '```'
  grep -B2 'exported.*true' "$MANIFEST" 2>/dev/null | head -40 || echo "Aucune"
  echo '```'
} > resultats_static.md

echo "[+] Phase 1 terminée. Résultats dans resultats_static.md"
