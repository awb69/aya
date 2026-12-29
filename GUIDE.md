# Site آية : guide de publication et d’entretien

## 1. Ce que contient le projet

| Dossier ou fichier | Rôle |
|---|---|
| `data/catalog.json` | Les fiches et les auteurs, une entrée par ligne |
| `data/t/*.json` | Un fichier par texte arabe, un vers ou un passage par ligne |
| `ajouts/` | Vos nouveaux mutūn, en simples fichiers texte |
| `src/meta.js` | Disciplines, rangées de l’accueil, relations entre textes, parcours |
| `src/views.js`, `src/app.js`, `src/style.css`, `src/tokens.json` | Pages, fonctions, mise en forme, couleurs des deux thèmes |
| `build.mjs` | Fabrique le site dans `dist/` |
| `.github/workflows/publier.yml` | Publication automatique sur GitHub Pages |
| `mobile/` | L’application Android et iPhone : [`PUBLIER.md`](mobile/PUBLIER.md) explique la mise en magasin, `magasins/` contient la fiche et les images |
| `.github/workflows/android.yml`, `ios.yml` | Fabrication et essai automatiques de l’application |

Le site est entièrement statique : pas de serveur, pas de base de données, pas de compte. Il faut Node.js 20 ou plus récent pour le reconstruire, rien pour le consulter.

```
npm ci
node build.mjs static
npx http-server dist -p 8080
```

## 2. Mettre le site en ligne

### Le plus rapide, sans rien installer
1. Ouvrez https://app.netlify.com/drop (ou https://cloudflare.com/drop).
2. Déposez-y `aya-site.zip` tel quel, sans le décompresser.
3. Créez un compte ou connectez-vous pour garder le site : sans cela, il est effacé au bout d’une heure.
4. Notez l’adresse obtenue, par exemple `https://votre-nom.netlify.app/`.

Pour mettre le site à jour plus tard, déposez la nouvelle archive sur la page du projet.

### Recommandé pour durer : GitHub Pages
1. Créez un dépôt et envoyez-y le contenu de l’archive source.
2. Dans **Settings > Pages**, choisissez **GitHub Actions** comme source.
3. Chaque envoi sur la branche `main` reconstruit et publie le site, avec les adresses canoniques et le fichier `sitemap.xml`.

Ailleurs, pour obtenir le même résultat, indiquez l’adresse finale au moment de construire :
`BASE_URL=https://votre-adresse/ node build.mjs static`

## 3. L’afficher dans Google Sites

1. Ouvrez votre site sur sites.google.com.
2. Dans l’onglet **Pages**, cliquez sur **Ajouter**, puis sur **Intégration de la page entière**.
3. Donnez un nom à la page, puis **Ajouter une intégration** et collez l’adresse du site publié.
4. Cliquez sur **Publier**.

Pour un simple encart dans une page existante : **Insérer > Intégrer > Par URL**.

### Ce que Google Sites fait, et ce qu’il ne fait pas

| Besoin | Google Sites seul | Avec ce site intégré |
|---|---|---|
| Pages, menu, sous-pages, thème | Oui | Oui |
| Domaine personnalisé | Oui, pour la page Google | Oui, chez l’hébergeur |
| Bouton clair ou sombre | Non décrit dans l’aide de Google | Oui |
| Recherche instantanée avec filtres | Non | Oui |
| Favoris, progression, révision, quiz | Non | Oui |
| Mise à jour par programme | Non : l’API ne couvre que l’ancienne version de Google Sites | Oui, par le dépôt |

Trois limites de l’intégration à connaître :
- l’adresse affichée par le navigateur reste celle de Google Sites. Pour partager un passage précis, utilisez l’icône « Ouvrir en pleine page », en haut à droite ;
- les moteurs de recherche indexent le site chez son hébergeur, pas à travers le cadre ;
- certains navigateurs, Safari surtout, isolent ou effacent la mémoire d’un site affiché dans un cadre. Pour suivre sa progression sur la durée, mieux vaut ouvrir l’adresse directe et exporter ses données de temps en temps.

## 4. Ajouter un matn

1. Copiez `ajouts/_modele.txt` sous un nouveau nom, par exemple `ajouts/nazm-exemple.txt`.
2. Remplissez les champs. La source est obligatoire dès qu’un texte est fourni.
3. Sous la ligne `===`, collez le texte : `#` pour un chapitre, `##` pour une section, un vers par ligne avec `...` entre les deux hémistiches, un paragraphe de prose par ligne.
4. Relancez `node build.mjs static`. Si quelque chose manque, la construction s’arrête et dit quoi corriger.

