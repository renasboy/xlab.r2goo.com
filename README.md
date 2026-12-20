# X-Lab Colors · Steam Express

Version 2.6 adds Steam Express, a three-stop train route with two ways to play, and updates mobile controls. It is based on the 50 puzzles and red, yellow, blue color wheel in [renasboy/xLab](https://github.com/renasboy/xLab). The shared game files are in dist/. The APK and standalone HTML are alternate packages of that game. The original domain and public repository have not been changed.

## Which web file should I use?

Open XLab-Steam-Express-2.6.html for the complete offline game. This single HTML includes the game, artwork, font, stylesheet and original audio synthesizer. Nothing else needs to be downloaded at runtime. Use a modern browser with JavaScript enabled. To self-host this edition you can serve this file as index.html. The hosted demo uses the modular version in dist/ instead. To work on the source, edit dist/ and run python3 bundle.py to rebuild the single file.

Progress stays in local browser storage, separately from the HTML. Copying an HTML file does not transfer saved scores. Browsers may restrict storage on local files. The hosted version keeps the earlier xlab-v2 key, so continue there in the same browser to keep existing progress.

## Steam Express

Select the train ticket on the title screen or open Modes and choose Steam Express. Select Scenic for unlimited time or Express to manage boiler pressure. The clock starts on your first ingredient. Keys 1, 2 and 3 or the arrow keys operate the three colors. Tap the ingredients on the current ticket in any order. When a color appears twice, tap twice. The next order appears on the right. Escape or P pauses, and the game pauses in the background.

Each station has six deliveries. Windmill Vale, Glowcap Grove and Aurora Pass consume 4, 6 and 8 steam per second respectively in Express. An incorrect color costs 12 steam but leaves correct ingredients in place. A delivery restores 14 steam or 34 on a station stop. Four consecutive correct deliveries double the next three scores. A mistake cancels this bonus. Deliveries score 100 points plus 20 per prior consecutive delivery, capped at 200 base points. Scenic and Express scores are recorded separately.

Each station immediately pays 3, 4 or 5 Laboratory Tycoon gears, for a total of 12 per successful trip. A completed Scenic or Express trip unlocks Lagoon paint. Complete Express for Amethyst and do so without mistakes for Sunrise. Tap Paint at the depot to cycle your unlocked colors. The trip uses its own score and does not advance Adventure, conveyor missions or Mouse HQ cheese.

## Mobile controls

The three conveyor dispensers support direct touch, pointer input, keyboard and clicks. A larger area around each dispenser is active and simultaneous touches on different lanes are supported. The simulation tests cover event routing and real game state changes with a mock DOM. They do not validate native Chrome event delivery or rendering. Run node input-check.cjs with @napi-rs/canvas installed to exercise the modular game. Pass a standalone HTML file as an argument to run the same checks against its embedded scripts.

## Laboratory Tycoon

Choose Lab Tycoon on the title screen or in Modes. Select a machine slot and build the Pulse Pump for free. Each machine has a short game with three hearts. Finishing the first one gives you the gears needed to build the next. Replays are free.

| Machine | Build cost | Rescue | Controls |
| --- | --- | --- | --- |
| Pulse Pump | Free | Pipkin | Tap Pump or press Space five times with the needle in the gold zone. Center hits earn 50 extra points. |
| Twin Mixer | 4 gears | Daisy | Tap ingredients in either order to finish five mixtures. Keys 1, 2 and 3 select red, yellow and blue. |
| Echo Prism | 6 gears | Orbit | Watch a growing sequence of three to five notes and repeat it using the same color keys. Replay notes lets you listen again. |

Your first win on each machine earns its build cost plus four gears. Repeat wins earn three. Every four successful hand-mixed flasks in the main game earn another gear. Practice runs and Rainbow Drop shortcuts do not count. Train a rescued worker for five gears to add one gear to each four-flask payout and two to repeat wins on that machine. There is no idle timer. Mouse HQ cheese and gear balances are independent.

Select a machine and use Move right to swap adjacent stations. The far right wraps back to the left. Tap either shelf to choose an ornament, buy a new one, move one from the other shelf or remove it. Select Light to cycle the three lighting options. Your layout, training, purchases and best scores save locally.

## Mouse HQ

Tap HQ on the home screen. The badge shows your cheese balance. Choose a mouse to see its ability, then equip one for Adventure or Boss Rush. Your existing Adventure stars count immediately. Each additional best star is worth one cheese. Replaying a level without improving its star rating gives no additional cheese. Each new personal best boss in Boss Rush is worth two cheese. Daily missions award two, three and four cheese. Spending cheese on upgrades never reduces lifetime earnings or relocks a mouse.

| Mouse | Lifetime cheese | Ability |
| --- | --- | --- |
| Chip | 0 | Distracts the first harmful mouse you hit. The green Scientist still helps. |
| Poppy | 5 | Gives one heart back the first time you fall to one. |
| Bolt | 14 | Earn a power every three useful catches. |
| Luna | 28 | Three seconds to block each boss attack. |

Chip and Poppy refresh once per Adventure level or at the start of a new Boss Rush. In Upgrades, tap a price to buy a permanent rank. The first rank costs four cheese, the second ten. Each rank adds 0.4 seconds to the chain timer, one second to Fever or one second to timed powers depending on the upgrade. All other modes and boss practice keep their original rules.

Missions refresh each day at 00:00 UTC. Progress is automatic in every conveyor mode except practice. A useful drop is a valid catch. Power-assisted Rainbow Drop completions do not count for hand-mixing missions. A combo mission tracks the highest catch streak and chain missions count successful links between flasks. All progress is local.

Open Boss Rush in HQ or Modes. You begin with three hearts. Defeat all five rivals in order, with two rounds per rival. Your hearts, power charges, active buffs and score carry over immediately. No Adventure levels or shards are unlocked here. Retry restarts at Dash. The highest score and farthest rival defeated are saved locally.

## Professor Pip’s Adventure

The first Play opens a skippable ten-second story. Tap Next to advance each scene, or Skip intro to jump straight to your saved level. Subsequent plays resume immediately. In Labs, tap any of the five bottles to see the rival and select levels or practice. Each completed Adventure level fills a tenth of a bottle. Boss victories recover prism shards, including wins already in your web save. Collect all five for the ending. The opening and unlocked ending are replayable in Labs.

Bosses take six hits over two rounds. Finish one recipe per hit. During the two-second warning, complete a flask by hand to cancel the move and earn 150 extra points. Rainbow Drop hits the boss but cannot block an attack. Pause to read your opponent’s move. Practice uses the same fight with a fresh loadout. Scores, discoveries, unlocks and Adventure progress are unaffected by practice. Settings still persist.

| Level | Rival | Move |
| --- | --- | --- |
| 10 | Dash | Speed burst lasts two seconds. |
| 20 | Petal | Cut vines with any drop to unlock a leaf flask. |
| 30 | Frostbite | Thaw the extra ice with any drop. |
| 40 | Volt | Polarity flip reverses the belt. |
| 50 | Professor X | Gravity well stretches the flight of each drop. Watch for earlier moves, too. |

## The experiment book

The red book beside the trophy opens the Secret Experiment Book. Select a page to see the sequence, then tap Try in Free Lab. Each step needs one flask. A gold line marks a perfect catch and the dots show the ingredients. In guided mode the flask size is set automatically. You can also discover the same sequences during ordinary play. Discovery progress stays in local storage. Existing Prism burst owners get credit in the book.

| Discovery | Completed flasks, in order |
| --- | --- |
| Jellybean | Green, green |
| Glow juice | Lime, lime |
| Pocket galaxy | Indigo, black |
| Prism burst | Orange, green, violet |
| Captain Pip | Red, yellow, blue |

By default, a chain requires manual completions no more than 2.4 seconds apart. Each extra flask adds another 50 points to its bonus up to 250, doubled during Fever. A wrong recipe resets the chain. The precision streak is separate. Five perfect catches have base multipliers of 1, 1.25, 1.5, 1.75 and 2, then Fever takes over. A missed drop breaks the precision streak. A Rainbow Drop can finish a target but cannot add a chain link or a discovery step.

Liquid motion responds to drop position, speed changes and reversals. The game uses a damped surface animation. Reduced motion suppresses the splash, swirl and arc animations. Pip reacts to mistakes, chains and good catches. Conveyor mice jump and laugh. On supporting devices, Pause includes a vibration toggle.

## Playing

Press Play to continue Adventure. Labs opens Pip’s Lab. Modes opens the seven conveyor games, Steam Express and Lab Tycoon. The trophy opens the color book, cosmetic sets and achievements. Local progress stays in this browser or app installation. The hosted game retains the previous web build's storage key. New Android installations and standalone browsers have their own scores.

Tap a red, yellow or blue dispenser. A bright line means the drop fits a recipe. A gold ring marks perfect timing. The dots beneath each target are the ingredients for one flask, in any order. When there is only one possible next color, look for it over the flask. Hold the blue fast-forward button to speed the belt up. Pause for a slow belt, auto advance, sound and music settings.

On desktop use 1, 2 and 3, or left, up/down and right. Space accelerates, E opens powers, P pauses. Controls also accept touch and mouse input.

| Mode | Goal |
| --- | --- |
| Adventure | 50 experiments. Ten per world with a two-round boss at the end of each. Auto advance carries streaks, power charges and active bonuses through normal level transitions. |
| Boss Rush | Beat five rivals in a single run. |
| Arcade | Survive increasingly fast orders with three hearts. |
| Rush | Maximize points in 60 seconds of unpaused play. |
| Zen | Mix without losing lives or racing a clock. |
| Daily challenge | Complete the shared three-color puzzle for the current UTC day. Scores are local. |
| Free Lab | Tap the flask size to cycle between one, two and three drops. Discover 13 colors. The badges page hints at a secret reaction. |

## Pacing and scoring

The original belt spaced three flasks unevenly. This edition uses six evenly spaced flasks on a wrapping belt. A new flask reaches each dispenser about every 1.12 seconds at the opening speed. Completed mixtures pop, empty flasks take their place, and unusable partial mixes rinse offscreen. Aim is evaluated at release and accounts for fall time. An accepted drop follows its flask even if a speed change occurs during flight.

A useful catch starts at 60 points, or 100 for perfect timing. Consecutive catches add up to 80 extra points. Completing a target earns 200. Five perfect catches activate eight seconds of double scoring, wider catch windows, faster dispensing and increased throughput. Fever restores a heart. Each fourth useful catch earns one power charge, up to three. Every mode has unlimited drops. A miss breaks a streak. A wrong finished mix or a normal mouse collision costs a heart in Adventure, Arcade and Daily. A perfect run earns three stars, fewer than two errors and at most three misses earn two, and other wins earn one.

Power choices include Time Freeze, Rainbow Drop, Magnet, Cleaner, Cheese and Turbo. Free Lab has no orders and therefore no Rainbow Drop. Mouse cosmetics, dispensers, flasks and matching lab decorations unlock as sets at 5, 15 and 35 mixes.

| Level | New character or mechanic |
| --- | --- |
| 5 | Rookie rides the belt. |
| 9 | Speedy darts between flasks. |
| 11 | Botanical Lab doubles specific drops when the bonus keeps all current matching recipes possible. |
| 15 | Thief takes a drop from an unfinished flask. |
| 20 | The green Scientist restores a heart and can clear a spoiled flask. |
| 21 | Some Cryo Lab flasks need an extra drop to thaw. |
| 30 | Robo reverses the conveyor on contact. |
| 31 | Tesla Lab reverses direction on a timer. |
| 41 | Space Lab varies drop flight time. |
| 50 | Professor X joins a two-round finale with shifting gravity, reversals and three separate black flasks. |

## Project and checks

The game uses Canvas 2D for motion and glassware, HTML for the controls, and Web Audio for pitched effects and world-specific music. No analytics, runtime libraries or remote assets are required. Lilita One is included under the SIL Open Font License in dist/OFL.txt.

Serve the contents of dist/ at any static site root or subdirectory. A local command is `python3 -m http.server 8080 --directory dist`. Use a current browser with JavaScript enabled. Run `python3 bundle.py` for the one-file offline edition. Some browsers restrict saved data on local files.

Run `node tests.cjs` with Node 18 or newer. Tests exercise timed input through all 50 levels at both belt speeds, endless waves, daily puzzles, power effects, Fever, lives, the Rush deadline, mouse behavior, all five discoveries, chain timing, precision multipliers, damped motion and duplicate recipes. They also cover Boss Rush with all four companions, upgrade purchases, mission payouts, date rollover, the three rescues, payouts, training and machine placement. For optional headless canvas checks install @napi-rs/canvas and run `node canvas-check.cjs`. Its mock DOM checks script transitions and canvas drawing at ten sizes. It does not render the HTML overlay or test real browser input.

## Android build

Use Android Studio with JDK 17, Android SDK 35 and Gradle 8.9. Open android/ or run `gradle -p android :app:assembleDebug` from this folder. The output is android/app/build/outputs/apk/debug/app-debug.apk. The project reads dist/ as its asset directory. Use an up-to-date Android System WebView. The package com.renasboy.xlab.steam is separate from the previous test build. Minimum SDK 26, target 34. The only Android permission requested is VIBRATE. Haptic feedback depends on WebView and device support. No network permission is requested.

The supplied APK is a test build. No Android SDK was available in the build environment. The included test_apk.py packs equivalent WebView bytecode, resources and a manifest for this single activity. It uses Python 3 and cryptography, and creates a fresh disposable signing key each time. The signing tool splits package sections into one MiB chunks. For changes to native code and for releases use the Android Studio project and your own persistent signing key. An APK signed with a different key cannot update this test installation in place. Removing an installation loses its local scores.

To check the supplied APK place it alongside this README and run `python3 verify.py` with cryptography installed. This verifies the v2 signature, content hashes, DEX structure and equality of the bundled web files. Before release, test real installation, offline launch, rotation during a mix, backgrounding, audio recovery and saved progress on device. Check current distribution requirements and target API before store submission.
