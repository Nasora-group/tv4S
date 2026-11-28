# TV4S

Lecteur IPTV pour les chaînes **gratuites** : recherche, filtre par pays, favoris et import de votre propre liste M3U.

## Tester en ligne
1. Sur GitHub : **Settings → Pages**.
2. Source : **Deploy from a branch**, branche `main`, dossier `/docs`, puis **Save**.
3. Après une à deux minutes : https://nasora-group.github.io/tv4S/

(GitHub Pages demande un dépôt public avec un compte gratuit.)

## Tester en local
    npm start     # puis http://localhost:8080
    npm test

## Chaînes
La liste est chargée depuis [Free-TV/IPTV](https://github.com/Free-TV/IPTV), qui vise les chaînes diffusées gratuitement.
TV4S écarte en plus quelques noms de bouquets payants et n'héberge aucun flux.
`docs/selection.m3u` ajoute des chaînes du Sénégal et de France reprises d'[iptv-org](https://github.com/iptv-org/iptv), choisies d'après le domaine du flux (la titularité des droits n'est pas vérifiée).
Certaines chaînes sont hors ligne ou limitées à un pays. Dans la version web, les flux `http` et DASH sont masqués.

## Étape suivante
Génération de l'APK Android après validation de la version web.
