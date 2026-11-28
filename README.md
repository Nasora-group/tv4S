# Ndalla TV

Application web de télévision en direct, pensée pour mobile et prête à être emballée en application Android lors de l'étape suivante.

## Première étape : tester sur le Web

L'adresse de test prévue est : https://nasora-group.github.io/tv4S/

Pour la rendre accessible si GitHub Pages n'est pas encore activé : **Settings → Pages → Deploy from a branch → main → /docs → Save**. GitHub publiera ensuite automatiquement le site.

## Fonctionnalités

- Catalogue de chaînes chargé depuis https://iptv-org.github.io/iptv/index.m3u
- Recherche par nom, pays et langue
- Filtres pays et catégories
- Lecteur HLS intégré
- Favoris conservés sur l'appareil
- Interface responsive et installable comme PWA
- Cache hors ligne de l'interface (les flux TV nécessitent Internet)

## Développement local

Le projet est statique : ouvrir `docs/index.html` via un serveur HTTP local. Par exemple :

```bash
npx http-server docs -p 8080
```

Tests du parseur :

```bash
npm test
```

## Source et droits

Le catalogue est fourni par le projet communautaire iptv-org. Ndalla TV n'héberge, ne retransmet et ne garantit aucun flux. Chaque chaîne et son diffuseur restent responsables des droits applicables. Les flux peuvent être indisponibles, géo-restreints ou retirés à tout moment.


## Application Android (APK de test)

Le projet Android est généré avec Capacitor à partir de la même application web située dans `docs/`.

- Ouvrir l'onglet **Actions** du dépôt GitHub.
- Lancer **Build Ndalla TV Android APK** avec **Run workflow**.
- À la fin du workflow, télécharger l'artefact `ndalla-tv-android-debug`.
- Installer `app-debug.apk` sur un appareil Android pour les essais.

Cette APK est une version de test non signée pour publication. Une clé de signature privée et une configuration de signature seront nécessaires avant une distribution officielle sur Google Play.
