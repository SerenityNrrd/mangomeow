# MangoMeow Games

Open **Games** in MangoMeow or visit `/games/mango-links`. All four games work in English and Filipino. The classroom build includes Mango Links. No account, lesson pack or timer is required.

## Mango Links with Zora

1. Try the top row of the first board. Slide from the first 2 through 2, 4 and 8. Let go to make 16.
2. Begin each link with two matching neighbors. You can move horizontally, vertically or diagonally. Each next number must equal or double the previous one. Slide back to shorten the link.
3. The game adds the tiles and rounds up to a power of two. The result lands at the end of the chain and falls into any empty space below. Your move earns the tile’s value up to 2²⁰. Above that, each extra power adds 1,048,576 points to the move.
4. Earn a mango at 64 and at each higher power of two. Each goal brings a victory dance with Zora. A longer chain can earn several mangoes at once. Use the speaker to mute the tune. Reduced motion or Stop motion keeps the reward still. After 8,192 the tiles show exponents. The mix of tiles gets trickier as goals climb. Goals keep doubling beyond 1,048,576, including on old saved boards. If no pair remains, the game reshuffles automatically without deducting points.

You can also tap individual numbers and choose **Merge**. With a keyboard, Tab to the board, use the arrows to move and press Space or Enter to select. Select the last tile again to merge. Backspace removes one step and Escape clears the selection. **Hint** points out a pair. **Undo** reverses the last move while preserving your best score.

The board, best score and one previous move use local storage under `mm.mango-links.v1`. They are shared by players of that browser profile or app installation on that device. They stay separate from lesson records and do not sync across the web, desktop file or Android app.

## Word Trails with Mango

Choose **Word Trails** under Games or visit `/games/word-trails`. The picture, spoken recording and optional **Show word** clue all refer to the same word. Swipe or tap touching letters once each, including diagonals. Arrow keys move between letters, Enter or Space selects, Backspace undoes and Escape clears. A star marks the next letter when you choose **Hint**.

Each word earns a star on its picture. After six words, Mango opens a pop-up book showing the six words in the current language. You can change the music in **How to play** or on the celebration screen. **Hear word** stays available either way. The board grows from 3×3 to 4×4, then to 5×5 on trail seven and 6×6 on trail thirteen. Every word earns one mango. Each trip through the 36 pictures brings a fresh order and new paths, with more misleading letters as you advance. English and Filipino have separate saves under `mm.word-trails.v1.en` and `mm.word-trails.v1.fil`.

## Mango Pairs

Choose **Mango Pairs** under Games or visit `/games/mango-pairs`. Study the pictures and words, then choose **Flip & play**. Tap a card to hear it. Turn over one picture and one word in either order. With a keyboard, use Tab and Enter or Space. Matches stay face up and earn a mango. After a miss, choose another card to try again. **Peek** shows the whole board without costing a turn.

The last picture and word of every round come to life and high-five. The music follows the game’s sound setting. The first four rounds have three pairs each. Later rounds use six, nine and eventually twelve pairs. From round nine the cards start face down, with a chance to study each new board size. Every 36 matches fills a basket and starts a fresh turn count. Round numbers and mangoes keep climbing. The game saves the deck, matches, turns and best result separately under `mm.mango-pairs.v1.en` and `mm.mango-pairs.v1.fil`.

## Mango Pop

Choose **Mango Pop** under Games or visit `/games/mango-pop`. Tap to fire, or hold to aim and release on the board. Move outside the board before release to cancel. You can also use the arrow buttons and **Fire**. With the board focused, use Left and Right to aim, Enter or Space to fire, S to swap and B to toggle Burst. A check on the landing guide signals that the shot will pop a group.

Connect at least three matching symbols. Each pop is worth 10 points and each disconnected bubble drops for 20. A scoring shot earns another 25 points per bounce. Consecutive scoring shots multiply these points up to 5×. Clear ten bubbles to charge a Burst that pops adjacent bubbles of any shape. Clear the board for 150 points and 25 per unused shot. Running out of shots or crossing the dashed line restarts the current level on retry.

