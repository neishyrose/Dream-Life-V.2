# Cached sprite handover — every image the game cuts, trims and despills at load

Generated from `data.js` (`ASSET_FILES` + `ASSET_CROPS`) and the `processRegion()` pipeline.
Regenerate it any time with `node asset-audit.js`.

- Source images the game loads: **209**
- Sprites cut from them: **421**
- Images whose sprites are **despilled** (pixel colours rewritten): **49**
- Images whose sprites are **trimmed** (canvas cut down): **78**
- Unique images needing work: **120** (7 appear in both lists)

Two things a "cached sprite" has to replace:

- **Despill** — the green or magenta cast left on an anti-aliased edge is pulled back to the sprite's own colour (`despill-green`, `despill-magenta`), and the fringe hugging the outline is cleared (`edge-green`, `edge-magenta`).
- **Trim** — the canvas is cut down to the content box (`sprite-bounds`), to the main blob (`main-bounds`, `largest-only`, `anchor-only`), or stray specks are dropped (`stray-pieces`). Pet and furniture sheets are cut into many sprites, so each one is trimmed separately.

To use a pre-cut sprite, its `ASSET_CROPS` entry in `data.js` points at the new file with `x: 0, y: 0, w: 1, h: 1` and the trim/despill flags removed (or `skipBackgroundRemoval: true` where the alpha is already right).

---

## 1. Images that are despilled (49)

### Avatar faces (27) — edge green + edge magenta

All on a green screen, so the halo hugging each face is cleared on both sides of the edge.

- `assets/Avatars/dark-brown-skin_blue-eyes_neutral.png` — `avatar-face-darkest-blue-neutral`
- `assets/Avatars/dark-brown-skin_blue-eyes_sad.png` — `avatar-face-darkest-blue-sad`
- `assets/Avatars/dark-brown-skin_blue-eyes_smiling.png` — `avatar-face-darkest-blue-smiling`
- `assets/Avatars/dark-brown-skin_brown-eyes_neutral.png` — `avatar-face-darkest-brown-neutral`
- `assets/Avatars/dark-brown-skin_brown-eyes_sad.png` — `avatar-face-darkest-brown-sad`
- `assets/Avatars/dark-brown-skin_brown-eyes_smiling.png` — `avatar-face-darkest-brown-smiling`
- `assets/Avatars/dark-brown-skin_green-eyes_neutral.png` — `avatar-face-darkest-green-neutral`
- `assets/Avatars/dark-brown-skin_green-eyes_sad.png` — `avatar-face-darkest-green-sad`
- `assets/Avatars/dark-brown-skin_green-eyes_smiling.png` — `avatar-face-darkest-green-smiling`
- `assets/Avatars/light-pink-skin_blue-eyes_neutral.png` — `avatar-face-lightest-blue-neutral`
- `assets/Avatars/light-pink-skin_blue-eyes_sad.png` — `avatar-face-lightest-blue-sad`
- `assets/Avatars/light-pink-skin_blue-eyes_smiling-blush.png` — `avatar-face-lightest-blue-smiling`
- `assets/Avatars/light-pink-skin_brown-eyes_neutral.png` — `avatar-face-lightest-brown-neutral`
- `assets/Avatars/light-pink-skin_brown-eyes_sad.png` — `avatar-face-lightest-brown-sad`
- `assets/Avatars/light-pink-skin_brown-eyes_smiling.png` — `avatar-face-lightest-brown-smiling`
- `assets/Avatars/light-pink-skin_green-eyes_neutral.png` — `avatar-face-lightest-green-neutral`
- `assets/Avatars/light-pink-skin_green-eyes_sad.png` — `avatar-face-lightest-green-sad`
- `assets/Avatars/light-pink-skin_green-eyes_smiling.png` — `avatar-face-lightest-green-smiling`
- `assets/Avatars/peach-skin_blue-eyes_neutral.png` — `avatar-face-tan-blue-neutral`
- `assets/Avatars/peach-skin_blue-eyes_sad.png` — `avatar-face-tan-blue-sad`
- `assets/Avatars/peach-skin_blue-eyes_smiling.png` — `avatar-face-tan-blue-smiling`
- `assets/Avatars/peach-skin_brown-eyes_neutral.png` — `avatar-face-tan-brown-neutral`
- `assets/Avatars/peach-skin_brown-eyes_sad.png` — `avatar-face-tan-brown-sad`
- `assets/Avatars/peach-skin_brown-eyes_smiling.png` — `avatar-face-tan-brown-smiling`
- `assets/Avatars/peach-skin_green-eyes_neutral.png` — `avatar-face-tan-green-neutral`
- `assets/Avatars/peach-skin_green-eyes_sad.png` — `avatar-face-tan-green-sad`
- `assets/Avatars/peach-skin_green-eyes_smiling.png` — `avatar-face-tan-green-smiling`

