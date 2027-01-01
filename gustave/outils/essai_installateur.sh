#!/bin/bash
# GUSTAVE — l'installateur pour Mac et Linux, pour de vrai : installe cette version dans un dossier personnel neuf (avec espace et accent), la démarre, lui parle, puis la retire.
#   bash gustave/outils/essai_installateur.sh
# Application développée par Matthieu Lamotte.
set -u
ici=$(cd "$(dirname "$0")/.." && pwd); export HOME="$(mktemp -d)/maison é"; mkdir -p "$HOME/Documents"; echo garde > "$HOME/Documents/a-moi.txt"; rate=0
dire() { if [ "$1" = 0 ]; then echo "OK        Installateur : $2"; else echo "ÉCHEC     Installateur : $2"; rate=$((rate+1)); fi; }
python3 "$ici/outils/installateur.py" --verifier; dire $? "il correspond à son modèle"
GUSTAVE_SOURCE="$ici" GUSTAVE_RACINE=1 GUSTAVE_SILENCE=1 sh < "$ici/installer/Installer-GUSTAVE-beta.sh"; dire $? "il va au bout, lancé comme la personne le lance"
if [ "$(uname -s)" = Darwin ]; then base="$HOME/Library/Application Support/GUSTAVE"; icone="$HOME/Applications/GUSTAVE.app/Contents/MacOS/GUSTAVE"; auto="$HOME/Library/LaunchAgents/fr.xiii.gustave.plist"; plutil -lint "$auto" "$HOME/Applications/GUSTAVE.app/Contents/Info.plist"; dire $? "les fichiers du Mac sont corrects"; [ -s "$HOME/Applications/GUSTAVE.app/Contents/Resources/gustave.icns" ]; dire $? "l'icône du Mac est faite"
else base="$HOME/.local/share/gustave-poste"; icone="$HOME/.local/share/applications/gustave-xiii.desktop"; auto="$HOME/.config/autostart/gustave-xiii.desktop"; fi
[ -s "$icone" ] && [ -s "$auto" ]; dire $? "l'icône et le démarrage avec la session sont posés"
GUSTAVE_SANS_MOTEUR=1 "$base/python/bin/python3" -X utf8 -I -B "$base/lanceur.py" > "$HOME/journal.txt" 2>&1 &
f=""; for _ in $(seq 60); do f=$(find "$HOME" -name page-locale.json 2>/dev/null | head -1); [ -n "$f" ] && break; sleep 1; done
port=$("$base/python/bin/python3" -I -c 'import json, sys; print(json.load(open(sys.argv[1]))["port"])' "$f" 2>/dev/null); r=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/api/etat"); [ "$r" = 401 ]; dire $? "installé, il démarre et garde sa porte ($r)"
GUSTAVE_SOURCE="$ici" GUSTAVE_RACINE=1 GUSTAVE_SILENCE=1 sh "$ici/installer/Installer-GUSTAVE-beta.sh" > /dev/null; dire $? "relancé par-dessus, il remplace sans rien casser"
sh "$base/retirer.sh"; sleep 2; [ ! -e "$base/lanceur.py" ] && [ ! -e "$icone" ] && [ ! -e "$auto" ] && ! pgrep -f "$base/lanceur.py" > /dev/null; dire $? "retiré : plus de programme, d'icône ni de processus"
[ "$(cat "$HOME/Documents/a-moi.txt")" = garde ]; dire $? "les fichiers de la personne n'ont pas bougé"
[ "$rate" = 0 ] || tail -20 "$HOME/journal.txt"; echo "$rate raté(s)"; exit "$rate"