A whale celebrates each cleared island with a fountain of bubbles. The award shows the points earned on that island, including unused shots. After the twelve starter levels, the game generates a new island for each level. Gaps get narrower, groups get smaller and the shot allowance gradually drops to 23. Retrying preserves the layout and restores the starting score for the island. The board and score persist across language changes under `mm.mango-pop.v1`. Sound effects use the device's Web Audio API and can be muted. The Android download includes the artwork and works offline.

## Android

On Android or desktop, choose **Download Android 1.15 preview** on a game page. The direct link is [MangoMeow 1.15 preview](/downloads/MangoMeow-1.15-preview.apk). The download section is hidden on iOS and iPadOS. The 1.8 installer remains archived at its original URL. The preview build disables debugging and uses the local Android test signing identity. Keep this file versioned and use a dedicated release signing key for a future store release.

The package ID is `net.nrrdy.meow.mangolinks`. It runs separately from the classroom app. Install it over the previous Games test build to keep its saves and installed games. **Learn** opens first. **Mango Links** works offline from the installer. The app uses the Internet permission for optional downloads and consented progress sync. No account is required.

Choose one or more grades from Pre-K1 through Grade 12. Each lists the available weeks, units and download size. Tap **Change grade** to switch, update or remove a download. The last selected grade opens offline on startup. Progress for this learner stays on this device when changing or removing a grade. Under **My account & sync**, sign in with the same card as the website. Choose **Same child** to add local results to that card. Sign in before switching devices and check the last sync time. Work saved offline uploads when connected with the app open. Games, downloads and study timers stay local. The links under **For grown-ups** open in the phone’s browser. The separate classroom app still handles teacher-to-phone transfers.

