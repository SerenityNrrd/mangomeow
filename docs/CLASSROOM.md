# Offline classroom sharing

## For teachers

Install the classroom edition of MangoMeow on both phones ahead of time, over Wi-Fi. It opens to **Get lessons**. A student can receive lessons before picking a nickname or joining any school service. Learning progress in this edition stays on the device. Web accounts and the classroom app have separate storage.

### Before class

On internet Wi-Fi, choose **Share lessons**, a grade, and **Whole grade** or a quarter. Check which weeks are available. Tap **Prepare on Wi-Fi** and wait for verification. Avoid personal hotspots backed by a mobile plan.

Both teacher and learner see a storage check before saving. It shows the missing bytes, verified files already on the phone, free space and required space. The calculation rounds up each missing file to a storage block and adds a 16 MiB safety margin. The app checks again before requesting lessons. If it cannot confirm enough space, it blocks the download. Free up space and tap **Check storage again**. No files are automatically deleted. Storage details stay on the phone.

### Choose how to share

- **iPhone teacher with no network** — Turn on Bluetooth on both phones. On the prepared iPhone, choose **Share directly by Bluetooth**. Learners with a compatible iPhone or Android 10+ phone choose **Get lessons**, scan the code directly from the teacher, allow Bluetooth and tap **Save** when the space check passes. No school Wi-Fi, personal hotspot, SIM or mobile data is needed during the transfer. On Android 10 and 11, Bluetooth discovery requires location permission and may need the Location switch on. MangoMeow does not access coordinates.
- **Large group with a spare Android 13+ phone** — With the owner’s permission, choose **Get lessons**, **Help an iPhone teacher set up Wi-Fi**, then **Start offline network** on the spare phone. Keep it open. The teacher and learners join the displayed network. The teacher chooses **Share on classroom Wi-Fi** on the iPhone. The Android phone only hosts the local network. It does not need the lessons. Some hotspots prevent devices from reaching one another. Use direct Bluetooth if this happens. The spare phone can receive by Bluetooth after hosting ends.
- **Android 13+ teacher** — On supported phones with the lessons already prepared, choose **Start offline hotspot**. Learners join the displayed network first. An Android learner who received lessons from an iPhone can also use this option to share those same verified packs with classmates.
- **Existing classroom Wi-Fi** — Join the same private network, then choose **Share on classroom Wi-Fi**. A router with no internet uplink works if it allows devices to reach one another. Guest networks with client isolation block this mode.

### Finish the transfer

For Wi-Fi, stay connected even if the phone says “No internet.” Choose **Get lessons**, scan in the app or paste the complete sharing code, check the size, then tap **Save**. The student starts the download explicitly. No phone is automatically enrolled or given remote access. When verification finishes, choose **Learn**. A grown-up can change the learner’s grade.

Keep the teacher’s screen open and only show the code to the class. Tap **Stop sharing** when done. Sessions end after 15 minutes or when the app goes into the background. To resume an interrupted transfer, scan the new code. Verified files are reused across both modes. Bluetooth is slower, so start with one learner and smaller selections. Large grades may require multiple sessions. Prefer local Wi-Fi for a crowd.

For a no-data trial, prepare in advance. Turn off mobile data and Wi-Fi on both phones and leave Bluetooth on for direct sharing. Test the Wi-Fi mode separately with cellular off and the router unplugged or with an Android local-only network. MangoMeow cannot control other apps or identify every router with a cellular uplink.

## What the app accepts

