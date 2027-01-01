# GUSTAVE

Un assistant qui vit sur ton ordinateur. Il répond en français, sans connexion ni abonnement grâce à un modèle installé chez toi, et confie les demandes difficiles à Claude, Gemini ou ChatGPT quand tu lui relies tes comptes.

<p>
<a href="https://github.com/babymort/suite-xiii/raw/beta/gustave/installer/Installer-GUSTAVE-beta.exe"><img src="images/bouton-windows.svg" alt="Windows, télécharger l'installateur" height="60"></a>
<a href="#mac"><img src="images/bouton-mac.svg" alt="Mac, copier une ligne" height="60"></a>
<a href="#linux"><img src="images/bouton-linux.svg" alt="Linux, copier une ligne" height="60"></a>
<a href="https://github.com/babymort/suite-xiii/raw/beta/gustave/telephone/GUSTAVE.apk"><img src="images/bouton-android.svg" alt="Android, télécharger l'application" height="60"></a>
</p>

![Une page web demandée en une phrase : la réponse, le fichier à télécharger, et la page ouverte à côté](images/conversation.webp)

GUSTAVE est en bêta. Il change souvent, et chaque version est signée avant d'arriver chez toi.

## Installer

Il faut 3 Go libres pour GUSTAVE, puis 1 à 25 Go pour le modèle que tu choisis. 4 Go de mémoire suffisent au plus petit. Aucun mot de passe d'administrateur n'est demandé : tout va dans ton dossier personnel.

### Windows

