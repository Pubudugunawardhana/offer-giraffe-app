const { existsSync } = require('node:fs');

/**
 * app.json plus one dynamic bit: Android push (Firebase Cloud Messaging) needs
 * google-services.json from the Firebase console. It's only added when the file is there,
 * so the app still runs in Expo Go / web without it.
 */
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    ...(existsSync('./google-services.json') ? { googleServicesFile: './google-services.json' } : {}),
  },
});
