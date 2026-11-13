# Audio credits

Every sound in the game is in `assets/audio/`. Effects are mono MP3. Music is mono MP3 too, so the same file plays in iOS Safari and in Chrome. OGG was not shipped: iOS Safari does not play it.

Attribution is not required for any file below. Credits are still listed.

To swap a sound later, replace the MP3 in `assets/audio/sfx` or `assets/audio/music` and keep the file name. `audio.js` maps game events to those names (`click`, `coins`, `home`, and so on). Restart the page after replacing a file.

Total added audio: about 2.96 MB.

## Sound effects

### Kenney Interface Sounds

- Author: Kenney (www.kenney.nl)
- Source: https://kenney.nl/assets/interface-sounds
- Also published at https://opengameart.org/content/interface-sounds
- Licence: CC0 1.0
- Attribution: not required

| File | Original | Plays when |
| --- | --- | --- |
| `sfx/click.mp3` | `click_001.ogg` | Menus, tabs, and other button clicks |
| `sfx/error.mp3` | `error_003.ogg` | Failed actions (not enough coins, blocked choices, and similar) |
| `sfx/confirm.mp3` | `confirmation_002.ogg` | Ticking a task, starting a focus timer, saving wake-up time |
| `sfx/cancel.mp3` | `back_001.ogg` | Unticking a task, leaving a focus timer early |
| `sfx/tick.mp3` | `tick_001.ogg` | Quiet focus-timer ticks, only while the alarm option is on |

### Kenney RPG Audio

- Author: Kenney Vleugels (www.kenney.nl)
- Source: https://kenney.nl/assets/rpg-audio/
- Also published at https://opengameart.org/content/50-rpg-sound-effects
- Licence: CC0 1.0
- Attribution: not required

| File | Original | Plays when |
| --- | --- | --- |
| `sfx/coins.mp3` | `handleCoins.ogg` | Coins collected from a task or payout |
| `sfx/shop-coins.mp3` | `handleCoins2.ogg` | Buying something in the shop |
| `sfx/cloth.mp3` | `cloth1.ogg` | Trying on outfits and hair |
| `sfx/furniture-place.mp3` | `bookPlace1.ogg` | Placing furniture |
| `sfx/furniture-rotate.mp3` | `creak1.ogg` | Rotating furniture |
| `sfx/furniture-remove.mp3` | `dropLeather.ogg` | Putting furniture in storage |
| `sfx/furniture-select.mp3` | `metalClick.ogg` | Selecting a piece to decorate with |
| `sfx/footstep-1.mp3` | `footstep00.ogg` | Footsteps while walking the room |
| `sfx/footstep-2.mp3` | `footstep02.ogg` | Footsteps (variation) |
| `sfx/footstep-3.mp3` | `footstep04.ogg` | Footsteps (variation) |
| `sfx/chop.mp3` | `chop.ogg` | Cooking |
| `sfx/knife.mp3` | `knifeSlice.ogg` | Cooking, just after the chop |

### Kenney Digital Audio

- Author: Kenney Vleugels (www.kenney.nl)
- Source: https://kenney.nl/assets/digital-audio
- Also published at https://opengameart.org/content/63-digital-sound-effects-lasers-phasers-space-etc
- Licence: CC0 1.0
- Attribution: not required

| File | Original | Plays when |
| --- | --- | --- |
| `sfx/xp.mp3` | `powerUp5.mp3` | XP gain that does not also level you up |
| `sfx/energy.mp3` | `powerUp2.mp3` | Energy gained from a task, or energy refilling over time |
| `sfx/multiplier.mp3` | `powerUp11.mp3` | Earning or using a 2× coin |
| `sfx/mood-full.mp3` | `highUp.mp3` | A mood bar reaching full |

### Kenney Music Jingles

- Author: Kenney Vleugels (www.kenney.nl)
- Source: https://kenney.nl/assets/music-jingles
- Also published at https://opengameart.org/content/85-short-music-jingles
- Licence: CC0 1.0
- Attribution: not required

| File | Original | Plays when |
| --- | --- | --- |
| `sfx/levelup.mp3` | `jingles_NES13.ogg` | Player level up |
| `sfx/plan.mp3` | `jingles_NES07.ogg` | Weekly habit goal met |
| `sfx/surprise.mp3` | `jingles_NES12.ogg` | A surprise coin bonus, and the bright focus alarm |
| `sfx/combo.mp3` | `jingles_NES06.ogg` | Three-task and three-care combos |
| `sfx/card.mp3` | `jingles_NES11.ogg` | Finishing a collection card that has no prize box |
| `sfx/streak.mp3` | `jingles_NES05.ogg` | A task-streak milestone |
| `sfx/rest.mp3` | `jingles_NES02.ogg` | A rest-day token saving a streak (softer and shorter) |
| `sfx/gift-jingle.mp3` | `jingles_NES08.ogg` | Just after a gift box opens |
| `sfx/wakeup.mp3` | `jingles_NES09.ogg` | The morning wake-up chime, and the gentle focus alarm |
| `sfx/focus-finish.mp3` | `jingles_NES00.ogg` | Focus timer finished (the soft melody alarm) |

