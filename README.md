# calorie-tracker

Free calorie tracker with a barcode scanner. It runs on your phone as an installable web app (PWA), so it
works on both iPhone and Android with no app store needed.

- **Barcode scanner**: scan a product with your phone camera to look it up in [Open Food Facts](https://world.openfoodfacts.org).
- **Full nutrients**: energy, fat, saturates, carbs, sugars, fibre, protein, salt, plus every vitamin and mineral
  on the label, with % of your daily target.
- **Diary**: breakfast, lunch, dinner and snacks for each day, with a calorie ring and macro bars.
- **Welcome setup**: the first time you open the app it asks your name, goal and a few details, then shows your
  personal plan ("Nice goal, Josh! We'll help you get there.") and sets your daily goals.
- **Goals**: choose an aim (lose weight, lose fat & build muscle, stay the same, or gain weight), log your weight
  in kg, stones & pounds or pounds, and see your maintenance calories and a daily target. Maintenance starts from
  the Mifflin-St Jeor formula; after two weeks of weigh-ins and food logging it is worked out from your own data.
- **Trend weight**: a smoothed weight that ignores day-to-day swings from water and food, with your rate of
  change over the last four weeks.
- **Time to goal**: set a goal weight (for example 75 kg) and see roughly how many weeks it will take, both at
  your planned pace and at the rate you're actually going.
- **Energy balance**: daily bars showing your surplus or deficit against what you burned, or against your target,
  over a week, a month or three months.
- **Light and dark mode**: tap the sun/moon button at the top, or pick System, Light or Dark in Settings.
- **Search**:
  - about 2,900 everyday UK foods from McCance and Widdowson's
    [Composition of Foods Integrated Dataset](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid)
    (CoFID), built into the app so it works offline with no limits;
  - packaged products from Open Food Facts (its search is often overloaded, so it can be unavailable), with a
    vegetarian/vegan filter;
  - on request, US foods from [USDA FoodData Central](https://fdc.nal.usda.gov). USDA's shared demo key only allows
    a few searches an hour; paste a free personal key from
    [fdc.nal.usda.gov/api-key-signup](https://fdc.nal.usda.gov/api-key-signup) into **Settings** for 1,000 an hour.
- **Vegan/vegetarian badges** on packaged products, from the pack's labels or Open Food Facts' check of the
  ingredients list.
- **Recent foods and your own foods**: add a product that isn't in the database by copying its label.
  It's remembered by barcode the next time you scan it.
- **Private and offline**: your diary is stored only on your phone. Use **Settings → Export backup** to keep a copy.
- **Accounts and sync (optional)**: sign in to your own server to keep the same diary on the app and the website.
  Diaries are end-to-end encrypted, so the server owner can't read them.
  See [server/README.md](server/README.md) to set one up on a Linux box with Tailscale.

## Put it on your phone

The app is published to GitHub Pages by the workflow in `.github/workflows/deploy.yml` every time `main` is pushed.

1. One-time setup: on GitHub open **Settings → Pages**, and under **Build and deployment → Source** choose
   **GitHub Actions**.
2. Push to `main` (or run the workflow from the **Actions** tab). When it finishes, the app is live at
   **https://superjosh800.github.io/calorie-tracker/**.
3. Open that link on your phone and install it:
   - **iPhone (Safari)**: tap **Share** → **Add to Home Screen**.
   - **Android (Chrome)**: tap **⋮** → **Install app** (or **Add to Home screen**).
4. Open it from the new home screen icon and allow camera access the first time you scan.

Updates are picked up automatically the next time you open the app after a push.

### Android app (APK)

The same workflow also builds an Android app with [Capacitor](https://capacitorjs.com) (the `android/` folder).
Every push publishes it as a GitHub Release, so the newest version is always at
**https://github.com/SuperJosh800/calorie-tracker/releases/latest/download/calorie-tracker.apk**.

One-time setup: create a signing key and save it as two repository secrets. Every update must be signed with the
same key or Android refuses to install it over the old app, so keep a copy of the key file somewhere safe.

```sh
keytool -genkeypair -keystore calorie-tracker.keystore -storetype PKCS12 -alias calorie-tracker \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Calorie Tracker"
base64 -w0 calorie-tracker.keystore   # paste the output into the ANDROID_KEYSTORE_BASE64 secret
```

Save the password you chose as `ANDROID_KEYSTORE_PASSWORD`. Without these secrets the APK is still built (download
it from the run's **Artifacts**), but no release is published.

To install, open the download link on your Android phone, open the file, and allow your browser to install
unknown apps when asked. To update, install the newer APK the same way; your diary is kept. Data in the app is
separate from the website, so use **Settings → Export backup** and **Import backup** to move it across.

To build it yourself you need JDK 21 and the Android SDK: `npm run build && npx cap sync android`, then
`cd android && ./gradlew assembleRelease`.

## Develop

```sh
npm install
npm run dev      # http://localhost:5173 (also on your local network)
npm run build    # production build in dist/
```

The camera only works on `https://` pages or `localhost`, so test scanning on the GitHub Pages site
(or any https tunnel) rather than your computer's LAN address.

To update the UK food data, download the CoFID workbook from gov.uk and run
`uv run --with openpyxl scripts/build-cofid.py <workbook.xlsx>`, which rewrites `public/cofid.json`.

Product data © Open Food Facts contributors, available under the Open Database License.
UK food data contains public sector information licensed under the Open Government Licence v3.0
(McCance and Widdowson's Composition of Foods Integrated Dataset 2021).
