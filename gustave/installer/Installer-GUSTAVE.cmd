@echo off
rem GUSTAVE : installation sur Windows 10 et 11. Double-cliquer suffit. Aucun droit d'administrateur, tout va dans le dossier personnel.
rem Application developpee par Matthieu Lamotte.
chcp 65001 >nul
title Installation de GUSTAVE
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; try { iex ([IO.File]::ReadAllText('%~f0', [Text.Encoding]::UTF8) -split ('#---'+'PS---'))[1] } catch { Write-Host ''; Write-Host ('Installation interrompue : ' + $_.Exception.Message) -ForegroundColor Yellow; Write-Host 'Rien n''est perdu : relancez ce fichier, il reprendra.'; exit 1 }"
set CODE=%ERRORLEVEL%
if not defined GUSTAVE_SILENCE pause
exit /b %CODE%
#---PS---
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'
$base = Join-Path $env:LOCALAPPDATA 'GUSTAVE'; $canal = if ($env:GUSTAVE_CANAL) { $env:GUSTAVE_CANAL } else { 'public' }; $source = $env:GUSTAVE_SOURCE
$pyVersion = '3.13.9'; $pyEmpreinte = 'ea7541c98f77b6f344460b88db6e677573069979bcbf0ba18747cc2c125aba25'
function Dire($t) { Write-Host $t }
function Prendre($url, $vers) { for ($i = 1; ; $i++) { try { Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $vers; return } catch { if ($i -ge 7) { throw "téléchargement impossible, vérifiez la connexion ($url : $_)" }; Start-Sleep ($i * 4) } } }
Dire "GUSTAVE s'installe dans $base"; Dire ''
if (-not [Environment]::Is64BitOperatingSystem) { throw 'GUSTAVE demande un Windows 64 bits.' }
if ((Get-PSDrive -Name $base.Substring(0, 1)).Free -lt 4GB) { throw 'il faut 4 Go libres sur le disque.' }
New-Item -ItemType Directory -Force $base | Out-Null

# une installation en marche s'arrête avant d'être remplacée
Get-CimInstance Win32_Process -Filter "Name='pythonw.exe' or Name='python.exe' or Name='llama-server.exe'" | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith($base) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

$python = Join-Path $base 'python\tools\python.exe'
if (-not (Test-Path $python) -or (Get-Content (Join-Path $base 'python\version.txt') -ErrorAction SilentlyContinue) -ne $pyVersion) {
  Dire '1/4  Python, pour ce programme seulement (environ 20 Mo)'
  $z = Join-Path $base 'python.zip'; Prendre "https://www.nuget.org/api/v2/package/python/$pyVersion" $z
  $h = (Get-FileHash $z -Algorithm SHA256).Hash.ToLower(); if ($h -ne $pyEmpreinte) { Remove-Item $z; throw "le fichier Python reçu n'est pas celui attendu ($h)" }
  Remove-Item -Recurse -Force (Join-Path $base 'python') -ErrorAction SilentlyContinue; Expand-Archive $z (Join-Path $base 'python') -Force; Remove-Item $z; Set-Content (Join-Path $base 'python\version.txt') $pyVersion
} else { Dire '1/4  Python : déjà là' }

Dire '2/4  Lecture des documents Word, Excel, PowerPoint et PDF'
& $python -m pip install --quiet --disable-pip-version-check --no-input --only-binary :all: --upgrade --target (Join-Path $base 'bibliotheques') 'python-docx==1.2.0' 'openpyxl==3.1.5' 'python-pptx==1.0.2' 'pypdf==7.4.2' 'pillow==13.0.0' 'imageio-ffmpeg==0.8.2' 2>&1 | Out-Null
if ($LASTEXITCODE) { Dire '     pas de connexion à la bibliothèque : GUSTAVE marchera, sans lire ces documents. Relancez l''installation plus tard.' }