Le texte apparaît alors partout : bibliothèque, recherche, fiche de l’auteur, statistiques, quiz, mémorisation et la rangée « Ajoutés récemment » de l’accueil, qui apparaît dès le premier ajout.

Avant d’ajouter un texte, vérifiez trois points : l’attribution à l’auteur, la conformité à l’édition citée, et le droit de reproduire cette édition.

## 5. Corriger

- **Une fiche** : cherchez l’identifiant du texte dans `data/catalog.json` et modifiez sa ligne.
- **Un vers** : ouvrez `data/t/identifiant.json` et corrigez la ligne. Un vers s’écrit `["premier hémistiche", "second hémistiche"]`.
- **Une traduction** : ouvrez `data/fr/identifiant.txt`. Chaque ligne s’écrit `numéro|traduction`, une par vers ou par passage. Pour traduire un texte de plus, ajoutez un fichier du même modèle : le bouton « Traduire » apparaît alors, à condition que le texte ait des voyelles. Si une ligne manque, la construction s’arrête et l’indique.
- **Un parcours, une rangée de l’accueil** : modifiez `src/meta.js`. Les titres courts imprimés sur les couvertures y sont aussi (`WALL`).
- **Les motifs des disciplines et le grain du papier** : fichiers de `src/motifs/`. Un motif porte le nom de sa discipline, par exemple `m-hadith.svg`.
- **Les textes du jour** : modifiez la liste `UNE` dans `src/views.js`. Un texte différent passe en tête chaque jour.
- **Une couleur** : modifiez `src/tokens.json`, qui contient les deux thèmes.
- **Le nom du site** : modifiez la première constante de `src/meta.js`. L’icône et l’image de partage sont dans `src/images/`. La police `src/polices/nom.woff2` ne contient que les lettres de « آية » : elle est ignorée si le nom change.
- **À ne pas modifier** : la clé `khizana` dans `src/app.js`, `src/sw.js` et `build.mjs`. C’est l’ancien nom, gardé exprès pour que personne ne perde sa progression.

Ajouter ou retirer un vers décale la position des marque-pages et des blocs déjà appris dans ce texte par les lecteurs.

## 6. Entretien conseillé

- Chaque mois : ouvrir quelques liens au hasard vers Shamela et vers les ressources audio.
- Chaque trimestre : `npm outdated`. Les seules dépendances sont esbuild et les polices, utilisées à la construction.
- Le dépôt GitHub sert de sauvegarde : chaque modification y reste retrouvable.

L’application contient une copie complète du site. Après une correction, le site se met à jour en quelques minutes. L’application, elle, demande une nouvelle version dans chaque magasin.

## 7. Grandir

La structure tient pour plusieurs milliers de fiches : chaque texte est un fichier séparé, chargé seulement à l’ouverture. La recherche dans tous les textes télécharge aujourd’hui environ 11 Mo la première fois. Au-delà de quatre ou cinq cents textes, il faudra un index préparé à l’avance. Vers deux ou trois mille fiches, le catalogue (50 Ko compressés pour 207 fiches) devra être découpé par discipline.

## 8. Traductions

Le bouton « Traduire » ne s’affiche que pour les 41 textes qui ont des voyelles. Sept textes sont traduits d’avance, dans `data/fr/`. Dans la version Claude, les autres sont traduits par Claude à la demande. Le site public et l’application n’ont pas accès à Claude : le bouton n’y apparaît que pour les textes traduits d’avance.

Ces traductions sont faites par une intelligence artificielle. Faites-les relire avant de vous en servir pour enseigner.

## 9. Droits

- Les textes vocalisés de la collection « Mutūn ṭālib al-ʿilm » suivent l’édition de ʿAbd al-Muḥsin al-Qāsim, dont le site porte la mention « tous droits réservés ». Demandez son accord avant tout usage commercial et avant de publier l’application : Apple fait déclarer que vous avez les droits sur les contenus.
- Le corpus OpenITI est destiné à un usage non commercial, avec mention de la source.
- As-Saʿdī (m. 1376 H) et al-Ḥakamī (m. 1377 H) sont récents : faites confirmer leur situation par un juriste.
- Les polices Amiri, Scheherazade New, Noto Naskh Arabic, Reem Kufi, Aref Ruqaa et Ysabeau sont sous licence libre SIL OFL.
