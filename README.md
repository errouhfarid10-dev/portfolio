# Portfolio de Farid Errouh

**Voir le site : https://errouhfarid10-dev.github.io/portfolio/**

## Changer le contenu (sans rien installer)

1. [Téléchargez l'Excel](https://errouhfarid10-dev.github.io/portfolio/portfolio.xlsx).
2. Remplissez-le, enregistrez et fermez-le. Ne renommez ni les onglets, ni les titres de la ligne verte.
3. [Ouvrez la page d'envoi](https://github.com/errouhfarid10-dev/portfolio/upload/main/data), glissez l'Excel dans le cadre, puis cliquez sur **Commit changes**.

Le site change tout seul après quelques minutes. Le nom du fichier n'a pas d'importance : le dernier Excel envoyé est utilisé.
Tout ce que contient l'Excel est public.

**Revenir au contenu d'origine :** [ouvrez cette page](https://github.com/errouhfarid10-dev/portfolio/actions/workflows/reinitialiser.yml), cliquez sur **Run workflow**, puis encore sur **Run workflow**.

**Le site n'a pas changé ?** Regardez [les derniers envois](https://github.com/errouhfarid10-dev/portfolio/actions). Une croix rouge veut dire que l'Excel n'a pas été accepté ; le site garde alors son ancien contenu.

**Changer la photo :** [envoyez l'image ici](https://github.com/errouhfarid10-dev/portfolio/upload/main/client/public), puis écrivez son nom dans l'Excel, onglet Profil, ligne `photo` (par exemple `/ma-photo.jpg`).

Ces étapes sont aussi sur la page https://errouhfarid10-dev.github.io/portfolio/admin/.

## Voir le site sur ce PC

Double-cliquez sur `DEMARRER.bat`, puis modifiez `data/portfolio.xlsx` : le site local (http://localhost:5050) change à chaque enregistrement. Le site en ligne ne change qu'après un envoi sur GitHub.

## Technique

Pas de base de données : l'Excel est la seule source. React, Motion et Vite pour l'interface (`client/src/`), Node.js et Express pour l'aperçu local (`server/`), GitHub Actions et Pages pour la mise en ligne (`.github/workflows/`).

| Commande | Effet |
| --- | --- |
| `npm start` | lance le site sur ce PC |
| `npm run build` | reconstruit l'interface du site local |
| `npm run online` | fabrique la version en ligne dans `client/dist-online` |
| `npm test` | lance les tests |
| `npm run template` | recrée le classeur d'origine depuis `server/template-data.js` |
