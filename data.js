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
}
/* ------------------------------------------------------------
   Imported art — provided pictures are cut out at load.
   Each sprite is keyed out (background made transparent), then
   trimmed to its bounding box. Missing images are skipped, with
   hand-drawn pixel sprites used as a fallback where applicable.
   ------------------------------------------------------------ */
/* ------------------------------------------------------------
   Wall and floor coverings. Every one is a single transparent
   cut-out on the same canvas, so each is loaded whole (no keying
   and no trimming) and drawn by width against the room canvas.
   The catalogue id and the file name differ only in shape.
   ------------------------------------------------------------ */
const ROOM_SURFACE_SOURCES = {
  // The default pair: the rustic woodland cabin.
  'wall-default': '10_rustic_woodland_cabin_walls.png',
  'wall-blush-bedroom': '01_blush_bedroom_walls.png',
  'wall-cottage-garden': '01_cottage_garden_walls.png',
  'wall-castle-bedroom': '02_castle_bedroom_walls.png',
  'wall-sky-gingham': '02_sky_gingham_walls.png',
  'wall-lavender-diamond': '03_lavender_diamond_walls.png',
  'wall-vet-clinic': '03_vet_clinic_walls.png',
  'wall-cozy-bakery-brick': '04_cozy_bakery_brick_walls.png',
  'wall-ice-palace': '04_ice_palace_walls.png',
  'wall-cloud-palace': '05_cloud_palace_walls.png',
  'wall-starry-celestial': '05_starry_celestial_walls.png',
  'wall-botanical-sage': '06_botanical_sage_walls.png',
  'wall-vintage-florals': '06_vintage_florals_walls.png',
  'wall-flower-shop': '07_flower_shop_walls.png',
  'wall-strawberry-cream-tile': '07_strawberry_cream_tile_walls.png',
  'wall-80s-theme': '08_80s_theme_walls.png',
  'wall-coastal-shiplap': '08_coastal_shiplap_walls.png',
  'wall-90s-theme': '09_90s_theme_walls.png',
  'wall-vintage-rose-parlor': '09_vintage_rose_parlor_walls.png',
  'wall-2000s-theme': '10_2000s_theme_walls.png',
  'wall-2010s-theme': '11_2010s_theme_walls.png',
  'wall-modern-minimalist-loft': '11_modern_minimalist_loft_walls.png',
  'wall-70s-theme': '12_70s_theme_walls.png',
  'wall-pastel-candy-polka': '12_pastel_candy_polka_walls.png',
  'wall-butterfly-room': '13_butterfly_room_walls.png',
  'wall-emerald-study-library': '13_emerald_study_library_walls.png',
  'wall-grannys-cottage': '14_grannys_cottage_walls.png',
  'wall-ballroom': '15_ballroom_walls.png',
  'wall-underwater-theme': '16_underwater_theme_walls.png',
  'wall-library': '17_library_walls.png',
  'wall-stone-tower-flowers': '18_stone_tower_flowers_walls.png',
  'wall-chinese-interior': '19_chinese_interior_walls.png',
  'wall-japanese-house': '20_japanese_house_walls.png',
  'wall-african-home': '21_african_home_walls.png',
  'wall-scifi-spacecraft': '22_scifi_spacecraft_walls.png',
  'wall-jane-austen-room': '23_jane_austen_room_walls.png',
  'wall-scientist-lair': '24_scientist_lair_walls.png',
  'wall-art-studio': '25_art_studio_walls.png',
  'wall-gym': '26_gym_walls.png',
  'wall-dance-club': '27_dance_club_walls.png',
  'wall-dance-class-room': '28_dance_class_room_walls.png',
  'wall-music-studio': '29_music_studio_walls.png',
  'wall-garden-balcony': '30_garden_balcony_walls.png',
  'wall-movie-studio': '31_movie_studio_walls.png',
  'wall-cinema-room': '32_cinema_room_walls.png',
  'wall-trendy-fashion-design-studio': '33_trendy_fashion_design_studio_walls.png',
  'wall-commercial-kitchen': '34_commercial_kitchen_walls.png',
  'wall-fancy-restaurant': '35_fancy_restaurant_walls.png',
  'wall-doctors-office': '36_doctors_office_walls.png',
  'wall-modern-luxury-mansion': '37_modern_luxury_mansion_walls.png',
  'floor-default': '10_rustic_woodland_cabin_floor.png',
  'floor-blush-bedroom': '01_blush_bedroom_floor.png',
  'floor-cottage-garden': '01_cottage_garden_floor.png',
  'floor-castle-bedroom': '02_castle_bedroom_floor.png',
  'floor-sky-gingham': '02_sky_gingham_floor.png',
  'floor-lavender-diamond': '03_lavender_diamond_floor.png',
  'floor-vet-clinic': '03_vet_clinic_floor.png',
  'floor-cozy-bakery-brick': '04_cozy_bakery_brick_floor.png',
  'floor-ice-palace': '04_ice_palace_floor.png',
  'floor-cloud-palace': '05_cloud_palace_floor.png',
  'floor-starry-celestial': '05_starry_celestial_floor.png',
  'floor-botanical-sage': '06_botanical_sage_floor.png',
  'floor-vintage-florals': '06_vintage_florals_floor.png',
  'floor-flower-shop': '07_flower_shop_floor.png',
  'floor-strawberry-cream-tile': '07_strawberry_cream_tile_floor.png',
  'floor-80s-theme': '08_80s_theme_floor.png',
  'floor-coastal-shiplap': '08_coastal_shiplap_floor.png',
  'floor-90s-theme': '09_90s_theme_floor.png',
  'floor-vintage-rose-parlor': '09_vintage_rose_parlor_floor.png',
  'floor-2000s-theme': '10_2000s_theme_floor.png',
  'floor-2010s-theme': '11_2010s_theme_floor.png',
  'floor-modern-minimalist-loft': '11_modern_minimalist_loft_floor.png',
  'floor-70s-theme': '12_70s_theme_floor.png',
  'floor-pastel-candy-polka': '12_pastel_candy_polka_floor.png',
  'floor-butterfly-room': '13_butterfly_room_floor.png',
  'floor-emerald-study-library': '13_emerald_study_library_floor.png',
  'floor-grannys-cottage': '14_grannys_cottage_floor.png',
  'floor-ballroom': '15_ballroom_floor.png',
  'floor-underwater-theme': '16_underwater_theme_floor.png',
  'floor-library': '17_library_floor.png',
  'floor-stone-tower-flowers': '18_stone_tower_flowers_floor.png',
  'floor-chinese-interior': '19_chinese_interior_floor.png',
  'floor-japanese-house': '20_japanese_house_floor.png',
  'floor-african-home': '21_african_home_floor.png',
  'floor-scifi-spacecraft': '22_scifi_spacecraft_floor.png',
  'floor-jane-austen-room': '23_jane_austen_room_floor.png',
  'floor-scientist-lair': '24_scientist_lair_floor.png',
  'floor-art-studio': '25_art_studio_floor.png',
  'floor-gym': '26_gym_floor.png',
  'floor-dance-club': '27_dance_club_floor.png',
  'floor-dance-class-room': '28_dance_class_room_floor.png',
  'floor-music-studio': '29_music_studio_floor.png',
  'floor-garden-balcony': '30_garden_balcony_floor.png',
  'floor-movie-studio': '31_movie_studio_floor.png',
  'floor-cinema-room': '32_cinema_room_floor.png',
  'floor-trendy-fashion-design-studio': '33_trendy_fashion_design_studio_floor.png',
  'floor-commercial-kitchen': '34_commercial_kitchen_floor.png',
  'floor-fancy-restaurant': '35_fancy_restaurant_floor.png',
  'floor-doctors-office': '36_doctors_office_floor.png',
  'floor-modern-luxury-mansion': '37_modern_luxury_mansion_floor.png',
};
// floor-blue-checker -> floorBlueChecker, the key its picture loads under.
const roomSurfaceImageKey = (id) => id.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase());
const ROOM_SURFACE_FILES = Object.fromEntries(Object.entries(ROOM_SURFACE_SOURCES)
  .map(([id, file]) => [roomSurfaceImageKey(id), 'assets/Walls and Floors/' + file]));
// Wall and floor pictures are full-canvas art, so keeping every one decoded would
// cost far more memory than the whole rest of the game. They are cut on demand
// instead: loadAssets skips these keys and game.js fetches the one in use.
const ROOM_SURFACE_IMAGE_KEYS = new Set(Object.keys(ROOM_SURFACE_FILES));

