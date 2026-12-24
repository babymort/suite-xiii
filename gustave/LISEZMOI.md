# GUSTAVE pour ordinateur

L'assistant d'OS XIII, préparé pour tourner aussi hors d'OS XIII et se mettre à jour tout seul.

- `poste/xiii/` : son cerveau, copié depuis `babymort/xiii-os` (branche beta) par `outils/assembler.py`. **Ne pas le modifier ici** : corriger dans OS XIII.
- `poste/compat/` : ce qui remplace le bureau d'OS XIII sur Windows, macOS et les autres Linux.
- `poste/miseajour.py`, `poste/signature.py` : recherche, contrôle et installation d'une version.
- `lanceur.py` : démarre la version installée et revient à la précédente si la nouvelle tombe. Jamais remplacé par une mise à jour.
- `version.json` : numéro et nouveautés. `manifeste.json` : liste exacte des fichiers, avec leur empreinte. `manifeste.json.sig` : sa signature.
- `outils/essais.py` : essais, joués sur Windows et Linux avant chaque signature, et sur macOS à part.

Canaux : `beta` pour les machines d'essai, `main` pour le public.
Le modèle de langage (plusieurs Go) n'est pas dans le dépôt.

Application développée par Matthieu Lamotte.
