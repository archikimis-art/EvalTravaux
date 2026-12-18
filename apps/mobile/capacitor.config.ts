import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Coque WebView : l'application affiche le site déjà en ligne.
 * Formulaires, espace admin et API restent ceux du serveur.
 * Une URL absente de allowNavigation s'ouvre dans le navigateur du téléphone.
 */
const config: CapacitorConfig = {
  appId: 'fr.evaltravaux.app',
  appName: 'EvalTravaux',
  webDir: 'www',
  server: {
    url: 'https://www.evaltravaux.fr',
    cleartext: false,
    allowNavigation: [
      'evaltravaux.fr',
      '*.evaltravaux.fr',
      'evaltravaux-api.onrender.com',
    ],
    errorPath: 'index.html',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
