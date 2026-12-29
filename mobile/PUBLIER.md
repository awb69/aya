# Mettre l’application آية dans Google Play et l’App Store

L’application se fabrique toute seule sur GitHub à chaque changement du dossier `mobile/`. Vous n’avez besoin ni d’un Mac, ni d’Android Studio.

| | Google Play | App Store |
|---|---|---|
| Compte à créer | [Play Console](https://play.google.com/console/signup), 25 $ une seule fois | [Apple Developer Program](https://developer.apple.com/programs/enroll/), 99 $ par an |
| Essais avant publication | 12 testeurs pendant 14 jours d’affilée, pour un compte personnel récent | Facultatifs, avec TestFlight |
| Fichier à fournir | `aya-google-play-signe.aab` | Envoyé par GitHub |
| Contrôle | Quelques jours | Quelques jours |

Identifiant de l’application dans les deux magasins : `io.github.awb69.aya`. Il ne pourra plus changer après la première publication.

## Avant de commencer

1. **Les droits.** Apple demande de déclarer que vous avez le droit de diffuser le contenu, et les deux magasins retirent une application sur plainte. Vingt-quatre textes suivent l’édition de ʿAbd al-Muḥsin al-Qāsim (« tous droits réservés ») : obtenez son accord d’abord. Les textes d’OpenITI ne permettent pas d’usage commercial : l’application doit rester gratuite et sans publicité.
2. **Le nom.** Une application de Coran nommée « Ayah » existe déjà. Apple interdit de reprendre le nom de l’application d’un autre développeur, dans le nom comme dans l’icône. La fiche propose donc « Āya : mutūn islamiques », et le téléphone affiche « آية » sous l’icône. Un refus reste possible : prévoyez un autre nom.
3. **Votre nom.** Avec un compte personnel, l’App Store affiche votre nom légal comme vendeur.

## Google Play

1. Créez le compte et faites vérifier votre identité.
2. **Créer une application** : nom de la fiche, langue « Français », application, gratuite.
3. **Tests > Test fermé** : créez une version et déposez `aya-google-play-signe.aab`. Acceptez la signature par Google Play.
4. Ajoutez au moins 12 adresses de testeurs. Ils doivent rester inscrits 14 jours d’affilée.
5. Remplissez **Contenu de l’application** avec les réponses ci-dessous, et la **fiche** avec `magasins/fiche-fr.md`, `magasins/google-play/`, l’icône et la bannière.
6. Au bout des 14 jours, demandez l’accès à la production, puis publiez.

| Question | Réponse |
|---|---|
| Règles de confidentialité | https://awb69.github.io/aya/confidentialite/ |
| Publicité | Non |
| Accès à l’application | Tout est accessible sans compte |
| Classification du contenu | Référence ; « non » à chaque question sur la violence, le sexe, les jeux d’argent |
| Public visé | 13 ans et plus |
| Sécurité des données | Aucune donnée collectée ni partagée |
| Application d’actualités, de santé, financière, gouvernementale | Non |

**Pour une mise à jour**, augmentez `versionName` dans `android/app/build.gradle`, puis envoyez le changement. Le numéro interne augmente tout seul. Le fichier doit être signé avec la même clé que la première fois. Pour que GitHub signe lui-même, ajoutez dans **Settings > Secrets and variables > Actions** :
- `ANDROID_CLE_BASE64` : le fichier `aya-envoi.jks` converti en base64 ;
- `ANDROID_CLE_MOT_DE_PASSE` : son mot de passe.

Gardez cette clé à l’abri, hors du dépôt. Si vous la perdez, Google peut en enregistrer une nouvelle.

## App Store

1. Inscrivez-vous au programme Apple Developer. Notez votre **Team ID** (page Membership).
2. Dans App Store Connect, **Apps > +** : iOS, nom de la fiche, langue « Français », identifiant `io.github.awb69.aya` (à créer d’abord dans **Certificates, Identifiers & Profiles > Identifiers**), SKU `aya`.
3. **Utilisateurs et accès > Intégrations > App Store Connect API** : créez une clé d’équipe avec le rôle « Admin » et téléchargez le fichier `.p8`. Il ne se télécharge qu’une fois.
4. Dans GitHub, **Settings > Secrets and variables > Actions**, ajoutez vous-même quatre secrets :
   - `APPLE_EQUIPE` : le Team ID ;
   - `APPLE_CLE_ID` : l’identifiant de la clé ;
   - `APPLE_EMETTEUR_ID` : l’Issuer ID ;
   - `APPLE_CLE_P8` : tout le contenu du fichier `.p8`.
5. Onglet **Actions > Application iPhone et iPad > Run workflow**, cochez « Envoyer à App Store Connect ». La version apparaît dans TestFlight après quelques minutes.
6. Remplissez la fiche avec `magasins/fiche-fr.md`, `magasins/app-store-iphone/` et `magasins/app-store-ipad/`, choisissez la version, puis **Soumettre pour vérification**.

| Question | Réponse |
|---|---|
| Confidentialité de l’app | Données non collectées |
| Classification par âge | « Aucun » partout |
| Chiffrement | Aucun à déclarer |
| Contenu de tiers | Oui, et vous avez les droits nécessaires : à ne cocher que si c’est le cas |
| Statut de commerçant (Union européenne) | Non-commerçant, pour une application gratuite sans revenu |

**Note pour l’équipe de vérification**, à coller telle quelle :

> The app works fully offline: all 196 classical Arabic texts are bundled. It adds native features that the website does not have: spaced-repetition review reminders (local notifications, scheduled only on days when a block is due), the system share sheet for verses, screen kept awake while reading, progress export, and swipe-back navigation. No account is needed and no data is collected. To see a reminder: open a text, tap "Mémoriser", learn a block, then "Mon étude" and "Activer le rappel".

Apple refuse souvent les applications qui ne font que montrer un site. Celle-ci contient les textes et ajoute des fonctions du téléphone, mais un refus reste possible : dans ce cas, envoyez-moi le message reçu.

## Essayer sur un téléphone Android dès maintenant

Sur le téléphone, ouvrez https://github.com/awb69/aya/releases/tag/essai-android, touchez `aya-essai.apk` et autorisez l’installation. Désinstallez cette version d’essai avant d’installer celle du magasin : sa signature est différente. Exportez votre progression avant.

## Fabriquer sur son ordinateur

```
npm ci && npm ci --prefix mobile
node build.mjs app
cd mobile && npx cap sync
npx cap open android      # ou : npx cap open ios, sur un Mac
```
