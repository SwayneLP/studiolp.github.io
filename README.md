# Portfolio — mode d’emploi
Ouvrir index.html dans un navigateur. Aucun serveur ni installation nécessaire.

## Police
Copier vos deux fichiers originaux AlteHaasGroteskRegular.ttf et AlteHaasGroteskBold.ttf dans fonts/. Les règles @font-face sont déjà configurées. Vérifier la licence de diffusion web avant publication. Les fichiers de police ne sont pas redistribués dans cette archive.

## Modifier
- index.html : accueil ; remplacer images/hero.svg par votre image (modifier aussi src si extension différente).
- infos.html : CV ; projects.html : index des projets.
- projets/*.html : chaque projet est indépendant, éditable directement. Remplacer les src des images et les textes alternatifs. Les SVG sont des placeholders.
- Galeries : ajouter ou supprimer des médias dans le dossier du projet, puis actualiser l’index comme indiqué ci-dessous.
- css/style.css : couleurs et mise en page, variables au début.
- js/config.js : email (sans mailto), Instagram, LinkedIn, BS Type (URL complètes). Sans ces valeurs, les liens sociaux du header/footer renvoient vers le contact ; BS Type renvoie à BS MONO provisoirement.
- Header et footer : présents dans chaque HTML. La liste de projets est centralisée dans js/project-list.js. Pour ajouter un projet, dupliquer une page projet puis ajouter un seul bloc <a> dans ce fichier.

## Avant publication
Compléter tous les champs entre crochets des pages légales, les coordonnées et liens, vérifier le CV et les crédits. Confirmer hébergeur, messagerie, traitement des journaux, durées de conservation, transferts éventuels, licence des polices et des images. Si clientèle particulière, vérifier médiation et CGV ; si vente en ligne, obligations supplémentaires. Aucun traceur n'est installé par le code ; vérifier ceux de l'hébergeur avant de conclure qu'un bandeau n'est pas nécessaire. Sources : https://entreprendre.service-public.gouv.fr/vosdroits/F37351 et https://www.cnil.fr/ .

## Hébergement
Déposer le contenu du dossier sur un hébergement statique (par exemple GitHub Pages). Tous les liens internes sont relatifs. Activer HTTPS. Aucun déploiement n'a été effectué.

## Version 4
Code HTML, CSS et JS indenté et annoté en français. Favicon : images/favicon.svg (logo fourni). Le footer reste au bas de la fenêtre sur les pages courtes. Les liens externes ouvrent un nouvel onglet ; les liens internes et mailto restent inchangés. LinkedIn reste à renseigner dans config.js.

## Version 5
La liste commune fonctionne en local sans serveur (JavaScript classique, sans fetch). Modifier js/project-list.js pour changer toutes les listes. Le footer utilise une grille de page et une hauteur minimale de 100dvh, sans marge ni arrondi inférieur.

## Version 6 — composants et galeries automatiques
Les instructions de modification des anciennes versions ci-dessus sont remplacées par celles-ci pour les éléments communs et les galeries.
- `components/header.js`, `footer.js`, `work.js` : HTML partagé, modifier une seule fois.
- `js/project-list.js` : liste des projets ; `js/config.js` : coordonnées.
- Dans la liste des projets, cliquer sur Project, Type ou Date pour trier ; cliquer à nouveau inverse l’ordre. L’ordre initial reste celui défini dans `js/project-list.js`.
- Sur ordinateur, survoler un projet affiche un média aléatoire de sa galerie à la place du curseur.
- `js/bento.js` : les médias sont disposés en lignes de hauteurs variables, sans recadrage ; sur mobile, chaque média occupe une ligne.
- Sur mobile, les informations de chaque projet sont disposées en quatre blocs : projet, domaine, description et date.
- Cliquer sur une image ou une vidéo pour l’agrandir ; utiliser les flèches à l’écran ou du clavier pour naviguer, puis cliquer autour du média, sur le bouton de fermeture ou appuyer sur Échap pour revenir à la galerie. Lorsque la réduction des animations est activée, utiliser le bouton en haut de la vidéo pour l’agrandir.
- Déposer les images ou vidéos dans `images/<identifiant-projet>/`. Leur ordre est mélangé à chaque chargement de la page. Les anciens placeholders 1.svg à 4.svg sont ignorés dès qu’un autre média est présent. Éviter ces noms pour de vraies images SVG.
- En local sur Mac, double-cliquer sur `Actualiser les images.command`, puis recharger la page. Si macOS bloque le fichier, ouvrir Terminal et lancer `bash ` suivi du chemin du fichier command (glisser-déposer). Le script utilise le Perl fourni avec macOS.
- Sur GitHub : placer le contenu du dossier à la racine du dépôt, puis Settings > Pages > Source > GitHub Actions. Chaque push sur main ou master régénère l’index et publie le site. Aucun index à modifier à la main. Le workflow n’a pas été exécuté ici.
- Nouveau projet : dupliquer une fiche HTML, changer son contenu et son attribut data-gallery, créer le dossier images du même nom et ajouter une ligne dans project-list.js.
- JavaScript est nécessaire pour les composants et les galeries. Un navigateur statique ne peut pas lire spontanément les dossiers : l’index est généré par le script local ou GitHub Actions.
- Le défilement à la molette est adouci ; le tactile et les préférences de réduction des animations conservent le défilement natif.

## Vidéos dans les galeries

Déposer les fichiers MP4, WebM, MOV ou M4V dans le dossier du projet puis lancer la commande habituelle. MP4 (H.264) est recommandé : MOV et M4V dépendent des codecs et du navigateur. Les vidéos sont silencieuses, en boucle et en lecture automatique, sauf préférence de réduction des animations.

## Médias du hero
Au chargement, le hero affiche une vidéo aléatoire issue des galeries de projets. Les catégories interactives affichent un média aléatoire des projets associés au survol, au clavier ou au toucher ; le dernier média affiché reste visible. Modifier les associations dans `js/hero.js` ; les fichiers disponibles proviennent de l’index des galeries. Les catégories sans projet associé conservent le média affiché. Si la réduction des animations est activée, les vidéos restent en pause et seuls les médias fixes sont proposés pour les catégories.
Les transitions des médias et l’apparition des textes du hero sont désactivées lorsque la réduction des animations est demandée.

## Version 8 — hero et galerie justifiée
Le hero occupe la hauteur de la fenêtre. Il est modifiable dans index.html (texte et chemin de l'image) et dans la section HERO de css/style.css (grille). Sur mobile les informations passent sous le titre.
Les anciennes classes de bento ne sont plus utilisées. Les médias sont mélangés à chaque chargement, puis regroupés par lignes sans recadrage ; leur ordre reste stable au redimensionnement. Sur mobile, ils occupent chacun toute la largeur de la galerie. Modifier ROW_HEIGHT en tête de js/bento.js pour régler la hauteur cible sur ordinateur. La dernière ligne sur ordinateur peut rester incomplète afin d'éviter un agrandissement excessif. Les dimensions sont recalculées au chargement et au redimensionnement. L'actualisation des images et vidéos reste identique à la version 7.