- The platform-signed app contains a build-time Ed25519-signed catalog and its verification key. The build machine signs the catalog. No signing secret, QR trust key from a peer, or server credential is needed to install content. The operating system’s app signature anchors trust in the bundled key. Distribute only official signed builds.
- Each peer independently derives the selected files from its bundled catalog. Match the same edition of those lessons on both devices. Different signed builds with identical selection metadata work together. A mismatch stops the transfer. Newly published or corrected resources require a matching app catalog update in this first version. A device cannot check for later revocations while offline.
- The QR contains a private IPv4 address and temporary port or a Bluetooth LE channel number, random 256-bit session token, SHA-256 certificate pin, selection and edition digest. The student verifies the exact certificate during the TLS 1.3 handshake before sending the token. A QR identifies this session, not the teacher’s personal identity. Scan directly from the teacher. Avoid screenshots and shared clipboards.
- Only the selected lesson files are served. The listener accepts a session check and bounded lists of approved file hashes, with a maximum of eight LAN connections and at most four Bluetooth streams on the iPhone. Actual radio limits vary by phone. There is no file browser, upload or learner API. Network participants may observe device identifiers, addresses and traffic volume. An authorized receiver can keep and re-share verified lessons. The protocol does not control other services on a phone. Scanning and transfer require no child account. Camera frames are processed locally.
- Each app rejects missing, incomplete or changed blobs using signed lengths and SHA-256 hashes. Storage is app-private. Files are published by atomic rename and the lesson index is activated after full verification. A partial retry needs only missing or damaged files. This version keeps verified files for reuse until app storage is cleared. Do not clear storage without considering local progress.
- Direct Bluetooth uses Core Bluetooth LE L2CAP on iPhone and LE connection-oriented channels on Android 10+. The iPhone advertises a rotating service UUID derived from the public certificate fingerprint. The token is never advertised. The channel transports only the pinned TLS stream. No OS pairing, IP listener or internet connection is needed for this mode. No other phone receives access to the private lesson index, learner data, photos, contacts or filesystem.
- Wi-Fi transfers use Wi-Fi-bound sockets and no redirects, proxies, DNS or cloud fallback. Teacher preparation uses HTTPS to the configured MangoMeow origin on unmetered Wi-Fi. Android selects a validated, unmetered Wi-Fi network. iOS disables cellular, expensive and constrained URLSession access. Only teacher preparation contacts the public content host. Student speech recognition, automatic sync and online audio fetches are disabled in this edition.
- The website offers the pack size planner at `/classroom` and retains its existing online behavior. Phone sharing requires the native app. No new website API or production secret is required.

## Building and maintaining the pilot

Use Node 24+ for the mobile tools, Go 1.26.1+, Android SDK 37 with JDK 21 and NDK 28, and Xcode on macOS. Set ANDROID_HOME to the installed Android SDK. The example app identifier is `net.nrrdy.meow`. The teacher’s origin is `https://meow.nrrdy.net` in the two ClassroomPlugin files. Check both before distributing.

```sh
npm ci
npm ci --prefix mobile
npm run packs:report
npm run mobile:sync
./mobile/bind.sh
(cd mobile/android && ./gradlew assembleDebug)
open mobile/ios/App/App.xcodeproj
```

Use `./mobile/bind.sh android` or `./mobile/bind.sh ios` to build just one native library. Rerun it after Go changes. Run `npm run mobile:sync` after changing web code, artwork or packs, then rebuild the devices. The Android APK, iOS framework, generated icon sizes, web bundle and catalog are local build outputs.

Local builds sign with an ephemeral key. For a release, set MANGO_PACK_KEY to the path of an offline Ed25519 PEM outside the repository on a trusted build machine. Keep the file private. The release process must also sign the apps with the appropriate Android and Apple identities. Verify both apps and the website against the same content revision. The website deploys through its existing GitHub and Coolify workflow. Mobile signing and distribution are separate.

The default plan uses four nine-week quarters. A pack can set an explicit integer `quarter` from 1 through 4, including weeks beyond 36. Keep the existing pack IDs, declare every asset under `/packs/media/`, and reuse matching recordings and pictures. Currently the catalog permits JSON lessons, SVG pictures and MP3 clips. The per-file maximum is 8 MiB. The grade budget is strictly below 1,000,000,000 unique content bytes. See the [size report](CLASSROOM-SIZES.md).

### Checks

```sh
npm test
npm run build
(cd mobile/transfer && go vet ./... && go test -race ./...)
```

To include the concurrent TLS test, set MANGO_TEST_WIFI to a private IPv4 address assigned to this machine before running the Go tests. It briefly hosts synthetic lessons. For example, on a Mac with Wi-Fi on en0, use `(cd mobile/transfer && MANGO_TEST_WIFI="$(ipconfig getifaddr en0)" go test -race -count=1 ./...)`.

The Go tests exercise the Bluetooth stream with simulated radio I/O and verify a full Grade 3 when the built classroom catalog is available. They cannot establish physical compatibility. Before rollout, try iPhone-to-iPhone and iPhone-to-Android Bluetooth with Wi-Fi and cellular off, both directions on an unplugged router, real cameras, Android hotspot hosting and client isolation, permissions denied, Wi-Fi lost mid-transfer, full storage, repeat imports, lesson audio after relaunch, and the target class size. Check per-app cellular counters with cellular enabled and no Wi-Fi uplink. Review release signing, privacy disclosures, accessibility with VoiceOver and TalkBack, and security independently.
