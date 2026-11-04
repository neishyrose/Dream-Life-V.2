/* ============================================================
   data.js — palettes, careers, pixel-art sprite painters
   Every sprite is drawn from chunky rectangles so it stays
   crisp and pixelated at any scale.
   ============================================================ */
'use strict';

const SKIN = '#f7d5c0';
const SKIN_SHADE = '#eab49a';
const BROW = '#b98a5e';

const CAREERS = [
  { id: 'artist', name: 'Artist' },
  { id: 'fitness', name: 'Fitness Instructor' },
  { id: 'personal-trainer', name: 'Personal Trainer' },
  { id: 'gymnast', name: 'Gymnast' },
  { id: 'dancer', name: 'Dancer' },
  { id: 'musician', name: 'Musician' },
  { id: 'author', name: 'Author' },
  { id: 'actress', name: 'Actress' },
  { id: 'fashion', name: 'Fashion Designer' },
  { id: 'chef', name: 'Chef' },
  { id: 'popstar', name: 'Pop Star' },
  { id: 'vet', name: 'Veterinarian' },
];

// sprite bounding boxes in pixel-art units (w x h)
const SPRDIM = {
  bed: [20, 16],
  fridge: [12, 18],
  stove: [12, 14],
  door: [10, 20],
};

// helper factory: returns R(x, y, w, h, color) drawing chunky rects
function makeR(ctx, u, ox, oy) {
  return function (x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(ox + x * u, oy + y * u, Math.max(1, w * u), Math.max(1, h * u));
  };
}

const SPRITES = {

  bed(R) {
    R(0, 0, 20, 3, '#f5c6d6');      // headboard
    R(0, 0, 2, 6, '#e8a8bd');       // posts
    R(18, 0, 2, 6, '#e8a8bd');
    R(1, 6, 18, 7, '#fff7fb');      // mattress
    R(3, 6, 5, 3, '#ffffff');       // pillow
    R(8, 6, 3, 3, '#fde9f0');
    R(1, 9, 18, 6, '#cbb7ea');      // quilt
    R(1, 11, 18, 1, '#b9a2dd');     // quilt stripe
    R(1, 13, 18, 1, '#c3abe2');
    R(0, 14, 20, 2, '#e8a8bd');     // foot rail
  },

  fridge(R) {
    R(0, 0, 12, 16, '#f9c6d8');     // body
    R(0, 0, 12, 1, '#fbd9e6');      // top highlight
    R(0, 6, 12, 1, '#e79ab4');      // door seam
    R(9, 2, 1, 3, '#bfeef5');       // handles
    R(9, 8, 1, 3, '#bfeef5');
    R(2, 2, 2, 2, '#f66d8e');       // heart magnet
    R(5, 2, 1, 1, '#f9e2a0');       // star magnet
    R(5, 3, 1, 1, '#f9e2a0');
    R(1, 16, 2, 2, '#d8a8b8');      // feet
    R(9, 16, 2, 2, '#d8a8b8');
  },

  stove(R) {
    R(0, 0, 12, 3, '#a8d8bf');      // cooktop
    R(1, 1, 2, 1, '#5a6a5f');       // burners
    R(5, 1, 2, 1, '#5a6a5f');
    R(9, 1, 2, 1, '#5a6a5f');
    R(0, 3, 12, 9, '#bfe3cf');      // body
    R(1, 4, 1, 1, '#fff7fb');       // knobs
    R(4, 4, 1, 1, '#fff7fb');
    R(7, 4, 1, 1, '#fff7fb');
    R(2, 6, 8, 5, '#f7e6c9');       // oven window
    R(5, 8, 3, 2, '#e8a95c');       // baking bun
    R(1, 12, 2, 2, '#8fbfa5');      // feet
    R(9, 12, 2, 2, '#8fbfa5');
  },

  door(R) {
    R(0, 0, 10, 20, '#e8d5ef');     // frame
    R(1, 1, 8, 18, '#fdf3f8');      // door
    R(2, 3, 6, 6, '#f4e3ee');       // upper panel
    R(2, 11, 6, 6, '#f4e3ee');      // lower panel
    R(7, 10, 1, 2, '#e8b84c');      // knob
  },
};

/* ------------------------------------------------------------
   drawAvatar — the main character, built in layers.
   Draws into a 14 x 32 unit box, anchored bottom-center.
   look: {hair, top, bottom, shoes} style keys ('none' allowed).
   ------------------------------------------------------------ */
function drawAvatar(ctx, ax, ayBottom, u, look) {
  look = look || {};
  const ox = ax - 7 * u;
  const oy = ayBottom - 32 * u;
  const R = makeR(ctx, u, ox, oy);
  const hair = look.hair || 'none';
  const top = look.top || 'tank';
  const bottom = look.bottom || 'panties';
  const shoes = look.shoes || 'none';
  const hairC = look.hairC || '#b98a5e';
  const skinC = look.skinC || SKIN;
  const skinShadeC = look.skinShadeC || SKIN_SHADE;

  // legs + feet (skin)
  R(3, 21, 3, 9, skinC);
  R(8, 21, 3, 9, skinC);
  R(3, 30, 3, 2, skinC);
  R(8, 30, 3, 2, skinC);

  // bottom garment
  if (bottom === 'panties') {
    R(2, 18, 10, 3, '#ffffff');
    R(2, 20, 10, 1, '#e4dcf0');
  } else if (bottom === 'shorts') {
    R(2, 18, 10, 4, look.botC || '#9edec0');
    R(2, 21, 10, 1, '#ffffff');
  } else if (bottom === 'skirt') {
    R(2, 18, 10, 2, look.botC || '#f9c9a8');
    R(1, 20, 12, 4, look.botC || '#f9c9a8');
    R(1, 23, 12, 1, '#ffffff');
  } else if (bottom === 'jeans') {
    R(2, 18, 10, 4, look.botC || '#a3c8ee');
    R(3, 21, 3, 5, look.botC || '#a3c8ee');
    R(8, 21, 3, 5, look.botC || '#a3c8ee');
    R(3, 25, 3, 1, '#ffffff');
    R(8, 25, 3, 1, '#ffffff');
  }

  // torso + arms (skin)
  R(2, 9, 10, 9, skinC);
  R(0, 9, 2, 10, skinC);
  R(12, 9, 2, 10, skinC);
  R(6, 8, 2, 1, skinShadeC); // neck shadow

  // top garment
  if (top === 'tank') {
    R(3, 10, 8, 7, '#ffffff');
    R(4, 9, 1, 2, '#ffffff');
    R(9, 9, 1, 2, '#ffffff');
    R(3, 16, 8, 1, '#e4e4f0');
  } else if (top === 'tee') {
    R(2, 9, 10, 7, look.topC || '#f7a8c4');
    R(0, 9, 2, 3, look.topC || '#f7a8c4');
    R(12, 9, 2, 3, look.topC || '#f7a8c4');
    R(6, 11, 2, 2, '#ffffff'); // little heart
    R(2, 15, 10, 1, '#ffffff');
  } else if (top === 'sweater') {
    R(2, 8, 10, 9, look.topC || '#c3aee8');
    R(0, 8, 2, 10, look.topC || '#c3aee8');
    R(12, 8, 2, 10, look.topC || '#c3aee8');
    R(0, 17, 2, 1, '#ffffff');
    R(12, 17, 2, 1, '#ffffff');
    R(2, 16, 10, 1, '#b49ddd');
  }

  // shoes
  if (shoes === 'sneakers') {
    R(3, 30, 3, 2, look.shoeC || '#f7a8c4');
    R(8, 30, 3, 2, look.shoeC || '#f7a8c4');
    R(3, 31, 3, 1, '#ffffff');
    R(8, 31, 3, 1, '#ffffff');
  } else if (shoes === 'boots') {
    R(3, 28, 3, 4, look.shoeC || '#f9e2a0');
    R(8, 28, 3, 4, look.shoeC || '#f9e2a0');
  }

  // head
  R(3, 0, 8, 8, skinC);
  R(3, 7, 8, 1, skinShadeC);

  // face
  R(4, 2, 2, 1, BROW);
  R(8, 2, 2, 1, BROW);
  R(4, 3, 2, 2, '#5a4a6a'); // eyes
  R(8, 3, 2, 2, '#5a4a6a');
  R(4, 3, 1, 1, '#8f7fa5');
  R(8, 3, 1, 1, '#8f7fa5');
  R(3, 5, 1, 1, '#f5b8c9'); // blush
  R(10, 5, 1, 1, '#f5b8c9');
  R(6, 6, 2, 1, '#d98a7a'); // smile

  // hair
  if (hair === 'bob') {
    R(2, 0, 10, 2, hairC);
    R(2, 2, 2, 6, hairC);
    R(10, 2, 2, 6, hairC);
    R(3, 2, 8, 1, hairC);
  } else if (hair === 'long') {
    R(2, 0, 10, 2, hairC);
    R(2, 2, 2, 14, hairC);
    R(10, 2, 2, 14, hairC);
    R(3, 2, 8, 1, hairC);
  } else if (hair === 'ponytail') {
    R(2, 0, 10, 2, hairC);
    R(3, 2, 8, 1, hairC);
    R(11, 1, 2, 8, hairC);
  } else if (hair === 'pixie') {
    R(2, 0, 10, 3, hairC);
    R(3, 3, 8, 1, hairC);
  } else if (hair === 'curly') {
    R(2, 0, 10, 3, hairC);
    R(1, 1, 2, 2, hairC);
    R(11, 1, 2, 2, hairC);
    R(3, 3, 8, 1, hairC);
  } else if (hair === 'buns') {
    R(2, 0, 10, 2, hairC);
    R(1, 0, 3, 2, hairC);
    R(10, 0, 3, 2, hairC);
    R(3, 2, 8, 1, hairC);
  } else if (hair === 'unicorn') {
    R(2, 0, 10, 2, '#c3aee8');
    R(2, 2, 2, 14, '#f7a8c4');
    R(10, 2, 2, 14, '#9edec0');
    R(2, 4, 2, 2, '#c3aee8');
    R(10, 8, 2, 2, '#c3aee8');
    R(3, 2, 8, 1, '#f9d5e8');
  }
  const accessories = Array.isArray(look.accessories)
    ? look.accessories : (look.accessory ? [look.accessory] : []);
  if (accessories.includes('cloth-purple-beret')) {
    R(2, 0, 10, 2, '#9c79c9');
    R(3, 2, 8, 1, '#b79bdc');
    R(10, 1, 2, 1, '#d8c5f4');
  }
  if (accessories.includes('cloth-purple-choker-set')) {
    R(5, 8, 4, 1, '#9c79c9');
    R(6, 9, 2, 1, '#d8c5f4');
  }
}
/* ------------------------------------------------------------
   Imported art — provided pictures are cut out at load.
   Each sprite is keyed out (background made transparent), then
   trimmed to its bounding box. Missing images are skipped, with
   hand-drawn pixel sprites used as a fallback where applicable.
   ------------------------------------------------------------ */
