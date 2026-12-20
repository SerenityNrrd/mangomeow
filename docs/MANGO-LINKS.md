# Mango Links with Zora

Open **Games** in MangoMeow or visit `/games/mango-links`. The game works in English and Filipino. The classroom build includes the same game. No account, lesson pack or timer is required.

## How to play

1. Try the top row of the first board. Slide from the first 2 through 2, 4 and 8. Let go to make 16.
2. Begin each link with two matching neighbors. You can move horizontally, vertically or diagonally. Each next number must equal or double the previous one. Slide back to shorten the link.
3. The game adds the tiles and rounds up to a power of two. The result lands at the end of the chain and falls into any empty space below. Its value is also your score for the move.
4. Earn a mango at 64 and at each higher power of two. Fill the basket with 15 mangoes at 1,048,576. After 8,192 the tiles show exponents. If no pair remains, the game reshuffles automatically without deducting points.

You can also tap individual numbers and choose **Merge**. With a keyboard, Tab to the board, use the arrows to move and press Space or Enter to select. Select the last tile again to merge. Backspace removes one step and Escape clears the selection. **Hint** points out a pair. **Undo** reverses the last move while preserving your best score.

The board, best score and one previous move use local storage under `mm.mango-links.v1`. They are shared by players of that browser profile or app installation on that device. They stay separate from lesson records and do not sync across the web, desktop file or Android app.

## Android

On the website, choose **Download Android APK** below the board. The direct link is [Mango Links 1.0 for testing](/downloads/Mango-Links-1.0-test.apk). The preview build disables debugging and uses the local Android test signing identity. Keep this file versioned and use a dedicated release signing key for a future store release.

The package ID is `net.nrrdy.meow.mangolinks`. It runs separately from the classroom app. Its local WebView loads the game from the app bundle. No network or account permissions are required. Use an updated Android System WebView with support for modern CSS and HTML dialogs. The project sets a minimum of API 26 and targets API 37.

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

For a new test build, increment the version in `mobile/android/mango-links-app/build.gradle` and rebuild. Verify the signature with `apksigner verify` and install it on a test device. Copy the APK to a new versioned filename in `downloads/`. Update the shared filename in `src/games/mango-links/download.ts` and the size on the game page. Run the web build again and verify the downloaded bytes match the tested APK.