### Frames and paper (3) — green despill

- `assets/Card Frame.JPG` — `cardFrame`
- `assets/Card Frame Incomplete.JPG` — `cardFrameIncomplete`
- `assets/Paycheck.JPG` — `paycheck`

### Mushroom set (6) — green despill

- `assets/Card Outfits/Card 1 Mushroom hair.png` — `card1-mushroom-hair-hat`
- `assets/Card Outfits/Card 1 Mushroom shoes.jpg` — `card1-mushroom-shoes`
- `assets/Card Outfits/Mushroom Outfit Collection 1 Bag.jpg` — `card1-mushroom-bag`
- `assets/Card Outfits/Mushroom Outfit Collection 1 Dress (Overalls).jpg` — `card1-mushroom-overalls`
- `assets/Card Outfits/Mushroom Outfit Collection 1 Hair.jpg` — `card1-mushroom-hair`
- `assets/Card Outfits/Green ballet shoes.png` — trim only, no despill

### Froggy set (6) — magenta and green despill

- `assets/Card Outfits/Card 2 froggy hat.png` — `card2-froggy-hair-hat` (magenta)
- `assets/Card Outfits/Card 2 Froggy Outfit Boots.jpg` — `card2-froggy-boots` (magenta)
- `assets/Card Outfits/Card 2 Froggy Outfit Hair.jpg` — `card2-froggy-hair` (magenta)
- `assets/Card Outfits/Card 2 Froggy Outfit Pants.jpg` — `card2-froggy-pants` (green)
- `assets/Card Outfits/Card outfit 2 Froggy Tshirt.jpg` — `card2-froggy-shirt` (green)
- `assets/Card Outfits/Card_2_Froggy_Outfit_Jacket.PNG` — trim only, no despill

### Level 2 and career clothing (7) — green despill, some also edge cleanup

- `assets/Clothes/Level 2 Clothing/Cream Dress.PNG` — `cloth-cream-dress` (despill + edge-green)
- `assets/Clothes/Level 2 Clothing/Pink heels shoes.png` — `cloth-pink-heels` (despill + edge-green)
- `assets/Clothes/Level 2 Clothing/Purple dress for level 2 .png` — `cloth-purple-dress` (despill + edge-green)
- `assets/Clothes/Level 2 Clothing/Vintage ruffle dress.PNG` — `cloth-vintage-ruffle-dress` (despill + edge-green)
- `assets/Clothes/Level 2 Clothing/White lace Undershirt.PNG` — `cloth-white-lace-undershirt` (despill + edge-green)
- `assets/Card Outfits/Orange sunnies accessories.png` — `cloth-orange-sunnies` (despill + edge-green)
- `assets/Clothes/Career Unlockables/Popstar outfit 1 Bodysuit dress.jpg` — `cloth-popstar-bodysuit`
- `assets/Clothes/Career Unlockables/Popstar outfit 1 Boots.jpg` — `cloth-popstar-boots`
- `assets/Clothes/Career Unlockables/Popstar outfit 1 Hair.jpg` — `hair-popstar`