const ASSET_FILES = {
  moodFrame: 'assets/IMG_0691.jpeg',
  avatarSkinLightest: 'assets/Avatars/Avatar Lightest Skin 2.PNG',
  avatarSkinTan: 'assets/Avatars/Avatar Tan Skin 2.PNG',
  avatarSkinBlack: 'assets/Avatars/Avatar Black Skin.jpg',
  avatarSkinDarkest: 'assets/Avatars/Avatar Darkest Skin.PNG',
  avatarFaceDarkBrownNeutral: 'assets/Avatars/Dark Brown Neutral Face.JPG',
  avatarFaceDarkBrownBored: 'assets/Avatars/Dark Brown Bored Face.PNG',
  avatarFaceDarkBrownSad: 'assets/Avatars/Dark Brown Sad Face.JPG',
  avatarFaceLightBrownNeutral: 'assets/Avatars/Light Brown Neutral Face.JPG',
  avatarFaceLightBrownBored: 'assets/Avatars/Light Brown Bored Face.JPG',
  avatarFaceLightBrownSad: 'assets/Avatars/Light Brown Sad Face.JPG',
  avatarFaceBlueNeutral: 'assets/Avatars/Blue Neutral Face.JPG',
  avatarFaceBlueBored: 'assets/Avatars/Blue Bored Face.PNG',
  avatarFaceBlueSad: 'assets/Avatars/Blue Eyes Sad Face.JPG',
  avatarFaceGreenNeutral: 'assets/Avatars/Neutral Green Face.jpg',
  avatarFaceGreenBored: 'assets/Avatars/Bored Face Green.jpg',
  avatarFaceGreenSad: 'assets/Avatars/Sad face Green.jpg',
  avatarFaceHappyAllSkins: 'assets/Avatars/Happy face all skin colours.jpg',
  avatarHandLightest: 'assets/Avatars/Lightest Skin arm.PNG',
  avatarHandTan: 'assets/Avatars/Tan skin arm.PNG',
  avatarHandBlack: 'assets/Avatars/Black skin arm.PNG',
  avatarHandDarkest: 'assets/Avatars/Darkest skin arm.PNG',
  developerOhNoFace: 'assets/Avatars/developers oh no face.jpg',
  multiFurniture: 'assets/Furni Multi Angles.heic',
  furnitureBeds: 'assets/Furniture/Beds 1.jpg',
  furnitureCouches: 'assets/Furniture/Couches 1.jpg',
  furnitureCounters: 'assets/Furniture/Countertops 1.jpg',
  furnitureFridges: 'assets/Furniture/Fridges 1.jpg',
  furnitureSinks: 'assets/Furniture/Sinks 1.jpg',
  arcadeMachineFront: 'assets/Furniture/Arcade Machine Front.JPG',
  arcadeMachineBack: 'assets/Furniture/Arcade Machine Back.JPG',
  rareBearClock: 'assets/Furniture/Rare Furniture/Bear Clock.JPG',
  rareCelestialBed: 'assets/Furniture/Rare Furniture/Celestial Bed.jpg',
  rareCelestialClock: 'assets/Furniture/Rare Furniture/Celestial Clock.JPG',
  rareLargeStrawberryRug: 'assets/Furniture/Rare Furniture/Large Strawberry Rug.JPG',
  rareMermaidFurniture: 'assets/Furniture/Rare Furniture/Mermaid furni 1.JPG',
  rareSmallBearStrawberryRugs: 'assets/Furniture/Rare Furniture/Small Bear and strawberry rug.JPG',
  rareStrawberryBearCouch: 'assets/Furniture/Rare Furniture/Strawberry and Bear couch.jpg',
  rareStrawberryClock: 'assets/Furniture/Rare Furniture/Strawberry and cream Clock.JPG',
  rareStrawberryBed: 'assets/Furniture/Rare Furniture/Strawberry bed.jpg',
  rareTeddyBearBed: 'assets/Furniture/Rare Furniture/Teddy Bear bed.jpg',
  rareVintageStrawberryBed: 'assets/Furniture/Rare Furniture/Vintage Strawberry Bed.JPG',
  sewingMachines: 'assets/Hobby Items/Sewing Machines 1.jpg',
  careerHobbyTelevisions: 'assets/Furniture/Hobby items/IMG_0899.jpeg',
  careerHobbyComputers: 'assets/Furniture/Hobby items/IMG_0900.jpeg',
  careerHobbyDraftingTables: 'assets/Furniture/Hobby items/IMG_0901.jpeg',
  careerHobbyMirrorAndTV: 'assets/Furniture/Hobby items/IMG_0902.jpeg',
  careerHobbyInstruments: 'assets/Furniture/Hobby items/IMG_0904.jpeg',
  careerHobbyPianos: 'assets/Furniture/Hobby items/IMG_0905.jpeg',
  careerHobbyMusicAndFitness: 'assets/Furniture/Hobby items/IMG_0906.jpeg',
  careerHobbyStudio: 'assets/Furniture/Hobby items/IMG_0907.jpeg',
  careerHobbyMannequins: 'assets/Furniture/Hobby items/IMG_0882.jpeg',
  hobby: 'assets/IMG_0629.jpeg',
  handbag: 'assets/Orange Handbag.jpg',
  hairBun: 'assets/Hair/Messy Bun Brown 1.jpg',
  hairBlackBob: 'assets/Hair/Hair Black Bob.jpg',
  hairBlackPixie: 'assets/Hair/Hair Black Pixie Cut.jpg',
  hairBrownCurls: 'assets/Hair/Hair Brown Curls.jpg',
  hairNaturalRed: 'assets/Hair/Hair Natural Red.jpg',
  hairSideFringePonytail: 'assets/Hair/Hair Side Fringe Ponytail.jpg',
  hairBraidedUpdo: 'assets/Hair/Hair braided updo.jpg',
  hairBlueBunPinkBow: 'assets/Hair/Blue Bun with Pink Bow Hairstyle.jpg',
  hairSpaceBuns: 'assets/Hair/Space Buns.jpg',
  hairHalfUpdo: 'assets/Hair/Half Updo 1.jpg',
  hairCornrowUpdo: 'assets/Hair/Hairstyles Cornrow updo.jpg',
  purpleBeret: 'assets/Clothes/Purple Beret.jpg',
  purpleChokerSet: 'assets/Clothes/Purple Choker Necklace Set.jpg',
  purpleTiara: 'assets/Clothes/Purple Tiara.jpg',
  dressChef: 'assets/Clothes/Career Unlockables/Dress Chef Outfit.jpg',
  dressDamsel: 'assets/Clothes/Level 2 Clothing/Damsel Dress.jpg',
  clothJeansDark: 'assets/Clothes/Basic clothes/High waisted Jeans Dark Blue.jpg',
  clothJeansLight: 'assets/Clothes/Basic clothes/Pants High Waisted Jeans Light Blue.jpg',
  clothJeansBlack: 'assets/Clothes/Basic clothes/Pants High waisted Jeans Black.jpg',
  clothJeansLow: 'assets/Clothes/Basic clothes/Pants Low Waisted Jeans.jpg',
  clothHeelsBlack: 'assets/Clothes/Basic clothes/Shoes Black Strappy Heels.jpg',
  clothTshirtPink: 'assets/Clothes/Basic clothes/Tops Loose Tshirt Pink.jpg',
  clothTshirtStrawberry: 'assets/Clothes/Basic clothes/Tops Loose Tshirt Strawberry.jpg',
  clothTshirtBlue: 'assets/Clothes/Basic clothes/Tops Tshirt Loose Blue.jpg',
  clothOmbreDress: 'assets/Clothes/Rare Finds Clothing/Dress Purple pink Ombre Rare.jpg',
  card1MushroomBag: 'assets/Card Outfits/Mushroom Outfit Collection 1 Bag.jpg',
  card1MushroomOveralls: 'assets/Card Outfits/Mushroom Outfit Collection 1 Dress (Overalls).jpg',
  card1MushroomHair: 'assets/Card Outfits/Mushroom Outfit Collection 1 Hair.jpg',
  card1MushroomHat: 'assets/Card Outfits/Mushroom Outfit Collection 1 Hat.jpg',
  card1MushroomShoes: 'assets/Card Outfits/Mushroom Outfit Collection 1 Shoes.jpg',
  petCatBlack: 'assets/Black Cat.JPG',
  petCatBrown: 'assets/Brown Cat.JPG',
  petCatWhite: 'assets/White Cat.JPG',
  petDogBlackSausage: 'assets/Black Sausage Dog.JPG',
  petDogGolden: 'assets/Golden retriever Dog.JPG',
  petDogMaltese: 'assets/White Maltese Dog.JPG',
  petFurniClassic: 'assets/Furniture/Pet Furni 1.jpg',
  petFurniPink: 'assets/Furniture/Pet Furni 2 Pink.jpg',
  petFurniBlue: 'assets/Furniture/Pet furni Blue.jpg',
  petCatTowerBlue: 'assets/Furniture/Cat tower blue.jpg',
  petCatTowerGreen: 'assets/Furniture/Green Cat Tower.jpg',
  floorCarpet: 'assets/Carpeted Flooring.jpg',
  room: 'assets/Basic Room.jpg',
  cleaningRoomIcons: 'assets/Room Icons.JPG',
  cleaningUtilityIcons: 'assets/Icons 2.JPG',
};

