# TP 5 – Reverse Engineering d'une Application Android Vulnérable

**Cible :** InjuredAndroid  
**Outils :** jadx, Frida, Objection, ADB  
**Niveau :** Avancé

---

## Structure du projet

```
TP5_Android_RE/
├── phase1_static/          # Analyse statique (jadx + grep)
│   ├── run_static.sh
│   └── resultats_static.md
├── phase2_frida/           # Hooks Frida
│   ├── hook_flag.js
│   ├── hook_login.js
│   └── run_frida.sh
├── phase3_objection/       # Bypass avec Objection
│   ├── run_objection.sh
│   └── resultats_objection.md
└── rapport/
    └── rapport_tp5.md
```

---

## Prérequis

- Android Studio + émulateur (Pixel 4, API 30)
- [jadx](https://github.com/skylot/jadx) ≥ 1.4.7
- Frida + frida-tools (`pip install frida-tools`)
- Objection (`pip install objection`)
- ADB dans le PATH

---

## Lancement rapide

```bash
# Phase 1 – Analyse statique
cd phase1_static && bash run_static.sh

# Phase 2 – Hooks Frida (émulateur démarré)
cd ../phase2_frida && bash run_frida.sh

# Phase 3 – Exploration Objection
cd ../phase3_objection && bash run_objection.sh
```