const ASSET_FILES = {
  moodFrame: 'assets/IMG_0691.png',
  // The avatar frames, all cut out with transparent backgrounds: the plain
  // wooden frame every new save starts with, and the rose frame that used to be
  // the only one.
  frameWarmWood: 'assets/Frames/frame_01_warm_wood.png',
  frameRosePearl: 'assets/Frames/frame_02_rose_pearl.png',
  avatarSkinLightest: 'assets/Avatars/Final avatar lightest skin no glowNo glow.png',
  avatarSkinTan: 'assets/Avatars/Finl vatar peach skin no glow.png',
  avatarSkinBlack: 'assets/Avatars/Final Black avatar no glow.png',
  avatarSkinDarkest: 'assets/Avatars/Darkest skin colour avatar no glow.png',
  // The two reference masks: shapes painted over the avatar's own picture, one
  // for the arm and hand at the hip and one for the chin. They are only read to
  // cut the clothes and the hair, so neither is ever drawn.
  avatarHandArmMask: 'assets/Avatars/Hand alpha mask.png',
  avatarFaceMask: 'assets/Avatars/Avatar face mask.png',
  developerOhNoFace: 'assets/Avatars/developers oh no face.png',
  multiFurniture: 'assets/Furni Multi Angles.png',
  furnitureBeds: 'assets/Furniture/Beds 1.png',
  furnitureCouches: 'assets/Furniture/Couches 1.png',
  furnitureCounters: 'assets/Furniture/Countertops 1.png',
  furnitureFridges: 'assets/Furniture/Fridges 1.png',
  furnitureSinks: 'assets/Furniture/Sinks 1.png',
  arcadeMachineFront: 'assets/Furniture/Arcade Machine Front.png',
  arcadeMachineBack: 'assets/Furniture/Arcade Machine Back.png',
  rareBearClock: 'assets/Furniture/Rare Furniture/Bear Clock.png',
  rareCelestialBed: 'assets/Furniture/Rare Furniture/Celestial Bed.png',
  rareCelestialClock: 'assets/Furniture/Rare Furniture/Celestial Clock.png',
  rareLargeStrawberryRug: 'assets/Furniture/Rare Furniture/Large Strawberry Rug.png',
  rareMermaidFurniture: 'assets/Furniture/Rare Furniture/Mermaid furni 1.png',
  rareSmallBearStrawberryRugs: 'assets/Furniture/Rare Furniture/Small Bear and strawberry rug.png',
  rareStrawberryBearCouch: 'assets/Furniture/Rare Furniture/Strawberry and Bear couch.png',
  rareStrawberryClock: 'assets/Furniture/Rare Furniture/Strawberry and cream Clock.png',
  rareStrawberryBed: 'assets/Furniture/Rare Furniture/Strawberry bed.png',
  rareTeddyBearBed: 'assets/Furniture/Rare Furniture/Teddy Bear bed.png',
  rareVintageStrawberryBed: 'assets/Furniture/Rare Furniture/Vintage Strawberry Bed.png',
  sewingMachines: 'assets/Hobby Items/Sewing Machines 1.png',
  careerHobbyTelevisions: 'assets/Furniture/Hobby items/IMG_0899.png',
  careerHobbyComputers: 'assets/Furniture/Hobby items/IMG_0900.png',
  careerHobbyDraftingTables: 'assets/Furniture/Hobby items/IMG_0901.png',
  careerHobbyMirrorAndTV: 'assets/Furniture/Hobby items/IMG_0902.png',
  careerHobbyInstruments: 'assets/Furniture/Hobby items/IMG_0904.png',
  careerHobbyPianos: 'assets/Furniture/Hobby items/IMG_0905.png',
  careerHobbyMusicAndFitness: 'assets/Furniture/Hobby items/IMG_0906.png',
  careerHobbyStudio: 'assets/Furniture/Hobby items/IMG_0907.png',
  careerHobbyMannequins: 'assets/Furniture/Hobby items/IMG_0882.png',
  hobby: 'assets/IMG_0629.png',
  hairBlackBob: 'assets/Hair/Hair Black Bob.png',
  hairBlackPixie: 'assets/Hair/Hair Black Pixie Cut.png',
  hairBrownCurls: 'assets/Hair/Hair Brown Curls.png',
  hairNaturalRed: 'assets/Hair/Hair Natural Red.png',
  hairSideFringePonytail: 'assets/Hair/Hair Side Fringe Ponytail.png',
  hairBraidedUpdo: 'assets/Hair/Hair braided updo.png',
  hairHalfUpdo: 'assets/Hair/Half Updo 1.png',
  hairCornrowUpdo: 'assets/Hair/Hairstyles Cornrow updo.png',
  // The twelve sign-up ponytails, all on the avatar frame: three fringe shapes
  // in black, brown, blonde and red.
  hairBasicPonyBlackFull: 'assets/Clothes/Basic clothes/Basic black ponytail full fringe.png',
  hairBasicPonyBlackSide: 'assets/Clothes/Basic clothes/Basic black ponytail side fringe.png',
  hairBasicPonyBlackNone: 'assets/Clothes/Basic clothes/Basic black ponytail no fringe.png',
  hairBasicPonyBrownFull: 'assets/Clothes/Basic clothes/Basic brown ponytail full fringe.png',
  hairBasicPonyBrownSide: 'assets/Clothes/Basic clothes/Basic brown ponytail side fringe.png',
  hairBasicPonyBrownNone: 'assets/Clothes/Basic clothes/Basic brown ponytail no fringe.png',
  hairBasicPonyBlondeFull: 'assets/Clothes/Basic clothes/Basic blonde ponytail full fringe.png',
  hairBasicPonyBlondeSide: 'assets/Clothes/Basic clothes/Basic blonde ponytail side fringe.png',
  hairBasicPonyBlondeNone: 'assets/Clothes/Basic clothes/Basic blonde ponytail no fringe.png',
  hairBasicPonyRedFull: 'assets/Clothes/Basic clothes/Basic red ponytail full fringe.png',
  hairBasicPonyRedSide: 'assets/Clothes/Basic clothes/Basic red ponytail side fringe.png',
  hairBasicPonyRedNone: 'assets/Clothes/Basic clothes/Basic red ponytail no fringe.png',
  dressChef: 'assets/Clothes/Career Unlockables/Dress Chef Outfit.png',
  popstarOutfitBodysuit: 'assets/Clothes/Career Unlockables/Popstar outfit 1 Bodysuit dress.png',
  popstarOutfitBoots: 'assets/Clothes/Career Unlockables/Popstar outfit 1 Boots.png',
  popstarOutfitHair: 'assets/Clothes/Career Unlockables/Popstar outfit 1 Hair.png',
  dressCream: 'assets/Clothes/Level 2 Clothing/Cream Dress.png',
  dressRuffle: 'assets/Clothes/Level 2 Clothing/Vintage ruffle dress.png',
  topWhiteLace: 'assets/Clothes/Level 2 Clothing/White lace Undershirt.png',
  level2OrangeSunnies: 'assets/Card Outfits/Orange sunnies accessories.png',
  level2PinkHeels: 'assets/Clothes/Level 2 Clothing/Pink heels shoes.png',
  level2PurpleDress: 'assets/Clothes/Level 2 Clothing/Purple dress for level 2 .png',
  level2GreenBalletShoes: 'assets/Card Outfits/Green ballet shoes.png',
  // The casual level 2 tops and jackets: each is drawn on the same 462 x 1000
  // avatar frame as the dresses, with a square shop picture beside it for the
  // shop and wardrobe tiles. The set skips number five, so it is twelve pieces.
  casualTankBow: 'assets/Clothes/Level 2 Clothing/01_pastel_ribbed_tank_bow.png',
  casualTankBowThumb: 'assets/Clothes/Level 2 Clothing/01_pastel_ribbed_tank_bow_thumb.png',
  casualBabydollBlouse: 'assets/Clothes/Level 2 Clothing/02_buttercream_babydoll_blouse.png',
  casualBabydollBlouseThumb: 'assets/Clothes/Level 2 Clothing/02_buttercream_babydoll_blouse_thumb.png',
  casualSageBabyTee: 'assets/Clothes/Level 2 Clothing/03_sage_striped_baby_tee.png',
  casualSageBabyTeeThumb: 'assets/Clothes/Level 2 Clothing/03_sage_striped_baby_tee_thumb.png',
  casualOffShoulderKnit: 'assets/Clothes/Level 2 Clothing/04_lavender_offshoulder_knit.png',
  casualOffShoulderKnitThumb: 'assets/Clothes/Level 2 Clothing/04_lavender_offshoulder_knit_thumb.png',
  casualBerryHoodie: 'assets/Clothes/Level 2 Clothing/06_cropped_berry_zip_hoodie.png',
  casualBerryHoodieThumb: 'assets/Clothes/Level 2 Clothing/06_cropped_berry_zip_hoodie_thumb.png',
  casualSweetHeartTee: 'assets/Clothes/Level 2 Clothing/07_sweet_heart_pastel_tee.png',
  casualSweetHeartTeeThumb: 'assets/Clothes/Level 2 Clothing/07_sweet_heart_pastel_tee_thumb.png',
  casualCloudHoodie: 'assets/Clothes/Level 2 Clothing/08_cloud_sky_pullover_hoodie.png',
  casualCloudHoodieThumb: 'assets/Clothes/Level 2 Clothing/08_cloud_sky_pullover_hoodie_thumb.png',
  casualCacaoHoodie: 'assets/Clothes/Level 2 Clothing/09_cacao_cream_raglan_hoodie.png',
  casualCacaoHoodieThumb: 'assets/Clothes/Level 2 Clothing/09_cacao_cream_raglan_hoodie_thumb.png',
  casualDenimJacket: 'assets/Clothes/Level 2 Clothing/10_cropped_denim_open_jacket.png',
  casualDenimJacketThumb: 'assets/Clothes/Level 2 Clothing/10_cropped_denim_open_jacket_thumb.png',
  casualMotoJacket: 'assets/Clothes/Level 2 Clothing/11_charcoal_leather_open_moto.png',
  casualMotoJacketThumb: 'assets/Clothes/Level 2 Clothing/11_charcoal_leather_open_moto_thumb.png',
  casualFluffyCardigan: 'assets/Clothes/Level 2 Clothing/12_blush_fluffy_open_cardigan.png',
  casualFluffyCardiganThumb: 'assets/Clothes/Level 2 Clothing/12_blush_fluffy_open_cardigan_thumb.png',
  casualFlannelShacket: 'assets/Clothes/Level 2 Clothing/13_plaid_flannel_open_shacket.png',
  casualFlannelShacketThumb: 'assets/Clothes/Level 2 Clothing/13_plaid_flannel_open_shacket_thumb.png',
  // The level 3 wardrobe, drawn at 462 x 1000: the same avatar frame as the
  // other dresses, at a smaller size.
  level3Hydrangea: 'assets/Clothes/Level 3 Clothing/24_hydrangea.png',
  level3Peony: 'assets/Clothes/Level 3 Clothing/25_peony.png',
  level3EightiesProm: 'assets/Clothes/Level 3 Clothing/26_80s_theme.png',
  level3NinetiesSlip: 'assets/Clothes/Level 3 Clothing/27_90s_theme.png',
  level3Y2KParty: 'assets/Clothes/Level 3 Clothing/28_2000s_theme.png',
  level3TwentyTens: 'assets/Clothes/Level 3 Clothing/29_2010s_theme.png',
  level3SeventiesDisco: 'assets/Clothes/Level 3 Clothing/30_70s_theme.png',
  level3ButterflyGarden: 'assets/Clothes/Level 3 Clothing/31_butterfly_outfit.png',
  level3DragonflyPond: 'assets/Clothes/Level 3 Clothing/32_dragonfly_outfit.png',
  level3LadybugPicnic: 'assets/Clothes/Level 3 Clothing/33_ladybug_outfit.png',
  level3IridescentBeetle: 'assets/Clothes/Level 3 Clothing/34_iridescent_beetle.png',
  level3Spiderweb: 'assets/Clothes/Level 3 Clothing/35_spider_outfit.png',
  level3RedCape: 'assets/Clothes/Level 3 Clothing/36_red_caped_costume.png',
  level3SparklingBlue: 'assets/Clothes/Level 3 Clothing/37_sparkly_light_blue_ballgown.png',
  level3Mermaid: 'assets/Clothes/Level 3 Clothing/38_mermaid.png',
  level3GoldenRose: 'assets/Clothes/Level 3 Clothing/39_yellow_ballgown_rose.png',
  level3RenaissanceRose: 'assets/Clothes/Level 3 Clothing/40_pink_purple_renaissance.png',
  level3Polynesian: 'assets/Clothes/Level 3 Clothing/41_polynesian_outfit.png',
  level3ParisianChic: 'assets/Clothes/Level 3 Clothing/42_french_outfit.png',
  level3ChineseSilk: 'assets/Clothes/Level 3 Clothing/43_chinese_outfit.png',
  level3JapaneseKimono: 'assets/Clothes/Level 3 Clothing/44_japanese_outfit.png',
  level3AfricanPrint: 'assets/Clothes/Level 3 Clothing/45_african_outfit.png',
  level3SciFi: 'assets/Clothes/Level 3 Clothing/46_scifi_outfit.png',
  level3RomanticRuffle: 'assets/Clothes/Level 3 Clothing/47_romantic_outfit.png',
  level3HistoricalCourt: 'assets/Clothes/Level 3 Clothing/48_historical_outfit.png',
  level3DetectiveTrench: 'assets/Clothes/Level 3 Clothing/49_detective_outfit.png',
  clothJeansDark: 'assets/Clothes/Basic clothes/High waisted Jeans Dark Blue.png',
  clothJeansLight: 'assets/Clothes/Basic clothes/Pants High Waisted Jeans Light Blue.png',
  clothJeansBlack: 'assets/Clothes/Basic clothes/Pants High waisted Jeans Black.png',
  clothJeansLow: 'assets/Clothes/Basic clothes/Pants Low Waisted Jeans.png',
  clothTshirtPink: 'assets/Clothes/Basic clothes/Loose tshirt pink.png',
  clothTshirtStrawberry: 'assets/Clothes/Basic clothes/Tops Loose Tshirt Strawberry.png',
  clothTshirtBlue: 'assets/Clothes/Basic clothes/Tops Tshirt Loose Blue.png',
  // The fitted tees the sign-up offers: black, dark blue and white on the same
  // 738 x 1600 canvas as the rest of the clothing.
  clothTshirtBlack: 'assets/Clothes/Basic clothes/Basic black tshirt.png',
  clothTshirtDarkBlue: 'assets/Clothes/Basic clothes/Basic dark blue tshirt.png',
  clothTshirtWhite: 'assets/Clothes/Basic clothes/Basic Tshirt White.png',
  clothSneakersBlue: 'assets/Clothes/Basic clothes/Basic Sneakers Blue.png',
  clothSneakersPink: 'assets/Clothes/Basic clothes/Basic Sneakers Pink.png',
  clothSneakersPurple: 'assets/Clothes/Basic clothes/Basic Sneakers Purple.png',
  clothOmbreDress: 'assets/Clothes/Rare Finds Clothing/Dress Purple pink Ombre Rare.png',
  // Hair Salon: transparent full-frame hair art, kept whole so it lands on
  // the avatar and on the Manni head for display.
  hairBeautyPageant: 'assets/Clothes/Hair Salon/Beauty outfit hair final.png',
  hairIceQueen: 'assets/Clothes/Hair Salon/Ice queen hair final.png',
  hairLadybug: 'assets/Clothes/Hair Salon/Lady bug hair final.png',
  hairLadybugAccessories: 'assets/Clothes/Hair Salon/Lady bug hair with accessories final.png',
  // Formal Dress Shop: the back layers sit behind the avatar, while the front
  // layers (and thumbnails, where supplied) are the pieces on show.
  dressEmerald: 'assets/Clothes/Formal Dress Shop/Final Emerald dress Front.png',
  dressEmeraldBack: 'assets/Clothes/Formal Dress Shop/Final emerald dress back.png',
  dressWaterOutfit: 'assets/Clothes/Formal Dress Shop/Final water outfit dress front.png',
  dressWaterOutfitBack: 'assets/Clothes/Formal Dress Shop/Final water outfit dress back.png',
  dressWaterOutfitThumb: 'assets/Clothes/Formal Dress Shop/Water dress thumbnail.png',
  dressBeauty: 'assets/Clothes/Formal Dress Shop/Final beauty dress.png',
  dressLadybug: 'assets/Clothes/Formal Dress Shop/Lady bug dress final.png',
  // Shoes and Accessories shop.
  shoesBeautyHeels: 'assets/Clothes/Shoes and Accessories/Beauty Heels Final.png',
  shoesLadybug: 'assets/Clothes/Shoes and Accessories/Ladybug shoes final.png',
  accessoryIceCrown: 'assets/Clothes/Shoes and Accessories/I’ve crown accessory final .png',
  accessoryLadybugChoker: 'assets/Clothes/Shoes and Accessories/Ladybug choker final.png',
  accessoryRoseSilkHeadband: 'assets/Clothes/Shoes and Accessories/Rose silk headband.png',
  // Casual Clothes Shop.
  casualFrillyTank: 'assets/Clothes/Casual Clothes Shop/Final frilly tank top.png',
  casualGreenHoodie: 'assets/Clothes/Casual Clothes Shop/Final green hoodie.png',
  casualPinkHoodie: 'assets/Clothes/Casual Clothes Shop/Final pink hoodie .png',
  casualStripedGreenTee: 'assets/Clothes/Casual Clothes Shop/Final striped green tshirt.png',
  // The rest of the casual shop set: tops, skirts, shorts, trousers and a dress.
  casualCuteBlouse: 'assets/Clothes/Casual Clothes Shop/  Cute blouse final.png',
  casualBloomers: 'assets/Clothes/Casual Clothes Shop/Bloomers Final.png',
  casualCuteJeans: 'assets/Clothes/Casual Clothes Shop/Cute Jeans Final.png',
  casualRuffleSkirt: 'assets/Clothes/Casual Clothes Shop/Cute ruffle skirt final.png',
  casualTrackPants: 'assets/Clothes/Casual Clothes Shop/Green track pants final.png',
  casualRufflePants: 'assets/Clothes/Casual Clothes Shop/High waisted Ruffle Pants Final.png',
  casualBowSkirt: 'assets/Clothes/Casual Clothes Shop/Light blue bow skirt final.png',
  casualGinghamShorts: 'assets/Clothes/Casual Clothes Shop/Pink gingham shorts final.png',
  casualPlaidSkirt: 'assets/Clothes/Casual Clothes Shop/Plaid Pint Skirt .png',
  casualSeventiesDress: 'assets/Clothes/Casual Clothes Shop/70s outfit final dress.png',
  // Shoes and Accessories shop: the ice heels, 70s sandals and headband, and the
  // spare accessory thumbnails.
  shoesSeventies: 'assets/Clothes/Shoes and Accessories/70s shoes sandals final.png',
  accessorySeventiesHeadband: 'assets/Clothes/Shoes and Accessories/70s style 70s headband final.png',
  shoesIceOutfit: 'assets/Clothes/Shoes and Accessories/Ice outfit shoes final.png',
  accessoryBeetleBracelet: 'assets/Card Outfits/Beetle bracelet.png',
  accessoryBlackLeatherPurse: 'assets/Card Outfits/Black leather purse.png',
  shoesIceHeelsThumb: 'assets/Clothes/Shoes and Accessories/04_winter_ice_crystal_gown_heels_thumbnail.png',
  // Mushroom bag: the single bag picture is the tile art, and the front and
  // back straps are halves of the avatar frame, like the froggy bag.
  card1MushroomBagThumb: 'assets/Card Outfits/Mushroom bag thumbnail.png',
  card1MushroomBagFront: 'assets/Card Outfits/Mushroom bag front strap.png',
  card1MushroomBagBack: 'assets/Card Outfits/Mushroom bag back strap.png',
  card1MushroomOveralls: 'assets/Card Outfits/Mushroom Outfit Collection 1 Dress (Overalls).png',
  card1MushroomHair: 'assets/Card Outfits/Mushroom Outfit Collection 1 Hair.png',
  card1MushroomHairHat: 'assets/Card Outfits/Card 1 Mushroom hair.png',
  card1MushroomShoes: 'assets/Card Outfits/Card 1 Mushroom shoes.png',
  card2FroggyHair: 'assets/Card Outfits/Card 2 Froggy Outfit Hair.png',
  // The capped froggy hairstyle ships on the newer hat-with-hair art.
  card2FroggyHat: 'assets/Card Outfits/Froggy hat with hair.png',
  card2FroggyJacket: 'assets/Card Outfits/Card_2_Froggy_Outfit_Jacket.png',
  card2FroggyShirt: 'assets/Card Outfits/Card outfit 2 Froggy Tshirt.png',
  card2FroggyPants: 'assets/Card Outfits/Card 2 Froggy Outfit Pants.png',
  card2FroggyBoots: 'assets/Card Outfits/Card 2 Froggy Outfit Boots.png',
  card2FroggyBagThumb: 'assets/Card Outfits/Card 2 froggy bag full for thumbnail image.png',
  card2FroggyBagFront: 'assets/Card Outfits/Card 2 froggy outfit bag front part.png',
  card2FroggyBagBack: 'assets/Card Outfits/Card 2 froggy bag back part.png',
  card2FroggyEffect: 'assets/Card Outfits/Froggy card 2 prize effect.png',
  card6ButterflyDress: 'assets/Card Outfits/Card 6 Butterfly Dress.png',
  card6ButterflyBagThumb: 'assets/Card Outfits/Butterfly bag for thumbnail.png',
  card6ButterflyBagFront: 'assets/Card Outfits/Card 6 butter fly purse front.png',
  card6ButterflyBagBack: 'assets/Card Outfits/Card 6 Butterfly bag back strap.png',
  card6ButterflyBoots: 'assets/Card Outfits/Card 6 butterfly boots.png',
  card6ButterflyHair: 'assets/Card Outfits/Card 6 butterfly hair.png',
  card6ButterflyEarrings: 'assets/Card Outfits/Card 6 butterfly earrings .png',
  card3BeeHair: 'assets/Card Outfits/Bee hair update.png',
  card3BeeJumper: 'assets/Card Outfits/Card 3 bee jumper.png',
  card3BeeStockings: 'assets/Card Outfits/Card 3 bee outfit stockingss.png',
  card3BeeSkirt: 'assets/Card Outfits/Card 3 bee skirt.png',
  card4PumpkinGardenerHair: 'assets/Card Outfits/Card 4 Gardening hair.png',
  card4PumpkinGardenerHairHat: 'assets/Card Outfits/Card 4 Gardening hair with hat 2.png',
  card4PumpkinGardenerDress: 'assets/Card Outfits/Card 4 Pumpkin gardener outfit dress.png',
  card4PumpkinGardenerBoots: 'assets/Card Outfits/Card 4 Pumpkin gardener outfit boots 2.png',
  card4PumpkinGardenerGloves: 'assets/Card Outfits/Card 4 Gardening glove.png',
  card4PumpkinGardenerGlovesThumb: 'assets/Card Outfits/Card 4 Gardening gloves thumbnail 2.png',
  card5ScarecrowHair: 'assets/Card Outfits/Outfit 5 scarecrow hat hair.png',
  card5ScarecrowHairNoHat: 'assets/Card Outfits/Card 5 Scarecrow hair without hat.png',
  card5ScarecrowJacket: 'assets/Card Outfits/Card 5 scarecrow jacket.png',
  card5ScarecrowPants: 'assets/Card Outfits/Card 5 scarecrow pants.png',
  card5ScarecrowBoots: 'assets/Card Outfits/Card 5 scarecrow boots.png',
  card5ScarecrowScarf: 'assets/Card Outfits/Card 5 scarecrow scarf .png',
  card5ScarecrowBagThumb: 'assets/Card Outfits/Card 5 scarecrow bag thumbnail.png',
  card5ScarecrowBagFront: 'assets/Card Outfits/Card 5 scarecrow bag front.png',
  card5ScarecrowBagBack: 'assets/Card Outfits/Card 5 Scarecrow bag strap back.png',
  card6GardenHair: 'assets/Card Outfits/Garden Hair.png',
  card6GardeningHair: 'assets/Card Outfits/Card 4 Gardening hair.png',
  card6GardeningHairHat: 'assets/Card Outfits/Card 4 Gardening hair with hat 2.png',
  card6GardenDress: 'assets/Card Outfits/Garden dress.png',
  card6GardeningGlove: 'assets/Card Outfits/Card 4 Gardening glove.png',
  card6GardeningGloveThumb: 'assets/Card Outfits/Card 4 Gardening gloves thumbnail 2.png',
  card6PumpkinBoots: 'assets/Card Outfits/Card 4 Pumpkin gardener outfit boots 2.png',
  // Card 6 amethyst set: dress and hair so far, with the rest of the outfit to
  // follow. Full avatar frames with transparent backgrounds.
  amethystHair: 'assets/Card Outfits/Amethyst hair.png',
  amethystDress: 'assets/Card Outfits/Amethyst dress.png',
  // Filled-in dress pictures for item cards and icons. The wearable cut-out
  // stays on the avatar. Each square matches the other clothing thumbnails:
  // the garment is scaled uniformly, nearest-neighbour, so its long side is
  // 440 inside a 512 frame, then centred.
  clothCreamDressThumb: 'assets/Clothes/Dress Thumbnails/01_cream_dress_thumb.png',
  clothVintageRuffleDressThumb: 'assets/Clothes/Dress Thumbnails/02_vintage_ruffle_dress_thumb.png',
  level2PurpleDressThumb: 'assets/Clothes/Dress Thumbnails/03_purple_dress_thumb.png',
  level3NinetiesSlipThumb: 'assets/Clothes/Dress Thumbnails/07_nineties_slip_dress_thumb.png',
  level3Y2KPartyThumb: 'assets/Clothes/Dress Thumbnails/08_2000s_party_dress_thumb.png',
  level3TwentyTensThumb: 'assets/Clothes/Dress Thumbnails/09_2010s_party_dress_thumb.png',
  level3SeventiesDiscoThumb: 'assets/Clothes/Dress Thumbnails/10_seventies_disco_outfit_thumb.png',
  level3DragonflyPondThumb: 'assets/Clothes/Dress Thumbnails/12_dragonfly_pond_gown_thumb.png',
  level3IridescentBeetleThumb: 'assets/Clothes/Dress Thumbnails/14_iridescent_beetle_gown_thumb.png',
  level3RedCapeThumb: 'assets/Clothes/Dress Thumbnails/16_red_cape_storybook_costume_thumb.png',
  level3SparklingBlueThumb: 'assets/Clothes/Dress Thumbnails/17_sparkling_blue_ballgown_thumb.png',
  level3GoldenRoseThumb: 'assets/Clothes/Dress Thumbnails/19_golden_rose_ballgown_thumb.png',
  level3RenaissanceRoseThumb: 'assets/Clothes/Dress Thumbnails/20_renaissance_rose_gown_thumb.png',
  level3ParisianChicThumb: 'assets/Clothes/Dress Thumbnails/22_parisian_chic_outfit_thumb.png',
  level3ChineseSilkThumb: 'assets/Clothes/Dress Thumbnails/23_chinese_silk_outfit_thumb.png',
  level3JapaneseKimonoThumb: 'assets/Clothes/Dress Thumbnails/24_japanese_kimono_outfit_thumb.png',
  level3SciFiThumb: 'assets/Clothes/Dress Thumbnails/26_sci_fi_space_outfit_thumb.png',
  level3HistoricalCourtThumb: 'assets/Clothes/Dress Thumbnails/28_historical_court_gown_thumb.png',
  level3DetectiveTrenchThumb: 'assets/Clothes/Dress Thumbnails/29_detective_trench_outfit_thumb.png',
  clothChefOutfitThumb: 'assets/Clothes/Dress Thumbnails/30_dress_chef_outfit_thumb.png',
  card6ButterflyDressThumb: 'assets/Clothes/Dress Thumbnails/32_butterfly_dress_thumb.png',
  card4PumpkinGardenerDressThumb: 'assets/Clothes/Dress Thumbnails/33_pumpkin_gardener_dress_thumb.png',
  amethystDressThumb: 'assets/Clothes/Dress Thumbnails/35_amethyst_dress_thumb.png',
  cardFrameGold: 'assets/Borders/Gold Card Frame.png',
  cardFrameSilver: 'assets/Borders/Silver Card Frame.png',
  // The Manni bust displayed behind hair, necklaces, earrings and other head
  // accessories, on the same 738 x 1600 avatar frame as their art.
  manniBust: 'assets/Town Map/Shop Interiors and UI/Manni Bust for Hair and head accessories.png',
  paycheck: 'assets/pastel_paycheck.png',
  petCatBlack: 'assets/Pets/Black Cat.png',
  petCatBrown: 'assets/Pets/Brown Cat.png',
  petCatWhite: 'assets/Pets/White Cat.png',
  petDogBlackSausage: 'assets/Pets/Black Sausage Dog.png',
  petDogGolden: 'assets/Pets/Golden retriever Dog.png',
  petDogMaltese: 'assets/Pets/White Maltese Dog.png',
  petFurniClassic: 'assets/Furniture/Pet Furni 1.png',
  petFurniPink: 'assets/Furniture/Pet Furni 2 Pink.png',
  petFurniBlue: 'assets/Furniture/Pet furni Blue.png',
  petCatTowerBlue: 'assets/Furniture/Cat tower blue.png',
  petCatTowerGreen: 'assets/Furniture/Green Cat Tower.png',
  // The level 2 furniture: a cosy lounge and a proper kitchen, drawn piece by
  // piece, each with its own front and back view.
  l2LoveseatFront: 'assets/Furniture/Level 2 furni/loungeroom_loveseat_front-Photoroom 2.png',
  l2LoveseatBack: 'assets/Furniture/Level 2 furni/loungeroom_loveseat_back-Photoroom 2.png',
  l2ArmchairFront: 'assets/Furniture/Level 2 furni/loungeroom_armchair_front-Photoroom 2.png',
  l2ArmchairBack: 'assets/Furniture/Level 2 furni/loungeroom_armchair_back-Photoroom 2.png',
  l2CoffeeTableFront: 'assets/Furniture/Level 2 furni/loungeroom_coffee_table_front-Photoroom 2.png',
  l2CoffeeTableBack: 'assets/Furniture/Level 2 furni/loungeroom_coffee_table_back-Photoroom 2.png',
  l2TvCabinetFront: 'assets/Furniture/Level 2 furni/loungeroom_tv_cabinet_front-Photoroom 2.png',
  l2TvCabinetBack: 'assets/Furniture/Level 2 furni/loungeroom_tv_cabinet_back-Photoroom 2.png',
  l2FloorLamp: 'assets/Furniture/Level 2 furni/loungeroom_floor_lamp-Photoroom 2.png',
  l2DiningTableFront: 'assets/Furniture/Level 2 furni/kitchen_dining_table_front-Photoroom 2.png',
  l2DiningTableBack: 'assets/Furniture/Level 2 furni/kitchen_dining_table_back-Photoroom 2.png',
  l2FridgeFront: 'assets/Furniture/Level 2 furni/kitchen_fridge_front-Photoroom 2.png',
  l2FridgeBack: 'assets/Furniture/Level 2 furni/kitchen_fridge_back-Photoroom 2.png',
  l2SinkCounterFront: 'assets/Furniture/Level 2 furni/kitchen_sink_counter_front-Photoroom 2.png',
  l2SinkCounterBack: 'assets/Furniture/Level 2 furni/kitchen_sink_counter_back-Photoroom 2.png',
  l2StoveFront: 'assets/Furniture/Level 2 furni/kitchen_stove_front-Photoroom 2.png',
  l2StoveBack: 'assets/Furniture/Level 2 furni/kitchen_stove_back-Photoroom 2.png',
  l2PatisserieShelf: 'assets/Furniture/Level 2 furni/kitchen_patisserie_shelf-Photoroom.png',
  // The blush bedroom set, already cut to transparent squares.
  blushBedroomBedFront: 'assets/Furniture/Blush Bedroom/01_blush_bed_front.png',
  blushBedroomBedBack: 'assets/Furniture/Blush Bedroom/01_blush_bed_back.png',
  blushBedroomNightstandLampFront: 'assets/Furniture/Blush Bedroom/02_nightstand_lamp_front.png',
  blushBedroomNightstandLampBack: 'assets/Furniture/Blush Bedroom/02_nightstand_lamp_back.png',
  blushBedroomVanityTableFront: 'assets/Furniture/Blush Bedroom/03_vanity_table_front.png',
  blushBedroomVanityTableBack: 'assets/Furniture/Blush Bedroom/03_vanity_table_back.png',
  blushBedroomVanityStoolFront: 'assets/Furniture/Blush Bedroom/04_vanity_stool_front.png',
  blushBedroomVanityStoolBack: 'assets/Furniture/Blush Bedroom/04_vanity_stool_back.png',
  blushBedroomChestDresserFront: 'assets/Furniture/Blush Bedroom/05_chest_dresser_front.png',
  blushBedroomChestDresserBack: 'assets/Furniture/Blush Bedroom/05_chest_dresser_back.png',
  blushBedroomWardrobeArmoireFront: 'assets/Furniture/Blush Bedroom/06_wardrobe_armoire_front.png',
  blushBedroomWardrobeArmoireBack: 'assets/Furniture/Blush Bedroom/06_wardrobe_armoire_back.png',
  blushBedroomPlushArmchairFront: 'assets/Furniture/Blush Bedroom/07_plush_armchair_front.png',
  blushBedroomPlushArmchairBack: 'assets/Furniture/Blush Bedroom/07_plush_armchair_back.png',
  blushBedroomArchedFloorMirrorFront: 'assets/Furniture/Blush Bedroom/08_arched_floor_mirror_front.png',
  blushBedroomArchedFloorMirrorBack: 'assets/Furniture/Blush Bedroom/08_arched_floor_mirror_back.png',
  blushBedroomTuftedBedBenchFront: 'assets/Furniture/Blush Bedroom/09_tufted_bed_bench_front.png',
  blushBedroomTuftedBedBenchBack: 'assets/Furniture/Blush Bedroom/09_tufted_bed_bench_back.png',
  blushBedroomPottedPeonyFront: 'assets/Furniture/Blush Bedroom/10_potted_peony_front.png',
  blushBedroomPottedPeonyBack: 'assets/Furniture/Blush Bedroom/10_potted_peony_back.png',
  blushBedroomWallSconce: 'assets/Furniture/Blush Bedroom/11_blush_wall_sconce.png',
  blushBedroomFramedBowArt: 'assets/Furniture/Blush Bedroom/12_framed_pastel_bow_art.png',
  blushBedroomFloatingBookShelf: 'assets/Furniture/Blush Bedroom/13_floating_pastel_book_shelf.png',
  ...ROOM_SURFACE_FILES,
  // The thinner room outline the floor, walls and furniture line up with.
  roomOutline: 'assets/Room/Thinner outline.png',
  cleaningRoomIcons: 'assets/Room Icons.png',
  cleaningUtilityIcons: 'assets/Icons 2.png',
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
  // The portrait frames are cut out with transparent backgrounds — measured: no
  // alpha in the corners and none in the hollow middle — so nothing is keyed. Each
  // is kept whole and only scaled, at its own 512 rather than the small 256 the
  // header used, so the wood and its grain stay sharp in the portrait.
  'frame-warm-wood': { img: 'frameWarmWood', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'frame-rose-pearl': { img: 'frameRosePearl', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  // Collection card borders: gold for a finished card, silver while it is still
  // being collected. Both are transparent cut-outs, kept whole and scaled.
  cardFrameGold: { img: 'cardFrameGold', x: 0, y: 0, w: 1, h: 1, maxSide: 1024, leavePixels: true, preserveBounds: true, preserveComponents: true },
  cardFrameSilver: { img: 'cardFrameSilver', x: 0, y: 0, w: 1, h: 1, maxSide: 1024, leavePixels: true, preserveBounds: true, preserveComponents: true },
  // The Manni bust under hair and head accessory display pictures. It is a
  // transparent cut-out on the same frame as the clothing, so it is kept whole.
  'manni-bust': { img: 'manniBust', x: 0, y: 0, w: 1, h: 1, maxSide: 700, leavePixels: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // The paycheck is a cut-out already: real transparency right to the scalloped
  // edge, so nothing is keyed. It is kept whole and only scaled, and drawn onto
  // the payout canvas by drawWorkPaycheck, which writes the date, the name and
  // the coins into the slip's own printed boxes.
  paycheck: { img: 'paycheck', x: 0, y: 0, w: 1, h: 1, maxSide: 1258, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'avatar-developers-oh-no-face': { img: 'developerOhNoFace', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 220, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, preserveBounds: true, preserveComponents: true },
  'angle-arcade-machine-front': { img: 'arcadeMachineFront', x: 0, y: 0, w: 1, h: 1, maxSide: 900, enclosedKey: true, preserveComponents: true },
  'angle-arcade-machine-back': { img: 'arcadeMachineBack', x: 0, y: 0, w: 1, h: 1, maxSide: 900, enclosedKey: true, preserveComponents: true },
  'avatar-skin-lightest': { img: 'avatarSkinLightest', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  'avatar-skin-tan': { img: 'avatarSkinTan', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  'avatar-skin-black': { img: 'avatarSkinBlack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  'avatar-skin-darkest': { img: 'avatarSkinDarkest', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, removeGreen: true, preserveBounds: true },
  // Face expressions live further down, generated from the uploaded face set.
  // The reference masks are kept exactly as painted: leavePixels skips every cut
  // and colour pass, so each shape, and the transparent rest of its frame,
  // arrive whole and line up with the avatar picture pixel for pixel.
  'avatar-arm-mask': { img: 'avatarHandArmMask', x: 0, y: 0, w: 1, h: 1, maxSide: 1600, leavePixels: true },
  'avatar-face-mask': { img: 'avatarFaceMask', x: 0, y: 0, w: 1, h: 1, maxSide: 1600, leavePixels: true },
  'hair-black-bob': { img: 'hairBlackBob', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true, repairHairGaps: true, repairHairGapMaxArea: 4000 },
  'hair-black-pixie': { img: 'hairBlackPixie', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-brown-curls': { img: 'hairBrownCurls', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-natural-red': { img: 'hairNaturalRed', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-side-fringe-ponytail': { img: 'hairSideFringePonytail', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-braided-updo': { img: 'hairBraidedUpdo', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-half-updo': { img: 'hairHalfUpdo', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  'hair-cornrow-updo': { img: 'hairCornrowUpdo', x: 0, y: 0, w: 1, h: 1, maxSide: 700, preserveBounds: true, enclosedKey: true, removeGreen: true },
  // The sign-up ponytails are transparent art on the avatar frame, so no keying
  // is needed: the frame is kept whole and the hair lands on the head.
  'hair-pony-black-full': { img: 'hairBasicPonyBlackFull', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-black-side': { img: 'hairBasicPonyBlackSide', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-black-none': { img: 'hairBasicPonyBlackNone', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-brown-full': { img: 'hairBasicPonyBrownFull', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-brown-side': { img: 'hairBasicPonyBrownSide', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-brown-none': { img: 'hairBasicPonyBrownNone', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-blonde-full': { img: 'hairBasicPonyBlondeFull', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-blonde-side': { img: 'hairBasicPonyBlondeSide', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-blonde-none': { img: 'hairBasicPonyBlondeNone', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-red-full': { img: 'hairBasicPonyRedFull', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-red-side': { img: 'hairBasicPonyRedSide', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-pony-red-none': { img: 'hairBasicPonyRedNone', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Hair Salon pieces: transparent full-frame art, kept whole so they land on
  // the avatar and over the Manni head in the display.
  'hair-beauty-pageant': { img: 'hairBeautyPageant', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-ice-queen': { img: 'hairIceQueen', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-ladybug': { img: 'hairLadybug', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-ladybug-accessories': { img: 'hairLadybugAccessories', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Formal Dress Shop pieces: front and back layers share the avatar frame;
  // the water dress also has a separate shop thumbnail.
  'cloth-emerald-dress': { img: 'dressEmerald', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-emerald-dress-back': { img: 'dressEmeraldBack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-water-outfit-dress': { img: 'dressWaterOutfit', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-water-outfit-dress-back': { img: 'dressWaterOutfitBack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-water-outfit-dress-thumbnail': { img: 'dressWaterOutfitThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-beauty-dress': { img: 'dressBeauty', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ladybug-dress': { img: 'dressLadybug', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Shoes and Accessories: shoes and head accessories are full-frame art too.
  'cloth-beauty-heels': { img: 'shoesBeautyHeels', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ladybug-shoes': { img: 'shoesLadybug', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'accessory-ice-crown': { img: 'accessoryIceCrown', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'accessory-ladybug-choker': { img: 'accessoryLadybugChoker', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'accessory-rose-silk-headband': { img: 'accessoryRoseSilkHeadband', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Casual Clothes Shop tops and hoodies, on the same full avatar frame.
  'cloth-frilly-tank': { img: 'casualFrillyTank', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-green-hoodie': { img: 'casualGreenHoodie', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-pink-hoodie': { img: 'casualPinkHoodie', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-striped-green-tee': { img: 'casualStripedGreenTee', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // The rest of the casual shop clothes on the same full avatar frame.
  'cloth-cute-blouse': { img: 'casualCuteBlouse', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-casual-bloomers': { img: 'casualBloomers', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-cute-jeans': { img: 'casualCuteJeans', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ruffle-skirt': { img: 'casualRuffleSkirt', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-track-pants': { img: 'casualTrackPants', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ruffle-pants': { img: 'casualRufflePants', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-bow-skirt': { img: 'casualBowSkirt', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-gingham-shorts': { img: 'casualGinghamShorts', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-plaid-skirt': { img: 'casualPlaidSkirt', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-seventies-dress': { img: 'casualSeventiesDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-seventies-sandals': { img: 'shoesSeventies', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'accessory-seventies-headband': { img: 'accessorySeventiesHeadband', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ice-outfit-shoes': { img: 'shoesIceOutfit', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ice-outfit-shoes-thumbnail': { img: 'shoesIceHeelsThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  // The bracelet and purse are trimmed to the piece, so the small picture fills its glass box.
  'accessory-beetle-bracelet': { img: 'accessoryBeetleBracelet', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'accessory-black-leather-purse': { img: 'accessoryBlackLeatherPurse', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-chef-outfit': { img: 'dressChef', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, preserveBounds: true, preserveComponents: true, avatarFrame: true },
  // Full-frame dress and top art on the same 738 x 1600 canvas as the avatar.
  // The screen key left a pale green rim on the outlines, so these also run a
  // green de-spill plus an outer-edge fringe cleanup.
  'cloth-cream-dress': { img: 'dressCream', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, despillGreen: true, edgeGreenCleanup: true, edgeGreenKeyStrength: 200, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-vintage-ruffle-dress': { img: 'dressRuffle', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, despillGreen: true, edgeGreenCleanup: true, edgeGreenKeyStrength: 200, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-white-lace-undershirt': { img: 'topWhiteLace', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, despillGreen: true, edgeGreenCleanup: true, edgeGreenKeyStrength: 200, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-orange-sunnies': { img: 'level2OrangeSunnies', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, despillGreen: true, edgeGreenCleanup: true, edgeGreenKeyStrength: 200, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Green Ballet Shoes: the only pair of this art that ships (the duplicate
  // Garden Shoes copy is gone). A pale backdrop still on the picture is keyed
  // from the border inward, and any speck of stray art outside the shoes is
  // trimmed, so the crop meta is the shoes alone and their thumbnail scales up
  // like every other piece.
  'cloth-green-ballet-shoes': { img: 'level2GreenBalletShoes', x: 0, y: 0, w: 1, h: 1, maxSide: 700, floodFillTolerance: 150, floodFillColorTolerance: 90, removeEnclosedBg: true, enclosedBgTolerance: 28, removeStrongMagenta: true, skipNeonScreenKey: true, trimToMainBounds: true, trimMinComponentRatio: 0.15, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-pink-heels': { img: 'level2PinkHeels', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, despillGreen: true, edgeGreenCleanup: true, edgeGreenKeyStrength: 200, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-purple-dress': { img: 'level2PurpleDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, despillGreen: true, edgeGreenCleanup: true, edgeGreenKeyStrength: 200, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // The casual tops and jackets, cut out on the same 462 x 1000 frame as the
  // dresses. Whatever backdrop the export carries is left to the loader, which
  // keys an opaque one from the border and leaves real transparency alone; the
  // green and magenta screen passes stay off so the sage and lavender cloth
  // keeps its colour. Each one's square picture is the tile art, kept whole so
  // the shop and wardrobe thumbnails hug the garment.
  'cloth-pastel-ribbed-tank': { img: 'casualTankBow', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-pastel-ribbed-tank-thumbnail': { img: 'casualTankBowThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-buttercream-babydoll-blouse': { img: 'casualBabydollBlouse', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-buttercream-babydoll-blouse-thumbnail': { img: 'casualBabydollBlouseThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-sage-striped-baby-tee': { img: 'casualSageBabyTee', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-sage-striped-baby-tee-thumbnail': { img: 'casualSageBabyTeeThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-lavender-off-shoulder-knit': { img: 'casualOffShoulderKnit', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-lavender-off-shoulder-knit-thumbnail': { img: 'casualOffShoulderKnitThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-berry-zip-hoodie': { img: 'casualBerryHoodie', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-berry-zip-hoodie-thumbnail': { img: 'casualBerryHoodieThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-sweet-heart-tee': { img: 'casualSweetHeartTee', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-sweet-heart-tee-thumbnail': { img: 'casualSweetHeartTeeThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-cloud-sky-hoodie': { img: 'casualCloudHoodie', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-cloud-sky-hoodie-thumbnail': { img: 'casualCloudHoodieThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-cacao-raglan-hoodie': { img: 'casualCacaoHoodie', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-cacao-raglan-hoodie-thumbnail': { img: 'casualCacaoHoodieThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-cropped-denim-jacket': { img: 'casualDenimJacket', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-cropped-denim-jacket-thumbnail': { img: 'casualDenimJacketThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-charcoal-moto-jacket': { img: 'casualMotoJacket', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-charcoal-moto-jacket-thumbnail': { img: 'casualMotoJacketThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-blush-fluffy-cardigan': { img: 'casualFluffyCardigan', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-blush-fluffy-cardigan-thumbnail': { img: 'casualFluffyCardiganThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-plaid-flannel-shacket': { img: 'casualFlannelShacket', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-plaid-flannel-shacket-thumbnail': { img: 'casualFlannelShacketThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  // The level 3 outfits are cut-out art like the level 2 dresses, so nothing is
  // keyed: the avatar frame is kept whole and each outfit is drawn at the size
  // the rest of the wardrobe is drawn at.
  'cloth-hydrangea-ballgown': { img: 'level3Hydrangea', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-peony-ballgown': { img: 'level3Peony', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-eighties-prom-dress': { img: 'level3EightiesProm', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-nineties-slip-dress': { img: 'level3NinetiesSlip', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-y2k-party-dress': { img: 'level3Y2KParty', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-2010s-party-dress': { img: 'level3TwentyTens', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-seventies-disco-outfit': { img: 'level3SeventiesDisco', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-butterfly-garden-gown': { img: 'level3ButterflyGarden', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-dragonfly-pond-gown': { img: 'level3DragonflyPond', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ladybug-picnic-dress': { img: 'level3LadybugPicnic', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-iridescent-beetle-gown': { img: 'level3IridescentBeetle', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-spiderweb-gown': { img: 'level3Spiderweb', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-red-cape-costume': { img: 'level3RedCape', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-sparkling-blue-ballgown': { img: 'level3SparklingBlue', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-mermaid-lagoon-gown': { img: 'level3Mermaid', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-golden-rose-ballgown': { img: 'level3GoldenRose', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-renaissance-rose-gown': { img: 'level3RenaissanceRose', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-polynesian-island-outfit': { img: 'level3Polynesian', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-parisian-chic-outfit': { img: 'level3ParisianChic', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-chinese-silk-outfit': { img: 'level3ChineseSilk', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-japanese-kimono-outfit': { img: 'level3JapaneseKimono', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-african-print-outfit': { img: 'level3AfricanPrint', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-sci-fi-space-outfit': { img: 'level3SciFi', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-romantic-ruffle-dress': { img: 'level3RomanticRuffle', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-historical-court-gown': { img: 'level3HistoricalCourt', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-detective-trench-outfit': { img: 'level3DetectiveTrench', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Keep the original 323x700 avatar frame so each garment stays aligned to the body.
  // Key only strongly bright green; pale blue and other garment colours remain intact.
  'cloth-jeans-dark': { img: 'clothJeansDark', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-jeans-light': { img: 'clothJeansLight', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-jeans-black': { img: 'clothJeansBlack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-jeans-low': { img: 'clothJeansLow', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-tshirt-pink': { img: 'clothTshirtPink', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-tshirt-strawberry': { img: 'clothTshirtStrawberry', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 35, removeGreenMinimum: 110, preserveBounds: true, preserveComponents: false, largestComponentOnly: true, avatarFrame: true, frameHeight: 700 },
  'cloth-tshirt-blue': { img: 'clothTshirtBlue', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // The three fitted tees from the same sheet. The art is already cut out (no
  // backdrop at all, and no green rim), so nothing is keyed: the frame is kept
  // whole and the tee lands on the torso at the avatar's own size, while the
  // garment's bounds are kept for the shop and wardrobe thumbnails.
  'cloth-basic-tee-black': { img: 'clothTshirtBlack', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-basic-tee-dark-blue': { img: 'clothTshirtDarkBlue', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-basic-tee-white': { img: 'clothTshirtWhite', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-sneakers-blue': { img: 'clothSneakersBlue', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-sneakers-pink': { img: 'clothSneakersPink', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-sneakers-purple': { img: 'clothSneakersPurple', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-ombre-dress': { img: 'clothOmbreDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, removeGreenTolerance: 5, removeGreenMinimum: 25, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-popstar-bodysuit': { img: 'popstarOutfitBodysuit', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'cloth-popstar-boots': { img: 'popstarOutfitBoots', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'hair-popstar': { img: 'popstarOutfitHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Mushroom bag: the complete bag picture serves the tiles, while the front
  // and back straps are layered around the avatar like the froggy bag.
  'card1-mushroom-bag': { img: 'card1MushroomBagThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'card1-mushroom-bag-front': { img: 'card1MushroomBagFront', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-bag-back': { img: 'card1MushroomBagBack', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-overalls': { img: 'card1MushroomOveralls', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-hair': { img: 'card1MushroomHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Cap and hair in one transparent picture, uploaded as a full avatar frame.
  'card1-mushroom-hair-hat': { img: 'card1MushroomHairHat', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeGreen: true, removeGreenTolerance: 15, removeGreenMinimum: 60, despillGreen: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card1-mushroom-shoes': { img: 'card1MushroomShoes', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Froggy pieces: the pants art is shot on a green screen, the rest on magenta.
  'card2-froggy-pants': { img: 'card2FroggyPants', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, removeStrongMagenta: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card2-froggy-hair': { img: 'card2FroggyHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeMagenta: true, removeMagentaTolerance: 120, despillMagenta: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Cap and green bob in one transparent picture, like the mushroom hairstyle.
  // The neon screen passes stay on their default so the green cap itself is safe;
  // the magenta cleanup matches the art the hat and hair came from.
  'card2-froggy-hair-hat': { img: 'card2FroggyHat', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeMagenta: true, removeMagentaTolerance: 120, despillMagenta: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Butterfly set pieces, full avatar frames with transparent backgrounds.
  'card6-butterfly-dress': { img: 'card6ButterflyDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Butterfly bag: thumbnail art for every tile, front/back halves on the doll,
  // built the same way as the froggy bag.
  'card6-butterfly-bag': { img: 'card6ButterflyBagThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true },
  'card6-butterfly-bag-front': { img: 'card6ButterflyBagFront', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-butterfly-bag-back': { img: 'card6ButterflyBagBack', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-butterfly-boots': { img: 'card6ButterflyBoots', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-butterfly-hair': { img: 'card6ButterflyHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // The earrings art holds both sides; the doll draw splits it down the middle.
  'card6-butterfly-earrings': { img: 'card6ButterflyEarrings', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Bee outfit pieces, full avatar frames with transparent backgrounds.
  'card3-bee-hair': { img: 'card3BeeHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card3-bee-jumper': { img: 'card3BeeJumper', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card3-bee-stockings': { img: 'card3BeeStockings', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card3-bee-skirt': { img: 'card3BeeSkirt', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Card 4 Pumpkin Gardener pieces use the new card-specific artwork.
  'card4-pumpkin-gardener-hair-hat': { img: 'card4PumpkinGardenerHairHat', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card4-pumpkin-gardener-hair-no-hat': { img: 'card4PumpkinGardenerHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card4-pumpkin-gardener-dress': { img: 'card4PumpkinGardenerDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card4-pumpkin-gardener-boots': { img: 'card4PumpkinGardenerBoots', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card4-pumpkin-gardener-gloves': { img: 'card4PumpkinGardenerGloves', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card4-pumpkin-gardener-gloves-thumbnail': { img: 'card4PumpkinGardenerGlovesThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Scarecrow outfit shop art uses the same full avatar frame.
  'card5-scarecrow-hair': { img: 'card5ScarecrowHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card5-scarecrow-hair-no-hat': { img: 'card5ScarecrowHairNoHat', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card5-scarecrow-jacket': { img: 'card5ScarecrowJacket', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card5-scarecrow-pants': { img: 'card5ScarecrowPants', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card5-scarecrow-boots': { img: 'card5ScarecrowBoots', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card5-scarecrow-scarf': { img: 'card5ScarecrowScarf', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // The complete bag picture serves thumbnails; separate strap and front art
  // are layered behind and in front of the avatar.
  'card5-scarecrow-bag': { img: 'card5ScarecrowBagThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true },
  'card5-scarecrow-bag-front': { img: 'card5ScarecrowBagFront', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card5-scarecrow-bag-back': { img: 'card5ScarecrowBagBack', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Garden and pumpkin clothing and hair use full avatar frames.
  'card6-garden-hair': { img: 'card6GardenHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-gardening-hair-no-hat': { img: 'card6GardeningHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-gardening-hair-hat': { img: 'card6GardeningHairHat', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-garden-dress': { img: 'card6GardenDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, trimToMainBounds: true, trimMinComponentRatio: 0.15, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-gardening-gloves': { img: 'card6GardeningGlove', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-gardening-gloves-thumbnail': { img: 'card6GardeningGloveThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card6-pumpkin-gardener-boots': { img: 'card6PumpkinBoots', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Amethyst set pieces, full avatar frames with transparent backgrounds.
  'amethyst-hair': { img: 'amethystHair', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'amethyst-dress': { img: 'amethystDress', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Icon art only. These are not avatar frames, so a dress on the doll still
  // uses the wearable crop above. Kept whole, like the other clothing tiles.
  'cloth-cream-dress-thumbnail': { img: 'clothCreamDressThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-vintage-ruffle-dress-thumbnail': { img: 'clothVintageRuffleDressThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-purple-dress-thumbnail': { img: 'level2PurpleDressThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-nineties-slip-dress-thumbnail': { img: 'level3NinetiesSlipThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-y2k-party-dress-thumbnail': { img: 'level3Y2KPartyThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-2010s-party-dress-thumbnail': { img: 'level3TwentyTensThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-seventies-disco-outfit-thumbnail': { img: 'level3SeventiesDiscoThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-dragonfly-pond-gown-thumbnail': { img: 'level3DragonflyPondThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-iridescent-beetle-gown-thumbnail': { img: 'level3IridescentBeetleThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-red-cape-costume-thumbnail': { img: 'level3RedCapeThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-sparkling-blue-ballgown-thumbnail': { img: 'level3SparklingBlueThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-golden-rose-ballgown-thumbnail': { img: 'level3GoldenRoseThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-renaissance-rose-gown-thumbnail': { img: 'level3RenaissanceRoseThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-parisian-chic-outfit-thumbnail': { img: 'level3ParisianChicThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-chinese-silk-outfit-thumbnail': { img: 'level3ChineseSilkThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-japanese-kimono-outfit-thumbnail': { img: 'level3JapaneseKimonoThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-sci-fi-space-outfit-thumbnail': { img: 'level3SciFiThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-historical-court-gown-thumbnail': { img: 'level3HistoricalCourtThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-detective-trench-outfit-thumbnail': { img: 'level3DetectiveTrenchThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'cloth-chef-outfit-thumbnail': { img: 'clothChefOutfitThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'card6-butterfly-dress-thumbnail': { img: 'card6ButterflyDressThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'card4-pumpkin-gardener-dress-thumbnail': { img: 'card4PumpkinGardenerDressThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  'amethyst-dress-thumbnail': { img: 'amethystDressThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 512, skipNeonScreenKey: true, preserveBounds: true, preserveComponents: true },
  // Froggy bag: the combined picture is for thumbnails; the front and back
  // parts are halves of the same avatar frame so they line up on the doll.
  'card2-froggy-bag': { img: 'card2FroggyBagThumb', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true },
  // The bag parts are painted line art, so they skip the hue-key and
  // stray-pixel cleanups (they would nibble at thin outlines) and only lose
  // unmistakable magenta screen pixels.
  'card2-froggy-bag-front': { img: 'card2FroggyBagFront', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card2-froggy-bag-back': { img: 'card2FroggyBagBack', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  // Card 2 prize aura: only the unmistakable magenta body shape is keyed out,
  // so the soft glow around it survives.
  'effect-froggy': { img: 'card2FroggyEffect', x: 0, y: 0, w: 1, h: 1, maxSide: 900, skipBackgroundRemoval: true, removeStrongMagenta: true, removeStrongMagentaTolerance: 50, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card2-froggy-shirt': { img: 'card2FroggyShirt', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, enclosedKeyTolerance: 120, removeGreen: true, despillGreen: true, removeGreenTolerance: 80, removeGreenMinimum: 180, removeStrongMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card2-froggy-jacket': { img: 'card2FroggyJacket', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, trimToMainBounds: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  'card2-froggy-boots': { img: 'card2FroggyBoots', x: 0, y: 0, w: 1, h: 1, maxSide: 700, skipBackgroundRemoval: true, removeMagenta: true, removeMagentaTolerance: 120, despillMagenta: true, preserveBounds: true, preserveComponents: true, avatarFrame: true, frameHeight: 700 },
  ...Object.fromEntries(MULTI_FURNITURE_CROP_REGIONS.map(([id, x, y, w, h]) => [id, {
    img: 'multiFurniture', x, y, w, h, maxSide: 500,
    preserveComponents: !['multi-bookcase-front', 'multi-bookcase-back', 'multi-chair-back', 'multi-table-mint', 'multi-table-peach'].includes(id),
    enclosedKey: ['multi-sofa-front', 'multi-sofa-back', 'multi-bed-blue', 'multi-bed-lavender', 'multi-bookcase-front', 'multi-bookcase-back', 'multi-table-mint', 'multi-table-peach'].includes(id),
    removeGreen: ['multi-sofa-front', 'multi-sofa-back', 'multi-armchair-front', 'multi-armchair-back', 'multi-bed-blue', 'multi-bed-lavender', 'multi-chair-front', 'multi-chair-back'].includes(id),
  }])),
  ...Object.fromEntries(THREE_COLUMN_ANGLE_CROP_REGIONS.concat(SINK_ANGLE_CROP_REGIONS).map(([id, img, x, y, w, h]) => [id, { img, x, y, w, h, maxSide: 500, enclosedKey: true, ...(FURNITURE_CROP_OVERRIDES[id] || {}) }])),
  ...Object.fromEntries(HOBBY_CROP_REGIONS.map(([id, x, y, w, h]) => [id, { img: 'hobby', x, y, w, h, removeEnclosedBg: true }])),
  // The thinner room outline. It is the frame the floor, the walls and the
  // furniture canvases all share, so it is kept whole: nothing is keyed away,
  // only scaled down.
  roomOutline: { img: 'roomOutline', x: 0, y: 0, w: 1, h: 1, maxSide: 800, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  // Wall and floor art. Each covering is one full-canvas transparent picture on
  // the same frame as the outline, so as <img> layers with object-fit: contain
  // they line up 1:1 with it. Cut on demand, never at startup.
  ...Object.fromEntries(Object.keys(ROOM_SURFACE_SOURCES).map((id) => [id, {
    img: roomSurfaceImageKey(id), x: 0, y: 0, w: 1, h: 1, maxSide: 1100,
    skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true,
  }])),
  'pet-decor-tree-classic-front': { img: 'petFurniClassic', x: 0.04, y: 0, w: 0.52, h: 0.94, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tree-classic-back': { img: 'petFurniClassic', x: 0.03, y: 0.30, w: 0.37, h: 0.62, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-bed-classic': { img: 'petFurniClassic', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-bed-classic-large': { img: 'petFurniClassic', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-feeder-classic': { img: 'petFurniClassic', x: 0.62, y: 0.54, w: 0.37, h: 0.39, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-tree-pink-front': { img: 'petFurniPink', x: 0.04, y: 0, w: 0.52, h: 0.94, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tree-pink-back': { img: 'petFurniPink', x: 0.03, y: 0.30, w: 0.37, h: 0.62, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-bed-pink': { img: 'petFurniPink', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-bed-pink-large': { img: 'petFurniPink', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-feeder-pink': { img: 'petFurniPink', x: 0.62, y: 0.54, w: 0.37, h: 0.39, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-tree-blue-front': { img: 'petFurniBlue', x: 0.04, y: 0, w: 0.52, h: 0.94, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tree-blue-back': { img: 'petFurniBlue', x: 0.03, y: 0.30, w: 0.37, h: 0.62, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-bed-blue': { img: 'petFurniBlue', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-bed-blue-large': { img: 'petFurniBlue', x: 0.52, y: 0.08, w: 0.47, h: 0.43, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-feeder-blue': { img: 'petFurniBlue', x: 0.62, y: 0.54, w: 0.37, h: 0.39, maxSide: 600, enclosedKey: true, preserveBounds: true, preserveComponents: false },
  'pet-decor-tower-blue': { img: 'petCatTowerBlue', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  'pet-decor-tower-green': { img: 'petCatTowerGreen', x: 0, y: 0, w: 1, h: 1, maxSide: 700, enclosedKey: true, preserveBounds: true, preserveComponents: true },
  // The level 2 furniture is already cut out, so it is kept whole: each piece
  // has a back view and a front view of its own.
  'angle-l2-loveseat-front': { img: 'l2LoveseatFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-loveseat-back': { img: 'l2LoveseatBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-armchair-front': { img: 'l2ArmchairFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-armchair-back': { img: 'l2ArmchairBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-coffee-table-front': { img: 'l2CoffeeTableFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-coffee-table-back': { img: 'l2CoffeeTableBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-tv-cabinet-front': { img: 'l2TvCabinetFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-tv-cabinet-back': { img: 'l2TvCabinetBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-floor-lamp': { img: 'l2FloorLamp', x: 0, y: 0, w: 1, h: 1, maxSide: 600, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-dining-table-front': { img: 'l2DiningTableFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-dining-table-back': { img: 'l2DiningTableBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-fridge-front': { img: 'l2FridgeFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-fridge-back': { img: 'l2FridgeBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-sink-counter-front': { img: 'l2SinkCounterFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-sink-counter-back': { img: 'l2SinkCounterBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-stove-front': { img: 'l2StoveFront', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-stove-back': { img: 'l2StoveBack', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  'angle-l2-patisserie-shelf': { img: 'l2PatisserieShelf', x: 0, y: 0, w: 1, h: 1, maxSide: 500, skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true },
  // The blush bedroom set: each piece is a transparent cut-out of its own, with
  // front and back views where it has them, and kept whole.
  'blush-bedroom-bed-front': { img: 'blushBedroomBedFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-bed-back': { img: 'blushBedroomBedBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-nightstand-lamp-front': { img: 'blushBedroomNightstandLampFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-nightstand-lamp-back': { img: 'blushBedroomNightstandLampBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-vanity-table-front': { img: 'blushBedroomVanityTableFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-vanity-table-back': { img: 'blushBedroomVanityTableBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-vanity-stool-front': { img: 'blushBedroomVanityStoolFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-vanity-stool-back': { img: 'blushBedroomVanityStoolBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-chest-dresser-front': { img: 'blushBedroomChestDresserFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-chest-dresser-back': { img: 'blushBedroomChestDresserBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-wardrobe-armoire-front': { img: 'blushBedroomWardrobeArmoireFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-wardrobe-armoire-back': { img: 'blushBedroomWardrobeArmoireBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-plush-armchair-front': { img: 'blushBedroomPlushArmchairFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-plush-armchair-back': { img: 'blushBedroomPlushArmchairBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-arched-floor-mirror-front': { img: 'blushBedroomArchedFloorMirrorFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-arched-floor-mirror-back': { img: 'blushBedroomArchedFloorMirrorBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-tufted-bed-bench-front': { img: 'blushBedroomTuftedBedBenchFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-tufted-bed-bench-back': { img: 'blushBedroomTuftedBedBenchBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-potted-peony-front': { img: 'blushBedroomPottedPeonyFront', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-potted-peony-back': { img: 'blushBedroomPottedPeonyBack', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-wall-sconce': { img: 'blushBedroomWallSconce', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-framed-bow-art': { img: 'blushBedroomFramedBowArt', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  'blush-bedroom-floating-book-shelf': { img: 'blushBedroomFloatingBookShelf', x: 0, y: 0, w: 1, h: 1, maxSide: 512, leavePixels: true, preserveBounds: true, preserveComponents: true },
  ...Object.fromEntries(PET_ANIMAL_CROP_REGIONS.map(([id, img, x, y, w, h]) => [id, { img, x, y, w, h, maxSide: 280, frameHeight: 260, alignBottom: true, preserveBounds: true, removeGreen: true, componentAnchor: { x: 0.5, y: 0.52 } }])), 
};

// Fish tanks: three cabinet finishes share one 20-frame underwater animation.
// The front picture is the shop/wardrobe thumbnail; the numbered frames play
// only once the tank stands in a room.
const FISH_TANK_FOLDER = 'assets/Animations/Fish Tanks/';
const FISH_TANK_FRAME_COUNT = 20;
const FISH_TANK_ART = [
  { id: 'pet-fish-tank-classic', front: 'aquarium_tank_detailed_front', frames: 'aquarium_tank_frame' },
  { id: 'pet-fish-tank-modern-black', front: 'aquarium_tank_modern_black_detailed_front', frames: 'aquarium_tank_modern_black_detailed_frame' },
  { id: 'pet-fish-tank-scandi-white', front: 'aquarium_tank_scandi_white_detailed_front', frames: 'aquarium_tank_scandi_white_detailed_frame' },
];
FISH_TANK_ART.forEach((tank) => {
  const keyBase = tank.id.replace(/-/g, '_');
  const frontKey = keyBase + '_front';
  ASSET_FILES[frontKey] = FISH_TANK_FOLDER + tank.front + '.png';
  ASSET_CROPS[tank.id] = {
    img: frontKey, x: 0, y: 0, w: 1, h: 1, maxSide: 256,
    leavePixels: true, preserveBounds: true, preserveComponents: true,
  };
  for (let index = 1; index <= FISH_TANK_FRAME_COUNT; index++) {
    const suffix = String(index).padStart(2, '0');
    const frameKey = keyBase + '_frame_' + suffix;
    ASSET_FILES[frameKey] = FISH_TANK_FOLDER + tank.frames + '_' + suffix + '.png';
    ASSET_CROPS[tank.id + '-frame-' + suffix] = {
      img: frameKey, x: 0, y: 0, w: 1, h: 1, maxSide: 256,
      leavePixels: true, preserveBounds: true, preserveComponents: true,
    };
  }
});

// Faces cover the whole avatar head, so any pinhole the screen key leaves
// behind (a faint outline pixel, an anti-aliased edge) reads as damage. Fill
// the small enclosed gaps and lone clear pixels back in with the colour of the
// art around them so a face always keeps every pixel it should have.
Object.keys(ASSET_CROPS).forEach((id) => {
  if (!id.startsWith('avatar-face-')) return;
  const crop = ASSET_CROPS[id];
  // A crop can opt out with repairHairGaps: false (transparent PNG faces have
  // no keying damage, and the lone-pixel fill would paint inside thin strokes).
  if (crop.repairHairGaps !== undefined) return;
  crop.repairHairGaps = true;
  if (!Number.isFinite(crop.repairHairGapMaxArea)) crop.repairHairGapMaxArea = 2000;
});

// Facial expression set: four skin tones x three eye colours x three
// expressions, named <skin>-skin_<eyes>-eyes_<expression>.png. They arrive as
// transparent PNGs, so no keying runs and the gap repair is off; only the art's
// own alpha is kept. Lightest/blue/smiling has a blush variant.
const FACE_SKIN_PREFIXES = { lightest: 'light-pink', tan: 'peach', black: 'brown', darkest: 'dark-brown' };
const FACE_EYE_PREFIXES = ['blue', 'brown', 'green'];
const FACE_EXPRESSIONS = ['neutral', 'sad', 'smiling'];
Object.entries(FACE_SKIN_PREFIXES).forEach(([skin, skinPrefix]) => {
  FACE_EYE_PREFIXES.forEach((eyes) => {
    FACE_EXPRESSIONS.forEach((expression) => {
      const fileName = skinPrefix + '-skin_' + eyes + '-eyes_' + expression + '.png';
      // Black skin neutral faces were re-exported fully opaque (" 2" copies).
      const path = skin === 'lightest' && eyes === 'blue' && expression === 'smiling'
        ? 'assets/Avatars/light-pink-skin_blue-eyes_smiling-blush.png'
        : skin === 'black' && expression === 'neutral'
          ? 'assets/Avatars/' + skinPrefix + '-skin_' + eyes + '-eyes_neutral 2.png'
          : 'assets/Avatars/' + fileName;
      const assetKey = 'avatarFace'
        + skin.charAt(0).toUpperCase() + skin.slice(1)
        + eyes.charAt(0).toUpperCase() + eyes.slice(1)
        + expression.charAt(0).toUpperCase() + expression.slice(1);
      ASSET_FILES[assetKey] = path;
      // The brown (black skin) sheets lose eye detail when the colour cleanup
      // passes run, so for those only the border-connected screen flood is
      // allowed to touch them.
      const carefulSet = skin === 'black';
      ASSET_CROPS['avatar-face-' + skin + '-' + eyes + '-' + expression] = {
        img: assetKey, x: 0, y: 0, w: 1, h: 1, maxSide: 700,
        skipBackgroundRemoval: true, repairHairGaps: carefulSet && expression === 'neutral', repairHairGapMaxArea: 4000, screenFloodKey: true, screenFloodStrength: 45,
        removeNeonGreen: !carefulSet, neonGreenMinimum: 170, neonGreenStrength: 170,
        removeNeonMagenta: !carefulSet, neonMagentaMinimum: 150, neonMagentaStrength: 150,
        edgeGreenCleanup: !carefulSet, edgeGreenKeyStrength: 130,
        edgeMagentaCleanup: !carefulSet, edgeMagentaKeyStrength: 130,
        preserveBounds: true, preserveComponents: true, avatarFrame: true,
      };
    });
  });
});

// Cabin starter furniture: the bed, bookcase, oven and fridge each ship as
// separate front and back images instead of a multi-angle sheet, a worn piece
// and its restored twin.
const RUSTIC_FURNITURE_ART = [
  ['cabin-bed-broken-front', 'Starter Furniture/03_cabin_bed_broken_front.png'],
  ['cabin-bed-broken-back', 'Starter Furniture/03_cabin_bed_broken_back.png'],
  ['cabin-bed-restored-front', 'Starter Furniture/03_cabin_bed_intact_front.png'],
  ['cabin-bed-restored-back', 'Starter Furniture/03_cabin_bed_intact_back.png'],
  ['cabin-bookshelf-dusty-front', 'Starter Furniture/04_cabin_bookshelf_dusty_old_front.png'],
  ['cabin-bookshelf-dusty-back', 'Starter Furniture/04_cabin_bookshelf_dusty_old_back.png'],
  ['cabin-bookshelf-restored-front', 'Starter Furniture/04_cabin_bookshelf_intact_front.png'],
  ['cabin-bookshelf-restored-back', 'Starter Furniture/04_cabin_bookshelf_intact_back.png'],
  ['cabin-fridge-rusty-front', 'Starter Furniture/01_cabin_fridge_rusty_front.png'],
  ['cabin-fridge-rusty-back', 'Starter Furniture/01_cabin_fridge_rusty_back.png'],
  ['cabin-fridge-restored-front', 'Starter Furniture/01_cabin_fridge_intact_front.png'],
  ['cabin-fridge-restored-back', 'Starter Furniture/01_cabin_fridge_intact_back.png'],
  ['cabin-oven-rusty-front', 'Starter Furniture/02_cabin_oven_rusty_broken_front.png'],
  ['cabin-oven-rusty-back', 'Starter Furniture/02_cabin_oven_rusty_broken_back.png'],
  ['cabin-oven-restored-front', 'Starter Furniture/02_cabin_oven_intact_front.png'],
  ['cabin-oven-restored-back', 'Starter Furniture/02_cabin_oven_intact_back.png'],
];
RUSTIC_FURNITURE_ART.forEach(([assetId, fileName]) => {
  const assetKey = assetId.replace(/-/g, '_');
  ASSET_FILES[assetKey] = 'assets/Furniture/' + fileName;
  ASSET_CROPS[assetId] = {
    img: assetKey, x: 0, y: 0, w: 1, h: 1, maxSide: 900,
    skipBackgroundRemoval: true, preserveComponents: true,
  };
});

ASSET_FILES.furnitureOvens = 'assets/Furniture/Ovens 1.png';
ASSET_FILES.furnitureLamps = 'assets/Furniture/Lamps 1.png';
ASSET_FILES.furnitureTreadmills = 'assets/Hobby Items/Treadmills 1.png';
ASSET_FILES.furnitureEasels = 'assets/Hobby Items/Easels 1.png';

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
  Object.fromEntries(RARE_FURNITURE_CROP_REGIONS.map(([id, img, x, y, w, h, options]) => [id, {
    img, x, y, w, h, maxSide: 900, enclosedKey: true, preserveComponents: true, ...(options || {}),
  }]))
);
['hobby-tv-blue-front', 'hobby-tv-lavender-front', 'hobby-computer-beige-front', 'hobby-computer-beige-back', 'hobby-computer-black-front', 'hobby-computer-black-back', 'hobby-computer-blue', 'hobby-computer-pink', 'hobby-mannequin-pink-front'].forEach((id) => {
  if (ASSET_CROPS[id]) ASSET_CROPS[id].preserveComponents = false;
});

// Art that is genuinely neon green or magenta (and photo backgrounds full of
// foliage) is exempt from the default screen key; everything else gets it.
['pet-decor-tower-green', 'pet-decor-tower-blue', 'hobby-green-screen-front', 'hobby-green-screen-back'].forEach((id) => {
  if (ASSET_CROPS[id]) ASSET_CROPS[id].skipNeonScreenKey = true;
});
// Furniture and hobby sheets are photographs of real painted props (ivy ovens,
// woodland treadmills, green cat trees), so they keep their own colours.
Object.values(ASSET_CROPS).forEach((crop) => {
  if (typeof crop.img === 'string' && /^(furniture|multi|pet|hobby|careerHobby|rareFurniture)/i.test(crop.img)) {
    crop.skipNeonScreenKey = true;
  }
});

const ASSETS = { bed: null, fridge: null, stove: null };

// A Photoroom PNG already has a transparent background. Sampling a small
// downscale is enough to tell that apart from a jpeg or an opaque sheet,
// which still need the full screen key.
function sourceImageHasRealAlpha(img) {
  if (!img || img.videoWidth) return false;
  if (img._hasRealAlpha !== undefined) return img._hasRealAlpha;
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) return false;
  const samples = 48;
  const canvas = document.createElement('canvas');
  canvas.width = samples;
  canvas.height = samples;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return false;
  let hasAlpha = false;
  try {
    context.drawImage(img, 0, 0, samples, samples);
    const data = context.getImageData(0, 0, samples, samples).data;
    let clear = 0;
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] < 250) clear++;
    }
    hasAlpha = clear >= 6;
  } catch (error) {
    hasAlpha = false;
  }
  img._hasRealAlpha = hasAlpha;
  return hasAlpha;
}

// True when the buffer itself is a transparent sprite, not a 1px smoothed rim
// around an opaque video frame.
function pixelsHaveRealAlpha(data) {
  let clear = 0;
  const total = data.length >> 2;
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] < 12) clear++;
  }
  return clear > total * 0.02 && clear > 24;
}

function dilateAlphaMask(mask, width, height) {
  const next = new Uint8Array(mask.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue;
      const y0 = y > 0 ? y - 1 : 0;
      const y1 = y + 1 < height ? y + 1 : height - 1;
      const x0 = x > 0 ? x - 1 : 0;
      const x1 = x + 1 < width ? x + 1 : width - 1;
      for (let ny = y0; ny <= y1; ny++) {
        const row = ny * width;
        for (let nx = x0; nx <= x1; nx++) next[row + nx] = 1;
      }
    }
  }
  return next;
}

// Finished glass. The pale green and blue in the bottle is the shine, not a
// screen, so the chroma key and the gentle edge pass must not run on these
// folders. Matched on the image URL, wherever the sheet was loaded from.
const CHROMA_KEY_EXCLUDED_FOLDERS = ['assets/mood-jars/', 'assets/star-jar/'];

function imageSourceSkipsChromaKey(img) {
  const raw = img && (img.currentSrc || img.src) || '';
  let path = String(raw);
  try { path = decodeURIComponent(path); } catch (error) { /* keep the raw URL */ }
  path = path.replace(/\\/g, '/');
  return CHROMA_KEY_EXCLUDED_FOLDERS.some((folder) => path.includes(folder));
}

// Gentle fringe pass for art that is already transparent. Pixels farther than
// about 2px from a clear pixel, and fully opaque, are never touched. On the
// fringe, a strong green or magenta screen colour is faded out and a milder
// cast is despilled (green clamped to max(red, blue); magenta pulled back the
// same way). Dark, nearly opaque object colour — a green tower, a pink lip —
// stays, so the silhouette is not eaten.
function gentleChromaEdgePass(data, width, height) {
  const count = width * height;
  if (!count) return;
  const clear = new Uint8Array(count);
  for (let pixel = 0; pixel < count; pixel++) {
    if (data[pixel * 4 + 3] < 8) clear[pixel] = 1;
  }
  const near = dilateAlphaMask(dilateAlphaMask(clear, width, height), width, height);
  for (let pixel = 0; pixel < count; pixel++) {
    const index = pixel * 4;
    const alpha = data[index + 3];
    if (!alpha) continue;
    if (alpha >= 250 && !near[pixel]) continue;
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const greenStrength = green - Math.max(red, blue);
    const magentaStrength = Math.min(red, blue) - green;
    const magentaLike = red > green + 8 && blue > green + 8 && Math.abs(red - blue) <= 90;
    if (greenStrength >= 36 && green > red + 12 && green > blue + 12) {
      const strong = greenStrength >= 72 || green >= 150 || alpha < 100;
      if (strong && alpha < 220) {
        const kill = greenStrength >= 100 || alpha < 20 ? 1 : Math.min(1, (greenStrength - 20) / 80);
        const faded = Math.round(alpha * (1 - kill));
        if (faded < 8) {
          data[index + 3] = 0;
          continue;
        }
        data[index + 1] = Math.max(red, blue);
        data[index + 3] = faded;
        continue;
      }
    }
    if (magentaLike && magentaStrength >= 36) {
      const lowSide = Math.min(red, blue);
      const strong = magentaStrength >= 72 || lowSide >= 150 || alpha < 100;
      if (strong && alpha < 220) {
        const kill = magentaStrength >= 100 || alpha < 20 ? 1 : Math.min(1, (magentaStrength - 20) / 80);
        const faded = Math.round(alpha * (1 - kill));
        if (faded < 8) {
          data[index + 3] = 0;
          continue;
        }
        data[index] = Math.max(0, red - magentaStrength);
        data[index + 2] = Math.max(0, blue - magentaStrength);
        data[index + 3] = faded;
        continue;
      }
    }
    // Milder spill on a soft or bright fringe only. A nearly opaque dark edge
    // is the sprite's own colour.
    if (greenStrength > 8 && green > red && green > blue && (alpha < 180 || green >= 160)) {
      data[index + 1] = Math.max(red, blue);
    } else if (magentaLike && magentaStrength > 8 && (alpha < 180 || Math.min(red, blue) >= 160)) {
      data[index] = Math.max(0, red - magentaStrength);
      data[index + 2] = Math.max(0, blue - magentaStrength);
    }
  }
}

function processRegion(img, crop, alreadyTransparent) {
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
    // Sprites stay nearest-neighbour, including a crop that is scaled down
    // to maxSide. Smoothing here is what blurred shop clothing crops.
    g.imageSmoothingEnabled = false;
    if (crop.leavePixels) {
      g.drawImage(img, sx, sy, srcW, srcH, 0, 0, sw, sh);
      return c;
    }
    g.drawImage(img, sx, sy, srcW, srcH, 0, 0, sw, sh);

    // Mood jars and the star jar are already cut out. Skip the chroma key and
    // the gentle edge pass entirely; both would eat the pale glass. The
    // pixels are returned as drawn, outline included.
    if (imageSourceSkipsChromaKey(img)) return c;

    const id = g.getImageData(0, 0, sw, sh);
    const px = id.data;

    if (alreadyTransparent) {
      // Real alpha is already in the file. Skip the flood fill and the full
      // colour key, and only tidy the screen-coloured fringe.
      gentleChromaEdgePass(px, sw, sh);
      // Art cut from a green screen keeps a solid green trim along its outlines,
      // which the gentle pass leaves alone: a crop can ask for the same green
      // key the opaque path uses to take that trim off.
      if (crop.removeGreen) {
        const trimTolerance = Number.isFinite(crop.removeGreenTolerance) ? crop.removeGreenTolerance : 10;
        const trimMinimum = Number.isFinite(crop.removeGreenMinimum) ? crop.removeGreenMinimum : 40;
        for (let p = 0; p < sw * sh; p++) {
          const i = p * 4;
          if (!px[i + 3]) continue;
          const red = px[i], green = px[i + 1], blue = px[i + 2];
          if (green > red + trimTolerance && green > blue + trimTolerance && green > trimMinimum) {
            px[i + 3] = 0;
          } else if (crop.despillGreen && green > red + 8 && green > blue + 8) {
            px[i + 1] = Math.max(red, blue);
          }
        }
      }
    } else {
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
      const seedTolerance = Number.isFinite(crop.floodFillSeedTolerance) ? crop.floodFillSeedTolerance : 60;
      const seed = (x, y) => {
        const p = y * sw + x;
        if (state[p]) return;
        if (distBg(p * 4) < seedTolerance) { state[p] = 1; stack.push(p); }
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
    // Remove strongly magenta pixels wherever they sit — edge strips from art
    // shot on a magenta screen but cropped alongside a green-screen sheet.
    if (crop.removeStrongMagenta) {
      const strongTolerance = Number.isFinite(crop.removeStrongMagentaTolerance) ? crop.removeStrongMagentaTolerance : 60;
      for (let p = 0; p < sw * sh; p++) {
        const i = p * 4;
        if (!px[i + 3]) continue;
        if (px[i] > px[i + 1] + strongTolerance && px[i + 2] > px[i + 1] + strongTolerance) px[i + 3] = 0;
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
    if (crop.autoChromaKey) {
      // Face art arrives on a flat green or magenta screen. Everything below
      // is restricted to that screen colour, so the drawing keeps every pixel
      // that isn't simply the backdrop:
      //   1. the exact screen colour anywhere (backdrop plus pinholes),
      //   2. screen-tinted pixels connected to the border, which clears the
      //      anti-aliased halo but can never reach inside the art.
      const keyGreen = bg[1] > bg[0] + 20 && bg[1] > bg[2] + 20;
      const keyMagenta = bg[0] > bg[1] + 20 && bg[2] > bg[1] + 20;
      if (keyGreen || keyMagenta) {
        const tolerance = Number.isFinite(crop.screenKeyTolerance) ? crop.screenKeyTolerance : 40;
        const matchesScreen = (i) =>
          Math.abs(px[i] - bg[0]) <= tolerance &&
          Math.abs(px[i + 1] - bg[1]) <= tolerance &&
          Math.abs(px[i + 2] - bg[2]) <= tolerance;
        for (let p = 0; p < sw * sh; p++) {
          const i = p * 4;
          if (px[i + 3] && matchesScreen(i)) px[i + 3] = 0;
        }
        const visited = new Uint8Array(sw * sh);
        const queue = [];
        const enqueue = (p) => {
          if (visited[p] || !px[p * 4 + 3]) return;
          visited[p] = 1;
          queue.push(p);
        };
        for (let x = 0; x < sw; x++) { enqueue(x); enqueue((sh - 1) * sw + x); }
        for (let y = 0; y < sh; y++) { enqueue(y * sw); enqueue(y * sw + sw - 1); }
        // Only the outermost rim of screen colour is cleared from the border
        // inward. A high strength keeps the fringe that has already turned
        // into art ink, so thin lines (eyebrows, mouth, hair strands) survive.
        const haloStrength = Number.isFinite(crop.screenKeyHaloStrength) ? crop.screenKeyHaloStrength : 120;
        while (queue.length) {
          const p = queue.pop();
          const i = p * 4;
          const red = px[i], green = px[i + 1], blue = px[i + 2];
          const screenTinted = keyGreen
            ? green - Math.max(red, blue) >= haloStrength
            : Math.min(red, blue) - green >= haloStrength && Math.abs(red - blue) <= 80;
          if (!screenTinted) continue;
          px[i + 3] = 0;
          const x = p % sw;
          const neighbours = [x > 0 ? p - 1 : -1, x < sw - 1 ? p + 1 : -1, p - sw, p + sw];
          for (const q of neighbours) {
            if (q < 0 || q >= sw * sh) continue;
            enqueue(q);
          }
        }
      }
    }
    // A screen-backed sprite can arrive as a PNG with its background baked in.
    // Work out which screen colour from the opaque border, then flood inward
    // through that hue only, so enclosed art (eyes, lips) is never touched.
    let detectedScreenHue = '';
    if (crop.screenFloodKey) {
      const dominance = Number.isFinite(crop.screenFloodStrength) ? crop.screenFloodStrength : 24;
      let greenVotes = 0, magentaVotes = 0, borderSamples = 0;
      const vote = (p) => {
        const i = p * 4;
        if (!px[i + 3]) return;
        borderSamples++;
        const red = px[i], green = px[i + 1], blue = px[i + 2];
        if (green - Math.max(red, blue) >= dominance) greenVotes++;
        else if (Math.min(red, blue) - green >= dominance) magentaVotes++;
      };
      for (let x = 0; x < sw; x++) { vote(x); vote((sh - 1) * sw + x); }
      for (let y = 0; y < sh; y++) { vote(y * sw); vote(y * sw + sw - 1); }
      const greenScreen = greenVotes > borderSamples * 0.5;
      const magentaScreen = !greenScreen && magentaVotes > borderSamples * 0.5;
      if (greenScreen) detectedScreenHue = 'green';
      else if (magentaScreen) detectedScreenHue = 'magenta';
      if (greenScreen || magentaScreen) {
        const visited = new Uint8Array(sw * sh);
        const queue = [];
        const enqueue = (p) => {
          if (visited[p] || !px[p * 4 + 3]) return;
          visited[p] = 1;
          queue.push(p);
        };
        for (let x = 0; x < sw; x++) { enqueue(x); enqueue((sh - 1) * sw + x); }
        for (let y = 0; y < sh; y++) { enqueue(y * sw); enqueue(y * sw + sw - 1); }
        while (queue.length) {
          const p = queue.pop();
          const i = p * 4;
          const red = px[i], green = px[i + 1], blue = px[i + 2];
          const diff = greenScreen ? green - Math.max(red, blue) : Math.min(red, blue) - green;
          if (diff < dominance) continue;
          px[i + 3] = 0;
          const x = p % sw;
          const nbs = [x > 0 ? p - 1 : -1, x < sw - 1 ? p + 1 : -1, p - sw, p + sw];
          for (const q of nbs) {
            if (q < 0 || q >= sw * sh) continue;
            enqueue(q);
          }
        }
      }
    }
    // Each screen cleanup only runs for the screen colour actually detected on
    // this crop, so a green iris or a pink lip on a magenta sheet is left alone.
    const greenIsScreen = !crop.screenFloodKey || detectedScreenHue === 'green';
    const magentaIsScreen = !crop.screenFloodKey || detectedScreenHue === 'magenta';
    // Screen colours are keyed out of every picture by default, so any newly
    // uploaded art is cleaned without extra setup. A crop can opt out (art that
    // really is neon green or magenta) with skipNeonScreenKey, or switch a
    // single colour off by setting its removeNeon flag to false.
    const removeNeonGreen = crop.removeNeonGreen === undefined
      ? !crop.skipNeonScreenKey : !!crop.removeNeonGreen;
    const removeNeonMagenta = crop.removeNeonMagenta === undefined
      ? !crop.skipNeonScreenKey : !!crop.removeNeonMagenta;
    // Bright green screen can show up without a detectable border colour (a
    // transparent PNG with green still baked in, say). Erase pixels that are
    // unmistakably neon: high green with red and blue well below it.
    if (removeNeonGreen && greenIsScreen) {
      const minGreen = Number.isFinite(crop.neonGreenMinimum) ? crop.neonGreenMinimum : 160;
      const minStrength = Number.isFinite(crop.neonGreenStrength) ? crop.neonGreenStrength : 120;
      for (let p = 0; p < sw * sh; p++) {
        const i = p * 4;
        if (!px[i + 3]) continue;
        const red = px[i], green = px[i + 1], blue = px[i + 2];
        if (green >= minGreen && green - Math.max(red, blue) >= minStrength) px[i + 3] = 0;
      }
    }
    // Same for a magenta screen: high red and blue together, green well below.
    if (removeNeonMagenta && magentaIsScreen) {
      const minSide = Number.isFinite(crop.neonMagentaMinimum) ? crop.neonMagentaMinimum : 150;
      const minStrength = Number.isFinite(crop.neonMagentaStrength) ? crop.neonMagentaStrength : 150;
      for (let p = 0; p < sw * sh; p++) {
        const i = p * 4;
        if (!px[i + 3]) continue;
        const red = px[i], green = px[i + 1], blue = px[i + 2];
        const lowSide = Math.min(red, blue);
        if (lowSide >= minSide && lowSide - green >= minStrength) px[i + 3] = 0;
      }
    }
    // Neon screen can survive behind a sprite as a bright fringe hugging its
    // outline. Only run this against the OUTER transparent area (the region
    // reachable from the image border), never against clear pixels enclosed
    // inside the art — an eye highlight or a gap between lashes must not make
    // its neighbours look like screen fringe.
    const edgeGreenAllowed = crop.edgeGreenCleanup && greenIsScreen;
    const edgeMagentaAllowed = crop.edgeMagentaCleanup && magentaIsScreen;
    if (edgeGreenAllowed || edgeMagentaAllowed) {
      const greenCut = Number.isFinite(crop.edgeGreenKeyStrength) ? crop.edgeGreenKeyStrength : 150;
      const magentaCut = Number.isFinite(crop.edgeMagentaKeyStrength) ? crop.edgeMagentaKeyStrength : 130;
      const outerClear = new Uint8Array(sw * sh);
      const clearQueue = [];
      const markClear = (p) => {
        if (outerClear[p]) return;
        if (px[p * 4 + 3] > 12) return;
        outerClear[p] = 1;
        clearQueue.push(p);
      };
      for (let x = 0; x < sw; x++) { markClear(x); markClear((sh - 1) * sw + x); }
      for (let y = 0; y < sh; y++) { markClear(y * sw); markClear(y * sw + sw - 1); }
      while (clearQueue.length) {
        const p = clearQueue.pop();
        const x = p % sw;
        const nbs = [x > 0 ? p - 1 : -1, x < sw - 1 ? p + 1 : -1, p - sw, p + sw];
        for (const q of nbs) {
          if (q < 0 || q >= sw * sh) continue;
          markClear(q);
        }
      }
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const p = y * sw + x;
          const i = p * 4;
          if (!px[i + 3]) continue;
          const touchesClear =
            (x > 0 && outerClear[p - 1]) ||
            (x < sw - 1 && outerClear[p + 1]) ||
            (y > 0 && outerClear[p - sw]) ||
            (y < sh - 1 && outerClear[p + sw]);
          if (!touchesClear) continue;
          const red = px[i], green = px[i + 1], blue = px[i + 2];
          if (edgeGreenAllowed) {
            const strength = green - Math.max(red, blue);
            if (strength > 14) {
              if (strength >= greenCut) {
                px[i + 3] = 0;
                continue;
              }
              px[i + 1] = Math.max(red, blue);
              continue;
            }
          }
          if (edgeMagentaAllowed) {
            const strength = Math.min(red, blue) - green;
            if (strength <= 14) continue;
            if (strength >= magentaCut) {
              px[i + 3] = 0;
              continue;
            }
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
    // Gap fill repairs holes the colour key chewed out. A transparent PNG's
    // holes are the real background, so that repair stays off for those.
    if (crop.repairHairGaps && !alreadyTransparent) {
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

    // A crop window can catch a sliver of neighbouring art along its edge, and
    // when that sliver is not joined to the garment it survives every key pass.
    // Keep only the box of the largest connected piece, so the stray colour is
    // gone and the item's bounds (and thumbnail size) match the real garment.
    if (crop.trimToMainBounds) {
      const labels = new Int32Array(sw * sh).fill(-1);
      const sizes = [];
      const boxes = [];
      const pending = [];
      for (let p = 0; p < sw * sh; p++) {
        if (labels[p] !== -1 || !px[p * 4 + 3]) continue;
        const id = sizes.length;
        const startX = p % sw, startY = Math.floor(p / sw);
        sizes.push(0);
        boxes.push({ minX: startX, maxX: startX, minY: startY, maxY: startY });
        labels[p] = id;
        pending.push(p);
        while (pending.length) {
          const q = pending.pop();
          const qx = q % sw, qy = Math.floor(q / sw);
          sizes[id]++;
          if (qx < boxes[id].minX) boxes[id].minX = qx;
          if (qx > boxes[id].maxX) boxes[id].maxX = qx;
          if (qy < boxes[id].minY) boxes[id].minY = qy;
          if (qy > boxes[id].maxY) boxes[id].maxY = qy;
          const nbs = [qx > 0 ? q - 1 : -1, qx < sw - 1 ? q + 1 : -1, q - sw, q + sw];
          for (const n of nbs) {
            if (n < 0 || n >= sw * sh || labels[n] !== -1 || !px[n * 4 + 3]) continue;
            labels[n] = id;
            pending.push(n);
          }
        }
      }
      let keepSize = 0;
      sizes.forEach((size) => { if (size > keepSize) keepSize = size; });
      if (keepSize > 0) {
        const ratio = Number.isFinite(crop.trimMinComponentRatio) ? crop.trimMinComponentRatio : 0.15;
        const pad = Number.isFinite(crop.trimToMainPadding) ? crop.trimToMainPadding : 0;
        let minX = sw, minY = sh, maxX = -1, maxY = -1;
        sizes.forEach((size, id) => {
          if (size < keepSize * ratio) return;
          const box = boxes[id];
          if (box.minX < minX) minX = box.minX;
          if (box.minY < minY) minY = box.minY;
          if (box.maxX > maxX) maxX = box.maxX;
          if (box.maxY > maxY) maxY = box.maxY;
        });
        if (maxX >= 0) {
          const left = minX - pad, right = maxX + pad;
          const top = minY - pad, bottom = maxY + pad;
          for (let y = 0; y < sh; y++) {
            for (let x = 0; x < sw; x++) {
              if (x >= left && x <= right && y >= top && y <= bottom) continue;
              px[(y * sw + x) * 4 + 3] = 0;
            }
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
      const trimmed = out.getContext('2d');
      trimmed.imageSmoothingEnabled = false;
      trimmed.drawImage(c, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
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
      const cropped = c2.getContext('2d');
      cropped.imageSmoothingEnabled = false;
      cropped.drawImage(out, -x0, 0);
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
      fg.imageSmoothingEnabled = false;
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
      const framed = frame.getContext('2d');
      framed.imageSmoothingEnabled = false;
      framed.drawImage(out, 0, offsetY);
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

// The first screen (the room and the portrait in the top bar) only needs these,
// so they are decoded before the other 140-odd sheets.
function assetLoadPriority(key) {
  if (key === 'roomOutline') return 0;
  if (key === 'moodFrame') return 1;
  if (key.startsWith('avatarSkin') || key.startsWith('avatarHand') || key.startsWith('avatarFace')) return 1;
  // The portrait in the top bar shows the worn hairstyle, so the hair sheets
  // come with the rest of the avatar rather than with the shop art.
  if (key.startsWith('hair')) return 1;
  return 2;
}

// One sheet at a time arrives while the rest still load, so the sockets that
// show the art are painted again once the burst is over rather than for every
// sheet. Rebuilding the shop for each of hundreds of sheets allocated a fresh
// set of canvases each time and helped exhaust the phone's canvas memory.
let furnitureRepaintTimer = null;
function scheduleFurnitureRepaint() {
  if (furnitureRepaintTimer) return;
  furnitureRepaintTimer = setTimeout(() => {
    furnitureRepaintTimer = null;
    if (typeof S === 'undefined' || !S) return;
    if (typeof currentScreen !== 'string') return;
    if (currentScreen === 'room' && typeof drawRoom === 'function') drawRoom();
    if (currentScreen === 'shop' && typeof renderShop === 'function') renderShop();
    if (currentScreen === 'decorate') {
      if (typeof renderDecorPanel === 'function') renderDecorPanel();
      if (typeof drawRoom === 'function') drawRoom();
    }
    if (currentScreen === 'townmap' && typeof repaintTownShelf === 'function') repaintTownShelf();
  }, 150);
}

// Handles one finished sheet: cuts its crops and repaints the screens that use it.
function cutAssetSheet(key, im) {
  {
    const alreadyTransparent = sourceImageHasRealAlpha(im);
    Object.entries(ASSET_CROPS).forEach(([sid, crop]) => {
      if (crop.img === key) ASSETS[sid] = processRegion(im, crop, alreadyTransparent);
    });
  }
  // Sheets prefetched for a screen that is not open yet are kept cut and ready
  // without repainting what is on screen.
  if (typeof assetIsVisible === 'function' && !assetIsVisible(key)) return;
  // A reference mask arriving repaints the layered avatar wherever one is on
  // screen, so clothes and hair are cut on its own outline from the first frame.
  if (key === 'avatarHandArmMask' || key === 'avatarFaceMask') {
    if (typeof drawProfileAvatar === 'function') drawProfileAvatar();
    if (typeof drawRoom === 'function' && (currentScreen === 'room' || currentScreen === 'decorate')) drawRoom();
    if (typeof renderDressItems === 'function' && currentScreen === 'dressup') renderDressItems();
    if (typeof renderCollectionScreen === 'function' && currentScreen === 'collection') renderCollectionScreen();
  }
  if (key === 'developerOhNoFace' && window.weeklyHabitStreaks &&
      typeof window.weeklyHabitStreaks.refreshCurfewImage === 'function') {
    window.weeklyHabitStreaks.refreshCurfewImage();
  }
  if ((key.startsWith('avatarSkin') || key.startsWith('avatarFace') || key.startsWith('avatarHand')) &&
      typeof drawProfileAvatar === 'function') drawProfileAvatar();
  if ((key.startsWith('avatarSkin') || key.startsWith('avatarFace')) && typeof drawRoom === 'function' &&
      (currentScreen === 'room' || currentScreen === 'decorate')) drawRoom();
  const collectionLook = typeof S !== 'undefined' && S ? (S.look || {}) : {};
  const collectionCardItemIds = typeof COLLECTION_CARDS !== 'undefined'
    ? COLLECTION_CARDS.flatMap((card) => {
      const look = card && card.look ? card.look : {};
      return [look.hair, look.top, look.dress, look.outerwear, look.bottom, look.tights, look.shoes, look.makeup, look.effect]
        .concat(Array.isArray(look.accessories) ? look.accessories : []);
    }) : [];
  const collectionItemIds = [collectionLook.hair, collectionLook.top, collectionLook.dress, collectionLook.outerwear, collectionLook.bottom, collectionLook.tights, collectionLook.shoes, collectionLook.makeup, collectionLook.effect]
    .concat(Array.isArray(collectionLook.accessories) ? collectionLook.accessories : [], collectionCardItemIds).filter(Boolean);
  const collectionUsesAsset = key.startsWith('avatarSkin') || key.startsWith('avatarFace') || key.startsWith('avatarHand') ||
    collectionItemIds.some((id) => [id, id + '-front', id + '-back'].some((cropId) =>
      ASSET_CROPS[cropId] && ASSET_CROPS[cropId].img === key));
  if (currentScreen === 'collection' && collectionUsesAsset && typeof renderCollectionScreen === 'function') renderCollectionScreen();
  if ((key === 'cardFrameGold' || key === 'cardFrameSilver') && currentScreen === 'collection' &&
      typeof renderCollectionScreen === 'function') renderCollectionScreen();
  // A portrait frame arriving repaints the header portrait, and the Style tab's
  // frame tiles if it is open.
  if (key === 'frameWarmWood' || key === 'frameRosePearl' || key === 'moodFrame') {
    if (typeof drawMoodPortrait === 'function') drawMoodPortrait();
    if (currentScreen === 'collection' && typeof renderCollectionScreen === 'function') renderCollectionScreen();
  }
  if (key === 'paycheck' && typeof drawWorkPaycheck === 'function') drawWorkPaycheck();
  if (key === 'manni-bust') {
    if (typeof drawProfileAvatar === 'function') drawProfileAvatar();
    if (currentScreen === 'shop' && typeof renderShop === 'function') renderShop();
    if (currentScreen === 'dressup' && typeof renderDressItems === 'function') renderDressItems();
  }
  if (key === 'roomOutline' && typeof drawRoom === 'function' &&
      (currentScreen === 'room' || currentScreen === 'decorate')) drawRoom();
  if ((key === 'moodFrame' || key.startsWith('moodFace')) && typeof drawMoodPortrait === 'function') drawMoodPortrait();
  if ((key === 'hobby' || key.startsWith('careerHobby') || key === 'multiFurniture' ||
      key.startsWith('floor_') || key.startsWith('pet') || key.startsWith('furniture') ||
      key.startsWith('furnitureTheme') || key.startsWith('angle-l') || key.startsWith('wall') ||
      key.startsWith('l2') || key.startsWith('blush') || key.startsWith('cabin') ||
      key.startsWith('arcade') || key.startsWith('multi') || key.startsWith('rare') ||
      key === 'sewingMachines') && typeof S !== 'undefined' && S) {
    scheduleFurnitureRepaint();
  }
  if ((['dressChef', 'dressCream', 'dressRuffle', 'topWhiteLace'].includes(key) || key.startsWith('cloth') || key.startsWith('avatarHand') || key.startsWith('level2') || key.startsWith('level3') || key.startsWith('hair') || key.startsWith('rare') || key.startsWith('amethyst') || key.startsWith('popstar') || key.startsWith('top') || key.startsWith('card1Mushroom') ||
      key.startsWith('card2Froggy') || key.startsWith('card6Butterfly') || key.startsWith('card3Bee') ||
      key.startsWith('card4PumpkinGardener') || key.startsWith('card5Scarecrow') || key.startsWith('card6') ||
      key.startsWith('dress') || key.startsWith('shoes') || key.startsWith('accessory') || key.startsWith('casual')) &&
      typeof S !== 'undefined' && S) {
    if (typeof drawProfileAvatar === 'function') drawProfileAvatar();
    if (currentScreen === 'shop' && typeof renderShop === 'function') renderShop();
    if (currentScreen === 'dressup' && typeof renderDressItems === 'function') renderDressItems();
    if (currentScreen === 'room' && typeof drawRoom === 'function') drawRoom();
  }
  if ((key === 'cleaningRoomIcons' || key === 'cleaningUtilityIcons') && window.cleaningTasks) {
    window.cleaningTasks.refreshIcons();
  }
  if (currentScreen === 'tasks' && key.startsWith('pet') && window.petTasks && typeof window.petTasks.refresh === 'function') {
    window.petTasks.refresh();
  }
  // The shop inside the street draws from these same sheets, so the boxes on its
  // shelf, and the card over them, are painted again as the art arrives.
  if (currentScreen === 'townmap' && typeof repaintTownShelf === 'function') scheduleFurnitureRepaint();
}

// Assets are cut on demand: the screen that is open asks for what it shows, and
// the rest wait in a low queue that starts only after the opening screen is
// ready. A tab that needs a sheet still waiting in that queue moves it to the
// front, so moving between tabs waits for a sheet rather than for the whole set.
const ASSET_LOAD_STATE = new Map();
const ASSET_HIGH_QUEUE = [];
const ASSET_LOW_QUEUE = [];
const ASSET_VISIBLE_KEYS = new Set();
const ASSET_FAILED_KEYS = new Set();
let assetLoadingCount = 0;
let assetSettled = false;
let assetPrefetchStarted = false;
let assetPrefetchTimer = null;

function requestAssets(keys, urgent) {
  if (!Array.isArray(keys) || !keys.length) return;
  let queued = false;
  keys.forEach((key) => {
    if (!key || !Object.prototype.hasOwnProperty.call(ASSET_FILES, key)) return;
    if (ROOM_SURFACE_IMAGE_KEYS.has(key)) return;
    if (urgent) ASSET_VISIBLE_KEYS.add(key);
    const state = ASSET_LOAD_STATE.get(key);
    if (state === 'loaded' || state === 'loading' || state === 'failed') return;
    if (state === 'queued') {
      if (urgent && ASSET_LOW_QUEUE.includes(key) && !ASSET_HIGH_QUEUE.includes(key)) {
        ASSET_HIGH_QUEUE.push(key);
      }
      return;
    }
    ASSET_LOAD_STATE.set(key, 'queued');
    (urgent ? ASSET_HIGH_QUEUE : ASSET_LOW_QUEUE).push(key);
    queued = true;
  });
  if (queued || urgent) pumpAssets();
  maybeSettleAssets();
}

function assetIsVisible(key) {
  return ASSET_VISIBLE_KEYS.has(key);
}

function isAssetKeyFailed(key) {
  return ASSET_FAILED_KEYS.has(key);
}

let townStockRefreshTimer = null;
function scheduleTownStockRefresh() {
  if (townStockRefreshTimer) return;
  townStockRefreshTimer = setTimeout(() => {
    townStockRefreshTimer = null;
    if (typeof refreshTownMapStock === 'function') refreshTownMapStock();
  }, 220);
}

function replaceVisibleAssetKeys(keys) {
  ASSET_VISIBLE_KEYS.clear();
  if (!Array.isArray(keys)) return;
  keys.forEach((key) => {
    if (typeof key === 'string') ASSET_VISIBLE_KEYS.add(key);
  });
}

function maybeSettleAssets() {
  if (assetSettled || !assetPrefetchStarted || assetLoadingCount > 0) return;
  const keys = Object.keys(ASSET_FILES);
  for (let index = 0; index < keys.length; index++) {
    const key = keys[index];
    if (ROOM_SURFACE_IMAGE_KEYS.has(key)) continue;
    const state = ASSET_LOAD_STATE.get(key);
    if (state !== 'loaded' && state !== 'failed') return;
  }
  assetSettled = true;
  document.dispatchEvent(new Event('assets-settled'));
}

function pumpAssets() {
  while (assetLoadingCount < ASSET_LOAD_CONCURRENCY) {
    let key = null;
    while (ASSET_HIGH_QUEUE.length) {
      const candidate = ASSET_HIGH_QUEUE.shift();
      if (ASSET_LOAD_STATE.get(candidate) === 'queued') { key = candidate; break; }
    }
    if (!key && assetPrefetchStarted) {
      while (ASSET_LOW_QUEUE.length) {
        const candidate = ASSET_LOW_QUEUE.shift();
        if (ASSET_LOAD_STATE.get(candidate) === 'queued') { key = candidate; break; }
      }
    }
    if (!key) break;
    ASSET_LOAD_STATE.set(key, 'loading');
    assetLoadingCount += 1;
    const im = new Image();
    // Let the browser decode off the main thread where it can.
    im.decoding = 'async';
    let finished = false;
    const release = () => {
      if (finished) return;
      finished = true;
      assetLoadingCount -= 1;
      maybeSettleAssets();
      // Decode the next sheet on a later frame so the page can paint first.
      setTimeout(pumpAssets, 0);
    };
    im.onload = () => {
      try {
        ASSET_LOAD_STATE.set(key, 'loaded');
        cutAssetSheet(key, im);
      } catch (error) {
        ASSET_LOAD_STATE.set(key, 'failed');
      } finally {
        release();
      }
    };
    im.onerror = () => {
      ASSET_LOAD_STATE.set(key, 'failed');
      ASSET_FAILED_KEYS.add(key);
      scheduleTownStockRefresh();
      release();
    };
    im.src = ASSET_FILES[key];
  }
  maybeSettleAssets();
}

function startIdleAssetPrefetch() {
  if (assetPrefetchStarted || assetPrefetchTimer) return;
  assetPrefetchTimer = setTimeout(() => {
    assetPrefetchTimer = null;
    assetPrefetchStarted = true;
    Object.keys(ASSET_FILES).forEach((key) => {
      if (ROOM_SURFACE_IMAGE_KEYS.has(key)) return;
      if (ASSET_LOAD_STATE.has(key)) return;
      ASSET_LOAD_STATE.set(key, 'queued');
      ASSET_LOW_QUEUE.push(key);
    });
    pumpAssets();
  }, 450);
}

function loadAssets() {
  // The opening screen's outline arrives straight away; the active screen asks
  // for its own pieces as it opens (see ensureScreenAssets in game.js).
  requestAssets(Object.keys(ASSET_FILES).filter((key) => assetLoadPriority(key) === 0), true);
  startIdleAssetPrefetch();
}

/* ---------------- the level five furniture ----------------
   One row per piece: its shop id, its name, the icon its shop card shows, what
   it costs, the file it was drawn as, whether it has a back view, and what it
   is. The picture, its crop and its shop entry are all worked out from these
   rows, so a new piece is one line. */
const LEVEL_FIVE_FURNITURE = [
  ['angle-l5-bath-bomb-table', 'Bath Bomb Table', '▤', 240, 'bathroom_bath_bomb_table', true, 'A marble table of bath bombs, petals and rolled towels.'],
  ['angle-l5-cloud-shelf', 'Cloud Shelf', '▤', 150, 'bathroom_cloud_shelf', false, 'A soft little shelf that floats on the wall.'],
  ['angle-l5-crescent-sconce', 'Crescent Sconce', '✦', 110, 'bathroom_crescent_sconce', false, 'A moon-shaped light for a steamy room.'],
  ['angle-l5-flower-frame', 'Flower Frame', '▣', 120, 'bathroom_flower_frame', false, 'A little framed flower for the wall.'],
  ['angle-l5-jacuzzi', 'Bubble Jacuzzi', '◉', 480, 'bathroom_jacuzzi', true, 'A round tub that keeps the water warm and fizzing.'],
  ['angle-l5-makeup-station', 'Makeup Station', '▣', 300, 'bathroom_makeup_station', true, 'A lit mirror with everything laid out under it.'],
  ['angle-l5-pedicure-chair', 'Pedicure Chair', '▰', 260, 'bathroom_pedicure_chair', true, 'A reclining chair with a footbath built in.'],
  ['angle-l5-perfume-organ', 'Perfume Organ', '▤', 340, 'bathroom_perfume_organ', true, 'A tall cabinet of bottles and pretty glass.'],
  ['angle-l5-sauna-booth', 'Sauna Booth', '▤', 460, 'bathroom_sauna_booth', true, 'A cedar booth for a hot, quiet sit.'],
  ['angle-l5-shell-sconce', 'Shell Sconce', '✦', 110, 'bathroom_shell_sconce', false, 'A shell light with a pearly glow.'],
  ['angle-l5-spa-lounger', 'Spa Lounger', '▰', 320, 'bathroom_spa_lounger', true, 'A padded lounger for drying off slowly.'],
  ['angle-l5-towel-warmer', 'Towel Warmer', '▤', 180, 'bathroom_towel_warmer', true, 'Warm towels, stacked and ready.'],
  ['angle-l5-cloud-pod', 'Cloud Pod Bed', '▰', 420, 'bedroom_cloud_pod', true, 'A round bed you sink into like a cloud.'],
  ['angle-l5-fashion-pinboard', 'Fashion Pinboard', '▣', 140, 'bedroom_fashion_pinboard', false, 'Sketches and swatches pinned up for ideas.'],
  ['angle-l5-jewelry-case', 'Jewelry Case', '▤', 220, 'bedroom_jewelry_case', true, 'A glass case of little sparkling things.'],
  ['angle-l5-lotus-lamp', 'Lotus Lamp', '✦', 150, 'bedroom_lotus_lamp', false, 'A lamp that opens like a flower.'],
  ['angle-l5-mannequin', 'Dress Mannequin', '▰', 200, 'bedroom_mannequin', true, 'A dress form to plan an outfit on.'],
  ['angle-l5-reading-alcove', 'Reading Alcove', '▰', 360, 'bedroom_reading_alcove', true, 'A cushioned nook made for one good book.'],
  ['angle-l5-ribbon-tapestry', 'Ribbon Tapestry', '▣', 130, 'bedroom_ribbon_tapestry', false, 'Ribbons woven into a soft wall hanging.'],
  ['angle-l5-runway-podium', 'Runway Podium', '▣', 380, 'bedroom_runway_podium', true, 'A lit podium for a private fashion show.'],
  ['angle-l5-sewing-desk', 'Sewing Desk', '▣', 300, 'bedroom_sewing_desk', true, 'A desk with a machine and a drawer of thread.'],
  ['angle-l5-shoe-carousel', 'Shoe Carousel', '▤', 330, 'bedroom_shoe_carousel', true, 'A turning stand for the whole collection.'],
  ['angle-l5-star-lamp', 'Star Lamp', '✦', 150, 'bedroom_star_lamp', false, 'A little lamp that throws stars on the ceiling.'],
  ['angle-l5-steamer-trunk', 'Steamer Trunk', '▤', 260, 'bedroom_steamer_trunk', true, 'A travelling trunk with brass corners.'],
  ['angle-l5-baking-hearth', 'Baking Hearth', '♨', 400, 'kitchen_baking_hearth', true, 'A warm brick hearth for slow baking.'],
  ['angle-l5-boba-kiosk', 'Boba Kiosk', '♨', 340, 'kitchen_boba_kiosk', true, 'A little counter of bubble tea and straws.'],
  ['angle-l5-china-hutch', 'China Hutch', '▤', 320, 'kitchen_china_hutch', true, 'A cabinet of cups and good plates.'],
  ['angle-l5-chocolate-fountain', 'Chocolate Fountain', '♨', 360, 'kitchen_chocolate_fountain', true, 'A tiered fountain of warm chocolate.'],
  ['angle-l5-gelato-cart', 'Gelato Cart', '♨', 330, 'kitchen_gelato_cart', true, 'A bright cart of little scoops.'],
  ['angle-l5-herb-terrarium', 'Herb Terrarium', '▤', 240, 'kitchen_herb_terrarium', true, 'Fresh herbs growing under glass.'],
  ['angle-l5-plate-rack', 'Plate Rack', '▤', 130, 'kitchen_plate_rack', false, 'A rack of plates with painted edges.'],
  ['angle-l5-tea-trolley', 'Tea Trolley', '▤', 260, 'kitchen_tea_trolley', true, 'A little trolley laid for afternoon tea.'],
  ['angle-l5-teakettle-shelf', 'Teakettle Shelf', '▤', 160, 'kitchen_teakettle_shelf', false, 'A shelf of kettles, one for every mood.'],
  ['angle-l5-butterfly-lamp', 'Butterfly Lamp', '✦', 150, 'loungeroom_butterfly_lamp', false, 'A lamp with wings that flutter softly.'],
  ['angle-l5-chandelier-lamp', 'Chandelier Lamp', '✦', 190, 'loungeroom_chandelier_lamp', false, 'A hanging lamp that scatters little lights.'],
  ['angle-l5-claw-machine', 'Claw Machine', '▣', 420, 'loungeroom_claw_machine', true, 'A cabinet of plush prizes and one stubborn claw.'],
  ['angle-l5-fountain', 'Garden Fountain', '◉', 460, 'loungeroom_fountain', true, 'A tiled fountain that never stops murmuring.'],
  ['angle-l5-gazebo-swing', 'Gazebo Swing', '▰', 440, 'loungeroom_gazebo_swing', true, 'A cushioned swing under a little roof.'],
  ['angle-l5-grand-piano', 'Grand Piano', '▣', 520, 'loungeroom_grand_piano', true, 'A grand piano with the lid open, waiting.'],
  ['angle-l5-harp', 'Harp', '▣', 380, 'loungeroom_harp', true, 'A tall harp with a soft, bright ring.'],
  ['angle-l5-jellyfish-tank', 'Jellyfish Tank', '◉', 340, 'loungeroom_jellyfish_tank', true, 'A glowing tank of drifting jellyfish.'],
  ['angle-l5-popcorn-cart', 'Popcorn Cart', '♨', 300, 'loungeroom_popcorn_cart', true, 'A striped cart with a warm scoop of popcorn.'],
  ['angle-l5-ribbon-banner', 'Ribbon Banner', '▣', 120, 'loungeroom_ribbon_banner', false, 'A ribbon banner strung along the wall.'],
  ['angle-l5-rose-window', 'Rose Window', '◉', 200, 'loungeroom_rose_window', false, 'A round stained window in blush and cream.'],
];

const LEVEL_FIVE_FOLDER = 'assets/Furniture/Level 5 furni/';
LEVEL_FIVE_FURNITURE.forEach(([id, , , , file, angle]) => {
  const sides = angle ? { front: file + '_front', back: file + '_back' } : { front: file, back: file };
  Object.keys(sides).forEach((side) => {
    const cropId = id + (angle ? '-' + side : '');
    if (ASSET_CROPS[cropId]) return;
    ASSET_FILES[cropId] = LEVEL_FIVE_FOLDER + sides[side] + '-Photoroom.png';
    ASSET_CROPS[cropId] = {
      img: cropId, x: 0, y: 0, w: 1, h: 1, maxSide: 500,
      skipBackgroundRemoval: true, preserveBounds: true, preserveComponents: true,
    };
  });
});


/* ------------------------------------------------------------
   The town map. Four paintings of the same street, one for each part of the
   day, and each with one shop lit up when the player picks it. Beside them are
   the sign that shop hangs over its door, the pressed picture of its Enter key,
   and the room inside. Every one is a whole picture drawn as it is, so nothing
   is cut here: only the file names live in this file.
   ------------------------------------------------------------ */
const TOWN_MAP_FOLDER = 'assets/Town Map/';
// The re-uploaded town art lives in two subfolders: the street paintings (with
// their lit shop variants) and the shop rooms with their keys.
const TOWN_MAP_TIMES = ['morning', 'midday', 'sunset', 'evening'];
// Each shop's file names differ from shop to shop, so they are listed once and
// every picture is built from them.
const TOWN_MAP_SHOP_FILES = {
  'casual-boutique': { map: 'casual_clothes_boutique', sign: 'casual_boutique', interior: 'casual_fast_fashion' },
  'shoes-accessories': { map: 'shoes_accessories_shop', sign: 'shoes_accessories', interior: 'shoes_accessories' },
  'formal-dress': { map: 'formal_dress_shop', sign: 'formal_dress_shop', interior: 'formal_dress_shop' },
  'hair-makeup': { map: 'beauty_salon', sign: 'beauty_salon', interior: 'hair_makeup_salon' },
  furniture: { map: 'furniture_shop', sign: 'furniture_shop', interior: 'furniture_shop' },
  pet: { map: 'pet_shop', sign: 'pet_shop', interior: 'pet_shop' },
};
const townMapShopFile = (shopId) => TOWN_MAP_SHOP_FILES[shopId] || null;
// The pet shop's three display rooms: dog room, cat/pet room and the empty
// display room that holds the spare tank. The fence is an overlay for the two
// occupied rooms, and the pets walk behind it.
const PET_SHOP_INTERIORS = {
  dogs: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_dogs_512px.png',
  cats: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_cats_512px.png',
  supplies: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_supplies_v2_base_512px.png',
  aquarium: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_aquarium_blank_512px.png',
};
const PET_SHOP_FENCE_IMAGE = TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_dogs_fence_overlay_512px.png';
const PET_SHOP_DISPLAY_TANK_IMAGE = 'assets/Pets/fish_tank_front_ornate_wood.png';
// The supply room's four display pieces light up under the tap, and any of them
// opens the daily item card. The crops below cut each piece out of the same room
// painting to stand in for the daily card's picture.
const PET_SHOP_SUPPLY_HIGHLIGHTS = {
  tower: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_supplies_v2_highlight_cat_tower_512px.png',
  bed: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_supplies_v2_highlight_pet_bed_512px.png',
  bowls: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_supplies_v2_highlight_pet_bowls_food_512px.png',
  toys: TOWN_MAP_FOLDER + 'Shop Interiors and UI/pet_shop_supplies_v2_highlight_toy_box_512px.png',
};
const PET_SHOP_SUPPLY_CROPS = {
  tower: { x: 44 / 512, y: 458 / 763, w: 124 / 512, h: 208 / 763 },
  bed: { x: 198 / 512, y: 452 / 763, w: 116 / 512, h: 86 / 763 },
  bowls: { x: 314 / 512, y: 452 / 763, w: 140 / 512, h: 74 / 763 },
  toys: { x: 342 / 512, y: 532 / 763, w: 128 / 512, h: 122 / 763 },
};
const PET_SHOP_DAILY_POPUP = TOWN_MAP_FOLDER + 'Shop Interiors and UI/item_of_the_day_popup_512px.png';
// One pet supply deal is picked each wake-up day from the pieces the pet shop
// sells: beds, cat trees and towers, and feeding stations with bowls.
const PET_SHOP_DAILY_POOL = [
  'pet-decor-bed-classic', 'pet-decor-bed-pink', 'pet-decor-bed-blue',
  'pet-decor-tree-classic', 'pet-decor-tree-pink', 'pet-decor-tree-blue',
  'pet-decor-tower-blue', 'pet-decor-tower-green',
  'pet-decor-feeder-classic', 'pet-decor-feeder-pink', 'pet-decor-feeder-blue',
];
// The formal dress shop's room: two mannequins, with a highlighted copy of the
// room for each one when its dress is selected.
const FORMAL_DRESS_ROOM = {
  base: TOWN_MAP_FOLDER + 'Shop Interiors and UI/formal_dress_shop_both_mannequins_512px.png',
  left: TOWN_MAP_FOLDER + 'Shop Interiors and UI/formal_dress_shop_highlight_left_mannequin_512px.png',
  right: TOWN_MAP_FOLDER + 'Shop Interiors and UI/formal_dress_shop_highlight_right_mannequin_512px.png',
};
// The shoes and accessories shop: three mannequin busts, a shoe step and three
// glass display boxes, with the glass overlay sitting over the box items.
const SHOES_SHOP_DISPLAY = TOWN_MAP_FOLDER + 'Shop Interiors and UI/shoes_accessories_shop_display_room_512px.png';
const SHOES_SHOP_GLASS_OVERLAY = TOWN_MAP_FOLDER + 'Shop Interiors and UI/shoes_accessories_glass_windows_overlay_512px.png';
// Fractions of the 512 x 763 room: the head accessory, shoe and glass box
// pictures, the tap boxes for the three busts and the three glass box windows.
const SHOES_SHOP_SLOTS = {
  heads: [
    { left: 3.91, top: 38.40, width: 45.31, height: 66.06, tapLeft: 18.95, tapTop: 46.26, tapWidth: 16.21, tapHeight: 20.18 },
    { left: 28.12, top: 38.40, width: 45.31, height: 66.06, tapLeft: 43.16, tapTop: 46.26, tapWidth: 16.21, tapHeight: 20.18 },
    { left: 52.34, top: 38.40, width: 45.31, height: 66.06, tapLeft: 67.38, tapTop: 46.26, tapWidth: 16.21, tapHeight: 20.18 },
  ],
  // Option B: each pair's art is fitted to a trimmed shoe box on the lower step.
  shoes: [
    { left: 10.55, top: 69.72, width: 22.66, height: 8.91 },
    { left: 38.67, top: 69.72, width: 22.66, height: 8.91 },
    { left: 66.80, top: 69.72, width: 22.66, height: 8.91 },
  ],
  boxes: [
    { left: 11.52, top: 83.09, width: 20.90, height: 9.57 },
    { left: 38.67, top: 83.09, width: 22.66, height: 9.57 },
    { left: 67.58, top: 83.09, width: 20.90, height: 9.57 },
  ],
};
const PET_SHOP_ROOM_PETS = {
  dogs: { folder: 'assets/Pets/Siberian Husky/', prefix: 'husky_', playClip: 'chase_tail', width: 21, top: 61 },
  cats: { folder: 'assets/Pets/Calico Cat/', prefix: 'calico_', playClip: 'scratch', width: 19, top: 62 },
};
const townMapFile = {
  // The street, unlit.
  street: (time) => TOWN_MAP_FOLDER + 'Town map variations/town_map_' + (TOWN_MAP_TIMES.includes(time) ? time : 'midday') + '.png',
  // The same street with one shop lit up.
  lit: (time, shopId) => {
    const files = townMapShopFile(shopId);
    if (!files) return '';
    return TOWN_MAP_FOLDER + 'Town map variations/town_map_' + (TOWN_MAP_TIMES.includes(time) ? time : 'midday') +
      '_highlight_' + files.map + '.png';
  },
  // The sign over the shop's door, and the same sign with Enter pressed.
  sign: (shopId) => {
    const files = townMapShopFile(shopId);
    return files ? TOWN_MAP_FOLDER + 'Shop Interiors and UI/label_' + files.sign + '.png' : '';
  },
  signPressed: (shopId) => {
    const files = townMapShopFile(shopId);
    return files ? TOWN_MAP_FOLDER + 'Shop Interiors and UI/button_enter_pressed_' + files.sign + '.png' : '';
  },
  // The room inside the shop.
  interior: (shopId) => {
    const files = townMapShopFile(shopId);
    return files ? TOWN_MAP_FOLDER + 'Shop Interiors and UI/shop_interior_' + files.interior + '.png' : '';
  },
  // The counter cut out of the interior, laid over the room at the same size so
  // it hides the shopkeeper's lower body behind the counter.
  counter: (shopId) => {
    const files = townMapShopFile(shopId);
    return files ? TOWN_MAP_FOLDER + 'Shop Interiors and UI/counter_' + files.interior + '.png' : '';
  },
  // The card an item's details are read on, its Buy key and the X that closes
  // it. Each key's pressed picture is laid over it while it is held.
  details: TOWN_MAP_FOLDER + 'Shop Interiors and UI/item_details_popup.png',
  buyKey: (pressed) => TOWN_MAP_FOLDER + 'Shop Interiors and UI/' + (pressed ? 'button_buy_pressed.png' : 'button_buy_normal.png'),
  closeKey: (pressed) => TOWN_MAP_FOLDER + 'Shop Interiors and UI/' + (pressed ? 'button_x_pressed.png' : 'button_x_normal.png'),
};


/* ------------------------------------------------------------
   The shopkeepers behind the counters. Every picture is a 320 x 320 portrait
   of a head, shoulders and hands, one frame of one clip, so each shop's clips
   are kept here as the file names it plays, in order. Each keeper's frames
   live in their own folder under assets/Animations/.
   ------------------------------------------------------------ */
const CASHIER_FOLDER = 'assets/Animations/Casual Clothes Shopkeeper/';
const CASHIER_CLIPS = {
  // A gentle loop with one blink in it.
  idle: ['6_happy_idle_frame_1', '6_happy_idle_frame_2', '6_happy_idle_frame_3', '6_happy_idle_frame_4'],
  // The long bored stretch: the turn, the taps and the settle back.
  bored: [
    '1b_bored_tapping_long_frame_01', '1b_bored_tapping_long_frame_02',
    '1b_bored_tapping_long_frame_03', '1b_bored_tapping_long_frame_04',
    '1b_bored_tapping_long_frame_05', '1b_bored_tapping_long_frame_06',
    '1b_bored_tapping_long_frame_07', '1b_bored_tapping_long_frame_08',
    '1b_bored_tapping_long_frame_09', '1b_bored_tapping_long_frame_10',
    '1b_bored_tapping_long_frame_11', '1b_bored_tapping_long_frame_12',
    '1b_bored_tapping_long_frame_13', '1b_bored_tapping_long_frame_14',
  ],
  // Talking with the hands clasped, and the same line with them relaxed.
  talkClasped: ['calm_clasped_01_smile', 'calm_clasped_02_talk_open', 'calm_clasped_03_talk_o', 'calm_clasped_04_talk_blink'],
  talkRelaxed: ['calm_relaxed_05_talk_open', 'calm_relaxed_06_talk_smile', 'calm_relaxed_07_talk_o', 'calm_relaxed_08_pause_smile'],
  // The checkout: across to the till, ringing it up, back to lean and the bag.
  walkRight: ['3_walking_right_frame_1', '3_walking_right_frame_2', '3_walking_right_frame_3', '3_walking_right_frame_4'],
  typing: ['5_typing_register_frame_1', '5_typing_register_frame_2', '5_typing_register_frame_3', '5_typing_register_frame_4'],
  walkLeft: ['4_walking_left_to_lean_frame_1', '4_walking_left_to_lean_frame_2', '4_walking_left_to_lean_frame_3', '4_walking_left_to_lean_frame_4'],
  bag: ['2_getting_bag_frame_1', '2_getting_bag_frame_2', '2_getting_bag_frame_3', '2_getting_bag_frame_4'],
};
const cashierFrameUrl = (name) => CASHIER_FOLDER + name + '.png';

/* The third shopkeeper, at the shoes and accessories counter. She is drawn in a
   set of her own rather than in the blonde's poses, so each clip is kept as the
   role she plays it in and game.js gives every frame its own time. */
const CASHIER_THIRD_CLIPS = {
  // The breath, the half blink and the blink her idle loop is made of.
  idle: ['idle_01_neutral', 'idle_02_breathe_up', 'idle_03_half_blink', 'idle_04_blink'],
  // Talking: the clasped hands, the palm, both hands and the smile.
  talk: [
    'talk_01_neutral_clasped', 'talk_02_open_clasped', 'talk_03_open_palm_out',
    'talk_04_both_hands', 'talk_05_smile_chest_gesture',
  ],
  // Across to the till and back again, two steps each way.
  walkRight: ['register_01_walk_right_a', 'register_02_walk_right_b'],
  typing: ['register_03_type_a', 'register_04_type_b'],
  walkLeft: ['register_05_walk_left_a', 'register_06_walk_left_b'],
  // The gift box she hands the player.
  gift: ['gift_01_reach_down', 'gift_02_lift_box', 'gift_03_offer_box', 'gift_04_offer_smile'],
  // The purse she prices when she is left alone.
  purse: [
    'purse_01_reach_down', 'purse_02_hold_purse', 'purse_03_attach_tag',
    'purse_04_tag_attached', 'purse_05_put_back',
  ],
};
const CASHIER_THIRD_FOLDER = 'assets/Animations/Shoes and Accessories Shopkeeper/';
const cashierThirdFrameUrl = (name) => CASHIER_THIRD_FOLDER + name + '.png';

/* The second worker, at the furniture shop's counter. Every picture has the
   counter's edge at the line 496, so game.js sets his box against that line and
   the counter hides everything under his elbows. Each clip is one of the things
   he does, kept in the order its files number. */
const furnitureWorkerFrames = (name, count) => Array.from({ length: count },
  (unused, index) => name + '_' + String(index + 1).padStart(2, '0'));
const FURNITURE_WORKER_CLIPS = {
  // The breath, the blinks and the pauses of his own idle loop.
  idle: furnitureWorkerFrames('00_idle', 8),
  // A line said while the box prints it, ending on the smile he holds.
  talking: furnitureWorkerFrames('01_talking', 8),
  // Caught out, ruffling his hair.
  shy: furnitureWorkerFrames('02_shy_hair_ruffle', 6),
  // Across the counter to the till, ringing it up, and back again.
  walkToRegister: furnitureWorkerFrames('03_walk_to_register', 6),
  typingRegister: furnitureWorkerFrames('04_typing_register', 6),
  walkFromRegister: furnitureWorkerFrames('05_walk_from_register', 6),
  // The book he reads when the shop is quiet, and putting it away.
  reading: furnitureWorkerFrames('06_reading_book', 12),
  putAwayBook: furnitureWorkerFrames('07_put_away_book_to_idle', 6),
  // The receipt he holds out over the counter.
  handReceipt: furnitureWorkerFrames('08_hand_receipt', 6),
};
const FURNITURE_WORKER_FOLDER = 'assets/Animations/Furniture Shopkeeper/';
const furnitureWorkerFrameUrl = (name) => FURNITURE_WORKER_FOLDER + name + '.png';

/* The salon's shopkeeper, behind the hairdresser's counter. She is drawn on a
   smaller canvas cut at her waist, in a set of her own: a long idle with her
   bracelets, a line said while the box prints it, the walk to and from the till,
   the laptop she gets out and puts away, and the keys she types at when the shop
   is quiet. */
const salonFrames = (name, count) => Array.from({ length: count },
  (unused, index) => name + '_' + String(index + 1).padStart(2, '0'));
const SALON_CLIPS = {
  // Her long idle: the breath, the blinks, the bracelets, the smile.
  idle: salonFrames('00_idle', 16),
  // A line said while the box prints it.
  chatting: salonFrames('01_chatting', 8),
  // Across to the till and back.
  walkToRegister: salonFrames('02_walk_to_register', 8),
  walkFromRegister: salonFrames('03_walk_from_register', 8),
  // The laptop she gets out, types at, and puts away again.
  laptopOut: salonFrames('04_get_out_laptop', 7),
  typing: salonFrames('05_typing_laptop', 8),
  laptopAway: salonFrames('06_put_away_laptop', 7),
};
const SALON_FOLDER = 'assets/Animations/Salon Shopkeeper/';
const salonFrameUrl = (name) => SALON_FOLDER + name + '.png';

/* The pet shop's cat, asleep on the counter above the till. Every clip is
   twenty-eight pictures held at six frames a second: it snoozes, rolls over,
   sits up to look, and washes its paws. Each file is the clip's name and its
   two-digit frame, so one list of numbers reads the same for all four. */
const PET_SHOP_CAT_FOLDER = 'assets/Animations/Cat Shopkeeper/';
const petShopCatClip = (name) => Array.from({ length: 28 }, (unused, index) =>
  name + '_' + String(index + 1).padStart(2, '0'));
const PET_SHOP_CAT_CLIPS = {
  snoozing: petShopCatClip('cat_snoozing'),
  rolling: petShopCatClip('cat_rolling'),
  sittingUp: petShopCatClip('cat_sitting_up'),
  lickingPaws: petShopCatClip('cat_licking_paws'),
};
const petShopCatFrameUrl = (name) => PET_SHOP_CAT_FOLDER + name + '.png';

/* The same ginger cat jumping down from the counter and back up onto it. Every
   picture is 320 x 320 and keeps the counter cat's anchor, so each jump plays
   in place and the arc is drawn into the frames. The down jump ends on an empty
   frame, so the last step is where the counter sprite is hidden. */
const PET_SHOP_CAT_JUMP_DOWN_STEPS = [
  { name: 'cat_jump_down_01', ms: 360 },
  { name: 'cat_jump_down_02', ms: 220 },
  { name: 'cat_jump_down_03', ms: 120 },
  { name: 'cat_jump_down_04', ms: 110 },
  { name: 'cat_jump_down_05', ms: 105 },
  { name: 'cat_jump_down_06', ms: 100 },
  { name: 'cat_jump_down_07', ms: 95 },
  { name: 'cat_jump_down_08', ms: 90 },
  { name: 'cat_jump_down_09', ms: 85 },
];
const PET_SHOP_CAT_JUMP_UP_STEPS = [
  { name: 'cat_jump_up_01', ms: 90 },
  { name: 'cat_jump_up_02', ms: 90 },
  { name: 'cat_jump_up_03', ms: 95 },
  { name: 'cat_jump_up_04', ms: 100 },
  { name: 'cat_jump_up_05', ms: 110 },
  { name: 'cat_jump_up_06', ms: 105 },
  { name: 'cat_jump_up_07', ms: 95 },
  { name: 'cat_jump_up_08', ms: 185 },
  { name: 'cat_jump_up_09', ms: 150 },
  { name: 'cat_jump_up_10', ms: 170 },
  { name: 'cat_jump_up_11', ms: 480 },
];

/* The cat's pictures on the lower shop floor: walking, sitting with its tail
   swishing, licking its paws and wiping its face, rolling onto its back and
   getting back up again. The frames face left as drawn. */
const petShopCatFloorFrames = (prefix, count) => Array.from({ length: count },
  (unused, index) => prefix + String(index + 1).padStart(2, '0'));
const PET_SHOP_CAT_FLOOR_CLIPS = {
  walk: petShopCatFloorFrames('cat_walk_', 4),
  sitSwish: petShopCatFloorFrames('cat_tail_swish_', 4),
  lickPaws: petShopCatFloorFrames('cat_lick_paws_', 24),
  bellyRoll: petShopCatFloorFrames('cat_belly_roll_', 4),
  getUp: petShopCatFloorFrames('cat_get_up_', 4),
};

/* The formal dress shop's shopkeeper, behind the boutique counter. A set of her
   own: a seven-picture idle with a breath, a blink and a glance, a line said
   through seven gestures, the three-step walk to and from the till, ringing the
   sale up, the bag the purchase leaves in, and the gown she sews when the shop
   is quiet. */
const FORMAL_DRESS_FOLDER = 'assets/Animations/Formal Dress Shopkeeper/';
const FORMAL_DRESS_CLIPS = {
  idle: ['idle_01_neutral', 'idle_02_breathe_mid', 'idle_03_breathe_up', 'idle_04_half_blink', 'idle_05_blink', 'idle_06_subtle_glance', 'idle_07_glance_blink'],
  talk: ['talk_01_neutral', 'talk_02_mouth_half', 'talk_03_open_clasped', 'talk_04_gesture_mid', 'talk_05_small_gesture_a', 'talk_06_small_gesture_b', 'talk_07_happy_smile_blink'],
  walkRight: ['register_01_walk_right_sides', 'register_02_walk_right_swing_mid', 'register_03_walk_right_swing_out'],
  typing: ['register_04_type_a', 'register_05_type_mid', 'register_06_type_b', 'register_07_type_enter_check'],
  walkLeft: ['register_08_walk_left_sides', 'register_09_walk_left_swing_mid', 'register_10_walk_left_swing_out'],
  bag: [
    'bag_01_hold_bag_receipt', 'bag_02_put_receipt_in', 'bag_03_receipt_tucked',
    'bag_04_lift_bag', 'bag_05_extend_mid', 'bag_06_hold_out_bag',
    'bag_07_empty_hands_out', 'bag_08_hands_relaxing', 'bag_09_hands_lowering',
  ],
  sewing: [
    'sewing_01_reach_down', 'sewing_02_lift_mid', 'sewing_03_hold_dress',
    'sewing_04_needle_in', 'sewing_05_pull_mid', 'sewing_06_pull_thread',
    'sewing_07_stitch_next', 'sewing_08_smooth_fabric', 'sewing_09_inspect_dress',
    'sewing_10_put_dress_back',
  ],
};
const formalDressFrameUrl = (name) => FORMAL_DRESS_FOLDER + name + '.png';