**Parent approval in 1.7.** Home learners can request a parent link under **My account & sync** when email is configured. See [approval and recovery](PROGRESS.md#parent-approval-and-recovery).

**Game updates in 1.5.** Install the APK over 1.4 for endless Mango Links. In **All games**, tap **Update** on installed games or **Download & play** for new ones. This keeps existing progress and leaves optional downloads under your control.

**Lesson updates in 1.4.** Learn checks the catalog at launch, when returning to the app, on reconnection and every five minutes while visible. The circular arrow on **Change grade** checks immediately. The dashboard shows the new or edited lesson names and the download size for changed files. Tap **Update** or enable automatic updates on unmetered Wi-Fi in the grade picker. This is off by default and applies to previously saved grades while Learn is open. A new grade always requires an explicit download.

The website publishes a compact index at `/downloads/grades/lessons.json`. Each revision identifies a grade manifest with the unit order, bilingual labels, pack information, lesson types, file lengths and SHA-256 hashes. Only saved grades with a new revision need their detailed manifest checked. The Android app requests missing or changed file numbers in a single POST to `/downloads/grades/changes/<grade>/<revision>`. No learner ID or progress is sent. The displayed transfer size counts the requested content and excludes metadata and network overhead. The app checks file lengths and digests, builds a replacement ZIP locally using the saved files, and swaps it in only after validation. Local storage needs room for both copies during an update. Older 1.3 installations keep their original download path and can upgrade in place.

Open **All games** to see the library. The app reads its saved list immediately, then checks the website on startup, return to the foreground, reconnection and every five minutes while visible. The circular arrow checks manually. Games added after the original two show a **New** badge until first opened. Only the small signed list is checked automatically. Tap **Download & play** for a game, or **Update** to replace an older installed copy. Removing the download leaves its scores intact.

**Celebrations for downloaded games.** Use **Update** in **All games** for the new celebrations in Mango Pop, Mango Pairs and Word Trails. They run offline in the existing 1.5 app. Choose the next game level when ready. Escape or Android Back returns to the cleared board. Stop motion and reduced motion show a still reward.

The website publishes a signed list at `/downloads/games/catalog.json`. The app checks its signature with the public key in the APK, saves newer valid revisions locally, and keeps a built-in fallback. Only the selected pack is fetched from the configured HTTPS site. The app checks its length and SHA-256 digest before replacing a saved copy and again before serving its code to the offline WebView. Both earlier Word Trails copies are supported.

Use an updated Android System WebView with support for modern CSS and HTML dialogs. The project sets a minimum of API 26 and targets API 37.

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

The AAR includes the activity declaration, Java entry point, learner, game, fonts, artwork and licenses. Android Back dismisses dialogs and steps through app history before returning to the host app. The host needs no JavaScript bridge or external service.

## Adding lessons without an Android release

1. Give a new lesson a unique stable skill ID in the appropriate `src/lib/skills*.ts` list. Append it in teaching order, reuse a supported engine and use its existing data format. Preserve IDs for edits to keep learner progress.
2. Add the Filipino title and subtitle in `src/lib/skill-copy.ts`. Include the unit in the corresponding weekly pack's skills and lessons, and list its required media in assets.
3. Run `npm test` and `npm run build`. The normal website deployment publishes both grade formats. There is no manual list of update files to maintain.

New lesson engines or incompatible changes to the activity format need an APK release. A grade using an unknown engine offers an app update while keeping the last compatible download available.

## Adding a game without an Android release

Each Android game has a stable ID, an English and Filipino description, and a default Preact component export. Keep saved progress in a separate, versioned localStorage key for each game and language. Do not include remote requests. Package pictures, recordings and styles with the component. For example, import styles with `?inline` and render them using a style element. The shared runtime is `mobile/game-runtime.ts`. Use its existing exports from Preact and Preact hooks, or import its named helpers from `@mangomeow/game` in the mobile entry. Keep the runtime API backward compatible.

Create a game.json alongside the Android entry. For example, a manifest would have this shape.

```json
{
  "id": "example",
  "title": "Example",
  "en": "English description",
  "fil": "Paglalarawan sa Filipino",
  "entry": "./Game.tsx"
}
```

Build the signed listing locally from the repository root with Node and the existing publisher key. The key defaults to `~/.config/mangomeow-games/catalog.pem` or use `MANGO_GAMES_KEY` to specify a private key file. Back it up securely outside the project. Keep it off the server and out of version control. Only the corresponding public key ships in the APK. Changing that key requires a new APK.

```sh
node scripts/game-library.mjs path/to/game.json
npm test
npm run build
```

The command prepares a compressed module and a new signed catalog in `downloads/games/`. Keep earlier packs and catalog entries to preserve offline installs. Test with the current APK before publishing. Include the game source, the new pack and updated catalog in the same website commit and deploy through the normal GitHub push. The website's own playable route is separate. Adding an ordinary web page alone does not add a downloadable game. New native features or new runtime exports require an app update.

## Rebuild from the repository

Use Node 24+, JDK 21 and Android SDK 37. Point ANDROID_HOME at the SDK. Install root and mobile dependencies with npm ci in each directory. From the project root, run the following commands.

```sh
npm test
npm run build
cd mobile/android
./gradlew :mango-links:assembleRelease :mango-links-app:assemblePreview
```

Gradle calls Vite for the offline bundle. Find the library in `mobile/android/mango-links/build/outputs/aar/` and the test APK in `mobile/android/mango-links-app/build/outputs/apk/preview/`.

For a new test build, increment the version in `mobile/android/mango-links-app/build.gradle` and rebuild. Verify the signature with `apksigner verify` and install it on a test device. Copy the APK to a new versioned filename in `downloads/`. Update the shared filename in `src/games/mango-links/download.ts` and preserve the old APK link in `server/index.ts`. Keep prior APKs and packs available for older installations. Run npm test and the web build again and verify the downloaded bytes match the tested APK.
