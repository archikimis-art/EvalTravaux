# EvalTravaux — coque mobile

Cette application est une coque native [Capacitor](https://capacitorjs.com/). Elle ouvre `https://www.evaltravaux.fr` dans une WebView. Ce n’est pas une deuxième base de code : les formulaires, l’admin et l’API restent ceux du site et du serveur.

| | |
| --- | --- |
| Identifiant | `fr.evaltravaux.app` |
| Nom affiché | EvalTravaux |
| URL chargée | `https://www.evaltravaux.fr` |
| HTTP clair | interdit (`cleartext: false`, et `usesCleartextTraffic="false"` dans le manifeste Android, y compris avant Android 9) |
| Cible Android | API 36, exigée par la Play Console pour une nouvelle application depuis le 31 août 2026 |

La WebView ne navigue que vers `evaltravaux.fr` (y compris les sous-domaines, dont `www`) et vers l’API `evaltravaux-api.onrender.com`. Tout autre lien s’ouvre dans le navigateur du téléphone. Ce comportement vient de Capacitor (`server.allowNavigation`) : les ressources chargées par la page (images, scripts, `fetch`) ne sont pas des changements de page et continuent de fonctionner.

Le dossier `www/` n’est qu’un repli local. Tant que `server.url` est défini, l’écran affiché est le site en ligne.

## Android

Le projet Android Studio est dans `android/`. Il a été ajouté avec Capacitor 7.6, la dernière version 7, parce que ce dépôt utilise Node.js 20 (`.node-version` et la CI). Capacitor 8 demande Node.js 22 et Capacitor 9 demande Node.js 24 : leurs commandes `cap` refusent de démarrer ici. Le fichier `android/local.properties` (chemin du SDK sur la machine) est ignoré par git : Android Studio le recrée.

### Ouvrir le projet

1. Installer [Android Studio](https://developer.android.com/studio). Il fournit le SDK Android et un JDK 21. La bibliothèque Android de Capacitor se compile en Java 21 : un JDK 17 en ligne de commande ne suffit pas. Dans Android Studio, garder le JDK embarqué (Gradle JDK).
2. À la racine du dépôt : `npm install`.
3. Depuis `apps/mobile` :

```bash
npm run cap:sync
npm run cap:open:android
```

`cap:sync` recopie l’URL et la page de repli dans le projet Android (ces fichiers générés ne sont pas versionnés). On peut ensuite ouvrir le dossier `apps/mobile/android` dans Android Studio (File > Open), ou laisser `cap:open:android` le faire. Au premier lancement, Android Studio télécharge ce qui manque au SDK et écrit `local.properties`. Ne pas committer ce fichier.

Android Gradle Plugin 8.7.2, livré avec Capacitor 7.6, avertit qu’il a été testé jusqu’à l’API 35. Le projet se compile tout de même avec l’API 36. Ne pas redescendre `targetSdkVersion` : depuis le 31 août 2026, la Play Console refuse une nouvelle application en dessous de l’API 36.

### Régénérer le dossier `android/`

Le dossier versionné contient déjà le projet. Ne le recréez que s’il a été supprimé :

```bash
cd apps/mobile
npm run cap:add:android
npm run cap:sync
```

`cap add android` repart du modèle Capacitor (cible API 35, HTTP clair non forcé dans le manifeste). Après une régénération, il faut remettre dans `android/variables.gradle` `compileSdkVersion` et `targetSdkVersion` à 36, et `android:usesCleartextTraffic="false"` sur la balise `<application>` du manifeste. La commande utilise le SDK déjà installé par Android Studio. Aucun chemin de SDK n’est versionné.

### Produire un AAB pour la Play Console

1. Dans Android Studio : **Build > Generate Signed App Bundle / APK**.
2. Choisir **Android App Bundle**.
3. Créer un keystore de signature (ou en sélectionner un existant). Le conserver hors du dépôt : le perdre empêche de mettre à jour l’application. Ne pas committer le `.jks` / `.keystore`.
4. Build variant **release**.

L’AAB est écrit sous `android/app/release/` (dossier ignoré par git). Le déposer ensuite dans la Play Console. Rien n’est publié depuis ce dépôt.

### Encore nécessaire avant Google Play

- Un compte développeur Google Play (Play Console), distinct de ce dépôt.
- La clé de signature (upload key) créée à l’étape ci-dessus. Activer de préférence Play App Signing.
- La fiche Play : icône 512×512, captures d’écran, texte de présentation, politique de confidentialité. L’icône du projet est encore l’icône par défaut de Capacitor : la remplacer par le logo EvalTravaux avant publication.
- Une relecture des règles Play sur les applications WebView. Cette application est la coque officielle du site, pas un clone.

## iOS

La configuration Capacitor (même `appId`, même URL, même liste de navigation) est prête. Le projet Xcode n’est **pas** généré ici et n’est **pas** prêt pour l’App Store : `cap add ios` exige un Mac avec Xcode.

Sur un Mac, dans `apps/mobile` :

```bash
npm install
npm run cap:add:ios
npm run cap:sync
npm run cap:open:ios
```

Il restera ensuite le compte Apple Developer, le certificat de signature, les captures et la fiche App Store Connect.