---

## 2. Images that are trimmed (78)

### Avatar bodies (4) — stray specks dropped

- `assets/Avatars/Final avatar black.png` — `avatar-skin-black`
- `assets/Avatars/Final avatar darkest.png` — `avatar-skin-darkest`
- `assets/Avatars/Final avatar lightest skin .png` — `avatar-skin-lightest`
- `assets/Avatars/Final avatar tan.png` — `avatar-skin-tan`

### Pets (5) — 12 sprites each, stray specks + anchor piece

Each sheet holds an idle, walk and sleep strip; every frame is trimmed to its own animal.

- `assets/Black Cat.JPG` — `pet-cat`, `pet-cat-idle-1..3`, `pet-cat-walk-0..3`, `pet-cat-sleep-0..3`
- `assets/Brown Cat.JPG` — `pet-cat-brown` + 11 frames
- `assets/White Cat.JPG` — `pet-cat-white` + 11 frames
- `assets/Golden retriever Dog.JPG` — `pet-dog` + 11 frames
- `assets/Black Sausage Dog.JPG` — `pet-dog-sausage` + 11 frames
- `assets/White Maltese Dog.JPG` — `pet-dog-maltese` + 11 frames

### Frames and paper (2)

- `assets/Card Frame.JPG` — `cardFrame` (stray specks + sprite bounds)
- `assets/Card Frame Incomplete.JPG` — `cardFrameIncomplete` (stray specks + sprite bounds)

### Card outfits (11) — main bounds

- `assets/Card Outfits/Card 1 Mushroom hair.png` — `card1-mushroom-hair-hat`
- `assets/Card Outfits/Card 2 froggy hat.png` — `card2-froggy-hair-hat`
- `assets/Card Outfits/Card 2 Froggy Outfit Hair.jpg` — `card2-froggy-hair`
- `assets/Card Outfits/Card 2 Froggy Outfit Pants.jpg` — `card2-froggy-pants`
- `assets/Card Outfits/Card_2_Froggy_Outfit_Jacket.PNG` — `card2-froggy-jacket`
- `assets/Card Outfits/Card 6 Butterfly Dress.png` — `card6-butterfly-dress`
- `assets/Card Outfits/Card 6 butterfly hair.png` — `card6-butterfly-hair`
- `assets/Card Outfits/Card 6 butterfly boots.png` — `card6-butterfly-boots`
- `assets/Card Outfits/Card 6 butterfly earrings .png` — `card6-butterfly-earrings`
- `assets/Card Outfits/Green ballet shoes.png` — `cloth-green-ballet-shoes`
- `assets/Paycheck.JPG` — `paycheck`

### Basic clothes (3)

- `assets/Clothes/Basic clothes/Loose tshirt pink.jpg` — `cloth-tshirt-pink` (main bounds)
- `assets/Clothes/Basic clothes/Tops Loose Tshirt Strawberry.jpg` — `cloth-tshirt-strawberry` (stray specks + largest piece)
- `assets/Card Outfits/Card outfit 2 Froggy Tshirt.jpg` — no trim, keying only

### Hair (8) — stray specks dropped

- `assets/Hair/Hair Black Bob.jpg` — `hair-black-bob`
- `assets/Hair/Hair Black Pixie Cut.jpg` — `hair-black-pixie`
- `assets/Hair/Hair Brown Curls.jpg` — `hair-brown-curls`
- `assets/Hair/Hair Natural Red.jpg` — `hair-natural-red`
- `assets/Hair/Hair Side Fringe Ponytail.jpg` — `hair-side-fringe-ponytail`
- `assets/Hair/Hair braided updo.jpg` — `hair-braided-updo`
- `assets/Hair/Hairstyles Cornrow updo.jpg` — `hair-cornrow-updo`
- `assets/Hair/Half Updo 1.jpg` — `hair-half-updo`

