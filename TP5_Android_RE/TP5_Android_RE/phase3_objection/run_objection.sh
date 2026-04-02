#!/usr/bin/env bash
# ============================================================
# Phase 3 – Exploration et bypass avec Objection
# ============================================================

set -euo pipefail

PACKAGE="b3nac.injuredandroid"

echo "[*] Connexion à l'app via Objection..."
echo "[*] (frida-server doit déjà tourner sur l'émulateur)"
echo ""

# ─── Commandes Objection à exécuter en séquence ─────────────
# Le heredoc est passé à objection via --startup-command ou en mode script.
# Pour les exécuter automatiquement :

objection -g "$PACKAGE" explore --startup-script objection_commands.js

# ─── Commandes manuelles équivalentes (mode interactif) ─────
# Copier-coller dans le shell objection si besoin :
#
#   android root disable
#   android sslpinning disable
#   file ls /data/data/b3nac.injuredandroid/
#   android preferences get
#   android hooking list activities
#   android intent launch_activity b3nac.injuredandroid.FlagEightLogInActivity
#   android hooking list services
#   android hooking list receivers
#   android heap search instances b3nac.injuredandroid.FlagOneActivity
