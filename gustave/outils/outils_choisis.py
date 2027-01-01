# La liste des outils recommandés par GUSTAVE, vérifiée à la source : le dépôt existe, sa licence, ses étoiles, sa dernière activité ; le paquet existe chez winget, Flathub et Homebrew.
#   python3 outils_choisis.py sortie.json      (demande GITHUB_TOKEN)      Lancé par le workflow « Liste des outils ». Application développée par Matthieu Lamotte.
import json, os, sys, urllib.error, urllib.request
# id, nom, genre, dépôt GitHub, winget, Flathub, Homebrew (« c: » pour une appli, « f: » pour une commande), commande, ce qu'il fait, ce qu'on peut demander à GUSTAVE ensuite
L = [
("obs", "OBS Studio", "Vidéo", "obsproject/obs-studio", "OBSProject.OBSStudio", "com.obsproject.Studio", "c:obs", "", "Enregistrer l'écran, filmer en multicam et diffuser en direct.", "Prépare-moi une scène OBS pour deux caméras."),
("handbrake", "HandBrake", "Vidéo", "HandBrake/HandBrake", "HandBrake.HandBrake", "fr.handbrake.ghb", "c:handbrake-app", "", "Réduire le poids d'une vidéo sans la voir s'abîmer.", "Quel réglage HandBrake pour YouTube en 4K ?"),
("losslesscut", "LosslessCut", "Vidéo", "mifi/lossless-cut", "ch.LosslessCut", "no.mifi.losslesscut", "c:losslesscut", "", "Couper un rush en deux clics, sans le recompresser.", "Comment garder seulement la fin de mes rushes ?"),
("shotcut", "Shotcut", "Vidéo", "mltframework/shotcut", "Meltytech.Shotcut", "org.shotcut.Shotcut", "c:shotcut", "", "Un montage simple et léger, pour les petits PC.", "Monte-moi un plan de montage pour ces rushes."),
("kdenlive", "Kdenlive", "Vidéo", "KDE/kdenlive", "KDE.Kdenlive", "org.kde.kdenlive", "c:kdenlive", "", "Un montage multipiste complet, avec proxys et multicam.", "Comment faire un montage multicam dans Kdenlive ?"),
("vlc", "VLC", "Vidéo", "videolan/vlc", "VideoLAN.VLC", "org.videolan.VLC", "c:vlc", "", "Lire à peu près tout ce qui existe.", ""),
("mpv", "mpv", "Vidéo", "mpv-player/mpv", "shinchiro.mpv", "io.mpv.Mpv", "f:mpv", "mpv", "Un lecteur minuscule et fidèle aux couleurs.", ""),
("mediainfo", "MediaInfo", "Vidéo", "MediaArea/MediaInfo", "MediaArea.MediaInfo.GUI", "net.mediaarea.MediaInfo", "c:mediainfo", "", "Codec, débit, espace couleur, timecode : tout ce que cache un fichier.", "Ce rush est bien en 10 bits ?"),
("gyroflow", "Gyroflow", "Vidéo", "gyroflow/gyroflow", "Gyroflow.Gyroflow", "xyz.gyroflow.gyroflow", "c:gyroflow", "", "Stabiliser avec les mouvements mesurés par la caméra, Sony FX comprises.", "Comment stabiliser un plan de FX3 ?"),
("subtitleedit", "Subtitle Edit", "Vidéo", "SubtitleEdit/subtitleedit", "Nikse.SubtitleEdit", "dk.nikse.subtitleedit", "", "", "Écrire, caler et corriger des sous-titres.", "Relis ce fichier de sous-titres."),
("autoeditor", "Auto-Editor", "Vidéo", "WyattBlue/auto-editor", "", "", "f:auto-editor", "auto-editor", "Retirer les silences d'un entretien tout seul.", "Enlève les blancs de cet entretien."),
("ffmpeg", "FFmpeg", "Vidéo", "FFmpeg/FFmpeg", "Gyan.FFmpeg", "", "f:ffmpeg", "ffmpeg", "Convertir, couper, assembler : le moteur de presque tous les autres.", "Convertis ce dossier de MOV en ProRes Proxy."),
("companion", "Companion", "Vidéo", "bitfocus/companion", "Bitfocus.Companion", "", "c:companion", "", "Commander toute une régie depuis un Stream Deck.", "Quels boutons pour une régie à trois caméras ?"),
("audacity", "Audacity", "Son", "audacity/audacity", "Audacity.Audacity", "org.audacityteam.Audacity", "c:audacity", "", "Enregistrer, nettoyer et couper du son.", "Comment retirer un souffle dans Audacity ?"),
("lmms", "LMMS", "Son", "LMMS/lmms", "LMMS.LMMS", "io.lmms.LMMS", "c:lmms", "", "Composer un générique ou une boucle.", ""),
("musescore", "MuseScore", "Son", "musescore/MuseScore", "Musescore.Musescore", "org.musescore.MuseScore", "c:musescore", "", "Écrire et écouter une partition.", ""),
("uvr", "Ultimate Vocal Remover", "Son", "Anjok07/ultimatevocalremovergui", "Anjok07.UltimateVocalRemover", "", "", "", "Séparer une voix de la musique, sur ta carte graphique.", ""),
("gimp", "GIMP", "Image et 3D", "GNOME/gimp", "GIMP.GIMP.3", "org.gimp.GIMP", "c:gimp", "", "Retoucher une photo ou une miniature.", "Une idée de miniature pour ma vidéo ?"),
("krita", "Krita", "Image et 3D", "KDE/krita", "KDE.Krita", "org.kde.krita", "c:krita", "", "Dessiner et peindre, storyboard compris.", "Découpe cette scène en six cases de storyboard."),
("inkscape", "Inkscape", "Image et 3D", "inkscape/inkscape", "Inkscape.Inkscape", "org.inkscape.Inkscape", "c:inkscape", "inkscape", "Logos et dessins nets à toutes les tailles.", "Dessine-moi un logo en SVG."),
("darktable", "darktable", "Image et 3D", "darktable-org/darktable", "darktable.darktable", "org.darktable.Darktable", "c:darktable", "", "Développer des photos RAW.", ""),
("blender", "Blender", "Image et 3D", "blender/blender", "BlenderFoundation.Blender", "org.blender.Blender", "c:blender", "", "3D, animation et effets, pour un film ou un jeu.", "Écris un script Blender qui anime ce titre."),
("upscayl", "Upscayl", "Image et 3D", "upscayl/upscayl", "Upscayl.Upscayl", "org.upscayl.Upscayl", "c:upscayl", "", "Agrandir une image par IA, sans l'envoyer nulle part.", ""),
("magick", "ImageMagick", "Image et 3D", "ImageMagick/ImageMagick", "ImageMagick.ImageMagick", "", "f:imagemagick", "magick", "Redimensionner ou convertir mille images d'un coup.", "Passe toutes ces photos en JPEG de 2000 pixels."),
("exiftool", "ExifTool", "Image et 3D", "exiftool/exiftool", "OliverBetz.ExifTool", "", "f:exiftool", "exiftool", "Lire et corriger les dates et infos cachées des photos et rushes.", "Renomme ces photos par date de prise de vue."),
("freecad", "FreeCAD", "Image et 3D", "FreeCAD/FreeCAD", "FreeCAD.FreeCAD", "org.freecad.FreeCAD", "c:freecad", "", "Concevoir une pièce à imprimer en 3D.", ""),
("comfyui", "ComfyUI", "Image et 3D", "comfyanonymous/ComfyUI", "Comfy.ComfyUI-Desktop", "", "c:comfyui", "", "Créer des images et des vidéos par IA, étape par étape.", ""),
("pixelorama", "Pixelorama", "Jeux", "Orama-Interactive/Pixelorama", "OramaInteractive.Pixelorama", "com.orama_interactive.Pixelorama", "c:pixelorama", "", "Pixel art et animations pour un jeu.", "Propose une palette de 16 couleurs pour un donjon."),
("godot", "Godot", "Jeux", "godotengine/godot", "GodotEngine.GodotEngine", "org.godotengine.Godot", "c:godot", "", "Fabriquer un jeu 2D ou 3D.", "Écris le déplacement d'un personnage vu de dessus."),
("tiled", "Tiled", "Jeux", "mapeditor/tiled", "Tiled.Tiled", "org.mapeditor.Tiled", "c:tiled", "", "Dessiner les salles et les niveaux d'un jeu.", "Imagine dix salles pour le premier étage."),
("moonlight", "Moonlight", "Jeux", "moonlight-stream/moonlight-qt", "MoonlightGameStreamingProject.Moonlight", "com.moonlight_stream.Moonlight", "c:moonlight", "", "Jouer sur un petit PC avec la puissance du gros.", ""),
("sunshine", "Sunshine", "Jeux", "LizardByte/Sunshine", "LizardByte.Sunshine", "dev.lizardbyte.app.Sunshine", "", "", "L'autre moitié de Moonlight, à poser sur le PC puissant.", ""),
("retroarch", "RetroArch", "Jeux", "libretro/RetroArch", "Libretro.RetroArch", "org.libretro.RetroArch", "c:retroarch", "", "Rejouer à tes vieux jeux, toutes consoles réunies.", ""),
("localsend", "LocalSend", "Fichiers", "localsend/localsend", "LocalSend.LocalSend", "org.localsend.localsend_app", "c:localsend", "", "Envoyer un fichier du téléphone au PC, sans câble ni compte.", ""),
("syncthing", "Syncthing", "Fichiers", "syncthing/syncthing", "Syncthing.Syncthing", "", "f:syncthing", "syncthing", "Le même dossier sur tous tes PC, sans passer par un cloud.", ""),
("7zip", "7-Zip", "Fichiers", "ip7z/7zip", "7zip.7zip", "", "f:sevenzip", "7z", "Ouvrir et créer toutes les archives.", "Compresse ce dossier avec un mot de passe."),
("rclone", "rclone", "Fichiers", "rclone/rclone", "Rclone.Rclone", "", "f:rclone", "rclone", "Copier vers soixante-dix clouds, avec vérification.", "Envoie ce dossier sur mon Drive cette nuit."),
("czkawka", "Czkawka", "Fichiers", "qarmin/czkawka", "qarmin.czkawka.gui", "com.github.qarmin.czkawka", "f:czkawka", "", "Trouver les doublons qui remplissent tes disques.", ""),
("rufus", "Rufus", "Fichiers", "pbatard/rufus", "Rufus.Rufus", "", "", "", "Préparer une clé USB d'installation.", ""),
("ventoy", "Ventoy", "Fichiers", "ventoy/Ventoy", "Ventoy.Ventoy", "", "", "", "Plusieurs systèmes sur une seule clé, OS XIII compris.", ""),
("restic", "restic", "Fichiers", "restic/restic", "restic.restic", "", "f:restic", "restic", "Des sauvegardes chiffrées qui ne gardent que ce qui change.", ""),
("windirstat", "WinDirStat", "Fichiers", "windirstat/windirstat", "WinDirStat.WinDirStat", "", "", "", "Voir d'un coup d'œil ce qui remplit un disque.", ""),
("libreoffice", "LibreOffice", "Documents", "LibreOffice/core", "TheDocumentFoundation.LibreOffice", "org.libreoffice.LibreOffice", "c:libreoffice", "", "Textes, tableaux et présentations, sans abonnement.", "Fais-moi un devis dans un tableau."),
("onlyoffice", "ONLYOFFICE", "Documents", "ONLYOFFICE/DesktopEditors", "ONLYOFFICE.DesktopEditors", "org.onlyoffice.desktopeditors", "c:onlyoffice", "", "Le plus proche de Word, Excel et PowerPoint.", ""),
("pandoc", "Pandoc", "Documents", "jgm/pandoc", "JohnMacFarlane.Pandoc", "", "f:pandoc", "pandoc", "Passer d'un format de texte à un autre.", "Transforme ce texte en livre EPUB."),
("stirling", "Stirling PDF", "Documents", "Stirling-Tools/Stirling-PDF", "StirlingTools.StirlingPDF", "com.stirlingpdf.StirlingPDF", "c:stirling-pdf", "", "Couper, signer, fusionner et alléger des PDF, sur ton PC.", ""),
("tesseract", "Tesseract", "Documents", "tesseract-ocr/tesseract", "UB-Mannheim.TesseractOCR", "", "f:tesseract", "tesseract", "Lire le texte d'une photo ou d'un scan.", "Recopie le texte de ce scan."),
("naps2", "NAPS2", "Documents", "cyanfish/naps2", "Cyanfish.NAPS2", "com.naps2.Naps2", "c:naps2", "", "Numériser en PDF, simplement.", ""),
("joplin", "Joplin", "Documents", "laurent22/joplin", "Joplin.Joplin", "net.cozic.joplin_desktop", "c:joplin", "", "Des notes chiffrées, sur PC et téléphone.", ""),
("calibre", "calibre", "Documents", "kovidgoyal/calibre", "calibre.calibre", "com.calibre_ebook.calibre", "c:calibre", "ebook-convert", "Ranger et convertir des livres numériques.", ""),
("powertoys", "PowerToys", "Au quotidien", "microsoft/PowerToys", "Microsoft.PowerToys", "", "", "", "Ranger les fenêtres, renommer par lot, prendre une couleur à l'écran.", ""),
("sharex", "ShareX", "Au quotidien", "ShareX/ShareX", "ShareX.ShareX", "", "", "", "Captures d'écran, GIF et annotations.", ""),
("flameshot", "Flameshot", "Au quotidien", "flameshot-org/flameshot", "Flameshot.Flameshot", "org.flameshot.Flameshot", "c:flameshot", "", "Une capture annotée en trois gestes.", ""),
("keepassxc", "KeePassXC", "Au quotidien", "keepassxreboot/keepassxc", "KeePassXCTeam.KeePassXC", "org.keepassxc.KeePassXC", "c:keepassxc", "", "Tes mots de passe dans un coffre, sur ton PC.", ""),
("bitwarden", "Bitwarden", "Au quotidien", "bitwarden/clients", "Bitwarden.Bitwarden", "com.bitwarden.desktop", "c:bitwarden", "", "Les mêmes mots de passe sur tous tes appareils.", ""),
("rustdesk", "RustDesk", "Au quotidien", "rustdesk/rustdesk", "RustDesk.RustDesk", "com.rustdesk.RustDesk", "c:rustdesk", "", "Dépanner quelqu'un à distance.", ""),
("scrcpy", "scrcpy", "Au quotidien", "Genymobile/scrcpy", "Genymobile.scrcpy", "", "f:scrcpy", "scrcpy", "Voir et piloter un téléphone Android depuis le PC.", ""),
("espanso", "Espanso", "Au quotidien", "espanso/espanso", "Espanso.Espanso", "", "c:espanso", "", "Un mot court devient une phrase entière, partout.", ""),
("vscode", "Visual Studio Code", "Code et montages", "microsoft/vscode", "Microsoft.VisualStudioCode", "com.visualstudio.code", "c:visual-studio-code", "", "Écrire du code.", "Explique-moi ce programme."),
("git", "Git", "Code et montages", "git-for-windows/git", "Git.Git", "", "f:git", "git", "Garder toutes les versions d'un projet.", "Que s'est-il passé dans ce projet cette semaine ?"),
("gh", "GitHub CLI", "Code et montages", "cli/cli", "GitHub.cli", "", "f:gh", "gh", "Parler à GitHub sans ouvrir le site.", "Montre-moi les derniers essais ratés."),
("arduino", "Arduino IDE", "Code et montages", "arduino/arduino-ide", "ArduinoSA.IDE.stable", "cc.arduino.IDE2", "c:arduino-ide", "", "Programmer une carte Arduino.", "Écris un programme qui fait clignoter trois LED."),
("rpi", "Raspberry Pi Imager", "Code et montages", "raspberrypi/rpi-imager", "RaspberryPiFoundation.RaspberryPiImager", "org.raspberrypi.rpi-imager", "c:raspberry-pi-imager", "", "Préparer la carte SD d'un Raspberry Pi, Gustav0 compris.", ""),
("kicad", "KiCad", "Code et montages", "KiCad/kicad-source-mirror", "KiCad.KiCad", "org.kicad.KiCad", "c:kicad", "", "Dessiner un circuit imprimé.", ""),
]
def lire(u, tete=None):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "GUSTAVE", **(tete or {})}), timeout=30) as r: return json.load(r)
    except (urllib.error.URLError, ValueError, OSError) as e: return {"_erreur": str(e)}
