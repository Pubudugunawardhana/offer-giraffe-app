<div align="center">

<img src="assets/images/icon.png" alt="Offer Giraffe" width="112" height="112" />

# Offer Giraffe

**Every food deal in Sri Lanka, in one place.**
Restaurant offers, supermarket discounts and bank card deals, updated every hour.

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://docs.expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-backend-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
![Platforms](https://img.shields.io/badge/platforms-Android%20%7C%20iOS-FF9A1A)
[![License: All rights reserved](https://img.shields.io/badge/license-All%20rights%20reserved-E3262F)](LICENSE)

[📥 Download for Android](https://offergiraffe.vercel.app/app) · [🌐 Website](https://offergiraffe.vercel.app) · [📦 Build the APK](#-build-the-android-apk) · [🛠 Run locally](#-run-it-locally)

</div>

---

## 📱 Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" width="190" alt="Home" /><br /><sub><b>Home</b></sub></td>
    <td align="center"><img src="docs/screenshots/stores.png" width="190" alt="Supermarkets" /><br /><sub><b>Supermarkets</b></sub></td>
    <td align="center"><img src="docs/screenshots/brand.png" width="190" alt="Store page" /><br /><sub><b>Store page</b></sub></td>
    <td align="center"><img src="docs/screenshots/banks.png" width="190" alt="Bank offers" /><br /><sub><b>Bank offers</b></sub></td>
    <td align="center"><img src="docs/screenshots/deal.png" width="190" alt="Deal" /><br /><sub><b>Deal</b></sub></td>
  </tr>
</table>

## ✨ Features

| | |
|---|---|
| 🍗 **Restaurants** | KFC, Pizza Hut and Domino's deals, newest first |
| 🛒 **Supermarkets** | Keells, Cargills Food City, Lanka Sathosa and Glomark, with aisle chips (rice & groceries, biscuits, drinks…) and the biggest discounts first |
| 💳 **Bank offers** | Every card offer, filtered by bank, credit or debit, or **only the cards you own** |
| 🔍 **Search** | Find any deal, brand, bank or product from the home screen |
| ❤️ **Saved deals** | Keep the deals you like, synced with the website on any device |
| 🌐 **English & සිංහල** | Switch the language in Account |
| 🌙 **Dark mode** | Follows the phone's setting |
| 📶 **Works offline gracefully** | Clear message and a **Try again** button; fresh deals load when you come back to the app |

## 🧩 How it works

```mermaid
flowchart LR
    S["Official sites<br/>(KFC, Keells, banks…)"] -->|scraper, every hour| DB[("Supabase<br/>live_offers")]
    DB --> W["Website<br/>offergiraffe.vercel.app"]
    DB --> A["📱 This app"]
    W -. image proxy .-> A
```

- The app reads the **same Supabase database** as the website, so new deals appear in both automatically. It has no backend of its own to deploy.
- Accounts, saved deals and "My cards" are shared between the app and the website.
- Some images (plain-http hosts, hosts that block hot-linking) load through the website's `/_next/image` proxy.

## 🛠 Tech stack

- **[Expo SDK 58](https://docs.expo.dev)**: React Native 0.88, React 19 and the React Compiler.
- **[Expo Router](https://docs.expo.dev/router/introduction/)**: file-based screens, tabs and modals.
- **[Supabase](https://supabase.com)**: Postgres data, auth and row level security.
- **expo-sqlite**: keeps the login session on the device.
- **expo-image**, **expo-web-browser**, **expo-clipboard**.
- **EAS Build**: Android APK and AAB builds in the cloud.

## 🚀 Run it locally

**Needs:** Node 20+ and the **Expo Go** app ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) · [iOS](https://apps.apple.com/app/expo-go/id982107779)).

```bash
npm install
npm start          # then scan the QR code with Expo Go (Android) or the Camera app (iPhone)
```

- Your phone and laptop must be on the same Wi-Fi. If they aren't, run `npx expo start --tunnel`.
- To try it in a browser, run `npm run web`.

### Configuration

Create `.env.local`. It is git-ignored and holds **public values only**:

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
EXPO_PUBLIC_SITE_URL=https://offergiraffe.vercel.app
```

> [!CAUTION]
> Never put the Supabase **service / secret key** in the app. Anything shipped in an app can be read by its users. Row level security protects the data.

## 📦 Build the Android APK

Builds run in the cloud with **[EAS Build](https://docs.expo.dev/build/introduction/)**:

| Profile | Output | Use it for |
|---|---|---|
| `preview` | `.apk` | Sharing a link and installing directly |
| `production` | `.aab` | Google Play |

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

After about 10–20 minutes EAS gives a download link and a QR code. On the phone, open the `.apk` and allow **Install unknown apps**.

<details>
<summary><b>First-time setup for a new Expo account</b></summary>

`.env.local` is not uploaded, so the cloud build needs the same public values as EAS environment variables:

```bash
npx eas-cli@latest init
npx eas-cli@latest env:create --environment preview --environment production --visibility plaintext --name EXPO_PUBLIC_SUPABASE_URL --value https://<project>.supabase.co
npx eas-cli@latest env:create --environment preview --environment production --visibility plaintext --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value sb_publishable_…
npx eas-cli@latest env:create --environment preview --environment production --visibility plaintext --name EXPO_PUBLIC_SITE_URL --value https://offergiraffe.vercel.app
```

If an installed build says *"This build has no server settings"*, these variables are missing.

</details>

> [!IMPORTANT]
> For every new release, raise `version` and `android.versionCode` in `app.json`. Otherwise Android won't install the update over the old version.

## 🚢 Releasing a new version

Users download the app from **[offergiraffe.vercel.app/app](https://offergiraffe.vercel.app/app)**. That page links to the newest release in the public **[offer-giraffe-releases](https://github.com/Pubudugunawardhana/offer-giraffe-releases)** repo, so the website never needs to change.

1. Raise `version` and `android.versionCode` in `app.json`, then commit.
2. `npx eas-cli@latest build -p android --profile preview`, then download the `.apk` from the link it prints.
3. Rename the file to **`offer-giraffe.apk`**. The name must stay the same, because the website's "latest" link depends on it. Then publish it:
   ```bash
   gh release create v1.1.0 offer-giraffe.apk -R Pubudugunawardhana/offer-giraffe-releases --title "Offer Giraffe 1.1.0" --notes "What's new…"
   ```
4. Tag the same commit here as well: `git tag v1.1.0 && git push origin v1.1.0`.

## 🗂 Project structure

```text
src/
├── app/                 # Screens (Expo Router)
│   ├── (tabs)/          #   Home · Stores · Banks · Saved · Account
│   ├── brand/[slug].tsx #   One brand's deals: aisles, sort, card filters
│   ├── deal/[id].tsx    #   Deal details, promo code, share, "Get it on…"
│   └── login.tsx        #   Log in · create account · reset password
├── components/          # DealCard, DealGrid, BrandTile, Freshness, ui (Chip, Button, ErrorNotice…)
├── lib/                 # Supabase client, deal feed, account store, formatting, EN/සිං text
└── shared/              # Copied from the website's src/lib: types, catalog, filters, categories
```

> [!NOTE]
> If the website's `src/lib/{types,catalog,filters,categories,i18n,diningCategories}.ts` change, copy them into `src/shared/` again.

## ✅ Checks

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

## 🗺 Roadmap

- [x] Android APK (EAS Build)
- [ ] 🔔 Push notifications for new deals (needs a development build)
- [ ] 🍎 iOS release through TestFlight / App Store (needs an Apple Developer account)
- [ ] ▶️ Google Play release

## 📄 License

© 2026 Pubudu Gunawardhana. All rights reserved. See [LICENSE](LICENSE).
