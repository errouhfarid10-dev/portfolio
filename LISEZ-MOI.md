# Portfolio de Farid Errouh

## Ouvrir le site

Double-cliquez sur `DEMARRER.bat`. Le site s'ouvre sur http://localhost:5050. Gardez la fenêtre noire ouverte.

## Modifier le contenu

1. Ouvrez `data/portfolio.xlsx`.
2. Changez les cases, ou ajoutez une ligne en bas d'un tableau.
3. Enregistrez (Ctrl + S). Le site se met à jour tout seul.

Le premier onglet du classeur rappelle les règles. Ne renommez ni les onglets, ni les titres de la ligne verte.

La page http://localhost:5050/admin permet aussi de télécharger l'Excel, de l'envoyer et de **réinitialiser** le contenu.
Chaque envoi ou réinitialisation garde l'ancien classeur dans `data/sauvegardes`. Fermez Excel avant de réinitialiser.

Pour changer la photo, mettez l'image dans `client/public`, écrivez son nom dans l'onglet Profil (ligne `photo`), puis lancez `npm run build`.

## Technique

- **M**ongoDB (Mongoose) : garde une copie du classeur et les 20 dernières versions. Facultatif en local.
- **E**xpress : lit l'Excel et le sert au site (`server/`).
- **R**eact, Motion, Vite : l'interface (`client/src/`).
- **N**ode.js : version portable dans `.tools/node`.

| Commande | Effet |
| --- | --- |
| `npm start` | lance le site |
| `npm run build` | reconstruit l'interface après une modification du code |
| `npm test` | vérifie la lecture de l'Excel |
| `npm run template` | recrée le classeur d'origine depuis `server/template-data.js` |

## Mettre en ligne

Suivez [MISE-EN-LIGNE.md](MISE-EN-LIGNE.md).