Dire '3/4  GUSTAVE'
$etat = Join-Path $base 'etat.json'
if ($source) {
  $m = Get-Content -Raw -Encoding UTF8 (Join-Path $source 'manifeste.json') | ConvertFrom-Json; $v = Join-Path $base "versions\$($m.numero)"; Remove-Item -Recurse -Force $v -ErrorAction SilentlyContinue; New-Item -ItemType Directory -Force (Split-Path $v) | Out-Null
  Copy-Item -Recurse (Join-Path $source 'poste') $v; Copy-Item -Force (Join-Path $source 'lanceur.py') $base; [IO.File]::WriteAllText($etat, "{`"canal`": `"$canal`", `"numero`": $($m.numero), `"version`": `"$($m.version)`"}")
} else {
  $branche = if ($canal -eq 'beta') { 'beta' } else { 'main' }; $t = Join-Path $base '.pose'; New-Item -ItemType Directory -Force $t | Out-Null
  foreach ($f in 'lanceur.py', 'poste/miseajour.py', 'poste/signature.py', 'poste/cle-publique.txt') { Prendre "https://raw.githubusercontent.com/babymort/suite-xiii/$branche/gustave/$f" (Join-Path $t (Split-Path $f -Leaf)) }
  Copy-Item -Force (Join-Path $t 'lanceur.py') $base; if (-not (Test-Path $etat)) { [IO.File]::WriteAllText($etat, "{`"canal`": `"$canal`"}") }
  $env:GUSTAVE_DOSSIER = $base; $env:PYTHONUTF8 = '1'
  $r = & $python -B -c "import sys; sys.path.insert(0, r'$t'); import miseajour as M; q, d = M.une_fois(); print(q, d)" 2>&1 | Out-String
  Remove-Item -Recurse -Force $t; if ($r -notmatch '^(installee|a_jour)') { throw "la version de GUSTAVE n'a pas pu être posée : $($r.Trim())" }
}
$lanceur = Join-Path $base 'lanceur.py'; $pythonw = Join-Path $base 'python\tools\pythonw.exe'; $n = (Get-Content -Raw -Encoding UTF8 $etat | ConvertFrom-Json).numero
$controle = & $python -X utf8 -I -B (Join-Path $base "versions\$n\demarrer.py") --controle 2>&1 | Out-String; if ($controle -notmatch 'GUSTAVE OK') { throw "GUSTAVE ne se charge pas ici : $($controle.Trim())" }

Dire '4/4  Icônes'
$icone = Join-Path $base 'gustave.ico'; Add-Type -AssemblyName System.Drawing
$image = [Drawing.Image]::FromFile((Join-Path $base "versions\$n\partage\gustave-web\icone.png")); $petite = New-Object Drawing.Bitmap $image, 256, 256; $ms = New-Object IO.MemoryStream; $petite.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $octets = $ms.ToArray(); $image.Dispose()
$flux = [IO.File]::Create($icone); $flux.Write([byte[]](0,0,1,0,1,0,0,0,0,0,1,0,32,0), 0, 14); $flux.Write([BitConverter]::GetBytes([int]$octets.Length), 0, 4); $flux.Write([BitConverter]::GetBytes([int]22), 0, 4); $flux.Write($octets, 0, $octets.Length); $flux.Close()
$shell = New-Object -ComObject WScript.Shell
function Raccourci($vers, $plus) { $r = $shell.CreateShortcut($vers); $r.TargetPath = $pythonw; $r.Arguments = "-X utf8 -I -B `"$lanceur`"$plus"; $r.WorkingDirectory = $base; $r.IconLocation = $icone; $r.Description = 'GUSTAVE, ton assistant sur ce PC'; $r.Save() }
Raccourci (Join-Path ([Environment]::GetFolderPath('Programs')) 'GUSTAVE.lnk') ' --fenetre'
Raccourci (Join-Path ([Environment]::GetFolderPath('Desktop')) 'GUSTAVE.lnk') ' --fenetre'
Raccourci (Join-Path ([Environment]::GetFolderPath('Startup')) 'GUSTAVE.lnk') ''
$retrait = Join-Path $base 'Retirer-GUSTAVE.cmd'
[IO.File]::WriteAllText($retrait, @"
@echo off
chcp 65001 >nul
echo Retirer GUSTAVE de ce PC ? Tes documents, tes conversations et tes compétences restent. Fermez cette fenêtre pour annuler.
if not defined GUSTAVE_SILENCE pause
powershell -NoProfile -Command "`$b='$base'; Get-CimInstance Win32_Process | Where-Object { `$_.ExecutablePath -and `$_.ExecutablePath.StartsWith(`$b) } | ForEach-Object { Stop-Process -Id `$_.ProcessId -Force -ErrorAction SilentlyContinue }; foreach (`$d in 'Programs','Desktop','Startup') { Remove-Item (Join-Path ([Environment]::GetFolderPath(`$d)) 'GUSTAVE.lnk') -ErrorAction SilentlyContinue }; Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\GUSTAVE' -Recurse -ErrorAction SilentlyContinue; Start-Sleep 1"
cd /d "%TEMP%"
start "" /b cmd /c "timeout /t 2 /nobreak >nul & rmdir /s /q ""$base"""
"@, (New-Object Text.UTF8Encoding $false))
$k = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\GUSTAVE'; New-Item -Force $k | Out-Null
foreach ($x in @{ DisplayName = 'GUSTAVE'; DisplayIcon = $icone; Publisher = 'Matthieu Lamotte'; InstallLocation = $base; UninstallString = "`"$retrait`"" }.GetEnumerator()) { Set-ItemProperty $k $x.Key $x.Value }
Dire ''; Dire "C'est installé. GUSTAVE s'ouvre ; la première fois, il télécharge son modèle (1 à 6 Go selon ce PC) et te dit où il en est."
Dire 'Il démarre avec Windows : pour l''éviter, Paramètres › Applications › Démarrage.'
if (-not $env:GUSTAVE_SILENCE) { Start-Process $pythonw "-X utf8 -I -B `"$lanceur`" --fenetre" }
exit 0