1. [Télécharge l'installateur](https://github.com/babymort/suite-xiii/raw/beta/gustave/installer/Installer-GUSTAVE-beta.exe) et ouvre-le.
2. Windows affiche « Windows a protégé votre ordinateur », car le fichier n'a pas de certificat payant. Clique sur **Informations complémentaires**, puis **Exécuter quand même**.
3. Choisis où le ranger et où mettre les modèles, puis **Installer**.
4. GUSTAVE s'ouvre et télécharge son modèle. Une icône est posée sur le bureau.

Windows 10 ou 11, 64 bits.

### Mac

1. Ouvre **Terminal** : `Cmd + Espace`, tape `Terminal`, puis `Entrée`.
2. Colle cette ligne, puis `Entrée` :

```sh
curl -fsSL https://raw.githubusercontent.com/babymort/suite-xiii/beta/gustave/installer/Installer-GUSTAVE-beta.sh | sh
```

3. GUSTAVE s'ouvre. Il est aussi dans le dossier **Applications** de ton dossier personnel.

Puce Apple ou Intel. Un bouton de téléchargement serait bloqué par macOS, faute de compte de développeur Apple : la ligne passe sans réglage de sécurité à changer.

### Linux

Même ligne, dans un terminal :

```sh
curl -fsSL https://raw.githubusercontent.com/babymort/suite-xiii/beta/gustave/installer/Installer-GUSTAVE-beta.sh | sh
```

GUSTAVE arrive dans le menu des applications. PC 64 bits ou ARM 64 bits, Raspberry Pi 4 et 5 compris avec le plus petit modèle. Chromium, Chrome, Edge ou Brave lui donnent sa propre fenêtre ; sans eux, il s'ouvre dans ton navigateur.

Sur [OS XIII](https://github.com/babymort/xiii-os), il est déjà là.

### Android

1. Installe d'abord GUSTAVE sur ton ordinateur.
2. Sur le téléphone, [télécharge l'application](https://github.com/babymort/suite-xiii/raw/beta/gustave/telephone/GUSTAVE.apk) et accepte son installation.
3. Sur l'ordinateur : **Réglages › Appareils › Téléphone**. Vise le code affiché avec le téléphone.

Le téléphone parle à ton ordinateur de n'importe où. L'échange passe par un relais public qui ne voit que du texte chiffré. L'ordinateur doit être allumé.

### Le retirer

| Système | Comment |
|---|---|
| Windows | Paramètres › Applications › GUSTAVE › Désinstaller |
| Mac | `sh "$HOME/Library/Application Support/GUSTAVE/retirer.sh"` |
| Linux | `sh ~/.local/share/gustave-poste/retirer.sh` |

Tes documents, tes conversations et tes compétences restent.

## Ce qu'il fait

**Répondre, même hors ligne.** 55 modèles à parcourir, du plus léger (1,3 Go) au plus capable. GUSTAVE mesure ton PC, conseille celui qui lui va et prend le meilleur modèle installé selon la demande.

![La page Parcourir les modèles](images/modeles.webp)

**Travailler avec tes autres IA.** Tu relies Claude, ChatGPT, Gemini, Copilot ou Grok avec ton compte habituel, sans clé ni crédits en plus de ton abonnement. Tu ranges l'ordre des priorités, tu fixes une limite à chacune, et la suivante prend le relais quand l'une est à sec.

**Mener un projet.** Il pose ses questions, écrit une feuille de route à cases, confie chaque étape à l'IA qui la fait le mieux et montre ce qui change dans les fichiers. Après une étape visible, il photographie son travail sur ordinateur et sur téléphone, le regarde et se corrige.

![Un projet et sa feuille de route](images/projet.webp)

**Lire et rendre des fichiers.** PDF, Word, Excel, PowerPoint, photo, vidéo, archive, modèle 3D : il lit ce que tu joins. Ce qu'il crée arrive dans la conversation, avec un bouton pour voir et un pour télécharger.

**Parler.** Une conversation à voix haute, en plein écran, avec sa voix calculée sur ton ordinateur.

![La conversation à voix haute](images/voix.webp)

**Se servir des sites où tu es connecté.** Mails, agenda, réseaux sociaux, Notion, GitHub, Netlify et d'autres, dans un navigateur à lui. Il prépare ; le bouton « Publier », « Envoyer » ou « Supprimer » attend toujours ton accord.

![Les connexions extérieures](images/connexions.webp)

**Tenir toute la maison.** Un gros PC peut répondre pour les petits. Tu installes un modèle dessus à distance, tu lis ses dossiers partagés, tu le réveilles et tu l'éteins. Les lumières et le chauffage passent par Home Assistant.

**Apprendre.** Il retient tes corrections et ce qu'il a vérifié, et tu peux lire ou effacer chaque leçon. Une boutique de 4 666 compétences publiées sur GitHub sous licence libre se cherche sans connexion.

## Ce qui change selon le système

| | Windows | Mac | Linux | OS XIII |
|---|:-:|:-:|:-:|:-:|
| Conversations, projets, fichiers, autres IA | oui | oui | oui | oui |
| Modèle installé sur l'ordinateur | oui | oui | oui | oui |
| Voix et dictée | oui | oui | oui | oui |
| Images créées sur l'ordinateur | oui | puce Apple | PC seulement | oui |
| Fenêtre rapide `Ctrl + Alt + G`, île en haut de l'écran | oui | pas encore | pas encore | oui |
| Répondre à « Gustave » sans toucher au clavier | oui | pas encore | pas encore | oui |
| Regarder l'écran quand tu le demandes | oui | pas encore | pas encore | oui |

Les versions Mac et Linux sont neuves. Elles sont installées, démarrées et retirées à chaque envoi sur les machines d'essai de GitHub, pas encore utilisées tous les jours par quelqu'un.

## Tes données

- Tes conversations, ta mémoire et tes fichiers restent sur ton ordinateur. Rien ne part vers un serveur de GUSTAVE : il n'y en a pas.
- Une demande confiée à Claude, Gemini ou une autre IA part chez elle, comme si tu l'écrivais sur son site. Sous chaque réponse, son nom est écrit. Tu peux n'en relier aucune.
- Tes mots de passe ne passent jamais par GUSTAVE. Tu te connectes toi-même, dans une fenêtre où il n'est pas branché.
- Il demande avant de supprimer, d'envoyer, de publier ou d'installer. Tu peux le mettre en lecture seule et lui interdire des dossiers.
- Ce qui est écrit dans une page web, un mail ou un fichier est lu comme un texte, jamais comme un ordre.
- Une version mal signée est refusée. Une version qui ne démarre pas chez toi laisse la place à la précédente.

## Questions courantes

**C'est lent.** Ouvre **Réglages › Modèle et vitesse › Vitesse et mémoire** et laisse-le se régler pour ton PC, trois à quinze minutes. Sinon, prends un modèle plus léger, ou relie un PC plus puissant de la maison.

**L'installation dit « pas de connexion ».** Relance-la : elle reprend là où elle s'est arrêtée.

**Il répond à côté.** Dis-lui ce qui n'allait pas : il le retient. Pour une demande difficile, touche **Réflexion** sous la zone de texte et choisis **Fort**.

**Il ne veut pas faire quelque chose.** GUSTAVE refuse les images de nu, celles qui montrent une vraie personne et ce qui sert à blesser quelqu'un ou à entrer chez lui. Ces limites ne se règlent pas.

## Pour qui regarde le code

Ce dossier est préparé à partir d'[OS XIII](https://github.com/babymort/xiii-os), où vit le cerveau de GUSTAVE.

| Dossier | Contenu |
|---|---|
| `poste/xiii/`, `poste/partage/` | Le cerveau et la page, copiés par `outils/assembler.py`. Une correction se fait dans OS XIII, jamais ici. |
| `poste/compat/` | Ce qui remplace le bureau d'OS XIII sur Windows, Mac et Linux. |
| `poste/miseajour.py`, `poste/signature.py` | Recherche, contrôle et installation d'une version. |
| `lanceur.py` | Démarre la version installée, revient à la précédente si elle tombe. |
| `installer/` | `modele.cmd` et `modele.sh` sont les sources. `outils/installateur.py` écrit les installateurs. |
| `telephone/` | L'application Android et la page pour iPhone. |
| `outils/essais*.py` | Les essais. Aucune version n'est signée tant qu'ils ratent sur Windows ou Linux ; ils passent aussi sur Mac. |

Les détails sont dans [LISEZMOI.md](LISEZMOI.md). Ce que GUSTAVE emprunte à d'autres projets, et sous quelle licence, est dans [LICENCES.md](https://github.com/babymort/xiii-os/blob/beta/LICENCES.md) d'OS XIII.

Application développée par Matthieu Lamotte. Sa licence n'est pas encore choisie : pour réutiliser le code, demande-lui.
