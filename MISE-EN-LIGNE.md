# Mettre le portfolio en ligne

Trois comptes gratuits, à créer par Farid (avec son e-mail) : **GitHub** garde le code, **MongoDB Atlas** garde le contenu, **Render** fait tourner le site.
Ne mettez jamais les mots de passe dans un fichier du projet : ils se saisissent seulement dans Render.

## 1. MongoDB Atlas : la base de données

1. Créez un compte sur https://www.mongodb.com/atlas puis un cluster **Free**, dans une région proche de Francfort.
2. Créez un utilisateur de base de données, avec un mot de passe long fait de lettres et de chiffres seulement (les symboles cassent l'adresse).
3. Dans **Network Access**, ajoutez `0.0.0.0/0` pour que Render puisse se connecter. La base est alors protégée par son seul mot de passe.
   Plus strict : après l'étape 3, remplacez cette ligne par les adresses « Outbound » affichées par Render.
4. **Connect > Drivers** : copiez l'adresse `mongodb+srv://...` et remplacez `<db_password>` par le mot de passe de l'utilisateur.

## 2. GitHub : le code

> Déjà fait : https://github.com/errouhfarid10-dev/portfolio. Passez à l'étape 3. Les lignes ci-dessous servent seulement à envoyer les fichiers à la main.

1. Double-cliquez sur `PREPARER-ENVOI.bat`. Le dossier `a-envoyer-sur-github` est créé.
2. Sur https://github.com, créez un dépôt **Private** nommé `portfolio-farid-errouh`, sans rien ajouter dedans.
3. Cliquez sur **uploading an existing file**, puis glissez **tout le contenu** du dossier `a-envoyer-sur-github` (pas le dossier lui-même). Validez avec **Commit changes**.
4. Vérifiez que `render.yaml` et `package.json` sont visibles à la racine du dépôt.

## 3. Render : le site

1. Créez un compte sur https://render.com avec le compte GitHub.
2. **New > Blueprint**, puis choisissez le dépôt.
3. Render demande `MONGODB_URI` : collez l'adresse copiée à l'étape 1.
   Le mot de passe de la page `/admin` est créé par Render : lisez-le dans **Environment**, ligne `ADMIN_PASSWORD`.
4. Lancez. Quand le service est « Live », son adresse `https://....onrender.com` est affichée.

## 4. Vérifier

1. Ouvrez l'adresse du site, en français et en anglais.
2. Ouvrez `/admin`, entrez le mot de passe : l'état doit afficher **MongoDB : connecté**.
3. Téléchargez l'Excel, changez un mot, renvoyez-le : le site doit changer.
4. Dans Render, faites **Manual Deploy > Restart service** : votre changement doit rester. S'il disparaît, la base n'est pas bien reliée.

## Ensuite

- **Changer le contenu :** page `/admin` du site en ligne, avec l'Excel. L'Excel de ce PC et celui du site sont séparés : partez toujours de celui téléchargé depuis le site.
- **Changer le code ou la photo :** refaites l'étape 2 (envoi des fichiers) ; Render reconstruit le site tout seul.
  Si l'Excel envoyé sur GitHub a changé, c'est lui qui remplace le contenu en ligne.
- **Limite de l'offre gratuite :** sans visite pendant 15 minutes, le site s'endort ; la visite suivante attend environ une minute. Pendant ce sommeil, il demande aussi aux moteurs de recherche de ne pas l'indexer. Une offre payante de Render supprime ces deux limites.
- **Adresse personnelle :** un nom de domaine s'ajoute dans Render, **Settings > Custom Domains**. Ajoutez alors la variable `SITE_URL` avec l'adresse complète.