const MULTI_FURNITURE_CROP_REGIONS = [
  ['multi-sofa-front', 0.025, 0.020, 0.250, 0.240], ['multi-sofa-back', 0.275, 0.020, 0.245, 0.235],
  ['multi-armchair-front', 0.550, 0.020, 0.205, 0.240], ['multi-armchair-back', 0.755, 0.035, 0.220, 0.215],
  ['multi-bed-blue', 0.525, 0.255, 0.230, 0.240], ['multi-bed-lavender', 0.755, 0.270, 0.230, 0.220],
  ['multi-chair-front', 0.090, 0.495, 0.150, 0.230], ['multi-chair-back', 0.310, 0.515, 0.150, 0.220],
  ['multi-table-mint', 0.530, 0.500, 0.225, 0.225], ['multi-table-peach', 0.755, 0.500, 0.225, 0.225],
  ['multi-bookcase-front', 0.075, 0.720, 0.160, 0.275], ['multi-bookcase-back', 0.310, 0.735, 0.160, 0.255],
];
const THREE_COLUMN_ANGLE_ITEMS = [
  ['angle-bed-patchwork', 'furnitureBeds', 0, 0.355, 0, 0.355],
  ['angle-bed-lavender-canopy', 'furnitureBeds', 0.35, 0.32, 0.35, 0.32],
  ['angle-bed-garden', 'furnitureBeds', 0.675, 0.325, 0.675, 0.325],
  ['angle-sofa-peony', 'furnitureCouches', 0.005, 0.34, 0.005, 0.34],
  ['angle-sofa-lavender', 'furnitureCouches', 0.35, 0.32, 0.35, 0.32],
  ['angle-sofa-garden', 'furnitureCouches', 0.665, 0.33, 0.665, 0.33],
  ['angle-counter-blush', 'furnitureCounters', 0.025, 0.31, 0.025, 0.31],
  ['angle-counter-lavender', 'furnitureCounters', 0.35, 0.315, 0.35, 0.315],
  ['angle-counter-ivy', 'furnitureCounters', 0.685, 0.31, 0.685, 0.31],
  ['angle-fridge-peony', 'furnitureFridges', 0.05, 0.23, 0.05, 0.23],
  ['angle-fridge-lavender', 'furnitureFridges', 0.39, 0.21, 0.39, 0.21],
  ['angle-fridge-ivy', 'furnitureFridges', 0.70, 0.23, 0.70, 0.23],
  ['hobby-sewing-pink', 'sewingMachines', 0.035, 0.29, 0.05, 0.28],
  ['hobby-sewing-lavender', 'sewingMachines', 0.35, 0.31, 0.36, 0.30],
  ['hobby-sewing-green', 'sewingMachines', 0.67, 0.32, 0.69, 0.29],
];
const THREE_COLUMN_ANGLE_CROP_REGIONS = THREE_COLUMN_ANGLE_ITEMS.flatMap(([id, img, frontX, frontW, backX, backW]) => [
  [id + '-front', img, frontX, 0, frontW, 0.515],
  [id + '-back', img, backX, 0.515, backW, 0.485],
]);
const SINK_ANGLE_CROP_REGIONS = [
  ['angle-sink-blush-front', 0.03, 0, 0.22, 0.5], ['angle-sink-blush-back', 0.27, 0, 0.23, 0.5],
  ['angle-sink-lavender-front', 0.525, 0, 0.235, 0.5], ['angle-sink-lavender-back', 0.76, 0, 0.23, 0.5],
  ['angle-sink-mint-front', 0.03, 0.5, 0.24, 0.5], ['angle-sink-mint-back', 0.27, 0.5, 0.24, 0.5],
  ['angle-sink-rustic-front', 0.525, 0.5, 0.24, 0.5], ['angle-sink-rustic-back', 0.76, 0.5, 0.23, 0.5],
].map(([id, x, y, w, h]) => [id, 'furnitureSinks', x, y, w, h]);
const HOBBY_CROP_REGIONS = [
  ['hobby-sewing', 0.060, 0.045, 0.245, 0.340], ['hobby-bookcase', 0.690, 0.015, 0.230, 0.400],
  ['hobby-dumbbells', 0.060, 0.390, 0.170, 0.210], ['hobby-yoga-mat', 0.250, 0.420, 0.175, 0.180], ['hobby-microphone', 0.455, 0.385, 0.090, 0.220],
  ['hobby-guitar', 0.575, 0.330, 0.135, 0.280], ['hobby-drum-kit', 0.720, 0.360, 0.240, 0.280], ['hobby-ballet-barre', 0.065, 0.585, 0.240, 0.360],
  ['hobby-upright-piano', 0.385, 0.600, 0.235, 0.350], ['hobby-grand-piano', 0.680, 0.590, 0.265, 0.380],
];
const CAREER_HOBBY_CROP_REGIONS = [
  ['hobby-tv-pink-front', 'careerHobbyTelevisions', 0.00, 0.00, 0.18, 1.00],
  ['hobby-tv-pink-back', 'careerHobbyTelevisions', 0.18, 0.00, 0.16, 1.00],
  ['hobby-tv-lavender-front', 'careerHobbyTelevisions', 0.34, 0.00, 0.17, 1.00],
  ['hobby-tv-lavender-back', 'careerHobbyTelevisions', 0.51, 0.00, 0.17, 1.00],
  ['hobby-tv-blue-front', 'careerHobbyTelevisions', 0.665, 0.00, 0.165, 1.00],
  ['hobby-tv-blue-back', 'careerHobbyTelevisions', 0.84, 0.00, 0.16, 1.00],
  ['hobby-computer-beige-front', 'careerHobbyComputers', 0.00, 0.00, 0.170, 1.00],
  ['hobby-computer-beige-back', 'careerHobbyComputers', 0.18, 0.00, 0.16, 1.00],
  ['hobby-computer-black-front', 'careerHobbyComputers', 0.34, 0.00, 0.165, 1.00],
  ['hobby-computer-black-back', 'careerHobbyComputers', 0.51, 0.00, 0.16, 1.00],
  ['hobby-computer-pink', 'careerHobbyComputers', 0.665, 0.00, 0.165, 1.00],
  ['hobby-computer-blue', 'careerHobbyComputers', 0.84, 0.00, 0.16, 1.00],
  ['hobby-drafting-table-pink-front', 'careerHobbyDraftingTables', 0.21, 0.00, 0.29, 0.50],
  ['hobby-drafting-table-pink-back', 'careerHobbyDraftingTables', 0.51, 0.00, 0.33, 0.50],
  ['hobby-drafting-table-blue-front', 'careerHobbyDraftingTables', 0.21, 0.50, 0.29, 0.50],
  ['hobby-drafting-table-blue-back', 'careerHobbyDraftingTables', 0.51, 0.50, 0.33, 0.50],
  ['hobby-full-length-mirror', 'careerHobbyMirrorAndTV', 0.05, 0.04, 0.44, 0.92],
  ['hobby-tv-console', 'careerHobbyMirrorAndTV', 0.55, 0.22, 0.40, 0.70],
  ['hobby-guitar-acoustic-front', 'careerHobbyInstruments', 0.04, 0.00, 0.22, 0.49],
  ['hobby-guitar-acoustic-back', 'careerHobbyInstruments', 0.04, 0.51, 0.22, 0.48],
  ['hobby-guitar-electric-front', 'careerHobbyInstruments', 0.36, 0.00, 0.20, 0.49],
  ['hobby-guitar-electric-back', 'careerHobbyInstruments', 0.36, 0.51, 0.20, 0.48],
  ['hobby-drum-kit-front', 'careerHobbyInstruments', 0.65, 0.00, 0.33, 0.49],
  ['hobby-drum-kit-back', 'careerHobbyInstruments', 0.65, 0.51, 0.33, 0.48],
  ['hobby-upright-piano-front', 'careerHobbyPianos', 0.16, 0.00, 0.29, 0.49],
  ['hobby-upright-piano-back', 'careerHobbyPianos', 0.16, 0.51, 0.29, 0.48],
  ['hobby-grand-piano-front', 'careerHobbyPianos', 0.55, 0.00, 0.34, 0.49],
  ['hobby-grand-piano-back', 'careerHobbyPianos', 0.55, 0.51, 0.34, 0.48],
  ['hobby-boombox-front', 'careerHobbyMusicAndFitness', 0.01, 0.00, 0.24, 0.50],
  ['hobby-boombox-back', 'careerHobbyMusicAndFitness', 0.01, 0.50, 0.24, 0.50],
  ['hobby-sheet-music-stand-front', 'careerHobbyMusicAndFitness', 0.26, 0.00, 0.23, 0.50],
  ['hobby-sheet-music-stand-back', 'careerHobbyMusicAndFitness', 0.26, 0.50, 0.23, 0.50],
  ['hobby-yoga-mat-front', 'careerHobbyMusicAndFitness', 0.50, 0.00, 0.23, 0.50],
  ['hobby-yoga-mat-back', 'careerHobbyMusicAndFitness', 0.50, 0.50, 0.23, 0.50],
  ['hobby-dumbbell-rack-front', 'careerHobbyMusicAndFitness', 0.74, 0.00, 0.25, 0.50],
  ['hobby-dumbbell-rack-back', 'careerHobbyMusicAndFitness', 0.74, 0.50, 0.25, 0.50],
  ['hobby-green-screen-front', 'careerHobbyStudio', 0.03, 0.00, 0.32, 0.49],
  ['hobby-green-screen-back', 'careerHobbyStudio', 0.36, 0.00, 0.31, 0.49],
  ['hobby-video-camera-front', 'careerHobbyStudio', 0.03, 0.49, 0.27, 0.50],
  ['hobby-video-camera-back', 'careerHobbyStudio', 0.30, 0.49, 0.25, 0.50],
  ['hobby-standing-microphone-front', 'careerHobbyStudio', 0.56, 0.49, 0.22, 0.50],
  ['hobby-standing-microphone-back', 'careerHobbyStudio', 0.78, 0.49, 0.21, 0.50],
  ['hobby-mannequin-classic-front', 'careerHobbyMannequins', 0.02, 0.00, 0.16, 1.00],
  ['hobby-mannequin-classic-back', 'careerHobbyMannequins', 0.18, 0.00, 0.16, 1.00],
  ['hobby-mannequin-wire-front', 'careerHobbyMannequins', 0.36, 0.00, 0.15, 1.00],
  ['hobby-mannequin-wire-back', 'careerHobbyMannequins', 0.51, 0.00, 0.16, 1.00],
  ['hobby-mannequin-pink-front', 'careerHobbyMannequins', 0.69, 0.00, 0.15, 1.00],
  ['hobby-mannequin-pink-back', 'careerHobbyMannequins', 0.84, 0.00, 0.16, 1.00],
];
const PET_ANIMAL_SHEETS = {
  'pet-cat': 'petCatBlack',
  'pet-cat-brown': 'petCatBrown',
  'pet-cat-white': 'petCatWhite',
  'pet-dog-sausage': 'petDogBlackSausage',
  'pet-dog': 'petDogGolden',
  'pet-dog-maltese': 'petDogMaltese',
};
const PET_ANIMAL_IDS = Object.keys(PET_ANIMAL_SHEETS);
const PET_ANIMAL_POSE_REGIONS = [
  ['idle', 0.025, 0.415],
  ['walk', 0.380, 0.330],
  ['sleep', 0.720, 0.270],
];
const PET_ANIMAL_CROP_REGIONS = Object.entries(PET_ANIMAL_SHEETS).flatMap(([catalogId, img]) =>
  PET_ANIMAL_POSE_REGIONS.flatMap(([pose, y, h]) =>
    Array.from({ length: 4 }, (_, frame) => {
      const id = pose === 'idle' && frame === 0 ? catalogId : catalogId + '-' + pose + '-' + frame;
      const x = catalogId === 'pet-cat-white' && pose === 'idle' && frame === 1 ? 0.265 : frame / 4;
      return [id, img, x, y, 0.25, h];
    })
  )
);
const FURNITURE_CROP_OVERRIDES = {
  'angle-sofa-peony-front': { darkShadowMask: { x: 0.02, y: 0.50, w: 0.96, h: 0.49, maxRed: 35, minGreen: 30, maxGreen: 110, maxBlue: 55, minGreenOverRed: 15, minGreenOverBlue: 5 } },
  'angle-sofa-peony-back': { darkShadowMask: { x: 0.02, y: 0.50, w: 0.96, h: 0.49, maxRed: 35, minGreen: 30, maxGreen: 110, maxBlue: 55, minGreenOverRed: 15, minGreenOverBlue: 5 } },
  'angle-sofa-lavender-front': { darkShadowMask: { x: 0.02, y: 0.50, w: 0.96, h: 0.49, maxRed: 35, minGreen: 30, maxGreen: 110, maxBlue: 55, minGreenOverRed: 15, minGreenOverBlue: 5 } },
  'angle-sofa-lavender-back': { darkShadowMask: { x: 0.02, y: 0.50, w: 0.96, h: 0.49, maxRed: 35, minGreen: 30, maxGreen: 110, maxBlue: 55, minGreenOverRed: 15, minGreenOverBlue: 5 } },
  'angle-sofa-garden-front': { darkShadowMask: { x: 0.02, y: 0.75, w: 0.96, h: 0.24, maxRed: 145, minGreen: 15, maxGreen: 180, maxBlue: 145, minGreenOverRed: -5, minGreenOverBlue: -15 } },
  'angle-sofa-garden-back': { darkShadowMask: { x: 0.02, y: 0.82, w: 0.96, h: 0.17, maxRed: 145, minGreen: 15, maxGreen: 180, maxBlue: 145, minGreenOverRed: -5, minGreenOverBlue: -15 } },
  'angle-fridge-peony-front': { enclosedKeyTolerance: 240 },
  'angle-fridge-peony-back': { enclosedKeyTolerance: 240 },
  'angle-fridge-lavender-front': { enclosedKeyTolerance: 240 },
  'angle-fridge-lavender-back': { enclosedKeyTolerance: 240 },
  'hobby-sewing-pink-front': { enclosedKeyTolerance: 240 },
  'hobby-sewing-pink-back': { enclosedKeyTolerance: 240 },
  'hobby-sewing-lavender-front': { enclosedKeyTolerance: 240 },
  'hobby-sewing-lavender-back': { enclosedKeyTolerance: 240 },
};
const ASSET_CROPS = {
  'cleaning-room-bedroom': { img: 'cleaningRoomIcons', x: 0.073, y: 0.125, w: 0.188, h: 0.345, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-kitchen': { img: 'cleaningRoomIcons', x: 0.294, y: 0.125, w: 0.188, h: 0.345, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-bathroom': { img: 'cleaningRoomIcons', x: 0.518, y: 0.125, w: 0.188, h: 0.345, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-living': { img: 'cleaningRoomIcons', x: 0.740, y: 0.125, w: 0.188, h: 0.345, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-dining': { img: 'cleaningRoomIcons', x: 0.182, y: 0.532, w: 0.190, h: 0.345, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-kids': { img: 'cleaningRoomIcons', x: 0.406, y: 0.532, w: 0.190, h: 0.345, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-outside': { img: 'cleaningRoomIcons', x: 0.628, y: 0.532, w: 0.190, h: 0.345, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-laundry': { img: 'cleaningUtilityIcons', x: 0.073, y: 0.125, w: 0.414, h: 0.750, maxSide: 256, preserveBounds: true, preserveComponents: true },
  'cleaning-room-hallway': { img: 'cleaningUtilityIcons', x: 0.518, y: 0.125, w: 0.414, h: 0.750, maxSide: 256, preserveBounds: true, preserveComponents: true },
  moodFrame: { img: 'moodFrame', x: 0, y: 0, w: 1, h: 1, maxSide: 256, removeGreen: true, preserveBounds: true, preserveComponents: true },
  'avatar-developers-oh-no-face': { img: 'developerOhNoFace', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 220, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, preserveBounds: true, preserveComponents: true },
  'angle-arcade-machine-front': { img: 'arcadeMachineFront', x: 0, y: 0, w: 1, h: 1, maxSide: 900, enclosedKey: true, preserveComponents: true },
  'angle-arcade-machine-back': { img: 'arcadeMachineBack', x: 0, y: 0, w: 1, h: 1, maxSide: 900, enclosedKey: true, preserveComponents: true },
  'avatar-skin-lightest': { img: 'avatarSkinLightest', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  'avatar-skin-tan': { img: 'avatarSkinTan', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  'avatar-skin-black': { img: 'avatarSkinBlack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  'avatar-skin-darkest': { img: 'avatarSkinDarkest', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  'avatar-face-dark-brown-neutral': { img: 'avatarFaceDarkBrownNeutral', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-dark-brown-bored': { img: 'avatarFaceDarkBrownBored', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-dark-brown-sad': { img: 'avatarFaceDarkBrownSad', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-light-brown-neutral': { img: 'avatarFaceLightBrownNeutral', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-light-brown-bored': { img: 'avatarFaceLightBrownBored', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-light-brown-sad': { img: 'avatarFaceLightBrownSad', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-blue-neutral': { img: 'avatarFaceBlueNeutral', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-blue-bored': { img: 'avatarFaceBlueBored', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-blue-sad': { img: 'avatarFaceBlueSad', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-green-neutral': { img: 'avatarFaceGreenNeutral', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeMagenta: true, removeMagentaTolerance: 120, despillMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-green-bored': { img: 'avatarFaceGreenBored', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeMagenta: true, removeMagentaTolerance: 120, despillMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-green-sad': { img: 'avatarFaceGreenSad', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeMagenta: true, removeMagentaTolerance: 120, despillMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-face-happy-all-skins': { img: 'avatarFaceHappyAllSkins', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, despillGreen: true, removeGreenTolerance: 30, removeGreenMinimum: 110, preserveNearWhite: true, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'avatar-hand-lightest': { img: 'avatarHandLightest', x: 0, y: 0, w: 1, h: 1, maxSide: 700, removeGreen: true, removeGreenTolerance: 5, preserveBounds: true, preserveComponents: false, avatarFrame: true, fadeRight: { from: 0.80, to: 0.86 } },
  'avatar-hand-tan': { img: 'avatarHandTan', x: 0, y: 0, w: 1, h: 1, maxSide: 700, removeGreen: true, removeGreenTolerance: 5, preserveBounds: true, preserveComponents: false, avatarFrame: true, fadeRight: { from: 0.80, to: 0.86 } },
  'avatar-hand-black': { img: 'avatarHandBlack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, removeGreen: true, removeGreenTolerance: 5, preserveBounds: true, preserveComponents: false, avatarFrame: true, fadeRight: { from: 0.80, to: 0.86 } },
  'avatar-hand-darkest': { img: 'avatarHandDarkest', x: 0, y: 0, w: 1, h: 1, maxSide: 700, removeGreen: true, removeGreenTolerance: 5, preserveBounds: true, preserveComponents: false, avatarFrame: true, fadeRight: { from: 0.80, to: 0.86 } },
  'cloth-sunshine-handbag': { img: 'handbag', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, removeEnclosedBg: true, removeEnclosedBgAnyColor: true, enclosedBgTolerance: 28 },
  'hair-black-bob': { img: 'hairBlackBob', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true, repairHairGaps: true, repairHairGapMaxArea: 4000 },
  'hair-black-pixie': { img: 'hairBlackPixie', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-brown-curls': { img: 'hairBrownCurls', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-natural-red': { img: 'hairNaturalRed', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-side-fringe-ponytail': { img: 'hairSideFringePonytail', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-braided-updo': { img: 'hairBraidedUpdo', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-long': { img: 'hairBun', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-blue-bun-pink-bow': { img: 'hairBlueBunPinkBow', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-space-buns': { img: 'hairSpaceBuns', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true },
  'hair-half-updo': { img: 'hairHalfUpdo', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-cornrow-updo': { img: 'hairCornrowUpdo', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'cloth-purple-beret': { img: 'purpleBeret', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true },
  'cloth-purple-choker-set': { img: 'purpleChokerSet', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'cloth-purple-tiara': { img: 'purpleTiara', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, avatarFrame: true },
  'cloth-chef-outfit': { img: 'dressChef', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  'cloth-damsel-dress': { img: 'dressDamsel', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 5, removeGreenMinimum: 25, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  // Keep the original 323x700 avatar frame so each garment stays aligned to the body.
  // Key only strongly bright green; pale blue and other garment colours remain intact.
  'cloth-jeans-dark': { img: 'clothJeansDark', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-jeans-light': { img: 'clothJeansLight', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-jeans-black': { img: 'clothJeansBlack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-jeans-low': { img: 'clothJeansLow', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-black-strappy-heels': { img: 'clothHeelsBlack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 5, removeGreenMinimum: 25, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-tshirt-pink': { img: 'clothTshirtPink', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-tshirt-strawberry': { img: 'clothTshirtStrawberry', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 35, removeGreenMinimum: 110, preserveBounds: true, preserveComponents: false, largestComponentOnly: true, avatarFrame: true, frameHeight: 700 },
  'cloth-tshirt-blue': { img: 'clothTshirtBlue', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ombre-dress': { img: 'clothOmbreDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 5, removeGreenMinimum: 25, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-bag': { img: 'card1MushroomBag', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-overalls': { img: 'card1MushroomOveralls', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-hair': { img: 'card1MushroomHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-hat': { img: 'card1MushroomHat', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-shoes': { img: 'card1MushroomShoes', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  ...Object.fromEntries(MULTI_FURNITURE_CROP_REGIONS.map(([id, x, y, w, h]) => [id, {
    img: 'multiFurniture', x, y, w, h, maxSide: 500,
    preserveComponents: !['multi-bookcase-front', 'multi-bookcase-back', 'multi-chair-back', 'multi-table-mint', 'multi-table-peach'].includes(id),
    enclosedKey: ['multi-sofa-front', 'multi-sofa-back', 'multi-bed-blue', 'multi-bed-lavender', 'multi-bookcase-front', 'multi-bookcase-back', 'multi-table-mint', 'multi-table-peach'].includes(id),
    removeGreen: ['multi-sofa-front', 'multi-sofa-back', 'multi-armchair-front', 'multi-armchair-back', 'multi-bed-blue', 'multi-bed-lavender', 'multi-chair-front', 'multi-chair-back'].includes(id),
  }])),
  ...Object.fromEntries(THREE_COLUMN_ANGLE_CROP_REGIONS.concat(SINK_ANGLE_CROP_REGIONS).map(([id, img, x, y, w, h]) => [id, { img, x, y, w, h, maxSide: 500, enclosedKey: true, ...(FURNITURE_CROP_OVERRIDES[id] || {}) }])),
  ...Object.fromEntries(HOBBY_CROP_REGIONS.map(([id, x, y, w, h]) => [id, { img: 'hobby', x, y, w, h, removeEnclosedBg: true }])),
  'floor-carpet': { img: 'floorCarpet', x: 0, y: 0, w: 1, h: 1, maxSide: 800, removeGreen: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tree-classic-front': { img: 'petFurniClassic', x: 0.04, y: 0, w: 0.52, h: 0.94, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tree-classic-back': { img: 'petFurniClassic', x: 0.03, y: 0.30, w: 0.37, h: 0.62, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-bed-classic': { img: 'petFurniClassic', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-feeder-classic': { img: 'petFurniClassic', x: 0.62, y: 0.54, w: 0.37, h: 0.39, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-tree-pink-front': { img: 'petFurniPink', x: 0.04, y: 0, w: 0.52, h: 0.94, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tree-pink-back': { img: 'petFurniPink', x: 0.03, y: 0.30, w: 0.37, h: 0.62, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-bed-pink': { img: 'petFurniPink', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-feeder-pink': { img: 'petFurniPink', x: 0.62, y: 0.54, w: 0.37, h: 0.39, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-tree-blue-front': { img: 'petFurniBlue', x: 0.04, y: 0, w: 0.52, h: 0.94, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tree-blue-back': { img: 'petFurniBlue', x: 0.03, y: 0.30, w: 0.37, h: 0.62, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-bed-blue': { img: 'petFurniBlue', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-feeder-blue': { img: 'petFurniBlue', x: 0.62, y: 0.54, w: 0.37, h: 0.39, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-tower-blue': { img: 'petCatTowerBlue', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tower-green': { img: 'petCatTowerGreen', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  ...Object.fromEntries(PET_ANIMAL_CROP_REGIONS.map(([id, img, x, y, w, h]) => [id, { img, x, y, w, h, maxSide: 280, frameHeight: 260, alignBottom: true, preserveBounds: true, removeGreen: true, componentAnchor: { x: 0.5, y: 0.52 } }])), 
};

ASSET_FILES.furnitureOvens = 'assets/Furniture/Ovens 1.JPG';
ASSET_FILES.furnitureLamps = 'assets/Furniture/Lamps 1.JPG';
ASSET_FILES.furnitureTreadmills = 'assets/Hobby Items/Treadmills 1.JPG';
ASSET_FILES.furnitureEasels = 'assets/Hobby Items/Easels 1.jpg';
ASSET_FILES.furnitureBgBeach = 'assets/Backgrounds/Background Beach.JPG';
ASSET_FILES.furnitureBgCastle = 'assets/Backgrounds/Background Castle.JPG';
ASSET_FILES.furnitureBgOutsideCafe = 'assets/Backgrounds/Background Outside Cafe.JPG';
ASSET_FILES.furnitureBgOvergrownGarden = 'assets/Backgrounds/Background Overgrown Garden.JPG';
ASSET_FILES.furnitureBgSunflowerGarden = 'assets/Backgrounds/Background Sunflower Garden.JPG';
ASSET_FILES.furnitureBgWedding = 'assets/Backgrounds/Background Wedding.JPG';
ASSET_FILES.furnitureBgInsideCafe = 'assets/Backgrounds/Background inside cafe.JPG';
ASSET_FILES.furnitureBgArtClass = 'assets/Backgrounds/Art Class.JPG';
ASSET_FILES.furnitureBgArtGallery = 'assets/Backgrounds/Background Art Gallery.JPG';
ASSET_FILES.furnitureBgAudition = 'assets/Backgrounds/Background Audition stage.JPG';
ASSET_FILES.furnitureBgBookSigning = 'assets/Backgrounds/Background Book Signing.JPG';
ASSET_FILES.furnitureBgCafeKitchen = 'assets/Backgrounds/Background Cafe Kitchen.JPG';
ASSET_FILES.furnitureBgCommercialKitchen = 'assets/Backgrounds/Background Commercial Kitchen.JPG';
ASSET_FILES.furnitureBgCostumeRoom = 'assets/Backgrounds/Background Costume Room.JPG';
ASSET_FILES.furnitureBgGym = 'assets/Backgrounds/Background Gym.JPG';
ASSET_FILES.furnitureBgProductionRoom = 'assets/Backgrounds/Background Production Room.JPG';
ASSET_FILES.furnitureBgRunway = 'assets/Backgrounds/Background Runway.JPG';
ASSET_FILES.furnitureBgVet = 'assets/Backgrounds/Background Vet.JPG';
ASSET_FILES.furnitureBgVlogging = 'assets/Backgrounds/Background Vlogging.JPG';
ASSET_FILES.furnitureBgWritersRoom = 'assets/Backgrounds/Background Writers Room.JPG';
ASSET_FILES.furnitureBgSewingShop = 'assets/Backgrounds/Sewing Shop.JPG';
ASSET_FILES.wallPinkBrick = 'assets/Walls and Floors/Brick Wall Option 1.jpg';
ASSET_FILES.wallBlueBricks = 'assets/Walls and Floors/Wallpaper Blue Bricks.JPG';
ASSET_FILES.wallBluePaint = 'assets/Walls and Floors/Wallpaper Blue Paint .JPG';
ASSET_FILES.wallPinkStriped = 'assets/Walls and Floors/Wallpaper Pink Striped.JPG';
ASSET_FILES.wallDarkBlue = 'assets/Walls and Floors/Wallpaper dark blue.JPG';
ASSET_FILES.wallGrannyFloral = 'assets/Walls and Floors/Wallpaper granny floral.JPG';
ASSET_FILES.wallStarsClouds = 'assets/Walls and Floors/Wallpaper stars and clouds.JPG';
ASSET_FILES.wallVintage = 'assets/Walls and Floors/Wallpaper Vintage .JPG';
ASSET_FILES.wallPurpleStriped = 'assets/Walls and Floors/Wallpaper purple striped.JPG';
ASSET_FILES.wallVintage2 = 'assets/Walls and Floors/Wallpaper vintage 2.JPG';
const WALLPAPER_CROP_REGIONS = [
  ['wall-brick-pink', 'wallPinkBrick'], ['wall-brick-blue', 'wallBlueBricks'],
  ['wall-paint-blue', 'wallBluePaint'], ['wall-stripes-pink', 'wallPinkStriped'],
  ['wall-deep-blue', 'wallDarkBlue'], ['wall-granny-floral', 'wallGrannyFloral'],
  ['wall-stars-clouds', 'wallStarsClouds'],
  ['wall-vintage', 'wallVintage'],
  ['wall-stripes-purple', 'wallPurpleStriped'],
  ['wall-vintage-2', 'wallVintage2'],
];

const ADDITIONAL_ANGLE_REGION_ITEMS = [
  ['angle-oven-peony', 'furnitureOvens', 0.015, 0.305, 0.015, 0.305],
  ['angle-oven-lavender', 'furnitureOvens', 0.345, 0.305, 0.345, 0.305],
  ['angle-oven-ivy', 'furnitureOvens', 0.680, 0.305, 0.680, 0.305],
  ['hobby-treadmill-pink', 'furnitureTreadmills', 0.010, 0.310, 0.010, 0.310],
  ['hobby-treadmill-lavender', 'furnitureTreadmills', 0.345, 0.310, 0.345, 0.310],
  ['hobby-treadmill-woodland', 'furnitureTreadmills', 0.680, 0.310, 0.680, 0.310],
];
const ADDITIONAL_ANGLE_CROPS = ADDITIONAL_ANGLE_REGION_ITEMS.flatMap(([id, img, frontX, frontW, backX, backW]) => [
  [id + '-front', { img, x: frontX, y: 0, w: frontW, h: 0.515, maxSide: 500, enclosedKey: true }],
  [id + '-back', { img, x: backX, y: 0.515, w: backW, h: 0.485, maxSide: 500, enclosedKey: true }],
]);
const LAMP_CROP_REGIONS = [
  ['angle-lamp-peony', 'furnitureLamps', 0.012, 0.330],
  ['angle-lamp-lavender', 'furnitureLamps', 0.345, 0.305],
  ['angle-lamp-ivy', 'furnitureLamps', 0.678, 0.305],
];
const EASEL_CROP_REGIONS = [
  ['hobby-easel-pink-front', 'furnitureEasels', 0.012, 0.152], ['hobby-easel-pink-back', 'furnitureEasels', 0.178, 0.152],
  ['hobby-easel-lavender-front', 'furnitureEasels', 0.345, 0.152], ['hobby-easel-lavender-back', 'furnitureEasels', 0.511, 0.152],
  ['hobby-easel-woodland-front', 'furnitureEasels', 0.678, 0.152], ['hobby-easel-woodland-back', 'furnitureEasels', 0.844, 0.152],
];
const BACKGROUND_CROP_REGIONS = [
  ['background-beach', 'furnitureBgBeach'],
  ['background-castle', 'furnitureBgCastle'],
  ['background-outside-cafe', 'furnitureBgOutsideCafe'],
  ['background-overgrown-garden', 'furnitureBgOvergrownGarden'],
  ['background-sunflower-garden', 'furnitureBgSunflowerGarden'],
  ['background-wedding', 'furnitureBgWedding'],
  ['background-inside-cafe', 'furnitureBgInsideCafe'],
  ['background-art-class', 'furnitureBgArtClass'],
  ['background-art-gallery', 'furnitureBgArtGallery'],
  ['background-audition-room', 'furnitureBgAudition'],
  ['background-book-signing', 'furnitureBgBookSigning'],
  ['background-cafe-kitchen', 'furnitureBgCafeKitchen'],
  ['background-commercial-kitchen', 'furnitureBgCommercialKitchen'],
  ['background-costume-room', 'furnitureBgCostumeRoom'],
  ['background-gym', 'furnitureBgGym'],
  ['background-production-room', 'furnitureBgProductionRoom'],
  ['background-runway', 'furnitureBgRunway'],
  ['background-vet', 'furnitureBgVet'],
  ['background-vlogging', 'furnitureBgVlogging'],
  ['background-writers-room', 'furnitureBgWritersRoom'],
  ['background-sewing-shop', 'furnitureBgSewingShop'],
];
const RARE_FURNITURE_CROP_REGIONS = [
  ['rarefind-clock-bear', 'rareBearClock', 0, 0, 1, 1],
  ['rarefind-clock-celestial', 'rareCelestialClock', 0, 0, 1, 1],
  ['rarefind-clock-strawberry', 'rareStrawberryClock', 0, 0, 1, 1],
  ['rarefind-bed-celestial-front', 'rareCelestialBed', 0, 0, 0.49, 1],
  ['rarefind-bed-celestial-back', 'rareCelestialBed', 0.51, 0, 0.49, 1],
  ['rarefind-bed-strawberry-front', 'rareStrawberryBed', 0, 0, 0.49, 1],
  ['rarefind-bed-strawberry-back', 'rareStrawberryBed', 0.51, 0, 0.49, 1],
  ['rarefind-bed-teddy-front', 'rareTeddyBearBed', 0, 0, 0.49, 1],
  ['rarefind-bed-teddy-back', 'rareTeddyBearBed', 0.51, 0, 0.49, 1],
  ['rarefind-bed-vintage-strawberry-front', 'rareVintageStrawberryBed', 0, 0, 0.49, 1],
  ['rarefind-bed-vintage-strawberry-back', 'rareVintageStrawberryBed', 0.51, 0, 0.49, 1],
  ['rarefind-rug-large-strawberry', 'rareLargeStrawberryRug', 0, 0, 1, 1],
  ['rarefind-rug-bear', 'rareSmallBearStrawberryRugs', 0.02, 0.30, 0.64, 0.66, { componentAnchor: { x: 0.48, y: 0.54 }, preserveComponents: false }],
  ['rarefind-rug-strawberry', 'rareSmallBearStrawberryRugs', 0.28, 0.02, 0.68, 0.70, { componentAnchor: { x: 0.56, y: 0.54 }, preserveComponents: false }],
  ['rarefind-sofa-mermaid-front', 'rareMermaidFurniture', 0, 0, 0.4, 0.54],
  ['rarefind-sofa-mermaid-back', 'rareMermaidFurniture', 0, 0.53, 0.4, 0.47],
  ['rarefind-armchair-mermaid-front', 'rareMermaidFurniture', 0.4, 0, 0.3, 0.54],
  ['rarefind-armchair-mermaid-back', 'rareMermaidFurniture', 0.4, 0.53, 0.3, 0.47],
  ['rarefind-dresser-mermaid-front', 'rareMermaidFurniture', 0.7, 0, 0.3, 0.52],
  ['rarefind-dresser-mermaid-back', 'rareMermaidFurniture', 0.7, 0.53, 0.3, 0.47],
  ['rarefind-sofa-strawberry-front', 'rareStrawberryBearCouch', 0, 0, 0.5, 0.54],
  ['rarefind-sofa-strawberry-back', 'rareStrawberryBearCouch', 0, 0.53, 0.5, 0.47],
  ['rarefind-sofa-bear-front', 'rareStrawberryBearCouch', 0.5, 0, 0.5, 0.54],
  ['rarefind-sofa-bear-back', 'rareStrawberryBearCouch', 0.5, 0.53, 0.5, 0.47],
];
Object.assign(ASSET_CROPS,
  Object.fromEntries(CAREER_HOBBY_CROP_REGIONS.map(([id, img, x, y, w, h]) => [id, {
    img, x, y, w, h, maxSide: 800, preserveBounds: true, preserveComponents: true,
    removeEnclosedBg: true, removeEnclosedBgAnyColor: true, enclosedBgTolerance: 36,
    removeGreen: true, removeGreenTolerance: 70, removeGreenMinimum: 170,
  }])),
  Object.fromEntries(ADDITIONAL_ANGLE_CROPS),
  Object.fromEntries(LAMP_CROP_REGIONS.map(([id, img, x, w]) => [id, { img, x, y: 0, w, h: 1, maxSide: 600, enclosedKey: true }])),
  Object.fromEntries(EASEL_CROP_REGIONS.map(([id, img, x, w]) => [id, { img, x, y: 0, w, h: 1, maxSide: 600, enclosedKey: true }])),
  Object.fromEntries(BACKGROUND_CROP_REGIONS.map(([id, img]) => [id, { img, x: 0, y: 0, w: 1, h: 1, maxSide: 900, preserveBounds: true, preserveComponents: true, skipBackgroundRemoval: true }])),
  Object.fromEntries(WALLPAPER_CROP_REGIONS.map(([id, img]) => [id, {
    img, x: 0, y: 0, w: 1, h: 1, maxSide: 900, preserveBounds: true, preserveComponents: true,
    enclosedKey: true, enclosedKeyTolerance: 320, removeGreen: true, removeGreenMinimum: 10,
  }])),
  Object.fromEntries(RARE_FURNITURE_CROP_REGIONS.map(([id, img, x, y, w, h, options]) => [id, {
    img, x, y, w, h, maxSide: 900, enclosedKey: true, preserveComponents: true, ...(options || {}),
  }]))
);
['hobby-tv-blue-front', 'hobby-tv-lavender-front', 'hobby-computer-beige-front', 'hobby-computer-beige-back', 'hobby-computer-black-front', 'hobby-computer-black-back', 'hobby-computer-blue', 'hobby-computer-pink', 'hobby-mannequin-pink-front'].forEach((id) => {
  if (ASSET_CROPS[id]) ASSET_CROPS[id].preserveComponents = false;
});

const ASSETS = { bed: null, fridge: null, stove: null };

function processRegion(img, crop) {
  try {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const sx = Math.round(crop.x * iw);
    const sy = Math.round(crop.y * ih);
    const srcW = Math.round(crop.w * iw);   // source region in the image
    const srcH = Math.round(crop.h * ih);
    if (!srcW || !srcH) return null;
    let sw = srcW;
    let sh = srcH;

    // downscale huge crops (like the full character image) before
    // pixel work so the flood fill stays fast and light on memory
    if (crop.maxSide && Math.max(sw, sh) > crop.maxSide) {
      const k = crop.maxSide / Math.max(sw, sh);
      sw = Math.max(1, Math.round(sw * k));
      sh = Math.max(1, Math.round(sh * k));
    }

    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, sx, sy, srcW, srcH, 0, 0, sw, sh);

    const id = g.getImageData(0, 0, sw, sh);
    const px = id.data;

    // dominant background color along the crop's border strip
    const counts = {};
    let best = null, bestN = 0;
    const step = Math.max(1, Math.round(Math.min(sw, sh) / 40));
    const sample = (x, y) => {
      const i = (y * sw + x) * 4;
      if (!px[i + 3]) return;
      const k = px[i] + ',' + px[i + 1] + ',' + px[i + 2];
      counts[k] = (counts[k] || 0) + 1;
      if (counts[k] > bestN) {
        bestN = counts[k];
        best = [px[i], px[i + 1], px[i + 2]];
      }
    };
    for (let x = 0; x < sw; x += step) { sample(x, 0); sample(x, sh - 1); }
    for (let y = 0; y < sh; y += step) { sample(0, y); sample(sw - 1, y); }
    const bg = best || [95, 205, 95];
    const distBg = (i) => Math.abs(px[i] - bg[0]) + Math.abs(px[i + 1] - bg[1]) + Math.abs(px[i + 2] - bg[2]);
    const floodFillTolerance = Number.isFinite(crop.floodFillTolerance) ? crop.floodFillTolerance : 90;
    const floodFillColorTolerance = Number.isFinite(crop.floodFillColorTolerance) ? crop.floodFillColorTolerance : 45;

    // flood fill from the borders: only background CONNECTED to the
    // edges is removed, so light parts inside the sprite (white pillows,
    // pale handles, highlights) survive instead of being erased
    if (!crop.skipBackgroundRemoval) {
      const state = new Uint8Array(sw * sh); // 0 untouched, 1 queued, 2 removed
      const stack = [];
      const seed = (x, y) => {
        const p = y * sw + x;
        if (state[p]) return;
        if (distBg(p * 4) < 60) { state[p] = 1; stack.push(p); }
      };
      for (let x = 0; x < sw; x++) { seed(x, 0); seed(x, sh - 1); }
      for (let y = 0; y < sh; y++) { seed(0, y); seed(sw - 1, y); }
      while (stack.length) {
        const p = stack.pop();
        if (state[p] === 2) continue;
        state[p] = 2;
        px[p * 4 + 3] = 0;
        const x = p % sw;
        const nbs = [x > 0 ? p - 1 : -1, x < sw - 1 ? p + 1 : -1, p - sw, p + sw];
        for (const q of nbs) {
          if (q < 0 || q >= sw * sh || state[q]) continue;
          // spread only through pixels still close to the background AND
          // gradually darker — dark outlines stop the fill cold
          if (distBg(q * 4) < floodFillTolerance &&
              Math.abs(px[q * 4] - px[p * 4]) +
              Math.abs(px[q * 4 + 1] - px[p * 4 + 1]) +
              Math.abs(px[q * 4 + 2] - px[p * 4 + 2]) < floodFillColorTolerance) {
            state[q] = 1;
            stack.push(q);
          }
        }
      }
    }
    // second pass: enclosed background pockets (like the triangle of
    // green between the character's bent arm and body) never touch the
    // border, so the flood fill can't reach them — key them out here
    const bgIsGreen = bg[1] > bg[0] + 20 && bg[1] > bg[2] + 20;
    if (crop.enclosedKey && bgIsGreen) {
      const keyTolerance = Number.isFinite(crop.enclosedKeyTolerance) ? crop.enclosedKeyTolerance : 170;
      for (let p = 0; p < sw * sh; p++) {
        if (!px[p * 4 + 3]) continue;
        const i = p * 4;
        const d = Math.abs(px[i] - bg[0]) + Math.abs(px[i + 1] - bg[1]) + Math.abs(px[i + 2] - bg[2]);
        if (d < keyTolerance && px[i + 1] > px[i] + 12 && px[i + 1] > px[i + 2] + 12) px[i + 3] = 0;
      }
    }
    if (crop.removeEnclosedBg && (crop.removeEnclosedBgAnyColor || (bg[0] > 235 && bg[1] > 235 && bg[2] > 235))) {
      const tolerance = Number.isFinite(crop.enclosedBgTolerance) ? crop.enclosedBgTolerance : 32;
      for (let p = 0; p < sw * sh; p++) {
        const i = p * 4;
        if (px[i + 3] && distBg(i) < tolerance) px[i + 3] = 0;
      }
    }
    if (crop.removeGreen) {
      const greenTolerance = Number.isFinite(crop.removeGreenTolerance) ? crop.removeGreenTolerance : 10;
      const greenMinimum = Number.isFinite(crop.removeGreenMinimum) ? crop.removeGreenMinimum : 40;
      const preserveGreenRegions = (crop.preserveGreenRegions || []).map((region) => ({
        minX: Math.floor(region.x * sw), maxX: Math.ceil((region.x + region.w) * sw),
        minY: Math.floor(region.y * sh), maxY: Math.ceil((region.y + region.h) * sh),
      }));
      for (let p = 0; p < sw * sh; p++) {
        const i = p * 4;
        if (!px[i + 3]) continue;
        const red = px[i], green = px[i + 1], blue = px[i + 2];
        const colorMin = Math.min(red, green, blue);
        const colorMax = Math.max(red, green, blue);
        if (crop.preserveNearWhite && colorMin >= 160 && colorMax - colorMin <= 80) continue;
        const x = p % sw, y = Math.floor(p / sw);
        const isGreenEyePixel = preserveGreenRegions.some((region) =>
          x >= region.minX && x < region.maxX && y >= region.minY && y < region.maxY);
        if (isGreenEyePixel) continue;
        if (green > red + greenTolerance && green > blue + greenTolerance && green > greenMinimum) {
          px[i + 3] = 0;
        } else if (crop.despillGreen && green > red + 8 && green > blue + 8) {
          px[i + 1] = Math.max(red, blue);
        }
      }
    }
    if (crop.removeMagenta) {
      const magentaTolerance = Number.isFinite(crop.removeMagentaTolerance) ? crop.removeMagentaTolerance : 35;
      for (let p = 0; p < sw * sh; p++) {
        const i = p * 4;
        if (!px[i + 3]) continue;
        if (distBg(i) < magentaTolerance) {
          px[i + 3] = 0;
          continue;
        }
        if (crop.despillMagenta) {
          const red = px[i], green = px[i + 1], blue = px[i + 2];
          if (red > green + 20 && blue > green + 20) {
            px[i] = green;
            px[i + 2] = green;
          }
        }
      }
    }
    if (crop.darkShadowMask) {
      const mask = crop.darkShadowMask;
      const minX = Math.max(0, Math.floor(mask.x * sw));
      const maxX = Math.min(sw, Math.ceil((mask.x + mask.w) * sw));
      const minY = Math.max(0, Math.floor(mask.y * sh));
      const maxY = Math.min(sh, Math.ceil((mask.y + mask.h) * sh));
      for (let y = minY; y < maxY; y++) {
        for (let x = minX; x < maxX; x++) {
          const i = (y * sw + x) * 4;
          if (px[i + 3] && px[i] <= mask.maxRed && px[i + 1] >= mask.minGreen &&
              px[i + 1] <= mask.maxGreen && px[i + 2] <= mask.maxBlue &&
              px[i + 1] - px[i] >= mask.minGreenOverRed &&
              px[i + 1] - px[i + 2] >= mask.minGreenOverBlue) px[i + 3] = 0;
        }
      }
    }

    // drop only tiny stray fragments of neighbouring items caught by
    // generous crop windows; meaningful pieces (like a stove cooktop)
    // stay even when the art separates them from the main body
    if (!crop.preserveComponents) {
      const comp = new Int32Array(sw * sh).fill(-1);
      const sizes = [], sumX = [], sumY = [];
      let bestSize = 0, bestId = -1;
      const stack2 = [];
      for (let p = 0; p < sw * sh; p++) {
        if (comp[p] !== -1 || !px[p * 4 + 3]) continue;
        const id = sizes.length;
        sizes.push(0);
        sumX.push(0);
        sumY.push(0);
        comp[p] = id;
        stack2.push(p);
        while (stack2.length) {
          const q = stack2.pop();
          const qx = q % sw, qy = Math.floor(q / sw);
          sizes[id]++;
          sumX[id] += qx;
          sumY[id] += qy;
          if (sizes[id] > bestSize) { bestSize = sizes[id]; bestId = id; }
          const nbs = [qx > 0 ? q - 1 : -1, qx < sw - 1 ? q + 1 : -1, q - sw, q + sw];
          for (const n of nbs) {
            if (n < 0 || n >= sw * sh || comp[n] !== -1 || !px[n * 4 + 3]) continue;
            comp[n] = id;
            stack2.push(n);
          }
        }
      }
      const minSize = Math.max(40, bestSize * 0.02);
      let anchorId = bestId;
      if (crop.componentAnchor && sizes.length) {
        let nearestDistance = Infinity;
        sizes.forEach((size, index) => {
          if (size < minSize) return;
          const dx = sumX[index] / size - crop.componentAnchor.x * sw;
          const dy = sumY[index] / size - crop.componentAnchor.y * sh;
          const distance = dx * dx + dy * dy;
          if (distance < nearestDistance) { nearestDistance = distance; anchorId = index; }
        });
      }
      for (let p = 0; p < sw * sh; p++) {
        if (!crop.preserveComponents && px[p * 4 + 3] && (crop.componentAnchor ? comp[p] !== anchorId :
            crop.largestComponentOnly ? comp[p] !== bestId : sizes[comp[p]] < minSize)) px[p * 4 + 3] = 0;
      }
    }

    // Dark hair can lose pixels where the key brushes against enclosed
    // strands, leaving clear pinholes right in the middle of the style.
    // Repair them with the surrounding hair colour so a bob never looks
    // chewed along the crown.
    if (crop.repairHairGaps) {
      const holeLimit = Number.isFinite(crop.repairHairGapMaxArea) ? crop.repairHairGapMaxArea : 600;
      const alphaAt = (index) => px[index * 4 + 3];
      const neighboursOf = (index) => {
        const nx = index % sw;
        const ny = (index - nx) / sw;
        const list = [];
        for (let dy = -1; dy <= 1; dy++) {
          const y = ny + dy;
          if (y < 0 || y >= sh) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const x = nx + dx;
            if (x < 0 || x >= sw || (!dx && !dy)) continue;
            list.push(y * sw + x);
          }
        }
        return list;
      };
      const fillPixels = (pixels) => {
        let sr = 0, sg = 0, sb = 0, sn = 0;
        pixels.forEach((index) => {
          neighboursOf(index).forEach((neighbour) => {
            if (alphaAt(neighbour) <= 12) return;
            const i = neighbour * 4;
            sr += px[i]; sg += px[i + 1]; sb += px[i + 2]; sn++;
          });
        });
        const colour = sn ? [Math.round(sr / sn), Math.round(sg / sn), Math.round(sb / sn)] : [26, 22, 24];
        pixels.forEach((index) => {
          const i = index * 4;
          px[i] = colour[0]; px[i + 1] = colour[1]; px[i + 2] = colour[2]; px[i + 3] = 255;
        });
      };
      // clear pixels joined to the border are real background, not damage
      const outside = new Uint8Array(sw * sh);
      const queue = [];
      const markOutside = (index) => {
        if (outside[index] || alphaAt(index) > 12) return;
        outside[index] = 1;
        queue.push(index);
      };
      for (let x = 0; x < sw; x++) { markOutside(x); markOutside((sh - 1) * sw + x); }
      for (let y = 0; y < sh; y++) { markOutside(y * sw); markOutside(y * sw + sw - 1); }
      while (queue.length) {
        const index = queue.pop();
        const nx = index % sw;
        const ny = (index - nx) / sw;
        for (let dy = -1; dy <= 1; dy++) {
          const y = ny + dy;
          if (y < 0 || y >= sh) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const x = nx + dx;
            if (x < 0 || x >= sw) continue;
            markOutside(y * sw + x);
          }
        }
      }
      // enclosed pockets smaller than the limit are keying damage
      const seen = new Uint8Array(sw * sh);
      for (let start = 0; start < sw * sh; start++) {
        if (outside[start] || seen[start] || alphaAt(start) > 12) continue;
        const pocket = [start];
        const pocketStack = [start];
        seen[start] = 1;
        while (pocketStack.length) {
          neighboursOf(pocketStack.pop()).forEach((neighbour) => {
            if (outside[neighbour] || seen[neighbour] || alphaAt(neighbour) > 12) return;
            seen[neighbour] = 1;
            pocket.push(neighbour);
            pocketStack.push(neighbour);
          });
        }
        if (pocket.length <= holeLimit) fillPixels(pocket);
      }
      // lone clear pixels boxed in by hair on most sides
      for (let index = 0; index < sw * sh; index++) {
        if (alphaAt(index) > 12) continue;
        const nx = index % sw;
        const ny = (index - nx) / sw;
        let solid = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const y = ny + dy;
          if (y < 0 || y >= sh) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const x = nx + dx;
            if (x < 0 || x >= sw || (!dx && !dy)) continue;
            if (alphaAt(y * sw + x) > 12) solid++;
          }
        }
        if (solid >= 5) fillPixels([index]);
      }
    }

    if (crop.fadeRight && Number.isFinite(crop.fadeRight.from) && Number.isFinite(crop.fadeRight.to)) {
      const fadeStart = Math.max(0, Math.min(sw, Math.floor(crop.fadeRight.from * sw)));
      const fadeEnd = Math.max(0, Math.min(sw, Math.ceil(crop.fadeRight.to * sw)));
      if (fadeEnd > fadeStart) {
        const fadeWidth = fadeEnd - fadeStart;
        for (let y = 0; y < sh; y++) {
          for (let x = fadeStart; x < sw; x++) {
            const i = (y * sw + x) * 4;
            if (!px[i + 3]) continue;
            const opacity = x >= fadeEnd ? 0 : 1 - (x - fadeStart) / fadeWidth;
            px[i + 3] = Math.round(px[i + 3] * opacity);
          }
        }
      }
    }

    g.putImageData(id, 0, 0);

    let out;
    let meta;
    if (crop.preserveBounds) {
      let minX = sw, minY = sh, maxX = -1, maxY = -1;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if (px[(y * sw + x) * 4 + 3] > 12) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < 0) return null;
      out = c;
      meta = { mx: minX / sw, my: minY / sh, mw: (maxX - minX + 1) / sw, mh: (maxY - minY + 1) / sh };
    } else {
      // trim to the content's bounding box
      let minX = sw, minY = sh, maxX = -1, maxY = -1;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if (px[(y * sw + x) * 4 + 3] > 12) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < 0) return null;

      out = document.createElement('canvas');
      out.width = maxX - minX + 1;
      out.height = maxY - minY + 1;
      out.getContext('2d').drawImage(c, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
      meta = {
        mx: minX / sw, my: minY / sh,
        mw: out.width / sw, mh: out.height / sh,
      };
    }

    // optional narrow crop of the trimmed sprite (e.g. fridge door face
    // only), applied before the mirror so x is in original orientation
    if (crop.xKeep) {
      const x0 = Math.round(out.width * crop.xKeep.from);
      const w2 = Math.max(1, Math.round(out.width * (crop.xKeep.to - crop.xKeep.from)));
      const c2 = document.createElement('canvas');
      c2.width = w2;
      c2.height = out.height;
      c2.getContext('2d').drawImage(out, -x0, 0);
      meta.mx += (x0 / out.width) * meta.mw;
      meta.mw *= w2 / out.width;
      out = c2;
    }

    // mirror wall items so they face left, backs against the wall
    if (crop.flip) {
      const f = document.createElement('canvas');
      f.width = out.width;
      f.height = out.height;
      const fg = f.getContext('2d');
      fg.translate(out.width, 0);
      fg.scale(-1, 1);
      fg.drawImage(out, 0, 0);
      out = f;
      meta.mx = 1 - (meta.mx + meta.mw);
    }
    if (crop.frameHeight && out.height < crop.frameHeight) {
      const originalHeight = out.height;
      const frame = document.createElement('canvas');
      frame.width = out.width;
      frame.height = crop.frameHeight;
      const offsetY = crop.alignBottom ? frame.height - originalHeight : Math.floor((frame.height - originalHeight) / 2);
      frame.getContext('2d').drawImage(out, 0, offsetY);
      meta.my = (meta.my * originalHeight + offsetY) / frame.height;
      meta.mh *= originalHeight / frame.height;
      out = frame;
    }
    if (crop.avatarFrame && out.height === 700 &&
        (out.width !== 323 || crop.avatarFrameScaleY || crop.avatarFrameOffsetX || crop.avatarFrameOffsetY)) {
      const frame = document.createElement('canvas');
      frame.width = 323;
      frame.height = 700;
      const frameContext = frame.getContext('2d');
      frameContext.imageSmoothingEnabled = false;
      const scaleX = frame.width / out.width;
      const scaleY = Number.isFinite(crop.avatarFrameScaleY) ? crop.avatarFrameScaleY : 1;
      const offsetX = (Number.isFinite(crop.avatarFrameOffsetX) ? crop.avatarFrameOffsetX : 0) * frame.width;
      const offsetY = (Number.isFinite(crop.avatarFrameOffsetY) ? crop.avatarFrameOffsetY : 0) * frame.height;
      frameContext.drawImage(out, offsetX, offsetY, frame.width, frame.height * scaleY);
      meta.mx = offsetX / frame.width + meta.mx * scaleX;
      meta.mw *= scaleX;
      meta.my = offsetY / frame.height + meta.my * scaleY;
      meta.mh *= scaleY;
      out = frame;
    }
    out._cropMeta = meta;

    // re-store an outline along an open right edge — when a sprite is
    // cropped through its body (e.g. the fridge door face), the cut
    // edge has no line art; paint one color-matched to the sprite's
    // own outlines, hugging the rightmost pixel of each row
    if (crop.edgeLine) {
      const d = out.getContext('2d', { willReadFrequently: true });
      const id2 = d.getImageData(0, 0, out.width, out.height);
      const p2 = id2.data;
      const W2 = out.width, H2 = out.height;
      let sr = 0, sg = 0, sb = 0, sn = 0;
      for (let p = 0; p < W2 * H2; p += 7) {
        const i = p * 4;
        if (p2[i + 3] < 120) continue;
        const lum = 0.3 * p2[i] + 0.6 * p2[i + 1] + 0.1 * p2[i + 2];
        if (lum < 80) { sr += p2[i]; sg += p2[i + 1]; sb += p2[i + 2]; sn++; }
      }
      const lc = sn ? [
        Math.round(sr / sn),
        Math.round(sg / sn),
        Math.round(sb / sn),
      ] : [77, 51, 57];
      for (let y = 0; y < H2; y++) {
        let xR = -1;
        for (let x = W2 - 1; x >= 0; x--) {
          if (p2[(y * W2 + x) * 4 + 3] >= 12) { xR = x; break; }
        }
        if (xR < 0) continue;
        const i = (y * W2 + xR) * 4;
        const lum = 0.3 * p2[i] + 0.6 * p2[i + 1] + 0.1 * p2[i + 2];
        if (lum < 100) continue; // already line art — leave it alone
        p2[i] = lc[0]; p2[i + 1] = lc[1]; p2[i + 2] = lc[2]; p2[i + 3] = 255;
        if (xR > 0) {
          const i2 = (y * W2 + xR - 1) * 4;
          if (p2[i2 + 3] >= 12) { p2[i2] = lc[0]; p2[i2 + 1] = lc[1]; p2[i2 + 2] = lc[2]; }
        }
      }
      d.putImageData(id2, 0, 0);
    }
    return out;
  } catch (e) {
    return null;
  }
}

// Sheets are decoded a few at a time: loading every sheet at once spikes memory
// and can kill the page on phones.
const ASSET_LOAD_CONCURRENCY = 3;

// Handles one finished sheet: cuts its crops and repaints the screens that use it.
function cutAssetSheet(key, im) {
  if (key === 'room') {
    // the room backdrop is trimmed to the room itself so it can be
    // drawn much larger; the grid calibration is auto-converted to
    // the trimmed frame via the crop meta attached to the canvas
    ASSETS.room = processRegion(im, { x: 0, y: 0, w: 1, h: 1, maxSide: 800, removeGreen: true, removeGreenTolerance: 0, removeGreenMinimum: 10 }) || im;
    if (typeof resizeRoom === 'function' && geo) {
      resizeRoom();
      drawRoom();
    }
  } else {
    Object.entries(ASSET_CROPS).forEach(([sid, crop]) => {
      if (crop.img === key) ASSETS[sid] = processRegion(im, crop);
    });
  }
  if (key === 'developerOhNoFace' && window.weeklyHabitStreaks &&
      typeof window.weeklyHabitStreaks.refreshCurfewImage === 'function') {
    window.weeklyHabitStreaks.refreshCurfewImage();
  }
  if ((key.startsWith('avatarSkin') || key.startsWith('avatarFace')) &&
      typeof drawProfileAvatar === 'function') drawProfileAvatar();
  const collectionLook = typeof S !== 'undefined' && S ? (S.look || {}) : {};
  const collectionCardItemIds = typeof COLLECTION_CARDS !== 'undefined'
    ? COLLECTION_CARDS.flatMap((card) => {
      const look = card && card.look ? card.look : {};
      return [look.hair, look.top, look.bottom, look.shoes, look.makeup]
        .concat(Array.isArray(look.accessories) ? look.accessories : []);
    }) : [];
  const collectionItemIds = [collectionLook.hair, collectionLook.top, collectionLook.bottom, collectionLook.shoes, collectionLook.makeup]
    .concat(Array.isArray(collectionLook.accessories) ? collectionLook.accessories : [], collectionCardItemIds).filter(Boolean);
  const collectionUsesAsset = key.startsWith('avatarSkin') || key.startsWith('avatarFace') || key.startsWith('avatarHand') ||
    collectionItemIds.some((id) => ASSET_CROPS[id] && ASSET_CROPS[id].img === key);
  if (currentScreen === 'collection' && collectionUsesAsset && typeof renderCollectionScreen === 'function') renderCollectionScreen();
  if ((key === 'moodFrame' || key.startsWith('moodFace') || key.startsWith('furnitureBg')) && typeof drawMoodPortrait === 'function') drawMoodPortrait();
  if ((key === 'hobby' || key.startsWith('careerHobby') || key === 'multiFurniture' || key === 'floorCarpet' ||
      key.startsWith('pet') || key.startsWith('furniture') || key.startsWith('wall') || key === 'sewingMachines') && typeof S !== 'undefined' && S) {
    if (currentScreen === 'shop' && typeof renderShop === 'function') renderShop();
    if (currentScreen === 'decorate' && typeof renderDecorPanel === 'function') renderDecorPanel();
  }
  if ((['handbag', 'dressChef', 'dressDamsel'].includes(key) || key.startsWith('hair') || key.startsWith('rare') || key.startsWith('card1Mushroom')) &&
      typeof S !== 'undefined' && S) {
    if (typeof drawProfileAvatar === 'function') drawProfileAvatar();
    if (currentScreen === 'shop' && typeof renderShop === 'function') renderShop();
    if (currentScreen === 'dressup' && typeof renderDressItems === 'function') renderDressItems();
  }
  if ((key === 'cleaningRoomIcons' || key === 'cleaningUtilityIcons') && window.cleaningTasks) {
    window.cleaningTasks.refreshIcons();
  }
}

function loadAssets() {
  const pending = Object.entries(ASSET_FILES);
  let nextIndex = 0;
  let loading = 0;

  const startNext = () => {
    while (loading < ASSET_LOAD_CONCURRENCY && nextIndex < pending.length) {
      const [key, url] = pending[nextIndex++];
      loading += 1;
      const im = new Image();
      const release = () => {
        loading -= 1;
        // decode the next sheet on a later frame so the page can paint first
        setTimeout(startNext, 0);
      };
      im.onload = () => {
        try {
          cutAssetSheet(key, im);
        } finally {
          release();
        }
      };
      im.onerror = release;
      im.src = url;
    }
  };

  startNext();
}