### Furniture — multi-angle sheet (12 sprites)

- `assets/Furni Multi Angles.png` — `multi-sofa-front`, `multi-sofa-back`, `multi-armchair-front`, `multi-armchair-back`, `multi-bed-blue`, `multi-bed-lavender`, `multi-chair-front`, `multi-chair-back`, `multi-table-mint`, `multi-table-peach`, `multi-bookcase-front`, `multi-bookcase-back`

### Furniture — single-piece PNGs (8)

- `assets/Furniture/Arcade Machine Front.JPG` — `angle-arcade-machine-front`
- `assets/Furniture/Arcade Machine Back.JPG` — `angle-arcade-machine-back`
- `assets/Furniture/Bed - Front.png` — `angle-bed-timber-front`
- `assets/Furniture/Bed - Back.png` — `angle-bed-timber-back`
- `assets/Furniture/Bookshelf - Restored - Front.png` — `angle-bookcase-restored-front`
- `assets/Furniture/Bookshelf - Restored - Back.png` — `angle-bookcase-restored-back`
- `assets/Furniture/Bookshelf - Rusty - Front.png` — `angle-bookcase-rusty-front`
- `assets/Furniture/Bookshelf - Rusty - Back.png` — `angle-bookcase-rusty-back`

### Furniture — fridge and sink sets (8)

- `assets/Furniture/Fridge - Restored - Front.png` — `angle-fridge-restored-front`
- `assets/Furniture/Fridge - Restored - Back.png` — `angle-fridge-restored-back`
- `assets/Furniture/Fridge - Rusty - Front.png` — `angle-fridge-rusty-front`
- `assets/Furniture/Fridge - Rusty - Back.png` — `angle-fridge-rusty-back`
- `assets/Furniture/Sink - Restored - Front.png` — `angle-sink-restored-front`
- `assets/Furniture/Sink - Restored - Back.png` — `angle-sink-restored-back`
- `assets/Furniture/Sink - Rusty - Front.png` — `angle-sink-rusty-front`
- `assets/Furniture/Sink - Rusty - Back.png` — `angle-sink-rusty-back`

### Furniture — sheets of three colourways (6 images, 33 sprites)

- `assets/Furniture/Beds 1.jpg` — `angle-bed-patchwork-front/back`, `angle-bed-lavender-canopy-front/back`, `angle-bed-garden-front/back`
- `assets/Furniture/Couches 1.jpg` — `angle-sofa-peony-front/back`, `angle-sofa-lavender-front/back`, `angle-sofa-garden-front/back`
- `assets/Furniture/Countertops 1.jpg` — `angle-counter-blush-front/back`, `angle-counter-lavender-front/back`, `angle-counter-ivy-front/back`
- `assets/Furniture/Fridges 1.jpg` — `angle-fridge-peony-front/back`, `angle-fridge-lavender-front/back`, `angle-fridge-ivy-front/back`
- `assets/Furniture/Sinks 1.jpg` — `angle-sink-blush-front/back`, `angle-sink-lavender-front/back`, `angle-sink-mint-front/back`, `angle-sink-rustic-front/back`
- `assets/Furniture/Ovens 1.JPG` — `angle-oven-peony-front/back`, `angle-oven-lavender-front/back`, `angle-oven-ivy-front/back`
- `assets/Furniture/Lamps 1.JPG` — `angle-lamp-peony`, `angle-lamp-lavender`, `angle-lamp-ivy`

### Hobby furniture (9 images)

