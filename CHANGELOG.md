# X-Lab Colors changelog

X-Lab began as a Phaser color-mixing game. Across the revamp, the core challenge stayed the same. Time a drop, combine the right colors in a moving flask, and keep the mice out of the mix.

This history follows the project conversation. The original year is approximate, and the split between v2.0 and v2.1 is reconstructed from the early development notes. Later patches are listed under the release that introduced them.

## v2.5 — Laboratory Tycoon

- Added a workshop where players can build and rearrange three machines, decorate two shelves and change the lighting.
- Introduced three rescue games, each with its own controls and three hearts.

  | Machine | Mouse | Challenge |
  | --- | --- | --- |
  | Pulse Pump | Pipkin | Time five taps as the needle crosses the gold zone. |
  | Twin Mixer | Daisy | Make five mixtures by choosing the correct pair of ingredients. |
  | Echo Prism | Orbit | Repeat a growing sequence of colors and musical notes. |

- Made the first machine free. Each first win earns enough gears to help build the next machine. Players can also earn gears by replaying machines or completing four hand-mixed flasks in the main game.
- Added worker training to increase gear production. Workshop gears and Mouse HQ cheese have separate balances.
- Saved machine placement, decorations, rescues, training and personal bests locally.

## v2.4 — Mouse Mayhem

- Opened **Mouse HQ** with four collectible companions for Adventure and Boss Rush.

  | Companion | Lifetime cheese | Ability |
  | --- | ---: | --- |
  | Chip | 0 | Distracts the first harmful mouse you hit. |
  | Poppy | 5 | Restores a heart the first time you fall to one. |
  | Bolt | 14 | Earns a power charge every three useful catches. |
  | Luna | 28 | Adds a second to each boss warning. |

- Added **Boss Rush**, a continuous run through all five rivals. Hearts, score, streaks and powers carry over. Chip and Poppy can each help only once per run when equipped.
- Added three daily missions with automatic rewards and a midnight UTC reset. Players can check progress while paused.
- Credited existing Adventure stars toward cheese earnings. Each new best star and each new Boss Rush milestone also earns cheese.
- Added two permanent upgrade ranks each for chain timing, Fever duration and timed powers. Spending cheese leaves previously unlocked mice available.

## v2.3 — Professor Pip’s Adventure

- Added a skippable opening in which Professor X breaks Pip’s rainbow prism. Collect all five shards to restore it and unlock the replayable ending.
- Turned the lab map into **Pip’s Lab**. Five bottles fill as levels are cleared. Existing level and boss victories count toward progress.
- Gave the five two-round bosses distinct personalities, portraits, attack warnings and moves.

  | Level | Rival | Move |
  | ---: | --- | --- |
  | 10 | Dash | Speeds up the conveyor. |
  | 20 | Petal | Wraps flasks in vines. |
  | 30 | Frostbite | Freezes additional flasks. |
  | 40 | Volt | Reverses the conveyor. |
  | 50 | Professor X | Changes gravity and brings back earlier attacks. |

- Added a counterattack. Finish a flask by hand during the two-second warning to block the attack and earn 150 bonus points.
- Made every boss available in practice from the start. Practice leaves campaign scores, discoveries and unlocks unchanged.
- Added boss music, attack sounds, remaining-hit indicators and encounter results.

## v2.2 — Chemical Chaos

- Introduced Professor Pip’s reactions and the **Secret Experiment Book**. Discover Jellybean, Glow Juice, Pocket Galaxy, Prism Burst and Captain Pip through play or guided Free Lab recipes.
- Added chain bonuses for completing flasks by hand within 2.4 seconds of one another. Successive perfect catches raise the multiplier before Fever begins.
- Kept the conveyor moving between ordinary Adventure levels. Auto-advance carries streaks, power charges and active bonuses forward and can be turned off in Pause.
- Added liquid motion that responds to catches and belt reversals, more expressive mice, optional vibration and reduced-motion behavior.

## v2.1 — Chemical Chaos

- Reworked conveyor pacing around six evenly spaced flasks. Completed flasks cycle out, and unusable partial mixtures rinse offscreen. Hold fast-forward to bring the next opportunity into reach.
- Added useful-catch guides, perfect timing cues, combos and Fever. Five perfect catches trigger eight seconds of double scoring.
- Expanded the challenge across Little, Botanical, Cryo, Tesla and Space labs, with double drops, ice, reversals, changing gravity and two-round boss levels.
- Brought Rookie onto the belt at level 5 and Speedy at level 9. Later levels introduce the Thief, Scientist and Robo mice.
- Expanded play beyond Adventure with Arcade, 60-second Rush, Zen, Daily Challenge and Free Lab.
- Added powers, collectible colors, cosmetic sets, badges and local best scores.

## v2.0 — X-Lab Colors

- Rebuilt the browser game around the original 50 puzzles and red, yellow and blue mixing rules.
- Replaced the original artwork and redesigned the interface, recipe displays, music and sound effects.
- Added a responsive layout for desktops and phones, with mouse, keyboard and touch controls.
- Added local progress saving and packaged the game as a hosted demo, a self-contained offline HTML file and an Android test APK.

## v1 — Original X-Lab (circa 2014)

- Built the [original X-Lab game](https://github.com/renasboy/xLab) with Phaser.
- Established the conveyor puzzle. Release primary-colored drops into moving flasks and combine them to match the requested colors.
- Designed 50 levels with changing flask capacities, drop supplies, conveyor speeds, fall speeds and color targets. Mice appear in the later puzzles.
