# 🦒 Offer Giraffe — mobile app

The iOS and Android app for [Offer Giraffe](https://offergiraffe.vercel.app). It shows every food, supermarket and bank card deal in Sri Lanka in one place.

It uses the **same Supabase backend** as the website, so:
- New deals from the scraper show up in the app automatically.
- Your account, saved deals and "My cards" are shared between the website and the app.

Built with **Expo SDK 58** (React Native, Expo Router, TypeScript).

## Screens

| Tab / screen | What it does |
|---|---|
| **Home** | Search, restaurant and supermarket tiles, popular bank offers, latest restaurant deals |
| **Stores** | Keells, Cargills, Lanka Sathosa and Glomark, plus the biggest discounts today |
| **Banks** | Every bank card offer, filtered by bank, credit or debit, or "Only my cards" |
| **Saved** | Deals you saved with the heart button (needs an account) |
| **Account** | Log in or out, your name, **My cards**, English or සිංහල |
| Brand page | All of one brand's deals, with aisle chips (supermarkets), sort options and card filters |
| Deal page | Full details, valid cards, promo code (tap to copy), terms, Save, Share, and **Get it on…** (official site) |

## Run it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. In this folder:
   ```bash
   npm install
   npm start
   ```
3. Scan the QR code with the iPhone Camera app or the Expo Go app (Android). Your phone and laptop must be on the same Wi-Fi network. If they aren't, run `npx expo start --tunnel`.

You can also run `npm run web` to try it in a browser.

## Build the Android APK

The APK is built in the cloud with [EAS Build](https://docs.expo.dev/build/introduction/). `eas.json` has two profiles:
- `preview`: an **APK** you can share and install directly.
- `production`: an AAB for Google Play.

One-time setup:

```bash
npx eas-cli@latest login
npx eas-cli@latest init          # links the project to your Expo account
# The public values from .env.local, for the cloud build (.env.local is not uploaded):
npx eas-cli@latest env:create --environment preview --environment production --visibility plaintext --name EXPO_PUBLIC_SUPABASE_URL --value https://<project>.supabase.co
npx eas-cli@latest env:create --environment preview --environment production --visibility plaintext --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value sb_publishable_…
npx eas-cli@latest env:create --environment preview --environment production --visibility plaintext --name EXPO_PUBLIC_SITE_URL --value https://offergiraffe.vercel.app
```

Build:

```bash
npx eas-cli@latest build -p android --profile preview
```

After 10–20 minutes EAS prints a link and a QR code for the `.apk`. Open it on the phone and allow "Install unknown apps" when Android asks.

For every new release, raise `version` and `android.versionCode` in `app.json`, or Android won't install it over the old one.

If a build shows "This build has no server settings", the env variables above are missing.

## Configuration

`.env.local` (git-ignored) holds the **public** values only:

```
EXPO_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
EXPO_PUBLIC_SITE_URL=https://offergiraffe.vercel.app
```

Never put the Supabase service/secret key in the app. Anything in an app can be read by its users. Row level security protects the data.

## How it fits together

```
src/
  app/            screens (Expo Router): (tabs)/, brand/[slug], deal/[id], login
  components/     DealCard, DealGrid, BrandTile, Freshness, ui (Chip, SearchBar, Button…)
  lib/            supabase client, feed (live_offers), store (account, saved, cards), format, t (EN/සිං text)
  shared/         copied from the website's src/lib: types, catalog, filters, categories, i18n
```

- Offers come from the `live_offers` view, read in pages of 1000, the same way as the website's `getFeedData`. Pull down on any list to refresh.
- Saved deals live in `user_bookmarks`, and My cards live in `profiles.my_cards`.
- Plain-http images (Lanka Sathosa) and hosts that refuse hotlinking (Pizza Hut, Domino's, the banks' S3 bucket) go through the website's `/_next/image` proxy.
- If the website's `src/lib/{types,catalog,filters,categories,i18n,diningCategories}.ts` change, copy them into `src/shared/` again.

## Checks

```bash
npm run typecheck
npm run lint
```

## Next steps

- **Push notifications** for new deals. This needs a development build (`eas build --profile development`), because Expo Go no longer supports remote push.
- **Store release** with EAS Build and Submit. Apple Developer costs $99 a year; Google Play costs $25 once.

## License

MIT © 2026 Pubudu Gunawardhana
