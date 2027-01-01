#!/bin/sh
# GUSTAVE — installation sur Mac et Linux. Rien à préparer, pas de mot de passe : tout va dans le dossier personnel.
#   curl -fsSL https://raw.githubusercontent.com/babymort/suite-xiii/beta/gustave/installer/Installer-GUSTAVE-beta.sh | sh
# Fait comme l'installateur Windows : Python pour ce programme seulement (empreinte vérifiée), puis la version signée de GUSTAVE, refusée si la signature est fausse.
# Réglages : GUSTAVE_BASE (dossier), GUSTAVE_MODELES (dossier des modèles), GUSTAVE_SILENCE=1 (n'ouvre pas la fenêtre à la fin).
# Écrit à partir de installer/modele.sh par outils/installateur.py. Application développée par Matthieu Lamotte.
set -eu

dire() { printf '%s\n' "$*"; }
arret() { printf '\nInstallation interrompue : %s\n' "$*" >&2; exit 1; }
prendre() { curl -fsSL --retry 6 --retry-delay 3 --connect-timeout 20 -o "$2" "$1" || arret "téléchargement impossible, vérifie la connexion ($1)"; }
empreinte() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }

installer() {
  canal=${GUSTAVE_CANAL:-beta}; source=${GUSTAVE_SOURCE:-}; modeles=${GUSTAVE_MODELES:-}; unset GUSTAVE_MODELES GUSTAVE_DOSSIER 2>/dev/null || true
  command -v curl >/dev/null 2>&1 || arret "il manque « curl ». Installe-le, puis relance la même ligne."
  [ "$(id -u)" != 0 ] || [ -n "${GUSTAVE_RACINE:-}" ] || arret "lance cette ligne sans sudo : GUSTAVE s'installe pour toi, dans ton dossier."
  case "$(uname -s)-$(uname -m)" in
    Darwin-arm64) cible=aarch64-apple-darwin; h=29d38bd5fbe267b37cecac990015c662796edcf51c2f5e321d59ec06a1850816 ;;
    Darwin-x86_64) cible=x86_64-apple-darwin; h=9da51afb00480a8ccd4909bd302c80d9c104d633c5e865cf37dd5e587185e125 ;;
    Linux-x86_64) cible=x86_64-unknown-linux-gnu; h=1bc9a94ab2425fb6ae58e45f69cab61647759b57895649701390822d976fa923 ;;
    Linux-aarch64|Linux-arm64) cible=aarch64-unknown-linux-gnu; h=fdc5d80488b64fcef3b99f297618f68e5374c13d89e888a66abeff4967afd308 ;;
    *) arret "GUSTAVE ne connaît pas ce système ($(uname -s) $(uname -m)). Il demande un Mac ou un Linux 64 bits." ;;
  esac
  mac=; [ "$(uname -s)" = Darwin ] && mac=1
  if [ -n "$mac" ]; then habituel="$HOME/Library/Application Support/GUSTAVE"; else habituel="$HOME/.local/share/gustave-poste"; fi
  base=${GUSTAVE_BASE:-$habituel}
  case "$base" in /*) ;; *) arret "le dossier doit commencer par « / » ($base)" ;; esac
  if [ -d "$base" ] && [ ! -e "$base/.gustave" ] && [ ! -e "$base/lanceur.py" ] && [ "$base" != "$habituel" ] && [ -n "$(ls -A "$base")" ]; then base="$base/GUSTAVE"; fi
  mkdir -p "$base" || arret "je ne peux pas écrire dans $base"
  libre=$(df -Pk "$base" | awk 'NR==2 {print int($4/1048576)}'); [ "$libre" -ge 3 ] || arret "il faut 3 Go libres, il en reste $libre"
  : > "$base/.gustave"; dire "GUSTAVE s'installe dans $base"; dire ""
  # une installation en marche s'arrête avant d'être remplacée
  pkill -u "$(id -u)" -f "$base/lanceur.py" 2>/dev/null || true

  python="$base/python/bin/python3"
  if [ -x "$python" ] && [ "$(cat "$base/python/version.txt" 2>/dev/null)" = "3.13.9-20251120" ]; then dire "1/4  Python : déjà là"
  else
    dire "1/4  Python, pour ce programme seulement (environ 30 Mo)"
    prendre "https://github.com/astral-sh/python-build-standalone/releases/download/20251120/cpython-3.13.9%2B20251120-$cible-install_only_stripped.tar.gz" "$base/python.tar.gz"
    vu=$(empreinte "$base/python.tar.gz"); [ "$vu" = "$h" ] || { rm -f "$base/python.tar.gz"; arret "le fichier Python reçu n'est pas celui attendu ($vu)"; }
    rm -rf "$base/python"; tar -xzf "$base/python.tar.gz" -C "$base"; rm -f "$base/python.tar.gz"; printf '%s' "3.13.9-20251120" > "$base/python/version.txt"
  fi

  dire "2/4  Lecture des documents Word, Excel, PowerPoint et PDF"
  "$python" -m pip install --quiet --disable-pip-version-check --no-input --only-binary :all: --upgrade --target "$base/bibliotheques" python-docx==1.2.0 openpyxl==3.1.5 python-pptx==1.0.2 pypdf==7.4.2 pillow==13.0.0 imageio-ffmpeg==0.8.2 >/dev/null 2>&1 ||
    dire "     pas de connexion à la bibliothèque : GUSTAVE marchera, sans lire ces documents. Relance l'installation plus tard."

  dire "3/4  GUSTAVE"
  etat="$base/etat.json"; export PYTHONUTF8=1 GUSTAVE_DOSSIER="$base"
  if [ -n "$source" ]; then
    "$python" -I -B - "$source" "$base" "$canal" <<'PY'
import json, os, shutil, sys
s, b, c = sys.argv[1:]; m = json.load(open(os.path.join(s, "manifeste.json"), encoding="utf-8")); v = os.path.join(b, "versions", str(m["numero"]))
shutil.rmtree(v, ignore_errors=True); shutil.copytree(os.path.join(s, "poste"), v, ignore=shutil.ignore_patterns("__pycache__")); shutil.copy(os.path.join(s, "lanceur.py"), b)
json.dump({"canal": c, "numero": m["numero"], "version": m["version"]}, open(os.path.join(b, "etat.json"), "w"))
PY
  else
    branche=main; [ "$canal" = beta ] && branche=beta
    t="$base/.pose"; rm -rf "$t"; mkdir -p "$t"
    for f in lanceur.py poste/miseajour.py poste/signature.py poste/cle-publique.txt; do prendre "https://raw.githubusercontent.com/babymort/suite-xiii/$branche/gustave/$f" "$t/$(basename "$f")"; done
    cp "$t/lanceur.py" "$base/"; [ -s "$etat" ] || printf '{"canal": "%s"}' "$canal" > "$etat"
    r=$("$python" -B -c 'import sys; sys.path.insert(0, sys.argv[1]); import miseajour as M; q, d = M.une_fois(); print(q, d)' "$t" 2>&1) || true; rm -rf "$t"
    case "$r" in installee*|a_jour*) ;; *) arret "la version de GUSTAVE n'a pas pu être posée : $r" ;; esac
  fi
  n=$("$python" -I -c 'import json, sys; print(json.load(open(sys.argv[1], encoding="utf-8"))["numero"])' "$etat"); v="$base/versions/$n"
  r=$("$python" -X utf8 -I -B "$v/demarrer.py" --controle 2>&1) || true
  case "$r" in *"GUSTAVE OK"*) ;; *) arret "GUSTAVE ne se charge pas ici : $r" ;; esac
  if [ -n "$modeles" ]; then
    r=$("$python" -X utf8 -I -B "$v/demarrer.py" --modeles "$modeles" 2>&1) || true
    case "$r" in *"MODELES OK"*) ;; *) dire "     Ce dossier n'a pas pu servir pour les modèles : $r. Il se change dans GUSTAVE, Réglages." ;; esac
  fi

  dire "4/4  Icônes"
  cp "$v/partage/gustave-web/icone.png" "$base/gustave.png"
  if [ -n "$mac" ]; then icones_mac; else icones_linux; fi
  cat > "$base/retirer.sh" <<FIN
#!/bin/sh
# Retire GUSTAVE. Tes documents, tes conversations et tes compétences restent.
pkill -u "\$(id -u)" -f "$base/lanceur.py" 2>/dev/null
rm -rf "\$HOME/Applications/GUSTAVE.app" "\$HOME/Library/LaunchAgents/fr.xiii.gustave.plist" "\$HOME/.local/share/applications/gustave-xiii.desktop" "\$HOME/.config/autostart/gustave-xiii.desktop"
cd /; for d in python bibliotheques versions .pose lanceur.py etat.json gustave.png service.verrou .gustave retirer.sh; do rm -rf "$base/\$d"; done
rmdir "$base" 2>/dev/null; echo "GUSTAVE est retiré."
FIN
  chmod +x "$base/retirer.sh"
  dire ""; dire "C'est installé. La première fois, GUSTAVE télécharge son modèle (1 à 6 Go selon ce PC) et te dit où il en est."
  dire "Il démarre avec ta session. Pour le retirer : sh \"$base/retirer.sh\""
  [ -n "${GUSTAVE_SILENCE:-}" ] || "$python" -X utf8 -I -B "$base/lanceur.py" --fenetre </dev/null || dire "Ouvre GUSTAVE depuis tes applications."
}

icones_linux() {
  a="$HOME/.local/share/applications"; d="$HOME/.config/autostart"; mkdir -p "$a" "$d"
  for x in "$a/gustave-xiii.desktop| --fenetre" "$d/gustave-xiii.desktop|"; do
    printf '[Desktop Entry]\nType=Application\nName=GUSTAVE\nComment=Ton assistant sur ce PC\nExec="%s" -X utf8 -I -B "%s"%s\nIcon=%s\nCategories=Utility;\nTerminal=false\n' "$python" "$base/lanceur.py" "${x#*|}" "$base/gustave.png" > "${x%%|*}"
  done
}

icones_mac() {
  a="$HOME/Applications/GUSTAVE.app/Contents"; rm -rf "$HOME/Applications/GUSTAVE.app"; mkdir -p "$a/MacOS" "$a/Resources" "$HOME/Library/LaunchAgents"
  i="$base/gustave.iconset"; mkdir -p "$i"
  for t in 16 32 128 256 512; do sips -z $t $t "$base/gustave.png" --out "$i/icon_${t}x$t.png" >/dev/null 2>&1 || true; done
  iconutil -c icns "$i" -o "$a/Resources/gustave.icns" 2>/dev/null || true; rm -rf "$i"
  printf '#!/bin/sh\nexec "%s" -X utf8 -I -B "%s" --fenetre\n' "$python" "$base/lanceur.py" > "$a/MacOS/GUSTAVE"; chmod +x "$a/MacOS/GUSTAVE"
  tete='<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict>'
  printf '%s<key>CFBundleName</key><string>GUSTAVE</string><key>CFBundleIdentifier</key><string>fr.xiii.gustave</string><key>CFBundleExecutable</key><string>GUSTAVE</string><key>CFBundleIconFile</key><string>gustave</string><key>CFBundlePackageType</key><string>APPL</string></dict></plist>\n' "$tete" > "$a/Info.plist"
  printf '%s<key>Label</key><string>fr.xiii.gustave</string><key>RunAtLoad</key><true/><key>ProgramArguments</key><array><string>%s</string><string>-X</string><string>utf8</string><string>-I</string><string>-B</string><string>%s</string></array></dict></plist>\n' "$tete" "$python" "$base/lanceur.py" > "$HOME/Library/LaunchAgents/fr.xiii.gustave.plist"
}

installer "$@"          # tout en bas : un téléchargement coupé en route ne lance rien
