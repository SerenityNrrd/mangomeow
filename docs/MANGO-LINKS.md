# MangoMeow Games

Open **Games** in MangoMeow or visit `/games/mango-links`. The game works in English and Filipino. The classroom build includes the same game. No account, lesson pack or timer is required.

## Mango Links with Zora

1. Try the top row of the first board. Slide from the first 2 through 2, 4 and 8. Let go to make 16.
2. Begin each link with two matching neighbors. You can move horizontally, vertically or diagonally. Each next number must equal or double the previous one. Slide back to shorten the link.
3. The game adds the tiles and rounds up to a power of two. The result lands at the end of the chain and falls into any empty space below. Its value is also your score for the move.
4. Earn a mango at 64 and at each higher power of two. Fill the basket with 15 mangoes at 1,048,576. After 8,192 the tiles show exponents. If no pair remains, the game reshuffles automatically without deducting points.

You can also tap individual numbers and choose **Merge**. With a keyboard, Tab to the board, use the arrows to move and press Space or Enter to select. Select the last tile again to merge. Backspace removes one step and Escape clears the selection. **Hint** points out a pair. **Undo** reverses the last move while preserving your best score.

The board, best score and one previous move use local storage under `mm.mango-links.v1`. They are shared by players of that browser profile or app installation on that device. They stay separate from lesson records and do not sync across the web, desktop file or Android app.

## Word Trails with Mango

Choose **Word Trails** under Games or visit `/games/word-trails`. The picture, spoken recording and optional **Show word** clue all refer to the same word. Swipe or tap touching letters once each, including diagonals. Arrow keys move between letters, Enter or Space selects, Backspace undoes and Escape clears. A star marks the next letter when you choose **Hint**.

Six trails contain six pictures each. The first two use a 3×3 board. Later words use a 4×4 board. Every word earns one mango. Play again for different paths. English and Filipino have separate saves under `mm.word-trails.v1.en` and `mm.word-trails.v1.fil`.

## Android

On the website, choose **Download Android APK** below the board. The direct link is [MangoMeow Games 1.1.1 for testing](/downloads/MangoMeow-Games-1.1.1-test.apk). The preview build disables debugging and uses the local Android test signing identity. Keep this file versioned and use a dedicated release signing key for a future store release.

The package ID is `net.nrrdy.meow.mangolinks`. It runs separately from the classroom app. Install it over the previous Mango Links test build to keep its saves. Mango Links opens first and works offline from the installer. The app uses the Internet permission for optional downloads. No account is required.

Choose **Word Trails** and then **Download & play**. Once installed it opens from local storage, including after a restart. **Remove Word Trails download** below its board clears the optional file and keeps progress.

The embedded catalog specifies the expected size and SHA-256 digest of a compressed web module with the game, pictures and both sets of audio. Android fetches it from the fixed MangoMeow HTTPS endpoint only on request. It checks the bytes before an atomic install into private storage and again before loading them in the offline WebView. A future build with a changed pack will offer a fresh download. Use an updated Android System WebView with support for modern CSS and HTML dialogs. The project sets a minimum of API 26 and targets API 37.

**mango-links-release.aar** is the reusable Android library. Copy it into the host app's `app/libs` folder. Add this to the app module's Kotlin Gradle build file.

```kotlin
dependencies {
    implementation(files("libs/mango-links-release.aar"))
}
```

Launch the game from a foreground Activity.

```kotlin
import net.nrrdy.mangolinks.MangoLinksActivity

// Inside the host Activity
playButton.setOnClickListener { MangoLinksActivity.open(this) }
```

The AAR includes the activity declaration, Java entry point, game, fonts, artwork and licenses. Android Back returns to the host app. The host needs no JavaScript bridge or external service.

## Rebuild from the repository

Use Node 24+, JDK 21 and Android SDK 37. Point ANDROID_HOME at the SDK. Install root and mobile dependencies with npm ci in each directory. From the project root, run the following commands.

```sh
npm test
npm run build
cd mobile/android
./gradlew :mango-links:assembleRelease :mango-links-app:assemblePreview
```

Gradle calls Vite for the offline bundle. Find the library in `mobile/android/mango-links/build/outputs/aar/` and the test APK in `mobile/android/mango-links-app/build/outputs/apk/preview/`.

For a new test build, increment the version in `mobile/android/mango-links-app/build.gradle` and rebuild. Verify the signature with `apksigner verify` and install it on a test device. Copy the APK to a new versioned filename in `downloads/`. Update the shared filename in `src/games/mango-links/download.ts` and preserve the old APK link in `server/index.ts`. Copy the matching file from `mobile/android/mango-links/build/generated/gameDownloads/` into `downloads/games/`. Keep prior versions available for older installations. Publish the APK and its matching pack together. Run npm test and the web build again and verify the downloaded bytes match the tested APK.