### blip8 sounds

- Author: Sandra Ramirez Puente (sindriax)
- Source: https://sindriax.itch.io/blip8-sounds
- Licence: CC0 1.0
- Attribution: not required

| File | Original | Plays when |
| --- | --- | --- |
| `sfx/notify.mp3` | `alerts/notify_1.wav` | Welcome back, curfew reminders, and the “too new to pay out” note |
| `sfx/chat.mp3` | `ui/blip_mid_short.wav` | Friend message blips |
| `sfx/water.mp3` | `water/bubble_1.wav` | Washing, showers, and drinking |
| `sfx/water-drip.mp3` | `water/drip_1.wav` | A second water variation |

### Original chiptune effects

Made for this game with a small synthesizer (a jsfxr / ChipTone style generator). They are CC0. Attribution is not required.

| File | Plays when |
| --- | --- |
| `sfx/mood-rise.mp3` | A mood bar filling, before it is full |
| `sfx/chest.mp3` | A gift box opening (the existing gift video still plays) |
| `sfx/eat.mp3` | Snacks and meals |
| `sfx/sleep.mp3` | Naps |
| `sfx/yoga.mp3` | Yoga, workouts, and heart-breathing |
| `sfx/sweep.mp3` | Sweeping and similar chores |
| `sfx/pet.mp3` | Pet care |

## Music

Music loops. The game crossfades when the track changes, and it stops the music when the tab is hidden. My Street is the home theme and the fallback if another track cannot load.

### My Street

- Author: congusbongus
- Source: https://opengameart.org/content/my-street
- Licence: CC0 1.0
- Attribution: not required

| File | Plays when |
| --- | --- |
| `music/my-street.mp3` | Home, and the default whenever it is not morning, night, or the shop |
| `music/my-street-lullaby.mp3` | Night (9pm–5am, unless it is still your morning wake window or you are in the shop) |

The lullaby is the opening of My Street, slowed to about three quarters speed, pitched down, and run through a low-pass filter so it feels sleepy. It is not a separate composition.

### Good Morning

- Author: Cakeflaps / You're Perfect Studio
- Source: https://opengameart.org/content/good-morning
- Licence: CC0 1.0, which is one of the licences offered on that page. The page also lists CC-BY 4.0 and OGA-BY 3.0. This game uses the CC0 grant.
- Attribution: not required under CC0

| File | Plays when |
| --- | --- |
| `music/good-morning.mp3` | The first four hours after your wake-up time |

### Shop loop

- Author: hyperpixel
- Source: https://hyperpixel.itch.io/33-free-chiptune-loops
- Original title: `08 Knight day town.ogg`
- Licence: CC0 1.0
- Attribution: not required

| File | Plays when |
| --- | --- |
| `music/shop-town.mp3` | The shop screen |

## Sources that were not used

- **Starlight City** (https://opengameart.org/content/starlight-city-loop-included) is not in the game. It does not suit the night music.
- **Not Jam Music Pack** and **Not Jam Music Pack 2** (https://not-jam.itch.io/not-jam-music-pack and https://not-jam.itch.io/not-jam-music-pack-2), including `grumpy_shopkeep`, `safe_space`, and `ChillMenu`. The itch.io page is a name-your-price “Download Now” checkout, not a direct file.
- **HydroGene 16-bit music** (https://hydrogene.itch.io/high-quality-16-bit-music). Same name-your-price checkout.
- **Cozy Retro SFX** by Spaceyyy (https://aquumgifts.itch.io/cozy-retro-sfx). Same kind of manual download, and it is not CC0. Task ticks use Kenney’s confirmation and back sounds instead. The gift box uses an original chest sound plus a Kenney jingle. The gift video is unchanged.
- **blip8** was downloaded (it had a direct download button) and is used. It is CC0.
- **Freesound and Pixabay** were not needed. Eating, sweeping, and pets use original CC0 chiptune effects.
- **Return Home** (https://opengameart.org/content/return-home) was not needed. Home is My Street.
- **OpenGameArt Chiptune SFX Pack** was not needed. Interface, RPG, digital, and jingle sounds plus blip8 covered those actions.
- The hyperpixel pack’s other loops were not used for night. The author notes that most of them are about 150 BPM, and the “night” titles were added later to tell the files apart. They are too bright and fast for a lullaby, so night is the softened My Street edit instead.
