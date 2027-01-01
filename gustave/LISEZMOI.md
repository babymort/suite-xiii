# GUSTAVE pour ordinateur

L'assistant d'OS XIII, préparé pour tourner aussi hors d'OS XIII et se mettre à jour tout seul.

- `poste/xiii/` : son cerveau, copié depuis `babymort/xiii-os` (branche beta) par `outils/assembler.py`. **Ne pas le modifier ici** : corriger dans OS XIII.
- `poste/compat/` : ce qui remplace le bureau d'OS XIII sur Windows, macOS et les autres Linux.
- `poste/miseajour.py`, `poste/signature.py` : recherche, contrôle et installation d'une version.
- `lanceur.py` : démarre la version installée et revient à la précédente si la nouvelle tombe. Jamais remplacé par une mise à jour.
- `poste/miseajour.py` et la boucle de `poste/demarrer.py` : cherchent une version toutes les 20 min en bêta, toutes les 6 h sinon. Rien ne s'installe sans l'accord de la personne, sauf si elle choisit « L'installer toute seule » dans Réglages, Ce PC, Version et mise à jour ; dans ce cas, seulement après dix minutes sans rien demander. Les nouveautés affichées viennent des titres d'envoi d'OS XIII, séparées par « ; » : les écrire pour la personne.
- `version.json` : numéro et nouveautés. `manifeste.json` : liste exacte des fichiers, avec leur empreinte. `manifeste.json.sig` : sa signature.
- `outils/essais.py` : essais, joués sur Windows et Linux avant chaque signature, et sur macOS à part.

Canaux : `beta` pour les machines d'essai, `main` pour le public.
Le modèle de langage (plusieurs Go) n'est pas dans le dépôt.

Application développée par Matthieu Lamotte.
- `README.md` : la page que les gens lisent sur GitHub, avec un bouton par système. Les vues sont dans `images/`.
- `installer/` : `modele.cmd` est la source des deux .cmd, `modele.sh` celle des deux .sh pour Mac et Linux (`outils/installateur.py`). `Installeur.cs` met le même script dans un .exe avec une fenêtre ; `outils/executable.py` le construit sous Windows seulement quand ses sources changent, et la CI l'envoie avec la version signée.