- `assets/Hobby Items/Easels 1.jpg` — `hobby-easel-pink-front/back`, `hobby-easel-lavender-front/back`, `hobby-easel-woodland-front/back`
- `assets/Hobby Items/Sewing Machines 1.jpg` — `hobby-sewing-pink-front/back`, `hobby-sewing-lavender-front/back`, `hobby-sewing-green-front/back`
- `assets/Hobby Items/Treadmills 1.JPG` — `hobby-treadmill-pink-front/back`, `hobby-treadmill-lavender-front/back`, `hobby-treadmill-woodland-front/back`
- `assets/IMG_0629.jpeg` — `hobby-sewing`, `hobby-bookcase`, `hobby-dumbbells`, `hobby-yoga-mat`, `hobby-microphone`, `hobby-guitar`, `hobby-drum-kit`, `hobby-ballet-barre`, `hobby-upright-piano`, `hobby-grand-piano`
- `assets/Furniture/Hobby items/IMG_0882.jpeg` — `hobby-mannequin-pink-front`
- `assets/Furniture/Hobby items/IMG_0899.jpeg` — `hobby-tv-lavender-front`, `hobby-tv-blue-front`
- `assets/Furniture/Hobby items/IMG_0900.jpeg` — `hobby-computer-beige-front/back`, `hobby-computer-black-front/back`, `hobby-computer-pink`, `hobby-computer-blue`

### Pet furniture (3 images, 9 sprites)

- `assets/Furniture/Pet Furni 1.jpg` — `pet-decor-bed-classic`, `pet-decor-bed-classic-large`, `pet-decor-feeder-classic`
- `assets/Furniture/Pet Furni 2 Pink.jpg` — `pet-decor-bed-pink`, `pet-decor-bed-pink-large`, `pet-decor-feeder-pink`
- `assets/Furniture/Pet furni Blue.jpg` — `pet-decor-bed-blue`, `pet-decor-bed-blue-large`, `pet-decor-feeder-blue`

### Rare furniture (11 images, 22 sprites)

- `assets/Furniture/Rare Furniture/Bear Clock.JPG` — `rarefind-clock-bear`
- `assets/Furniture/Rare Furniture/Celestial Bed.jpg` — `rarefind-bed-celestial-front/back`
- `assets/Furniture/Rare Furniture/Celestial Clock.JPG` — `rarefind-clock-celestial`
- `assets/Furniture/Rare Furniture/Large Strawberry Rug.JPG` — `rarefind-rug-large-strawberry`
- `assets/Furniture/Rare Furniture/Mermaid furni 1.JPG` — `rarefind-sofa-mermaid-front/back`, `rarefind-armchair-mermaid-front/back`, `rarefind-dresser-mermaid-front/back`
- `assets/Furniture/Rare Furniture/Small Bear and strawberry rug.JPG` — `rarefind-rug-bear`, `rarefind-rug-strawberry`
- `assets/Furniture/Rare Furniture/Strawberry and Bear couch.jpg` — `rarefind-sofa-strawberry-front/back`, `rarefind-sofa-bear-front/back`
- `assets/Furniture/Rare Furniture/Strawberry and cream Clock.JPG` — `rarefind-clock-strawberry`
- `assets/Furniture/Rare Furniture/Strawberry bed.jpg` — `rarefind-bed-strawberry-front/back`
- `assets/Furniture/Rare Furniture/Teddy Bear bed.jpg` — `rarefind-bed-teddy-front/back`
- `assets/Furniture/Rare Furniture/Vintage Strawberry Bed.JPG` — `rarefind-bed-vintage-strawberry-front/back`

---

## 3. Where the load time actually goes

The heaviest work is the sheets that hold many sprites, because each sprite is a separate flood fill, key and trim:

- `assets/Furni Multi Angles.png` (890 KB, 12 sprites)
- the five pet sheets (12 sprites each, 60 in total)
- `assets/IMG_0629.jpeg` (10 hobby sprites)
- the colourway sheets (`Beds 1`, `Couches 1`, `Countertops 1`, `Fridges 1`, `Sinks 1`, `Ovens 1`, `Lamps 1`, `Easels 1`, `Sewing Machines 1`, `Treadmills 1`)
- the 27 avatar faces (small, but every one runs edge cleanup on both a green and a magenta pass)

Pre-cutting those alone would remove most of the startup cost.
