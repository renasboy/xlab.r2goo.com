# X-Lab Colors 2.0

A new edition of [renasboy/xLab](https://github.com/renasboy/xLab). The campaign retains all 50 puzzles and the original red, yellow, blue color wheel. The web game and the Android app use the same local game files.

## Play

Tap a dispenser when its guide turns bright. A lit guide predicts a catch after the drop travels to the belt. The colored dots under a target give the recipe. A flask can take the same ingredients in any order. Fill each target in a different flask. Completed flasks lock. A mouse ends the attempt. The last puzzle calls for three separate black flasks with one drop of every color in each.

Use 1, 2 and 3 for red, yellow and blue. Left, up/down and right also work. P pauses. The pause menu has sound effects, music and slow belt controls. A catch starts at 100 points, then adds 25 per consecutive catch up to 200 per catch. Misses break the streak. Zero misses earns three stars, one to three earns two and more earns one. Best individual level scores are added to form the best total. Progress is local to each browser or app installation, subject to storage availability.

## Design and migration

The original 1136 × 640 Phaser canvas used separate states, baked text and bitmap masks, a per-drop analytics call and music loops in multiple audio formats. The new game separates the deterministic puzzle model in engine.js from the responsive canvas, touch controls and synthesized Web Audio in main.js. HTML buttons and text scale independently. The art, animated lab equipment, mouse illustrations, sounds and interface were made for this edition. The game has no network calls, tracking or runtime dependencies.

The level rows follow the original js/Level.js, including target order, maximum fill, per-color supply and speed tiers. Timing, starting positions and hit areas have been tuned for taps. The new model matches ingredients to the original js/ColorWheel.js rules for the campaign. It tests all remaining target-to-flask assignments against shared supply and in-flight drops. This handles the duplicate-color case noted in js/Game.js. Streaks and saved scores address the original TODO list.

## Web and tests

Serve the contents of dist/ at any static site root or subdirectory. For local testing, run `python3 -m http.server 8080 --directory dist`. Use a current browser with JavaScript enabled. Run `node tests.cjs` with Node 18 or newer. This simulates timed inputs through every level in both modes and checks the loss conditions. The Lilita One font is bundled with its SIL Open Font License in dist/OFL.txt.

## Android

Open android/ in Android Studio with JDK 17, Android SDK 35 and Gradle 8.9. The project uses Android Gradle Plugin 8.7.3. A system Gradle installation can run `gradle -p android :app:assembleDebug` from this folder. The output is android/app/build/outputs/apk/debug/app-debug.apk. The project reads dist/ directly as its asset directory. Use a current Android System WebView. The package is com.renasboy.xlab with min SDK 26 and target SDK 34. No Android permissions are requested.

The supplied APK is an offline test build. Because this build environment had no Android SDK, it was packaged with a small single-activity assembler equivalent to the supplied Java and manifest, and signed with a disposable test key. The Android Studio project is the maintainable build path. A build signed with a different key requires removing the test app first, which clears its local scores. Use your own release key before distribution. The test key is not included.

To verify the supplied APK, put it alongside this README and run `python3 verify.py` with the cryptography package installed. This checks package integrity, signature, asset equality, and selected DEX structure. It does not replace Android installation testing.

## Checks still needed

Try portrait and landscape in mobile Safari and Chrome, check sound after switching apps and test rotation with a drop in flight. Install on an Android device, check offline launch, hardware Back and saved level progress after relaunch. Check the target API and distribution requirements before a store release. No changes were made to the original repository or domain.