def gh(u): return lire("https://api.github.com" + u, {"Authorization": "Bearer " + os.environ["GITHUB_TOKEN"], "Accept": "application/vnd.github+json"})
R = []
for i, nom, genre, depot, win, flat, brew, cmd, dit, demande in L:
    g = gh("/repos/" + depot); S = []
    if g.get("_erreur"): print("DÉPÔT    ", nom, depot, g["_erreur"]); continue
    if win:
        w = gh("/repos/microsoft/winget-pkgs/contents/manifests/%s/%s" % (win[0].lower(), win.replace(".", "/")))
        if isinstance(w, dict): S.append("winget " + win); win = ""
    if flat:
        f = lire("https://flathub.org/api/v2/appstream/" + flat)
        if not isinstance(f, dict) or f.get("_erreur"): S.append("flathub " + flat); flat = ""
    if brew:
        k, n = brew.split(":"); b = lire("https://formulae.brew.sh/api/%s/%s.json" % ("cask" if k == "c" else "formula", n))
        if b.get("_erreur"): S.append("brew " + n); brew = ""
    print("%-9s %-24s %7d étoiles  %-14s %s  %s%s" % ("OK" if not S else "MANQUE", nom, g["stargazers_count"], (g.get("license") or {}).get("spdx_id") or "?", g["pushed_at"][:10], "ARCHIVÉ " if g["archived"] else "", " ; ".join(S)), flush=True)
    R.append({"id": i, "nom": nom, "genre": genre, "depot": g["full_name"], "site": g.get("homepage") or "", "etoiles": g["stargazers_count"], "licence": (g.get("license") or {}).get("spdx_id") or "", "winget": win, "flathub": flat, "brew": brew, "commande": cmd, "dit": dit, "demande": demande})
import datetime
json.dump({"date": datetime.date.today().isoformat(), "L": R}, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1); print(len(R), "outils")
