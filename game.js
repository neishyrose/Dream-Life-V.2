/* ============================================================
   game.js — state, auth, isometric room, needs and interactions
   ============================================================ */
'use strict';

const $ = (s) => document.querySelector(s);

const GRID = 8;
const FLOOR_EDGE_MARGIN = 0;
const PET_EDGE_MARGIN = 2;
const ENERGY_MAX = 20;
// Daily goals never decay. LIFE_BALANCE in life-balance.js holds the fill rates.
const PLAYER_XP_FIRST_LEVEL_REQUIREMENT = 100;
const PLAYER_XP_LEVEL_INCREMENT = 50;
const PLAYER_XP_PROGRESSION_VERSION = 2;
function playerXPRequirement(level) {
  return PLAYER_XP_FIRST_LEVEL_REQUIREMENT + (Math.max(1, Math.floor(Number(level) || 1)) - 1) * PLAYER_XP_LEVEL_INCREMENT;
}
const SKIP_LOGIN_FOR_NOW = true;
const PREVIEW_STORAGE_KEY = 'pastel_preview_v1';

const NEEDS = GOAL_BARS.map(([id, label]) => [id, label]);
const NEED_COLORS = Object.fromEntries(GOAL_BARS.map(([id, , color]) => [id, color]));

// Fish tanks are the animated aquarium pieces sold in the pet shop. Their
// frame timings are the playback durations supplied for the 20-frame loop.
const FISH_TANK_ID_SET = new Set((typeof FISH_TANK_ART !== 'undefined' ? FISH_TANK_ART : []).map((entry) => entry.id));
const FISH_TANK_FRAME_DURATIONS = [
  160, 160, 180, 240, 180, 190, 260, 340, 320, 190,
  160, 160, 180, 240, 180, 190, 260, 340, 320, 190,
];
const FISH_TANK_FRAME_TOTAL_MS = FISH_TANK_FRAME_DURATIONS.reduce((sum, duration) => sum + duration, 0);
function isFishTankId(id) {
  return FISH_TANK_ID_SET.has(id);
}
function fishTankFrameArt(catalogId, now) {
  if (!isFishTankId(catalogId)) return null;
  let elapsed = now % FISH_TANK_FRAME_TOTAL_MS;
  if (elapsed < 0) elapsed += FISH_TANK_FRAME_TOTAL_MS;
  let frame = 0;
  while (frame < FISH_TANK_FRAME_DURATIONS.length && elapsed >= FISH_TANK_FRAME_DURATIONS[frame]) {
    elapsed -= FISH_TANK_FRAME_DURATIONS[frame];
    frame += 1;
  }
  const suffix = String((frame % FISH_TANK_FRAME_DURATIONS.length) + 1).padStart(2, '0');
  return ASSETS[catalogId + '-frame-' + suffix] || ASSETS[catalogId] || null;
}

const SHOP_ROTATION_MS = 8 * 60 * 60 * 1000;
const SHOP_WISHLIST_MS = 7 * 24 * 60 * 60 * 1000;
const STARTER_ROOM_FURNITURE_IDS = ['cabin-bed-broken', 'cabin-bookshelf-dusty', 'cabin-oven-rusty', 'cabin-fridge-rusty'];
const BASIC_FURNITURE_ITEMS = [
  ['angle-sofa', 'Peony Two-Seat Sofa', 195, '▰'],
  ['angle-armchair', 'Blush Armchair', 115, '▰'],
  ['angle-bed', 'Sky and Lavender Bed', 155, '▰'],
  ['angle-dining-chair', 'Oak Dining Chair', 65, '▰'],
  ['angle-table-mint', 'Mint Square Table', 95, '▤'],
  ['angle-table-peach', 'Peach Square Table', 95, '▤'],
  ['angle-bookcase', 'Oak Bookcase', 150, '▤'],
  ['angle-bed-patchwork', 'Oak Patchwork Bed', 225, '▰'],
  ['angle-bed-lavender-canopy', 'Lavender Canopy Bed', 240, '▰'],
  ['angle-bed-garden', 'Ivy Garden Bed', 250, '▰'],
  ['angle-sofa-peony', 'Peony Ruffle Sofa', 225, '▰'],
  ['angle-sofa-lavender', 'Royal Lavender Sofa', 250, '▰'],
  ['angle-counter-blush', 'Blush Kitchen Counter', 180, '▤'],
  ['angle-counter-lavender', 'Lavender Marble Counter', 210, '▤'],
  ['angle-counter-ivy', 'Ivy Kitchen Counter', 235, '▤'],
  ['angle-fridge-peony', 'Peony Memo Fridge', 175, '▤'],
  ['angle-fridge-lavender', 'Lavender Double-Door Fridge', 210, '▤'],
  ['angle-fridge-ivy', 'Ivy Cottage Fridge', 230, '▤'],
  ['angle-sink-blush', 'Blush Vanity Sink', 165, '▤'],
  ['angle-sink-lavender', 'Lavender Vanity Sink', 185, '▤'],
  ['angle-sink-mint', 'Mint Garden Sink', 195, '▤'],
  ['angle-sink-rustic', 'Woodland Basin', 220, '▤'],
].map(([id, name, price, icon]) => ({
  id, name, category: 'furniture', price, rarity: 'Basic', icon,
  desc: 'A lovely everyday piece for your home.',
}));
// Starter room pieces are owned from the first launch and never sold.
STARTER_ROOM_FURNITURE_IDS.forEach((id) => {
  const item = BASIC_FURNITURE_ITEMS.find((entry) => entry.id === id);
  if (item) item.starterOnly = true;
});
const SHOP_HOBBY_ITEMS = [
  { id: 'hobby-sewing', name: 'Sewing Machine Desk', category: 'hobby', price: 220, rarity: 'Basic', icon: '✂', desc: 'Stitch something lovely at your own sewing station.', skillId: 'sewing', skillName: 'Sewing', energyCost: 12, xp: 15 },
  { id: 'hobby-sewing-pink', name: 'Blush Sewing Machine Desk', category: 'hobby', price: 240, rarity: 'Basic', icon: '✂', desc: 'Stitch something lovely at a rosy sewing station.', skillId: 'sewing', skillName: 'Sewing', energyCost: 12, xp: 15 },
  { id: 'hobby-sewing-lavender', name: 'Lavender Sewing Machine Desk', category: 'hobby', price: 250, rarity: 'Basic', icon: '✂', desc: 'Practice your craft at an elegant lavender sewing station.', skillId: 'sewing', skillName: 'Sewing', energyCost: 12, xp: 15 },
  { id: 'hobby-sewing-green', name: 'Garden Sewing Machine Desk', category: 'hobby', price: 245, rarity: 'Basic', icon: '✂', desc: 'Sew something lovely at this leafy green station.', skillId: 'sewing', skillName: 'Sewing', energyCost: 12, xp: 15 },
  { id: 'hobby-bookcase', name: 'Hobby Bookcase', category: 'hobby', price: 160, rarity: 'Basic', icon: '▤', desc: 'A shelf of stories and ideas for your next project.', skillId: 'writing', skillName: 'Writing', energyCost: 12, xp: 15 },
  { id: 'hobby-dumbbells', name: 'Dumbbell Tower', category: 'hobby', price: 120, rarity: 'Basic', icon: '◆', desc: 'Build strength with a quick home workout.', skillId: 'fitness', skillName: 'Fitness', energyCost: 12, xp: 15 },
  { id: 'hobby-yoga-mat', name: 'Yoga Mat', category: 'hobby', price: 95, rarity: 'Basic', icon: '▬', desc: 'Find your balance with a calming stretch.', skillId: 'fitness', skillName: 'Fitness', energyCost: 12, xp: 15 },
  { id: 'hobby-microphone', name: 'Standing Microphone', category: 'hobby', price: 180, rarity: 'Basic', icon: '♪', desc: 'Warm up your voice and sing your heart out.', skillId: 'singing', skillName: 'Singing', energyCost: 12, xp: 15 },
  { id: 'hobby-guitar', name: 'Acoustic Guitar', category: 'hobby', price: 220, rarity: 'Basic', icon: '♫', desc: 'Practice a favorite tune on this sunny guitar.', skillId: 'musicality', skillName: 'Musicality', energyCost: 12, xp: 15 },
  { id: 'hobby-drum-kit', name: 'Little Drum Kit', category: 'hobby', price: 360, rarity: 'Basic', icon: '♫', desc: 'Find the beat and build your rhythm.', skillId: 'musicality', skillName: 'Musicality', energyCost: 12, xp: 15 },
  { id: 'hobby-ballet-barre', name: 'Ballet Barre', category: 'hobby', price: 220, rarity: 'Basic', icon: '✦', desc: 'Practice graceful steps and build dancing skill.', skillId: 'dancing', skillName: 'Dancing', energyCost: 12, xp: 15 },
  { id: 'hobby-upright-piano', name: 'Upright Piano', category: 'hobby', price: 400, rarity: 'Basic', icon: '♫', desc: 'Learn a new melody on a cozy upright piano.', skillId: 'musicality', skillName: 'Musicality', energyCost: 12, xp: 15 },
  { id: 'hobby-grand-piano', name: 'Grand Piano', category: 'hobby', price: 900, rarity: 'Basic', icon: '♫', desc: 'Make music at a beautiful grand piano.', skillId: 'musicality', skillName: 'Musicality', energyCost: 12, xp: 15 },
];
const SHOP_CLOTHING_ITEMS = [
  { id: 'cloth-cream-dress', name: 'Cream Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 330, rarity: 'Basic', icon: '♕', desc: 'A soft cream dress with a lace bodice.', thumbnailId: 'cloth-cream-dress-thumbnail' },
  { id: 'cloth-vintage-ruffle-dress', name: 'Vintage Ruffle Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 365, rarity: 'Basic', icon: '♕', desc: 'A vintage dress finished with cascading ruffles.', thumbnailId: 'cloth-vintage-ruffle-dress-thumbnail' },
  { id: 'cloth-white-lace-undershirt', name: 'White Lace Undershirt', category: 'clothing', clothingSubcategory: 'tops', price: 130, rarity: 'Basic', icon: '▤', desc: 'A delicate white lace top for layering.' },
  { id: 'cloth-purple-dress', name: 'Purple Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 350, rarity: 'Level 2', icon: '♕', desc: 'A flowing lilac gown with a graceful shoulder drape.', playerLevelUnlock: 2, thumbnailId: 'cloth-purple-dress-thumbnail' },
  { id: 'cloth-pink-heels', name: 'Pink Heels', category: 'clothing', clothingSubcategory: 'shoes', price: 150, rarity: 'Level 2', icon: '▮', desc: 'Pink strappy heels to complete a dressy look.', playerLevelUnlock: 2 },
  { id: 'cloth-orange-sunnies', name: 'Orange Sunnies', category: 'clothing', clothingSubcategory: 'accessories', price: 110, rarity: 'Level 2', icon: '♧', desc: 'Orange gradient sunglasses for sunny days.', playerLevelUnlock: 2 },
  { id: 'cloth-green-ballet-shoes', name: 'Green Ballet Shoes', category: 'clothing', clothingSubcategory: 'shoes', price: 150, rarity: 'Level 2', icon: '▮', desc: 'Green ballet shoes with delicate ribbons.', playerLevelUnlock: 2 },
  // The casual level 2 wardrobe: twelve tops and jackets, drawn whole on the
  // avatar frame like the dresses, each with its own square picture for the
  // shop and wardrobe tiles. The art skips number five.
  { id: 'cloth-pastel-ribbed-tank', name: 'Pastel Ribbed Tank', category: 'clothing', clothingSubcategory: 'tops', price: 95, rarity: 'Level 2', icon: '▤', desc: 'A soft ribbed tank in pastel pink, tied with a little bow at the neckline.', playerLevelUnlock: 2, thumbnailId: 'cloth-pastel-ribbed-tank-thumbnail' },
  { id: 'cloth-buttercream-babydoll-blouse', name: 'Buttercream Babydoll Blouse', category: 'clothing', clothingSubcategory: 'tops', price: 110, rarity: 'Level 2', icon: '▤', desc: 'A buttercream blouse with a gathered babydoll waist.', playerLevelUnlock: 2, thumbnailId: 'cloth-buttercream-babydoll-blouse-thumbnail' },
  { id: 'cloth-sage-striped-baby-tee', name: 'Sage Striped Baby Tee', category: 'clothing', clothingSubcategory: 'tops', price: 85, rarity: 'Level 2', icon: '▤', desc: 'A cropped sage tee with fine stripes across it.', playerLevelUnlock: 2, thumbnailId: 'cloth-sage-striped-baby-tee-thumbnail' },
  { id: 'cloth-lavender-off-shoulder-knit', name: 'Lavender Off-Shoulder Knit', category: 'clothing', clothingSubcategory: 'tops', price: 105, rarity: 'Level 2', icon: '▤', desc: 'A soft lavender knit that slips off the shoulders.', playerLevelUnlock: 2, thumbnailId: 'cloth-lavender-off-shoulder-knit-thumbnail' },
  { id: 'cloth-berry-zip-hoodie', name: 'Cropped Berry Zip Hoodie', category: 'clothing', clothingSubcategory: 'outerwear', price: 165, rarity: 'Level 2', icon: '▤', desc: 'A cropped berry hoodie zipped over everything else.', playerLevelUnlock: 2, thumbnailId: 'cloth-berry-zip-hoodie-thumbnail' },
  { id: 'cloth-sweet-heart-tee', name: 'Sweetheart Pastel Tee', category: 'clothing', clothingSubcategory: 'tops', price: 90, rarity: 'Level 2', icon: '▤', desc: 'A pastel tee printed with a little sweetheart.', playerLevelUnlock: 2, thumbnailId: 'cloth-sweet-heart-tee-thumbnail' },
  { id: 'cloth-cloud-sky-hoodie', name: 'Cloud Sky Pullover Hoodie', category: 'clothing', clothingSubcategory: 'outerwear', price: 175, rarity: 'Level 2', icon: '▤', desc: 'A pullover hoodie in soft cloud blue and sky white.', playerLevelUnlock: 2, thumbnailId: 'cloth-cloud-sky-hoodie-thumbnail' },
  { id: 'cloth-cacao-raglan-hoodie', name: 'Cacao Cream Raglan Hoodie', category: 'clothing', clothingSubcategory: 'outerwear', price: 170, rarity: 'Level 2', icon: '▤', desc: 'A raglan hoodie in cacao brown with cream sleeves.', playerLevelUnlock: 2, thumbnailId: 'cloth-cacao-raglan-hoodie-thumbnail' },
  { id: 'cloth-cropped-denim-jacket', name: 'Cropped Denim Jacket', category: 'clothing', clothingSubcategory: 'outerwear', price: 190, rarity: 'Level 2', icon: '▤', desc: 'A cropped denim jacket, worn open over a tee.', playerLevelUnlock: 2, thumbnailId: 'cloth-cropped-denim-jacket-thumbnail' },
  { id: 'cloth-charcoal-moto-jacket', name: 'Charcoal Leather Moto Jacket', category: 'clothing', clothingSubcategory: 'outerwear', price: 210, rarity: 'Level 2', icon: '▤', desc: 'A charcoal leather moto jacket with an open zip.', playerLevelUnlock: 2, thumbnailId: 'cloth-charcoal-moto-jacket-thumbnail' },
  { id: 'cloth-blush-fluffy-cardigan', name: 'Blush Fluffy Cardigan', category: 'clothing', clothingSubcategory: 'outerwear', price: 185, rarity: 'Level 2', icon: '▤', desc: 'A fluffy blush cardigan to sink into on a slow day.', playerLevelUnlock: 2, thumbnailId: 'cloth-blush-fluffy-cardigan-thumbnail' },
  { id: 'cloth-plaid-flannel-shacket', name: 'Plaid Flannel Shacket', category: 'clothing', clothingSubcategory: 'outerwear', price: 195, rarity: 'Level 2', icon: '▤', desc: 'A soft plaid flannel shacket, halfway between a shirt and a jacket.', playerLevelUnlock: 2, thumbnailId: 'cloth-plaid-flannel-shacket-thumbnail' },
  // The level 3 wardrobe: 26 outfits drawn on the avatar frame, on sale once the
  // player reaches level 3.
  { id: 'cloth-hydrangea-ballgown', name: 'Hydrangea Ballgown', category: 'clothing', clothingSubcategory: 'dresses', price: 380, rarity: 'Level 3', icon: '♕', desc: 'A ballgown layered in hydrangea petals, pale blue fading into lilac.', playerLevelUnlock: 3 },
  { id: 'cloth-peony-ballgown', name: 'Peony Ballgown', category: 'clothing', clothingSubcategory: 'dresses', price: 375, rarity: 'Level 3', icon: '♕', desc: 'A peony ballgown in ruffled pink, opening wider at the hem.', playerLevelUnlock: 3 },
  { id: 'cloth-eighties-prom-dress', name: 'Eighties Prom Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 350, rarity: 'Level 3', icon: '♕', desc: 'An eighties prom dress in vivid purple and pink with a big skirt.', playerLevelUnlock: 3 },
  { id: 'cloth-nineties-slip-dress', name: 'Nineties Slip Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 340, rarity: 'Level 3', icon: '♕', desc: 'A nineties slip dress in dark satin with a flash of hot pink.', playerLevelUnlock: 3, thumbnailId: 'cloth-nineties-slip-dress-thumbnail' },
  { id: 'cloth-y2k-party-dress', name: '2000s Party Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 345, rarity: 'Level 3', icon: '♕', desc: 'A 2000s party dress in white and blue with a shiny finish.', playerLevelUnlock: 3, thumbnailId: 'cloth-y2k-party-dress-thumbnail' },
  { id: 'cloth-2010s-party-dress', name: '2010s Party Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 350, rarity: 'Level 3', icon: '♕', desc: 'A 2010s party dress in white and green with a flared hem.', playerLevelUnlock: 3, thumbnailId: 'cloth-2010s-party-dress-thumbnail' },
  { id: 'cloth-seventies-disco-outfit', name: 'Seventies Disco Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 355, rarity: 'Level 3', icon: '♕', desc: 'A seventies disco outfit in warm orange with a swinging skirt.', playerLevelUnlock: 3, thumbnailId: 'cloth-seventies-disco-outfit-thumbnail' },
  { id: 'cloth-butterfly-garden-gown', name: 'Butterfly Garden Gown', category: 'clothing', clothingSubcategory: 'dresses', price: 390, rarity: 'Level 3', icon: '♕', desc: 'A butterfly garden gown in purple and pink, scattered with wings.', playerLevelUnlock: 3 },
  { id: 'cloth-dragonfly-pond-gown', name: 'Dragonfly Pond Gown', category: 'clothing', clothingSubcategory: 'dresses', price: 385, rarity: 'Level 3', icon: '♕', desc: 'A dragonfly gown in sky blue and soft green with shimmering wings.', playerLevelUnlock: 3, thumbnailId: 'cloth-dragonfly-pond-gown-thumbnail' },
  { id: 'cloth-ladybug-picnic-dress', name: 'Ladybug Picnic Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 360, rarity: 'Level 3', icon: '♕', desc: 'A ladybug picnic dress in bold pink with a full, round skirt.', playerLevelUnlock: 3 },
  { id: 'cloth-iridescent-beetle-gown', name: 'Iridescent Beetle Gown', category: 'clothing', clothingSubcategory: 'dresses', price: 395, rarity: 'Level 3', icon: '♕', desc: 'An iridescent beetle gown in teal and blue that shifts as it moves.', playerLevelUnlock: 3, thumbnailId: 'cloth-iridescent-beetle-gown-thumbnail' },
  { id: 'cloth-spiderweb-gown', name: 'Spiderweb Gown', category: 'clothing', clothingSubcategory: 'dresses', price: 370, rarity: 'Level 3', icon: '♕', desc: 'A spiderweb gown woven in dark grey and charcoal lace.', playerLevelUnlock: 3 },
  { id: 'cloth-red-cape-costume', name: 'Red Cape Storybook Costume', category: 'clothing', clothingSubcategory: 'dresses', price: 400, rarity: 'Level 3', icon: '♕', desc: 'A red caped costume with a hood, made for a storybook.', playerLevelUnlock: 3, thumbnailId: 'cloth-red-cape-costume-thumbnail' },
  { id: 'cloth-sparkling-blue-ballgown', name: 'Sparkling Blue Ballgown', category: 'clothing', clothingSubcategory: 'dresses', price: 415, rarity: 'Level 3', icon: '♕', desc: 'A sparkling ballgown in pale blue, dusted with tiny stars.', playerLevelUnlock: 3, thumbnailId: 'cloth-sparkling-blue-ballgown-thumbnail' },
  { id: 'cloth-mermaid-lagoon-gown', name: 'Mermaid Lagoon Gown', category: 'clothing', clothingSubcategory: 'dresses', price: 405, rarity: 'Level 3', icon: '♕', desc: 'A mermaid gown in teal and seafoam that flares into a sweeping tail.', playerLevelUnlock: 3 },
  { id: 'cloth-golden-rose-ballgown', name: 'Golden Rose Ballgown', category: 'clothing', clothingSubcategory: 'dresses', price: 410, rarity: 'Level 3', icon: '♕', desc: 'A golden ballgown opening into a rose at the waist.', playerLevelUnlock: 3, thumbnailId: 'cloth-golden-rose-ballgown-thumbnail' },
  { id: 'cloth-renaissance-rose-gown', name: 'Renaissance Rose Gown', category: 'clothing', clothingSubcategory: 'dresses', price: 400, rarity: 'Level 3', icon: '♕', desc: 'A renaissance gown in pink and purple with a jewelled bodice.', playerLevelUnlock: 3, thumbnailId: 'cloth-renaissance-rose-gown-thumbnail' },
  { id: 'cloth-polynesian-island-outfit', name: 'Polynesian Island Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 365, rarity: 'Level 3', icon: '♕', desc: 'An island outfit in warm orange over a dark, patterned skirt.', playerLevelUnlock: 3 },
  { id: 'cloth-parisian-chic-outfit', name: 'Parisian Chic Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 370, rarity: 'Level 3', icon: '♕', desc: 'A Parisian outfit in white and sky blue with a neat little skirt.', playerLevelUnlock: 3, thumbnailId: 'cloth-parisian-chic-outfit-thumbnail' },
  { id: 'cloth-chinese-silk-outfit', name: 'Chinese Silk Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 375, rarity: 'Level 3', icon: '♕', desc: 'A red silk outfit with fine trim and a long, sweeping hem.', playerLevelUnlock: 3, thumbnailId: 'cloth-chinese-silk-outfit-thumbnail' },
  { id: 'cloth-japanese-kimono-outfit', name: 'Japanese Kimono Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 375, rarity: 'Level 3', icon: '♕', desc: 'A kimono outfit in soft red with a neatly tied sash.', playerLevelUnlock: 3, thumbnailId: 'cloth-japanese-kimono-outfit-thumbnail' },
  { id: 'cloth-african-print-outfit', name: 'African Print Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 370, rarity: 'Level 3', icon: '♕', desc: 'A patterned outfit in warm orange and deep charcoal.', playerLevelUnlock: 3 },
  { id: 'cloth-sci-fi-space-outfit', name: 'Sci-Fi Space Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 385, rarity: 'Level 3', icon: '♕', desc: 'A sci-fi outfit in deep blue with a metallic, futuristic cut.', playerLevelUnlock: 3, thumbnailId: 'cloth-sci-fi-space-outfit-thumbnail' },
  { id: 'cloth-romantic-ruffle-dress', name: 'Romantic Ruffle Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 380, rarity: 'Level 3', icon: '♕', desc: 'A romantic dress in soft white with a touch of rose.', playerLevelUnlock: 3 },
  { id: 'cloth-historical-court-gown', name: 'Historical Court Gown', category: 'clothing', clothingSubcategory: 'dresses', price: 395, rarity: 'Level 3', icon: '♕', desc: 'A historical court gown in white and green with a formal cut.', playerLevelUnlock: 3, thumbnailId: 'cloth-historical-court-gown-thumbnail' },
  { id: 'cloth-detective-trench-outfit', name: 'Detective Trench Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 360, rarity: 'Level 3', icon: '♕', desc: 'A detective outfit in warm tan with a long coat and neat skirt.', playerLevelUnlock: 3, thumbnailId: 'cloth-detective-trench-outfit-thumbnail' },
  { id: 'cloth-chef-outfit', name: 'Dress Chef Outfit', category: 'clothing', clothingSubcategory: 'dresses', price: 325, rarity: 'Basic', icon: '♨', desc: 'A complete chef look with a crisp jacket and apron.', careerUnlock: { careerId: 'chef', level: 3 }, careerReward: true, shopHidden: true, thumbnailId: 'cloth-chef-outfit-thumbnail' },
  { id: 'cloth-popstar-bodysuit', name: 'Popstar Stage Bodysuit', category: 'clothing', clothingSubcategory: 'dresses', price: 330, rarity: 'Basic', icon: '♪', desc: 'A sparkling pink stage bodysuit that shines under the lights.', careerUnlock: { careerId: 'popstar', level: 5 }, careerReward: true, shopHidden: true },
  { id: 'cloth-popstar-boots', name: 'Popstar Stage Boots', category: 'clothing', clothingSubcategory: 'shoes', price: 140, rarity: 'Basic', icon: '▮', desc: 'Glittering white heeled boots made for the encore.', careerUnlock: { careerId: 'popstar', level: 5 }, careerReward: true, shopHidden: true },
  { id: 'hair-popstar', name: 'Popstar Stage Hair', category: 'hair', price: 170, rarity: 'Basic', icon: '〰', desc: 'Long honey-blonde hair with a sweeping fringe.', careerUnlock: { careerId: 'popstar', level: 5 }, careerReward: true, shopHidden: true },
  { id: 'cloth-jeans-dark', name: 'High-Waisted Jeans', category: 'clothing', clothingSubcategory: 'bottoms', price: 120, rarity: 'Basic', icon: '▮', desc: 'Classic high-waisted jeans. Choose dark blue, light blue or black.', variants: [['cloth-jeans-dark', 'Dark Blue'], ['cloth-jeans-light', 'Light Blue'], ['cloth-jeans-black', 'Black']] },
  { id: 'cloth-jeans-light', name: 'High-Waisted Jeans (Light Blue)', category: 'clothing', clothingSubcategory: 'bottoms', price: 120, rarity: 'Basic', icon: '▮', desc: 'Classic high-waisted jeans in light blue denim.', shopHidden: true },
  { id: 'cloth-jeans-black', name: 'High-Waisted Jeans (Black)', category: 'clothing', clothingSubcategory: 'bottoms', price: 120, rarity: 'Basic', icon: '▮', desc: 'Classic high-waisted jeans in black denim.', shopHidden: true },
  { id: 'cloth-jeans-low', name: 'Low-Waisted Jeans', category: 'clothing', clothingSubcategory: 'bottoms', price: 110, rarity: 'Basic', icon: '▮', desc: 'Relaxed low-waisted jeans in soft denim.' },
  { id: 'cloth-tshirt-pink', name: 'Loose Fitting T-Shirt', category: 'clothing', clothingSubcategory: 'tops', price: 70, rarity: 'Basic', icon: '▮', desc: 'A relaxed tee with a roomy fit. Choose pink, strawberry or blue.', variantsLabel: 'style', variants: [['cloth-tshirt-pink', 'Pink'], ['cloth-tshirt-strawberry', 'Strawberry'], ['cloth-tshirt-blue', 'Blue']] },
  { id: 'cloth-tshirt-strawberry', name: 'Loose Fitting T-Shirt (Strawberry)', category: 'clothing', clothingSubcategory: 'tops', price: 70, rarity: 'Basic', icon: '▮', desc: 'A loose tee with a sweet strawberry print.', shopHidden: true },
  { id: 'cloth-tshirt-blue', name: 'Loose Fitting T-Shirt (Blue)', category: 'clothing', clothingSubcategory: 'tops', price: 70, rarity: 'Basic', icon: '▮', desc: 'A comfy blue tee for everyday wear.', shopHidden: true },
  // The fitted tee the sign-up offers, sold in its three plain colours: black,
  // dark blue and white, one shop card with a colour picker.
  { id: 'cloth-basic-tee-black', name: 'Basic T-Shirt', category: 'clothing', clothingSubcategory: 'tops', price: 65, rarity: 'Basic', icon: '▮', desc: 'A plain cotton tee. Choose black, dark blue or white.', variantsLabel: 'colour', variants: [['cloth-basic-tee-black', 'Black'], ['cloth-basic-tee-dark-blue', 'Dark Blue'], ['cloth-basic-tee-white', 'White']] },
  { id: 'cloth-basic-tee-dark-blue', name: 'Basic T-Shirt (Dark Blue)', category: 'clothing', clothingSubcategory: 'tops', price: 65, rarity: 'Basic', icon: '▮', desc: 'A plain dark blue cotton tee.', shopHidden: true },
  { id: 'cloth-basic-tee-white', name: 'Basic T-Shirt (White)', category: 'clothing', clothingSubcategory: 'tops', price: 65, rarity: 'Basic', icon: '▮', desc: 'A plain white cotton tee.', shopHidden: true },
  // The three basic pairs of shoes are offered at sign-up and stay on sale after
  // it, so the pair that was not picked can still be bought.
  { id: 'cloth-sneakers-blue', name: 'Basic Sneakers (Blue)', category: 'clothing', clothingSubcategory: 'shoes', price: 45, rarity: 'Basic', icon: '▮', desc: 'Blue high-top sneakers for everyday wear.' },
  { id: 'cloth-sneakers-pink', name: 'Basic Sneakers (Pink)', category: 'clothing', clothingSubcategory: 'shoes', price: 45, rarity: 'Basic', icon: '▮', desc: 'Pink low-top sneakers for everyday wear.' },
  { id: 'cloth-sneakers-purple', name: 'Basic Sneakers (Purple)', category: 'clothing', clothingSubcategory: 'shoes', price: 45, rarity: 'Basic', icon: '▮', desc: 'Purple runner sneakers for everyday wear.' },
  { id: 'cloth-ombre-dress', name: 'Purple-Pink Ombre Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 380, rarity: 'Rare', icon: '♕', desc: 'A flowing dress that fades from purple to pink.' },
  { id: 'card1-mushroom-bag', name: 'Mushroom Backpack', category: 'clothing', clothingSubcategory: 'accessories', price: 90, rarity: 'Basic', icon: '♧', desc: 'A tiny red mushroom backpack with a warm brown base.' },
  { id: 'card1-mushroom-overalls', name: 'Mushroom Overalls', category: 'clothing', clothingSubcategory: 'dresses', price: 300, rarity: 'Basic', icon: '▤', desc: 'Cozy mushroom-red sleeves with sturdy brown overalls.' },
  // The cap and the mushroom hair are one hairstyle now: buying it hands over
  // the cap-free version too, so both can be worn from the Hair tab.
  { id: 'card1-mushroom-hair-hat', name: 'Mushroom Hair with Cap', category: 'hair', price: 160, rarity: 'Basic', icon: '♧', desc: 'A spotted red mushroom cap with the matching auburn hair. Comes with the cap-free style as well.', grants: ['card1-mushroom-hair'] },
  { id: 'card1-mushroom-hair', name: 'Mushroom Hair (No Cap)', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'Soft auburn hair styled for the mushroom outfit.', shopHidden: true },
  { id: 'card1-mushroom-shoes', name: 'Mushroom Boots', category: 'clothing', clothingSubcategory: 'shoes', price: 130, rarity: 'Basic', icon: '▮', desc: 'Comfy brown boots to finish the mushroom look.' },
  // The froggy cap and the green froggy hair are one hairstyle now: buying the
  // capped hair hands over the cap-free version too, and the wardrobe tile
  // flips between the two.
  { id: 'card2-froggy-hair-hat', name: 'Froggy Hair with Cap', category: 'hair', price: 160, rarity: 'Basic', icon: '♧', desc: 'A smiling frog cap with the mint-green froggy bob underneath. Comes with the cap-free hair style as well.', grants: ['card2-froggy-hair'] },
  { id: 'card2-froggy-hair', name: 'Froggy Hair', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'A mint-green froggy bob with soft bangs.', shopHidden: true },
  { id: 'card2-froggy-shirt', name: 'Froggy Shirt', category: 'clothing', clothingSubcategory: 'tops', price: 90, rarity: 'Basic', icon: '▤', desc: 'A soft mint tee with a little frog friend on the front.' },
  { id: 'card2-froggy-jacket', name: 'Froggy Jacket', category: 'clothing', clothingSubcategory: 'outerwear', price: 180, rarity: 'Basic', icon: '▤', desc: 'A cosy mint hooded jacket for rainy days.' },
  { id: 'card2-froggy-pants', name: 'Froggy Pants', category: 'clothing', clothingSubcategory: 'bottoms', price: 140, rarity: 'Basic', icon: '▮', desc: 'Comfy rolled-up jeans to match the froggy look.' },
  { id: 'card2-froggy-boots', name: 'Froggy Boots', category: 'clothing', clothingSubcategory: 'shoes', price: 130, rarity: 'Basic', icon: '▮', desc: 'Green rain boots that splash in style.' },
  { id: 'card2-froggy-bag', name: 'Froggy Bag', category: 'clothing', clothingSubcategory: 'accessories', price: 90, rarity: 'Basic', icon: '♧', desc: 'A little froggy bag with a cross-body strap.' },
  { id: 'card6-butterfly-dress', name: 'Butterfly Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 350, rarity: 'Basic', icon: '♕', desc: 'A flowing dress patterned with soft butterflies.', thumbnailId: 'card6-butterfly-dress-thumbnail' },
  { id: 'card6-butterfly-bag', name: 'Butterfly Bag', category: 'clothing', clothingSubcategory: 'accessories', price: 120, rarity: 'Basic', icon: '♧', desc: 'A little butterfly bag to finish the look.' },
  { id: 'card6-butterfly-boots', name: 'Butterfly Boots', category: 'clothing', clothingSubcategory: 'shoes', price: 140, rarity: 'Basic', icon: '▮', desc: 'Soft boots finished with butterfly details.' },
  { id: 'card6-butterfly-hair', name: 'Butterfly Hair', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'Long hair tied back with butterfly clips.' },
  { id: 'card6-butterfly-earrings', name: 'Butterfly Earrings', category: 'clothing', clothingSubcategory: 'accessories', price: 100, rarity: 'Basic', icon: '♧', desc: 'Dangling butterfly earrings for both ears.' },
  { id: 'card3-bee-hair', name: 'Bee Hair', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'Bouncy hair styled for the bee outfit.' },
  { id: 'card3-bee-jumper', name: 'Bee Jumper', category: 'clothing', clothingSubcategory: 'tops', price: 130, rarity: 'Basic', icon: '▤', desc: 'A striped bee jumper with little wings on the back.' },
  { id: 'card3-bee-stockings', name: 'Bee Tights', category: 'clothing', clothingSubcategory: 'tights', price: 100, rarity: 'Basic', icon: '▮', desc: 'Striped tights to finish the bee look. Worn under a skirt or trousers.' },
  { id: 'card3-bee-skirt', name: 'Bee Skirt', category: 'clothing', clothingSubcategory: 'bottoms', price: 110, rarity: 'Basic', icon: '▮', desc: 'A little striped skirt that flares out like wings.' },
  { id: 'card4-pumpkin-gardener-hair-hat', name: 'Pumpkin Gardener Hair with Hat', category: 'hair', price: 170, rarity: 'Basic', icon: '♧', desc: 'Braided gardening hair with a sunny orange hat. Includes a hat-free style.', grants: ['card4-pumpkin-gardener-hair-no-hat'] },
  { id: 'card4-pumpkin-gardener-hair-no-hat', name: 'Pumpkin Gardener Hair (No Hat)', category: 'hair', price: 170, rarity: 'Basic', icon: '〰', desc: 'Braided gardening hair without the hat.', shopHidden: true },
  { id: 'card4-pumpkin-gardener-dress', name: 'Pumpkin Gardener Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 350, rarity: 'Basic', icon: '♕', desc: 'An autumn orange dress with leafy details.', thumbnailId: 'card4-pumpkin-gardener-dress-thumbnail' },
  { id: 'card4-pumpkin-gardener-boots', name: 'Pumpkin Gardener Boots', category: 'clothing', clothingSubcategory: 'shoes', price: 145, rarity: 'Basic', icon: '▮', desc: 'Orange boots with green garden laces.' },
  { id: 'card4-pumpkin-gardener-gloves', name: 'Gardening Gloves', category: 'clothing', clothingSubcategory: 'accessories', price: 90, rarity: 'Basic', icon: '♧', desc: 'A pair of gloves for a day in the garden.', thumbnailId: 'card4-pumpkin-gardener-gloves-thumbnail' },
  { id: 'card5-scarecrow-hair', name: 'Scarecrow Hat and Hair', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'A wide sunflower hat with tousled dark hair. Includes a hat-free version.', grants: ['card5-scarecrow-hair-no-hat'] },
  { id: 'card5-scarecrow-hair-no-hat', name: 'Scarecrow Hair (No Hat)', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'Tousled dark hair styled for the scarecrow outfit.', shopHidden: true },
  { id: 'card5-scarecrow-jacket', name: 'Scarecrow Jacket', category: 'clothing', clothingSubcategory: 'tops', price: 180, rarity: 'Basic', icon: '▤', desc: 'A patched jacket for crisp autumn days.' },
  { id: 'card5-scarecrow-pants', name: 'Scarecrow Pants', category: 'clothing', clothingSubcategory: 'bottoms', price: 140, rarity: 'Basic', icon: '▮', desc: 'Denim pants decorated with colorful patches.' },
  { id: 'card5-scarecrow-boots', name: 'Scarecrow Boots', category: 'clothing', clothingSubcategory: 'shoes', price: 145, rarity: 'Basic', icon: '▮', desc: 'Sturdy boots made for autumn harvest days.' },
  { id: 'card5-scarecrow-scarf', name: 'Scarecrow Scarf', category: 'clothing', clothingSubcategory: 'accessories', price: 100, rarity: 'Basic', icon: '♧', desc: 'A cozy patterned scarf for the harvest season.' },
  { id: 'card5-scarecrow-bag', name: 'Scarecrow Bag', category: 'clothing', clothingSubcategory: 'accessories', price: 120, rarity: 'Basic', icon: '♧', desc: 'A patchwork shoulder bag with a long strap.' },
  { id: 'card6-garden-hair', name: 'Garden Hair', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'A long garden braid decorated with tiny flowers and leaves.', shopHidden: true },
  { id: 'card6-gardening-hair-hat', name: 'Gardening Hair with Hat', category: 'hair', price: 170, rarity: 'Basic', icon: '♧', desc: 'Braided hair with a sunny gardening hat. Includes a hat-free style.', grants: ['card6-gardening-hair-no-hat'], shopHidden: true },
  { id: 'card6-gardening-hair-no-hat', name: 'Gardening Hair (No Hat)', category: 'hair', price: 170, rarity: 'Basic', icon: '〰', desc: 'Braided hair styled without the gardening hat.', shopHidden: true },
  { id: 'card6-garden-dress', name: 'Garden Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 350, rarity: 'Basic', icon: '♕', desc: 'A leafy green dress inspired by the garden.', shopHidden: true },
  { id: 'card6-gardening-gloves', name: 'Gardening Gloves', category: 'clothing', clothingSubcategory: 'accessories', price: 90, rarity: 'Basic', icon: '♧', desc: 'A pair of gloves for a day in the garden.', thumbnailId: 'card6-gardening-gloves-thumbnail', shopHidden: true },
  { id: 'card6-pumpkin-gardener-boots', name: 'Pumpkin Gardener Boots', category: 'clothing', clothingSubcategory: 'shoes', price: 145, rarity: 'Basic', icon: '▮', desc: 'Orange boots with green garden laces.', shopHidden: true },
  // Card 6 amethyst pieces: the dress and hair are here, with the rest of the
  // outfit still to come.
  { id: 'amethyst-dress', name: 'Amethyst Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 380, rarity: 'Level 2', icon: '♕', desc: 'A shimmering amethyst gown with crystal shoulders.', playerLevelUnlock: 2, thumbnailId: 'amethyst-dress-thumbnail' },
  { id: 'amethyst-hair', name: 'Amethyst Hair', category: 'hair', price: 170, rarity: 'Level 2', icon: '〰', desc: 'Long amethyst hair braided with violet crystals.', playerLevelUnlock: 2 },
  // Hair Salon: the new hairstyles, with the ladybug hair offering its
  // accessory version as a variant in the style picker.
  { id: 'hair-beauty-pageant', name: 'Beauty Pageant Hair', category: 'hair', price: 180, rarity: 'Basic', icon: '〰', desc: 'A polished pageant updo with soft brown curls.' },
  { id: 'hair-ice-queen', name: 'Ice Queen Hair', category: 'hair', price: 185, rarity: 'Basic', icon: '〰', desc: 'A frosty white braided updo fit for a snow queen.' },
  { id: 'hair-ladybug', name: 'Ladybug Hair', category: 'hair', price: 160, rarity: 'Basic', icon: '〰', desc: 'Long dark waves with a soft fringe. Choose with or without accessories.', variantsLabel: 'style', variants: [['hair-ladybug', 'No accessories'], ['hair-ladybug-accessories', 'With accessories']] },
  { id: 'hair-ladybug-accessories', name: 'Ladybug Hair with Accessories', category: 'hair', price: 190, rarity: 'Basic', icon: '〰', desc: 'Long dark waves finished with pink ladybug bows.', shopHidden: true },
  // Formal Dress Shop: the new gowns. The emerald and water dresses have a
  // back layer worn behind the avatar; the water dress also has a shop thumbnail.
  { id: 'cloth-emerald-dress', name: 'Emerald Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 385, rarity: 'Basic', icon: '♕', desc: 'A deep emerald gown with a fitted bodice and long drape.' },
  { id: 'cloth-water-outfit-dress', name: 'Water Outfit Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 420, rarity: 'Basic', icon: '♕', desc: 'A flowing water gown with one shoulder and a sparkling train.', thumbnailId: 'cloth-water-outfit-dress-thumbnail' },
  { id: 'cloth-beauty-dress', name: 'Beauty Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 400, rarity: 'Basic', icon: '♕', desc: 'A cream pageant gown with delicate floral trim.' },
  { id: 'cloth-ladybug-dress', name: 'Ladybug Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 360, rarity: 'Basic', icon: '♕', desc: 'A rosy ladybug dress with a full, twirling skirt.' },
  // Shoes and Accessories shop: the new heels, shoes and head accessories.
  { id: 'cloth-beauty-heels', name: 'Beauty Heels', category: 'clothing', clothingSubcategory: 'shoes', price: 150, rarity: 'Basic', icon: '▮', desc: 'Cream pageant heels with delicate bows.' },
  { id: 'cloth-ladybug-shoes', name: 'Ladybug Shoes', category: 'clothing', clothingSubcategory: 'shoes', price: 140, rarity: 'Basic', icon: '▮', desc: 'Rosy ladybug heels to finish the look.' },
  { id: 'accessory-ice-crown', name: 'Ice Crown', category: 'clothing', clothingSubcategory: 'accessories', price: 150, rarity: 'Basic', icon: '♧', desc: 'A glittering ice-blue crown for an icy finish.' },
  { id: 'accessory-ladybug-choker', name: 'Ladybug Choker', category: 'clothing', clothingSubcategory: 'accessories', price: 100, rarity: 'Basic', icon: '♧', desc: 'A dainty ladybug choker with a little red charm.' },
  { id: 'accessory-rose-silk-headband', name: 'Rose Silk Headband', category: 'clothing', clothingSubcategory: 'accessories', price: 130, rarity: 'Basic', icon: '♧', desc: 'A soft rose headband tied with silk ribbon.' },
  // Casual Clothes Shop: the new everyday tops and hoodies.
  { id: 'cloth-frilly-tank', name: 'Frilly Tank Top', category: 'clothing', clothingSubcategory: 'tops', price: 85, rarity: 'Basic', icon: '▤', desc: 'A soft pink striped tank with a frilly hem.' },
  { id: 'cloth-green-hoodie', name: 'Green Hoodie', category: 'clothing', clothingSubcategory: 'outerwear', price: 175, rarity: 'Basic', icon: '▤', desc: 'A cosy green hoodie with a soft lined hood.' },
  { id: 'cloth-pink-hoodie', name: 'Pink Hoodie', category: 'clothing', clothingSubcategory: 'outerwear', price: 170, rarity: 'Basic', icon: '▤', desc: 'A soft pink zip hoodie for chilly days.' },
  { id: 'cloth-striped-green-tee', name: 'Striped Green Tee', category: 'clothing', clothingSubcategory: 'tops', price: 80, rarity: 'Basic', icon: '▤', desc: 'A comfy green-striped tee for everyday wear.' },
  // Casual Clothes Shop: the rest of the set.
  { id: 'cloth-cute-blouse', name: 'Cute Blouse', category: 'clothing', clothingSubcategory: 'tops', price: 90, rarity: 'Basic', icon: '▤', desc: 'A soft little blouse with a pretty neckline.' },
  { id: 'cloth-casual-bloomers', name: 'Bloomers', category: 'clothing', clothingSubcategory: 'bottoms', price: 85, rarity: 'Basic', icon: '▮', desc: 'Puffed bloomers with a soft gathered waist.' },
  { id: 'cloth-cute-jeans', name: 'Cute Jeans', category: 'clothing', clothingSubcategory: 'bottoms', price: 115, rarity: 'Basic', icon: '▮', desc: 'Everyday jeans with a flattering fit.' },
  { id: 'cloth-ruffle-skirt', name: 'Cute Ruffle Skirt', category: 'clothing', clothingSubcategory: 'bottoms', price: 95, rarity: 'Basic', icon: '▮', desc: 'A short skirt finished with fluttering ruffles.' },
  { id: 'cloth-track-pants', name: 'Green Track Pants', category: 'clothing', clothingSubcategory: 'bottoms', price: 100, rarity: 'Basic', icon: '▮', desc: 'Comfy green track pants for easy days.' },
  { id: 'cloth-ruffle-pants', name: 'High-Waisted Ruffle Pants', category: 'clothing', clothingSubcategory: 'bottoms', price: 110, rarity: 'Basic', icon: '▮', desc: 'High-waisted trousers trimmed with ruffles.' },
  { id: 'cloth-bow-skirt', name: 'Light Blue Bow Skirt', category: 'clothing', clothingSubcategory: 'bottoms', price: 95, rarity: 'Basic', icon: '▮', desc: 'A light blue skirt tied with a neat bow.' },
  { id: 'cloth-gingham-shorts', name: 'Pink Gingham Shorts', category: 'clothing', clothingSubcategory: 'bottoms', price: 85, rarity: 'Basic', icon: '▮', desc: 'Sweet pink gingham shorts for summer.' },
  { id: 'cloth-plaid-skirt', name: 'Plaid Pleat Skirt', category: 'clothing', clothingSubcategory: 'bottoms', price: 95, rarity: 'Basic', icon: '▮', desc: 'A pleated plaid skirt.' },
  { id: 'cloth-seventies-dress', name: '70s Dress', category: 'clothing', clothingSubcategory: 'dresses', price: 320, rarity: 'Basic', icon: '♕', desc: 'A seventies-inspired dress with a swingy skirt.' },
  // Shoes and Accessories shop: the 70s and ice sets.
  { id: 'cloth-seventies-sandals', name: '70s Sandals', category: 'clothing', clothingSubcategory: 'shoes', price: 120, rarity: 'Basic', icon: '▮', desc: 'Retro seventies sandals with a chunky heel.' },
  { id: 'accessory-seventies-headband', name: '70s Headband', category: 'clothing', clothingSubcategory: 'accessories', price: 80, rarity: 'Basic', icon: '♧', desc: 'A retro seventies headband.' },
  { id: 'cloth-ice-outfit-shoes', name: 'Ice Heels', category: 'clothing', clothingSubcategory: 'shoes', price: 160, rarity: 'Basic', icon: '▮', desc: 'Icy blue heels that sparkle like frost.', thumbnailId: 'cloth-ice-outfit-shoes-thumbnail' },
  { id: 'accessory-beetle-bracelet', name: 'Beetle Bracelet', category: 'clothing', clothingSubcategory: 'accessories', price: 110, rarity: 'Basic', icon: '♧', desc: 'A golden beetle charm bracelet.' },
  { id: 'accessory-black-leather-purse', name: 'Black Leather Purse', category: 'clothing', clothingSubcategory: 'accessories', price: 130, rarity: 'Basic', icon: '♧', desc: 'A black leather purse for everyday outings.' },
  // Collection rewards are not sold: they arrive when a card set is finished.
  { id: 'effect-froggy', name: 'Froggy Aura', category: 'effects', price: 0, rarity: 'Unique', icon: '✦', desc: 'A froggy glow that follows you around.', shopHidden: true, collectionReward: true }
];
// The level five set is one table in data.js, so its shop entries come from it:
// every piece opens up once the player reaches level 5.
const LEVEL_FIVE_SHOP_ITEMS = (typeof LEVEL_FIVE_FURNITURE === 'undefined' ? [] : LEVEL_FIVE_FURNITURE)
  .map(([id, name, icon, price, , , desc]) => ({
    id, name, category: 'furniture', price, rarity: 'Level 5', icon, desc, playerLevelUnlock: 5,
  }));
// The pieces in that table with no back view are drawn flat — shelves, sconces and
// hanging lamps, framed pictures, tapestries and mirrors — so they belong on the
// wall rather than standing on the floor.
const LEVEL_FIVE_WALL_IDS = (typeof LEVEL_FIVE_FURNITURE === 'undefined' ? [] : LEVEL_FIVE_FURNITURE)
  .filter((row) => !row[5])
  .map((row) => row[0]);
// Later furniture arrives as batches (see tools/add-furniture-batch.js). Each
// row already knows its level, its tiles, and what using it does.
const FURNITURE_BATCH_SHOP_ITEMS = (typeof FURNITURE_BATCHES === 'undefined' ? [] : FURNITURE_BATCHES)
  .map((row) => {
    const item = {
      id: row.id,
      name: row.name,
      category: 'furniture',
      price: row.price,
      rarity: 'Level ' + row.level,
      icon: row.icon,
      desc: row.desc,
      playerLevelUnlock: row.level,
      batch: true,
      room: row.room,
      interaction: row.interaction,
      hasBack: !!row.back,
    };
    if (row.grid) item.gridSize = row.grid;
    if (row.wall) {
      item.wallMounted = true;
      item.wallSize = row.wall;
    }
    if (row.draw) item.floorDraw = row.draw;
    return item;
  });
// The themed furniture sets: one row per piece in furniture-themes.js.
const THEME_FURNITURE_SHOP_ITEMS = (typeof FURNITURE_THEMES === 'undefined' ? [] : FURNITURE_THEMES)
  .map((row) => {
    const item = {
      id: row.id,
      name: row.name,
      category: 'furniture',
      price: row.price,
      rarity: 'Basic',
      icon: row.icon,
      desc: row.desc,
      batch: true,
      theme: row.theme,
      interaction: row.interaction,
      hasBack: !!row.back,
    };
    if (row.grid) item.gridSize = row.grid;
    if (row.wall) {
      item.wallMounted = true;
      item.wallSize = row.wall;
    }
    return item;
  });
const SHOP_ADDITIONAL_FURNITURE_ITEMS = [
  { id: 'angle-oven-peony', name: 'Peony Oven', category: 'furniture', price: 220, rarity: 'Basic', icon: '▤', desc: 'A rosy oven for cooking up something lovely.' },
  { id: 'angle-oven-lavender', name: 'Lavender Oven', category: 'furniture', price: 245, rarity: 'Basic', icon: '▤', desc: 'A regal lavender oven with polished gold details.' },
  { id: 'angle-oven-ivy', name: 'Ivy Cottage Oven', category: 'furniture', price: 255, rarity: 'Basic', icon: '▤', desc: 'A leafy green oven for a cozy cottage kitchen.' },
  { id: 'angle-lamp-peony', name: 'Peony Floor Lamp', category: 'furniture', price: 125, rarity: 'Basic', icon: '✦', desc: 'A frilled pink lamp to brighten a cozy corner.' },
  { id: 'angle-lamp-lavender', name: 'Lavender Floor Lamp', category: 'furniture', price: 145, rarity: 'Basic', icon: '✦', desc: 'A jeweled lavender lamp with a soft glow.' },
  { id: 'angle-lamp-ivy', name: 'Ivy Bellflower Lamp', category: 'furniture', price: 155, rarity: 'Basic', icon: '✦', desc: 'A woodland lamp wrapped in leafy vines.' },
  { id: 'angle-arcade-machine', name: 'Arcade Machine', category: 'furniture', price: 350, rarity: 'Basic', icon: '▣', desc: 'A starry arcade cabinet for a game-room break.' },
  // The level 2 set: a lounge and a kitchen that open up as the player levels.
  { id: 'angle-l2-loveseat', name: 'Blush Loveseat', category: 'furniture', price: 200, rarity: 'Level 2', icon: '▰', desc: 'A soft two-seater for a cosy lounge.', playerLevelUnlock: 2 },
  { id: 'angle-l2-armchair', name: 'Powder Armchair', category: 'furniture', price: 120, rarity: 'Level 2', icon: '▰', desc: 'A plump armchair to sink into at the end of the day.', playerLevelUnlock: 2 },
  { id: 'angle-l2-coffee-table', name: 'Round Coffee Table', category: 'furniture', price: 100, rarity: 'Level 2', icon: '▤', desc: 'A low table that sits at the heart of the room.', playerLevelUnlock: 2 },
  { id: 'angle-l2-tv-cabinet', name: 'Media Cabinet', category: 'furniture', price: 175, rarity: 'Level 2', icon: '▤', desc: 'A tidy cabinet for the telly and everything under it.', playerLevelUnlock: 2 },
  { id: 'angle-l2-floor-lamp', name: 'Standing Lamp', category: 'furniture', price: 130, rarity: 'Level 2', icon: '✦', desc: 'A tall lamp with a warm, even glow.', playerLevelUnlock: 2 },
  { id: 'angle-l2-dining-table', name: 'Kitchen Dining Table', category: 'furniture', price: 110, rarity: 'Level 2', icon: '▤', desc: 'A sturdy table for everyday meals.', playerLevelUnlock: 2 },
  { id: 'angle-l2-fridge', name: 'Kitchen Fridge', category: 'furniture', price: 185, rarity: 'Level 2', icon: '▤', desc: 'A tall fridge with room for everything.', playerLevelUnlock: 2 },
  { id: 'angle-l2-sink-counter', name: 'Kitchen Sink Counter', category: 'furniture', price: 175, rarity: 'Level 2', icon: '▤', desc: 'A proper sink with a counter either side.', playerLevelUnlock: 2 },
  { id: 'angle-l2-stove', name: 'Kitchen Stove', category: 'furniture', price: 225, rarity: 'Level 2', icon: '♨', desc: 'A range cooker for something ambitious.', playerLevelUnlock: 2 },
  { id: 'angle-l2-patisserie-shelf', name: 'Patisserie Shelf', category: 'furniture', price: 160, rarity: 'Level 2', icon: '▤', desc: 'A shop shelf of cakes and pastries.', playerLevelUnlock: 2 },
  // The blush bedroom set: a blush bed, its nightstand, vanity and storage.
  // The bed lies three cells across and two deep, following the base of its
  // picture, so the decorate grid highlights along the bed rather than across it.
  { id: 'blush-bedroom-bed', name: 'Blush Bed', category: 'furniture', price: 520, rarity: 'Basic', icon: '▰', desc: 'A soft blush bed with a ruffled pillow.', gridSize: [3, 2], interaction: { kind: 'mood', label: 'Take a nap', need: 'comfort' } },
  { id: 'blush-bedroom-nightstand-lamp', name: 'Nightstand Lamp', category: 'furniture', price: 140, rarity: 'Basic', icon: '✦', desc: 'A little bedside lamp with a warm glow.', gridSize: [1, 1], interaction: { kind: 'decor' } },
  { id: 'blush-bedroom-vanity-table', name: 'Blush Vanity Table', category: 'furniture', price: 300, rarity: 'Basic', icon: '▣', desc: 'A blush dressing table with an oval mirror.', gridSize: [2, 1], interaction: { kind: 'mood', label: 'Do your makeup', need: 'hygiene' } },
  { id: 'blush-bedroom-vanity-stool', name: 'Vanity Stool', category: 'furniture', price: 95, rarity: 'Basic', icon: '▰', desc: 'A cushioned stool for the dressing table.', gridSize: [1, 1], interaction: { kind: 'mood', label: 'Sit a while', need: 'social' } },
  { id: 'blush-bedroom-chest-dresser', name: 'Blush Chest Dresser', category: 'furniture', price: 280, rarity: 'Basic', icon: '▤', desc: 'A tidy chest of drawers for folded things.', gridSize: [2, 1], interaction: { kind: 'dressup' } },
  { id: 'blush-bedroom-wardrobe-armoire', name: 'Blush Wardrobe Armoire', category: 'furniture', price: 380, rarity: 'Basic', icon: '▤', desc: 'A tall armoire for the outfits you love.', gridSize: [2, 1], interaction: { kind: 'dressup' } },
  { id: 'blush-bedroom-plush-armchair', name: 'Plush Armchair', category: 'furniture', price: 220, rarity: 'Basic', icon: '▰', desc: 'A plump blush armchair to sink into.', gridSize: [1, 1], interaction: { kind: 'mood', label: 'Sit a while', need: 'social' } },
  { id: 'blush-bedroom-arched-floor-mirror', name: 'Arched Floor Mirror', category: 'furniture', price: 190, rarity: 'Basic', icon: '▯', desc: 'A tall arched mirror on a stand.', gridSize: [1, 1], interaction: { kind: 'decor' } },
  // The bench lies three cells across along the foot of a bed, as its picture does.
  { id: 'blush-bedroom-tufted-bed-bench', name: 'Tufted Bed Bench', category: 'furniture', price: 230, rarity: 'Basic', icon: '▰', desc: 'A tufted pink bench for the end of the bed.', gridSize: [3, 1], interaction: { kind: 'mood', label: 'Sit a while', need: 'social' } },
  { id: 'blush-bedroom-potted-peony', name: 'Potted Peony', category: 'furniture', price: 170, rarity: 'Basic', icon: '✿', desc: 'A pot of soft pink peonies on a little stand.', gridSize: [1, 1], interaction: { kind: 'decor' } },
  { id: 'blush-bedroom-wall-sconce', name: 'Blush Wall Sconce', category: 'furniture', price: 180, rarity: 'Basic', icon: '▤', desc: 'A blush wall light with a pleated shade.', wallMounted: true, wallSize: [1, 1], interaction: { kind: 'decor' } },
  { id: 'blush-bedroom-framed-bow-art', name: 'Framed Pastel Bow Art', category: 'furniture', price: 210, rarity: 'Basic', icon: '▣', desc: 'A pink bow in a pastel wooden frame.', wallMounted: true, wallSize: [2, 2], interaction: { kind: 'decor' } },
  // Its name reads as a bookshelf, so it offers both reading for fun and Writing.
  { id: 'blush-bedroom-floating-book-shelf', name: 'Floating Pastel Book Shelf', category: 'furniture', price: 200, rarity: 'Basic', icon: '▤', desc: 'A floating shelf of pastel books and a trailing plant.', wallMounted: true, wallSize: [2, 1] },
  ...LEVEL_FIVE_SHOP_ITEMS,
  ...FURNITURE_BATCH_SHOP_ITEMS,
  ...THEME_FURNITURE_SHOP_ITEMS,
];
// Cabin starter furniture: a worn set every new home begins with, plus the
// clean versions each piece can be restored into.
const SHOP_RUSTIC_FURNITURE_ITEMS = [
  { id: 'cabin-bed-broken', name: 'Broken Bed', category: 'furniture', price: 0, rarity: 'Basic', icon: '▰', desc: 'A well-loved cabin bed with a torn quilt. Restore it for 50 coins.', starterOnly: true },
  { id: 'cabin-bookshelf-dusty', name: 'Dusty Bookcase', category: 'furniture', price: 0, rarity: 'Basic', icon: '▤', desc: 'A weathered old bookcase. Restore it for 50 coins.', starterOnly: true },
  { id: 'cabin-oven-rusty', name: 'Broken Oven', category: 'furniture', price: 0, rarity: 'Basic', icon: '♨', desc: 'A dented old oven. Restore it for 50 coins.', starterOnly: true },
  { id: 'cabin-fridge-rusty', name: 'Rusty Fridge', category: 'furniture', price: 0, rarity: 'Basic', icon: '▤', desc: 'A rust-streaked old fridge. Restore it for 50 coins.', starterOnly: true },
  { id: 'cabin-bed-restored', name: 'Restored Bed', category: 'furniture', price: 0, rarity: 'Basic', icon: '▰', desc: 'A freshly restored bed with a mended quilt.', shopHidden: true },
  { id: 'cabin-bookshelf-restored', name: 'Restored Bookcase', category: 'furniture', price: 0, rarity: 'Basic', icon: '▤', desc: 'A freshly restored bookcase, bright and tidy.', shopHidden: true },
  { id: 'cabin-oven-restored', name: 'Restored Oven', category: 'furniture', price: 0, rarity: 'Basic', icon: '♨', desc: 'A freshly restored oven, gleaming and ready.', shopHidden: true },
  { id: 'cabin-fridge-restored', name: 'Restored Fridge', category: 'furniture', price: 0, rarity: 'Basic', icon: '▤', desc: 'A freshly restored fridge, ready to fill.', shopHidden: true },
];
const SHOP_ADDITIONAL_HOBBY_ITEMS = [
  { id: 'hobby-treadmill-pink', name: 'Heartbeat Treadmill', category: 'hobby', price: 320, rarity: 'Basic', icon: '♡', desc: 'Get moving and build your fitness skill.', skillId: 'fitness', skillName: 'Fitness', energyCost: 12, xp: 15 },
  { id: 'hobby-treadmill-lavender', name: 'Lavender Treadmill', category: 'hobby', price: 340, rarity: 'Basic', icon: '◆', desc: 'A pretty treadmill for an energizing workout.', skillId: 'fitness', skillName: 'Fitness', energyCost: 12, xp: 15 },
  { id: 'hobby-treadmill-woodland', name: 'Woodland Treadmill', category: 'hobby', price: 330, rarity: 'Basic', icon: '◆', desc: 'A sturdy wooden treadmill for daily training.', skillId: 'fitness', skillName: 'Fitness', energyCost: 12, xp: 15 },
  { id: 'hobby-easel-pink', name: 'Heart Canvas Easel', category: 'hobby', price: 250, rarity: 'Basic', icon: '✎', desc: 'Paint a little happiness on a heart-decorated easel.', skillId: 'painting', skillName: 'Painting', energyCost: 12, xp: 15 },
  { id: 'hobby-easel-lavender', name: 'Moonlight Easel', category: 'hobby', price: 270, rarity: 'Basic', icon: '✎', desc: 'Create something dreamy at a lavender canvas easel.', skillId: 'painting', skillName: 'Painting', energyCost: 12, xp: 15 },
  { id: 'hobby-easel-woodland', name: 'Woodland Easel', category: 'hobby', price: 260, rarity: 'Basic', icon: '✎', desc: 'Paint a peaceful landscape at a forest-green easel.', skillId: 'painting', skillName: 'Painting', energyCost: 12, xp: 15 },
  { id: 'hobby-tv-pink', name: 'Peony Television', category: 'hobby', price: 190, rarity: 'Basic', icon: '▣', desc: 'A rosy television and matching media stand.', skillId: 'cooking', skillName: 'Cooking', energyCost: 12, xp: 15 },
  { id: 'hobby-tv-lavender', name: 'Lavender Television', category: 'hobby', price: 195, rarity: 'Basic', icon: '▣', desc: 'A lavender television for cozy evenings.', skillId: 'cooking', skillName: 'Cooking', energyCost: 12, xp: 15 },
  { id: 'hobby-tv-blue', name: 'Sky Blue Television', category: 'hobby', price: 185, rarity: 'Basic', icon: '▣', desc: 'A cool blue television and matching stand.', skillId: 'cooking', skillName: 'Cooking', energyCost: 12, xp: 15 },
  { id: 'hobby-computer-beige', name: 'Classic Computer Desk', category: 'hobby', price: 280, rarity: 'Basic', icon: '▤', desc: 'A classic desktop computer for study and research.', skillId: 'writing', skillName: 'Writing', energyCost: 12, xp: 15 },
  { id: 'hobby-computer-black', name: 'Studio Computer Workstation', category: 'hobby', price: 330, rarity: 'Basic', icon: '▤', desc: 'A powerful workstation for creative projects.', skillId: 'writing', skillName: 'Writing', energyCost: 12, xp: 15 },
  { id: 'hobby-computer-pink', name: 'Rose Computer Desk', category: 'hobby', price: 300, rarity: 'Basic', icon: '▤', desc: 'A pink desktop computer with a tidy work desk.', skillId: 'writing', skillName: 'Writing', energyCost: 12, xp: 15 },
  { id: 'hobby-computer-blue', name: 'Blue Computer Desk', category: 'hobby', price: 300, rarity: 'Basic', icon: '▤', desc: 'A blue desktop computer for focused work.', skillId: 'writing', skillName: 'Writing', energyCost: 12, xp: 15 },
  { id: 'hobby-drafting-table-pink', name: 'Rose Drafting Table', category: 'hobby', price: 270, rarity: 'Basic', icon: '✎', desc: 'A slanted drafting table for sketches and designs.', skillId: 'sketching', skillName: 'Drawing', energyCost: 12, xp: 15 },
  { id: 'hobby-drafting-table-blue', name: 'Sky Drafting Table', category: 'hobby', price: 270, rarity: 'Basic', icon: '✎', desc: 'A blue drafting table for detailed drawings.', skillId: 'sketching', skillName: 'Drawing', energyCost: 12, xp: 15 },
  { id: 'hobby-full-length-mirror', name: 'Full-Length Mirror', category: 'hobby', price: 180, rarity: 'Basic', icon: '▯', desc: 'A tall mirror for checking your form and rehearsing.', skillId: 'fitness', skillName: 'Fitness', energyCost: 12, xp: 15 },
  { id: 'hobby-tv-console', name: 'Television Console', category: 'hobby', price: 250, rarity: 'Basic', icon: '▣', desc: 'A flat-screen television with a roomy media console.', skillId: 'cooking', skillName: 'Cooking', energyCost: 12, xp: 15 },
  { id: 'hobby-guitar-electric', name: 'Purple Electric Guitar', category: 'hobby', price: 250, rarity: 'Basic', icon: '♫', desc: 'A bright electric guitar for practicing your sound.', skillId: 'musicality', skillName: 'Musicality', energyCost: 12, xp: 15 },
  { id: 'hobby-boombox', name: 'Basic Boombox', category: 'hobby', price: 150, rarity: 'Basic', icon: '♫', desc: 'Turn on a favorite song and get moving.', skillId: 'dancing', skillName: 'Dancing', energyCost: 12, xp: 15 },
  { id: 'hobby-sheet-music-stand', name: 'Sheet Music Stand', category: 'hobby', price: 110, rarity: 'Basic', icon: '♫', desc: 'Keep sheet music in view while you practice.', skillId: 'musicality', skillName: 'Musicality', energyCost: 12, xp: 15 },
  { id: 'hobby-green-screen', name: 'Green Screen Studio', category: 'hobby', price: 350, rarity: 'Basic', icon: '▧', desc: 'A portable green screen for filming performances.', skillId: 'singing', skillName: 'Singing', energyCost: 12, xp: 15 },
  { id: 'hobby-video-camera', name: 'Video Camera', category: 'hobby', price: 300, rarity: 'Basic', icon: '◉', desc: 'A tripod-mounted camera for recording auditions and videos.', skillId: 'charisma', skillName: 'Charisma', energyCost: 12, xp: 15 },
  { id: 'hobby-mannequin-classic', name: 'Classic Mannequin', category: 'hobby', price: 190, rarity: 'Basic', icon: '♙', desc: 'A classic mannequin for fitting and adjusting new designs.', skillId: 'sewing', skillName: 'Sewing', energyCost: 12, xp: 15 },
  { id: 'hobby-mannequin-wire', name: 'Wire Mannequin', category: 'hobby', price: 210, rarity: 'Basic', icon: '♙', desc: 'A wire mannequin for shaping and pinning garments.', skillId: 'sewing', skillName: 'Sewing', energyCost: 12, xp: 15 },
  { id: 'hobby-mannequin-pink', name: 'Rose Mannequin', category: 'hobby', price: 220, rarity: 'Basic', icon: '♙', desc: 'A rose-pink mannequin for showcasing a new outfit.', skillId: 'sewing', skillName: 'Sewing', energyCost: 12, xp: 15 },
];
// The career and scene backgrounds are gone: their art was retired with the
// light re-draw, so the shop no longer sells or prizes any.
const CLOTHING_FULL_FRAME_IDS = [
  'cloth-chef-outfit', 'cloth-ombre-dress',
  'cloth-cream-dress', 'cloth-vintage-ruffle-dress', 'cloth-white-lace-undershirt',
  'cloth-purple-dress', 'cloth-pink-heels', 'cloth-orange-sunnies', 'cloth-green-ballet-shoes',
  // The level 3 outfits are on the avatar frame too, so each one is drawn whole
  // rather than into a box on the body.
  'cloth-hydrangea-ballgown', 'cloth-peony-ballgown',
  'cloth-eighties-prom-dress', 'cloth-nineties-slip-dress',
  'cloth-y2k-party-dress', 'cloth-2010s-party-dress',
  'cloth-seventies-disco-outfit',
  'cloth-butterfly-garden-gown', 'cloth-dragonfly-pond-gown',
  'cloth-ladybug-picnic-dress', 'cloth-iridescent-beetle-gown',
  'cloth-spiderweb-gown', 'cloth-red-cape-costume',
  'cloth-sparkling-blue-ballgown', 'cloth-mermaid-lagoon-gown',
  'cloth-golden-rose-ballgown', 'cloth-renaissance-rose-gown',
  'cloth-polynesian-island-outfit', 'cloth-parisian-chic-outfit',
  'cloth-chinese-silk-outfit', 'cloth-japanese-kimono-outfit',
  'cloth-african-print-outfit', 'cloth-sci-fi-space-outfit',
  'cloth-romantic-ruffle-dress', 'cloth-historical-court-gown',
  'cloth-detective-trench-outfit',
  // The casual tops and jackets are on the avatar frame too, so each is drawn
  // whole rather than into a box on the body.
  'cloth-pastel-ribbed-tank', 'cloth-buttercream-babydoll-blouse',
  'cloth-sage-striped-baby-tee', 'cloth-lavender-off-shoulder-knit',
  'cloth-berry-zip-hoodie', 'cloth-sweet-heart-tee',
  'cloth-cloud-sky-hoodie', 'cloth-cacao-raglan-hoodie',
  'cloth-cropped-denim-jacket', 'cloth-charcoal-moto-jacket',
  'cloth-blush-fluffy-cardigan', 'cloth-plaid-flannel-shacket',
  'cloth-jeans-dark', 'cloth-jeans-light', 'cloth-jeans-black', 'cloth-jeans-low',
  'cloth-tshirt-pink', 'cloth-tshirt-strawberry', 'cloth-tshirt-blue',
  'cloth-basic-tee-black', 'cloth-basic-tee-dark-blue', 'cloth-basic-tee-white',
  'cloth-sneakers-blue', 'cloth-sneakers-pink', 'cloth-sneakers-purple',
  'card1-mushroom-bag', 'card1-mushroom-overalls',
  'card1-mushroom-hair-hat', 'card1-mushroom-hair', 'card1-mushroom-shoes',
  'card2-froggy-hair-hat', 'card2-froggy-hair', 'card2-froggy-shirt', 'card2-froggy-jacket',
  'card2-froggy-pants', 'card2-froggy-boots', 'card2-froggy-bag',
  'card6-butterfly-dress', 'card6-butterfly-bag', 'card6-butterfly-boots',
  'card6-butterfly-hair', 'card6-butterfly-earrings',
  'card3-bee-hair', 'card3-bee-jumper', 'card3-bee-stockings', 'card3-bee-skirt',
  'card4-pumpkin-gardener-hair-hat', 'card4-pumpkin-gardener-hair-no-hat',
  'card4-pumpkin-gardener-dress', 'card4-pumpkin-gardener-boots', 'card4-pumpkin-gardener-gloves',
  'card5-scarecrow-hair', 'card5-scarecrow-hair-no-hat', 'card5-scarecrow-jacket', 'card5-scarecrow-pants',
  'card5-scarecrow-scarf', 'card5-scarecrow-bag', 'card5-scarecrow-boots',
  'card6-garden-hair', 'card6-gardening-hair-hat', 'card6-gardening-hair-no-hat',
  'card6-garden-dress', 'card6-gardening-gloves',
  'card6-pumpkin-gardener-boots',
  'amethyst-dress', 'amethyst-hair',
  'cloth-popstar-bodysuit', 'cloth-popstar-boots', 'hair-popstar',
  // The new salon, formal dress and shoes-and-accessories pieces are all
  // drawn on the full avatar frame too.
  'cloth-emerald-dress', 'cloth-water-outfit-dress', 'cloth-beauty-dress',
  'cloth-ladybug-dress', 'cloth-beauty-heels', 'cloth-ladybug-shoes',
  'accessory-ice-crown', 'accessory-ladybug-choker', 'accessory-rose-silk-headband',
  'cloth-frilly-tank', 'cloth-green-hoodie', 'cloth-pink-hoodie',
  'cloth-striped-green-tee',
  'cloth-cute-blouse', 'cloth-casual-bloomers', 'cloth-cute-jeans',
  'cloth-ruffle-skirt', 'cloth-track-pants', 'cloth-ruffle-pants',
  'cloth-bow-skirt', 'cloth-gingham-shorts', 'cloth-plaid-skirt',
  'cloth-seventies-dress', 'cloth-seventies-sandals', 'accessory-seventies-headband',
  'cloth-ice-outfit-shoes', 'accessory-beetle-bracelet', 'accessory-black-leather-purse',
];
// Capped hairstyles are sold as one item that hands over the cap-free style
// too. In the wardrobe the two styles share a single tile that flips between
// them, so the extra id is never listed a second time.
const HAIR_SWAP_PAIRS = {
  'card1-mushroom-hair-hat': 'card1-mushroom-hair',
  'card2-froggy-hair-hat': 'card2-froggy-hair',
  'card4-pumpkin-gardener-hair-hat': 'card4-pumpkin-gardener-hair-no-hat',
  'card5-scarecrow-hair': 'card5-scarecrow-hair-no-hat',
  'card6-gardening-hair-hat': 'card6-gardening-hair-no-hat',
};
const HAIR_SWAP_EXTRAS = Object.fromEntries(Object.entries(HAIR_SWAP_PAIRS)
  .map(([cappedId, hairId]) => [hairId, cappedId]));
// The avatar is painted layer by layer onto one full-canvas picture. Two reference
// masks mark the skin that must show through those layers, painted over that same
// picture: the arm with the hand at the hip, and the chin under the hair. Only
// their shape is read, so neither is ever drawn.
// Cut art is filed under its crop name, not the name of the sheet it was cut
// from, so these are the two ids in ASSET_CROPS.
const AVATAR_ARM_MASK = 'avatar-arm-mask';
const AVATAR_FACE_MASK = 'avatar-face-mask';
// A sleeve ends at the wrist, the narrow point where the hand comes out of it.
// With sleeves on, the clothes are only cut below that line, so the cuff stays
// over the arm and the hand comes through. The line runs the whole width of the
// frame: the mask's own shape says where the skin is, so nothing of the mask is
// boxed in — a narrower box would leave the parts outside it painted over with
// cloth, which is what shows up as a sliver of the garment inside the hole.
// A sleeveless piece has nothing over the arm, so its whole mask is cut.
const AVATAR_SLEEVE_LINE = 0.445;
// Every piece whose sleeves reach down to the hand, so its cut stops above them.
const SLEEVED_CLOTHING_IDS = [
  'cloth-sweater', 'rare-coat', 'rare-robe', 'rare-dress',
  'cloth-peach-gingham-dress', 'cloth-cream-dress', 'cloth-vintage-ruffle-dress',
  'cloth-chef-outfit', 'card1-mushroom-overalls',
  'cloth-tshirt-pink', 'cloth-tshirt-strawberry', 'cloth-tshirt-blue',
  'cloth-basic-tee-black', 'cloth-basic-tee-dark-blue', 'cloth-basic-tee-white',
  'cloth-buttercream-babydoll-blouse', 'cloth-sage-striped-baby-tee',
  'cloth-lavender-off-shoulder-knit', 'cloth-berry-zip-hoodie', 'cloth-sweet-heart-tee',
  'cloth-cloud-sky-hoodie', 'cloth-cacao-raglan-hoodie', 'cloth-cropped-denim-jacket',
  'cloth-charcoal-moto-jacket', 'cloth-blush-fluffy-cardigan', 'cloth-plaid-flannel-shacket',
  'cloth-white-lace-undershirt', 'cloth-purple-dress',
  // Every level 3 outfit covers the hand that rests at the hip.
  'cloth-hydrangea-ballgown', 'cloth-peony-ballgown', 'cloth-eighties-prom-dress',
  'cloth-nineties-slip-dress', 'cloth-y2k-party-dress', 'cloth-2010s-party-dress',
  'cloth-seventies-disco-outfit', 'cloth-butterfly-garden-gown',
  'cloth-dragonfly-pond-gown', 'cloth-ladybug-picnic-dress',
  'cloth-iridescent-beetle-gown', 'cloth-spiderweb-gown', 'cloth-red-cape-costume',
  'cloth-sparkling-blue-ballgown', 'cloth-mermaid-lagoon-gown',
  'cloth-golden-rose-ballgown', 'cloth-renaissance-rose-gown',
  'cloth-polynesian-island-outfit', 'cloth-parisian-chic-outfit',
  'cloth-chinese-silk-outfit', 'cloth-japanese-kimono-outfit',
  'cloth-african-print-outfit', 'cloth-sci-fi-space-outfit',
  'cloth-romantic-ruffle-dress', 'cloth-historical-court-gown',
  'cloth-detective-trench-outfit', 'card2-froggy-shirt', 'card3-bee-jumper',
  'card4-pumpkin-gardener-dress', 'card5-scarecrow-jacket',
  // The new casual hoodies and tee cover the arm; the frilly tank is sleeveless.
  'cloth-green-hoodie', 'cloth-pink-hoodie', 'cloth-striped-green-tee',
  'cloth-cute-blouse', 'cloth-seventies-dress',
];
// The first dress up after signing up offers three ponytail shapes, each with
// its own colour picker, so the twelve basic ponytails share one list here and
// one set of ids: hair-pony-<colour>-<shape>.
const STARTER_HAIR_STYLES = [
  { id: 'full', name: 'Full Fringe' },
  { id: 'side', name: 'Side Fringe' },
  { id: 'none', name: 'No Fringe' },
];
const STARTER_HAIR_COLOURS = [
  { id: 'black', name: 'Black', swatch: '#241b18' },
  { id: 'brown', name: 'Brown', swatch: '#6a4128' },
  { id: 'blonde', name: 'Blonde', swatch: '#d3b378' },
  { id: 'red', name: 'Red', swatch: '#8c3a24' },
];
const starterHairId = (styleId, colourId) => 'hair-pony-' + colourId + '-' + styleId;
// The twelve basic ponytails are three products, one per shape, and each one
// picks its colour the way the jeans and the tees do: the first colour carries
// the shop card and the other three are reached through its picker. Sign-up still
// lists all twelve, so a colour that is not picked can be bought afterwards.
const STARTER_HAIR_ITEMS = STARTER_HAIR_STYLES.flatMap((style) => {
  const ids = STARTER_HAIR_COLOURS.map((colour) => starterHairId(style.id, colour.id));
  return STARTER_HAIR_COLOURS.map((colour, index) => {
    const item = {
      id: ids[index],
      name: 'Basic Ponytail ' + style.name + (index ? ' (' + colour.name + ')' : ''),
      category: 'hair',
      price: 60,
      rarity: 'Basic',
      icon: '〰',
      desc: 'A simple ponytail with a ' + style.name.toLowerCase() + ', in ' + colour.name.toLowerCase() + '.',
      starterStyle: style.id,
      starterColour: colour.id,
    };
    if (index === 0) {
      item.variantsLabel = 'colour';
      item.variants = ids.map((id, colourIndex) => [id, STARTER_HAIR_COLOURS[colourIndex].name]);
      item.desc = 'A simple ponytail with a ' + style.name.toLowerCase() +
        '. Choose black, brown, blonde or red.';
    } else {
      item.shopHidden = true;
    }
    return item;
  });
});
const SHOP_BASE_ITEMS = BASIC_FURNITURE_ITEMS.concat(SHOP_ADDITIONAL_FURNITURE_ITEMS, SHOP_RUSTIC_FURNITURE_ITEMS, [
  { id: 'hair-black-bob', name: 'Black Bob', category: 'hair', price: 80, rarity: 'Basic', icon: '♧', desc: 'A sleek dark bob with soft, layered bangs.' },
  { id: 'hair-black-pixie', name: 'Black Pixie Cut', category: 'hair', price: 85, rarity: 'Basic', icon: '✦', desc: 'A short, tousled dark pixie cut.' },
  { id: 'hair-brown-curls', name: 'Brown Curls', category: 'hair', price: 95, rarity: 'Basic', icon: '〰', desc: 'Long, bouncy curls in warm brown.' },
  { id: 'hair-natural-red', name: 'Natural Red Waves', category: 'hair', price: 100, rarity: 'Basic', icon: '〰', desc: 'Soft, flowing waves in a natural red shade.' },
  { id: 'hair-side-fringe-ponytail', name: 'Side Fringe Ponytail', category: 'hair', price: 90, rarity: 'Basic', icon: '♧', desc: 'A warm ponytail with a sweeping side fringe.' },
  { id: 'hair-braided-updo', name: 'Braided Updo', category: 'hair', price: 110, rarity: 'Basic', icon: '✦', desc: 'A graceful braided updo with loose tendrils.' },
  { id: 'hair-half-updo', name: 'Half Updo 1', category: 'hair', price: 100, rarity: 'Basic', icon: '✦', desc: 'A soft half-up style with loose face-framing waves.' },
  { id: 'hair-cornrow-updo', name: 'Cornrow Updo', category: 'hair', price: 120, rarity: 'Level 2', icon: '✧', desc: 'Cornrows gathered into a sculpted updo.' },
  // The twelve sign-up ponytails, in the same order the picker lists them.
  ...STARTER_HAIR_ITEMS,
  { id: 'makeup-blush', name: 'Rosy Cheek Blush', category: 'makeup', price: 50, rarity: 'Basic', icon: '♡', desc: 'A soft, natural rosy glow.' },

  { id: 'makeup-freckles', name: 'Starry Freckles', category: 'makeup', price: 65, rarity: 'Basic', icon: '✦', desc: 'Tiny stars scattered across your cheeks.' },
  { id: 'makeup-gloss', name: 'Peach Lip Gloss', category: 'makeup', price: 70, rarity: 'Basic', icon: '✧', desc: 'A sweet peachy finishing touch.' },
  { id: 'pet-cat', name: 'Black Cat', category: 'pets', price: 700, rarity: 'Basic', icon: '♡', desc: 'A curious new friend to curl up beside you.' },
  { id: 'pet-cat-brown', name: 'Brown Tabby Cat', category: 'pets', price: 700, rarity: 'Basic', icon: '♡', desc: 'A curious new friend to curl up beside you.' },
  { id: 'pet-cat-white', name: 'White Cat', category: 'pets', price: 700, rarity: 'Basic', icon: '♡', desc: 'A curious new friend to curl up beside you.' },
  { id: 'pet-dog', name: 'Golden Retriever', category: 'pets', price: 700, rarity: 'Basic', icon: '♡', desc: 'A loyal companion who loves every day.' },
  { id: 'pet-dog-sausage', name: 'Black Sausage Dog', category: 'pets', price: 700, rarity: 'Basic', icon: '♡', desc: 'A loyal companion who loves every day.' },
  { id: 'pet-dog-maltese', name: 'White Maltese Dog', category: 'pets', price: 700, rarity: 'Basic', icon: '♡', desc: 'A loyal companion who loves every day.' },
  { id: 'pet-decor-tree-classic', name: 'Classic Cat Tree', category: 'pets', price: 300, rarity: 'Basic', icon: '♧', desc: 'A multi-level climbing tree with cozy perches and dangling toys.' },
  // The mauve bed was priced like the pink and blue beds but never listed. It is
  // one card in two sizes, and the large size stays behind the picker.
  { id: 'pet-decor-bed-classic', name: 'Mauve Pet Bed', category: 'pets', price: 125, rarity: 'Basic', icon: '▱', desc: 'A soft round bed for a well-rested pet. Choose small or large.', variantsLabel: 'size', variants: [['pet-decor-bed-classic', 'Small'], ['pet-decor-bed-classic-large', 'Large']] },
  { id: 'pet-decor-bed-classic-large', name: 'Large Mauve Pet Bed', category: 'pets', price: 185, rarity: 'Basic', icon: '▱', desc: 'A big soft mauve bed for large dogs.', shopHidden: true },
  { id: 'pet-decor-feeder-classic', name: 'Wooden Pet Feeding Station', category: 'pets', price: 95, rarity: 'Basic', icon: '▤', desc: 'A sturdy stand with food and water bowls.' },
  { id: 'pet-decor-tree-pink', name: 'Pink Cat Tree', category: 'pets', price: 300, rarity: 'Basic', icon: '♧', desc: 'A rosy multi-level climbing tree with cozy perches.' },
  { id: 'pet-decor-bed-pink', name: 'Pink Pet Bed', category: 'pets', price: 110, rarity: 'Basic', icon: '▱', desc: 'A soft round bed for a well-rested pet. Choose small or large.', variantsLabel: 'size', variants: [['pet-decor-bed-pink', 'Small'], ['pet-decor-bed-pink-large', 'Large']] },
  { id: 'pet-decor-bed-pink-large', name: 'Large Pink Pet Bed', category: 'pets', price: 185, rarity: 'Basic', icon: '▱', desc: 'A big soft pink bed for large dogs.', shopHidden: true },
  { id: 'pet-decor-feeder-pink', name: 'Pink Pet Feeding Station', category: 'pets', price: 95, rarity: 'Basic', icon: '▤', desc: 'A rosy stand with food and water bowls.' },
  { id: 'pet-decor-tree-blue', name: 'Blue Cat Tree', category: 'pets', price: 300, rarity: 'Basic', icon: '♧', desc: 'A cool blue multi-level climbing tree with cozy perches.' },
  { id: 'pet-decor-bed-blue', name: 'Blue Pet Bed', category: 'pets', price: 110, rarity: 'Basic', icon: '▱', desc: 'A soft blue round bed for a well-rested pet. Choose small or large.', variantsLabel: 'size', variants: [['pet-decor-bed-blue', 'Small'], ['pet-decor-bed-blue-large', 'Large']] },
  { id: 'pet-decor-bed-blue-large', name: 'Large Blue Pet Bed', category: 'pets', price: 185, rarity: 'Basic', icon: '▱', desc: 'A big soft blue bed for large dogs.', shopHidden: true },
  { id: 'pet-decor-feeder-blue', name: 'Blue Pet Feeding Station', category: 'pets', price: 95, rarity: 'Basic', icon: '▤', desc: 'A blue stand with food and water bowls.' },
  { id: 'pet-decor-tower-blue', name: 'Blue Cat Tower', category: 'pets', price: 275, rarity: 'Basic', icon: '♧', desc: 'A tall tower with a hideaway, perches, and a dangling toy.' },
  { id: 'pet-decor-tower-green', name: 'Green Cat Tower', category: 'pets', price: 275, rarity: 'Basic', icon: '♧', desc: 'A leafy tower with a hideaway, perches, and a dangling toy.' },
  { id: 'pet-fish-tank-classic', name: 'Fish Tank', category: 'pets', price: 400, rarity: 'Basic', icon: '▣', desc: 'A gently bubbling aquarium with tropical fish and water plants. Choose a cabinet finish.', variantsLabel: 'cabinet', variants: [['pet-fish-tank-classic', 'Classic Wood'], ['pet-fish-tank-modern-black', 'Modern Black'], ['pet-fish-tank-scandi-white', 'Scandi White']] },
  { id: 'pet-fish-tank-modern-black', name: 'Fish Tank (Modern Black)', category: 'pets', price: 400, rarity: 'Basic', icon: '▣', desc: 'A gently bubbling aquarium with tropical fish and water plants in a modern black cabinet.', shopHidden: true },
  { id: 'pet-fish-tank-scandi-white', name: 'Fish Tank (Scandi White)', category: 'pets', price: 400, rarity: 'Basic', icon: '▣', desc: 'A gently bubbling aquarium with tropical fish and water plants in a scandi white cabinet.', shopHidden: true },
]).concat(SHOP_HOBBY_ITEMS, SHOP_ADDITIONAL_HOBBY_ITEMS, SHOP_CLOTHING_ITEMS);

// Each basic hairstyle is sold once, in its own colour. The extra tinted
// colourways that used to hang off these tiles are retired below, so a save
// that owns one simply falls back to the base style.
const SHOP_RARE_ITEMS = [
  { id: 'rare-makeup', name: 'Celestial Makeup Set', category: 'makeup', price: 220, rarity: 'Unique', icon: '✧', desc: 'A glimmering eye and cheek palette.' },
  { id: 'rare-lip', name: 'Berry Glow Lip Tint', category: 'makeup', price: 165, rarity: 'Rare', icon: '♡', desc: 'A deeper rosy tint for special occasions.' },
  { id: 'rare-earrings', name: 'Moonstone Earrings', category: 'makeup', price: 180, rarity: 'Rare', icon: '✦', desc: 'Tiny moonstones that catch the light.' },
  { id: 'rare-headband', name: 'Crystal Blossom Headband', category: 'hair', price: 175, rarity: 'Rare', icon: '❀', desc: 'A delicate floral accessory for your hair.' },
  { id: 'rarefind-clock-bear', name: 'Bear Clock', category: 'furniture', price: 200, rarity: 'Rare', icon: '◷', desc: 'A sweet bear-themed clock for the wall.' },
  { id: 'rarefind-clock-celestial', name: 'Celestial Clock', category: 'furniture', price: 225, rarity: 'Rare', icon: '◷', desc: 'Keep time beneath a starry night sky.' },
  { id: 'rarefind-clock-strawberry', name: 'Strawberry Cream Clock', category: 'furniture', price: 210, rarity: 'Rare', icon: '◷', desc: 'A berry-sweet clock with cream accents.' },
  { id: 'rarefind-bed-celestial', name: 'Celestial Bed', category: 'furniture', price: 1400, rarity: 'Rare', icon: '▱', desc: 'Drift off beneath moons and shimmering stars.' },
  { id: 'rarefind-bed-strawberry', name: 'Strawberry Bed', category: 'furniture', price: 1200, rarity: 'Rare', icon: '▱', desc: 'A rosy bed decorated with sweet strawberries.' },
  { id: 'rarefind-bed-teddy', name: 'Teddy Bear Bed', category: 'furniture', price: 1200, rarity: 'Rare', icon: '▱', desc: 'A cuddly bed with teddy-bear details.' },
  { id: 'rarefind-bed-vintage-strawberry', name: 'Vintage Strawberry Bed', category: 'furniture', price: 1400, rarity: 'Rare', icon: '▱', desc: 'A vintage wooden bed with berry-red trim.' },
  { id: 'rarefind-sofa-strawberry', name: 'Strawberry Sofa', category: 'furniture', price: 900, rarity: 'Rare', icon: '▰', desc: 'A rosy sofa topped with strawberry cushions.' },
  { id: 'rarefind-sofa-bear', name: 'Teddy Bear Sofa', category: 'furniture', price: 900, rarity: 'Rare', icon: '▰', desc: 'A cozy sofa with soft teddy-bear details.' },
  { id: 'rarefind-sofa-mermaid', name: 'Mermaid Sofa', category: 'furniture', price: 900, rarity: 'Rare', icon: '▰', desc: 'A shell-shaped seat from a magical lagoon.' },
  { id: 'rarefind-armchair-mermaid', name: 'Mermaid Shell Chair', category: 'furniture', price: 650, rarity: 'Rare', icon: '▣', desc: 'A shell-backed chair with a dreamy finish.' },
  { id: 'rarefind-dresser-mermaid', name: 'Mermaid Dresser', category: 'furniture', price: 750, rarity: 'Rare', icon: '▤', desc: 'A sea-inspired dresser with coral and shells.' },
];
// Approved shop copy. A listed piece takes that name and description; anything
// the sheet does not mention keeps the words it already has.
function applyFurnitureShopText(item) {
  if (!item || !item.id || typeof FURNITURE_SHOP_TEXT === 'undefined') return;
  const text = FURNITURE_SHOP_TEXT[item.id];
  if (!text) return;
  item.name = text.name;
  item.description = text.description;
  if (Object.prototype.hasOwnProperty.call(item, 'desc')) item.desc = text.description;
}
SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS).forEach(applyFurnitureShopText);
if (typeof FURNITURE_BATCHES !== 'undefined') FURNITURE_BATCHES.forEach(applyFurnitureShopText);
const ROOM_DEFAULT_WALL_ID = 'wall-default';
const ROOM_DEFAULT_FLOOR_ID = 'floor-default';
// Wall and floor coverings. The woodland pair is the default, owned from the
// first load and never sold; every other theme is bought in the Walls & Floors
// shop tab or in Decorate. The garden balcony pair is also the card 1 prize.
const ROOM_WALL_ITEMS = [
  { id: 'wall-default', name: 'Woodland Wall', category: 'wall', price: 0, rarity: 'Basic', icon: '▤', desc: 'Rustic wooden cabin walls with a rich woodland grain.', shopHidden: true },
  { id: 'wall-blush-bedroom', name: 'Blush Bedroom Wall', category: 'wall', price: 340, rarity: 'Basic', icon: '▤', desc: 'Soft pink bedroom walls with a gentle painted finish.' },
  { id: 'wall-cottage-garden', name: 'Cottage Garden Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Charming cottage walls with a garden border.' },
  { id: 'wall-castle-bedroom', name: 'Castle Bedroom Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Stone castle walls for a royal bedchamber.' },
  { id: 'wall-sky-gingham', name: 'Sky Gingham Wall', category: 'wall', price: 300, rarity: 'Basic', icon: '▤', desc: 'Pale blue gingham walls with a fresh country feel.' },
  { id: 'wall-lavender-diamond', name: 'Lavender Diamond Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Lilac walls patterned with delicate diamonds.' },
  { id: 'wall-vet-clinic', name: 'Vet Clinic Wall', category: 'wall', price: 300, rarity: 'Basic', icon: '▤', desc: 'Clean clinic walls with a friendly animal touch.' },
  { id: 'wall-cozy-bakery-brick', name: 'Cozy Bakery Brick Wall', category: 'wall', price: 300, rarity: 'Basic', icon: '▤', desc: 'Warm brick walls for a cosy bakery corner.' },
  { id: 'wall-ice-palace', name: 'Ice Palace Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Glistening ice walls in pale frozen blue.' },
  { id: 'wall-cloud-palace', name: 'Cloud Palace Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Soft cloud-painted walls fit for a daydream.' },
  { id: 'wall-starry-celestial', name: 'Starry Celestial Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Deep twilight walls dusted with stars.' },
  { id: 'wall-botanical-sage', name: 'Botanical Sage Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Sage green walls with pressed botanical prints.' },
  { id: 'wall-vintage-florals', name: 'Vintage Florals Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Faded floral wallpaper with a vintage charm.' },
  { id: 'wall-flower-shop', name: 'Flower Shop Wall', category: 'wall', price: 300, rarity: 'Basic', icon: '▤', desc: 'Fresh florist walls with leafy decoration.' },
  { id: 'wall-strawberry-cream-tile', name: 'Strawberry Cream Tile Wall', category: 'wall', price: 300, rarity: 'Basic', icon: '▤', desc: 'Cream walls with sweet strawberry tiles.' },
  { id: 'wall-80s-theme', name: '80s Theme Wall', category: 'wall', price: 340, rarity: 'Basic', icon: '▤', desc: 'Bright neon 80s walls with bold geometric stripes.' },
  { id: 'wall-coastal-shiplap', name: 'Coastal Shiplap Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Whitewashed shiplap walls with a breezy seaside feel.' },
  { id: 'wall-90s-theme', name: '90s Theme Wall', category: 'wall', price: 340, rarity: 'Basic', icon: '▤', desc: 'Playful 90s walls splashed with bright colour.' },
  { id: 'wall-vintage-rose-parlor', name: 'Vintage Rose Parlor Wall', category: 'wall', price: 360, rarity: 'Rare', icon: '▤', desc: 'Rose-patterned parlor walls with antique trim.' },
  { id: 'wall-2000s-theme', name: '2000s Theme Wall', category: 'wall', price: 340, rarity: 'Basic', icon: '▤', desc: 'Y2K walls with glossy pop accents.' },
  { id: 'wall-2010s-theme', name: '2010s Theme Wall', category: 'wall', price: 340, rarity: 'Basic', icon: '▤', desc: 'Modern 2010s walls with clean graphic lines.' },
  { id: 'wall-modern-minimalist-loft', name: 'Modern Minimalist Loft Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Sleek neutral loft walls with exposed brick hints.' },
  { id: 'wall-70s-theme', name: '70s Theme Wall', category: 'wall', price: 340, rarity: 'Basic', icon: '▤', desc: 'Retro 70s walls in warm earthy tones.' },
  { id: 'wall-pastel-candy-polka', name: 'Pastel Candy Polka Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Pastel walls dotted with candy-coloured polka dots.' },
  { id: 'wall-butterfly-room', name: 'Butterfly Room Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Dreamy walls fluttering with butterflies.' },
  { id: 'wall-emerald-study-library', name: 'Emerald Study Library Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Deep emerald library walls with dark wood shelves.' },
  { id: 'wall-grannys-cottage', name: "Granny's Cottage Wall", category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Homely cottage walls with a gentle vintage print.' },
  { id: 'wall-ballroom', name: 'Ballroom Wall', category: 'wall', price: 440, rarity: 'Rare', icon: '▤', desc: 'Opulent ballroom walls with gilded panelling.' },
  { id: 'wall-underwater-theme', name: 'Underwater Theme Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Ocean-blue walls rippling like water.' },
  { id: 'wall-library', name: 'Library Wall', category: 'wall', price: 360, rarity: 'Rare', icon: '▤', desc: 'Tall library walls framed with wooden bookshelves.' },
  { id: 'wall-stone-tower-flowers', name: 'Stone Tower Flowers Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Weathered tower stone walls draped with flowers.' },
  { id: 'wall-chinese-interior', name: 'Chinese Interior Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Red and gold walls with traditional Chinese latticework.' },
  { id: 'wall-japanese-house', name: 'Japanese House Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Shoji-style walls with natural wood framing.' },
  { id: 'wall-african-home', name: 'African Home Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Earth-toned walls with woven African patterns.' },
  { id: 'wall-scifi-spacecraft', name: 'Sci-Fi Spacecraft Wall', category: 'wall', price: 440, rarity: 'Rare', icon: '▤', desc: 'Sleek spacecraft walls with glowing panels.' },
  { id: 'wall-jane-austen-room', name: 'Jane Austen Room Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Elegant Regency walls in soft painted stripes.' },
  { id: 'wall-scientist-lair', name: 'Scientist Lair Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Moody laboratory walls with metal instruments.' },
  { id: 'wall-art-studio', name: 'Art Studio Wall', category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Bright studio walls splashed with paint.' },
  { id: 'wall-gym', name: 'Gym Wall', category: 'wall', price: 360, rarity: 'Rare', icon: '▤', desc: 'Bold gym walls with motivational stripes.' },
  { id: 'wall-dance-club', name: 'Dance Club Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Neon-lit dance club walls with glowing lines.' },
  { id: 'wall-dance-class-room', name: 'Dance Class Room Wall', category: 'wall', price: 340, rarity: 'Basic', icon: '▤', desc: 'Mirrored dance studio walls with a barre.' },
  { id: 'wall-music-studio', name: 'Music Studio Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Acoustic panel walls for a home recording studio.' },
  // Collection prize: arrives with the card 1 mushroom set, and is sold too.
  { id: 'wall-garden-balcony', name: 'Garden Balcony Wall', category: 'wall', price: 380, rarity: 'Rare', icon: '✿', desc: 'Open-air balcony walls covered in climbing greenery.', collectionReward: true },
  { id: 'wall-movie-studio', name: 'Movie Studio Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Backlot-style studio walls with dramatic lighting.' },
  { id: 'wall-cinema-room', name: 'Cinema Room Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Dark cinema walls with red curtains and marquee lights.' },
  { id: 'wall-trendy-fashion-design-studio', name: 'Trendy Fashion Design Studio Wall', category: 'wall', price: 400, rarity: 'Rare', icon: '▤', desc: 'Chic design studio walls with fabric swatches.' },
  { id: 'wall-commercial-kitchen', name: 'Commercial Kitchen Wall', category: 'wall', price: 360, rarity: 'Rare', icon: '▤', desc: 'Stainless steel kitchen walls with a tiled splashback.' },
  { id: 'wall-fancy-restaurant', name: 'Fancy Restaurant Wall', category: 'wall', price: 420, rarity: 'Rare', icon: '▤', desc: 'Plush restaurant walls with warm sconce lighting.' },
  { id: 'wall-doctors-office', name: "Doctor's Office Wall", category: 'wall', price: 320, rarity: 'Basic', icon: '▤', desc: 'Bright clinic walls with a neat examination chart.' },
  { id: 'wall-modern-luxury-mansion', name: 'Modern Luxury Mansion Wall', category: 'wall', price: 480, rarity: 'Rare', icon: '▤', desc: 'Grand mansion walls with marble panelling.' },
];
const ROOM_FLOOR_ITEMS = [
  { id: 'floor-default', name: 'Woodland Floor', category: 'floor', price: 0, rarity: 'Basic', icon: '▤', desc: 'Rustic wooden cabin floorboards with a rich woodland grain.', shopHidden: true },
  { id: 'floor-blush-bedroom', name: 'Blush Bedroom Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Soft pink bedroom floorboards with a gentle finish.' },
  { id: 'floor-cottage-garden', name: 'Cottage Garden Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Warm cottage floorboards with a garden-worn charm.' },
  { id: 'floor-castle-bedroom', name: 'Castle Bedroom Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Worn stone castle flagstones.' },
  { id: 'floor-sky-gingham', name: 'Sky Gingham Floor', category: 'floor', price: 280, rarity: 'Basic', icon: '▤', desc: 'Pale blue gingham floor with a fresh country feel.' },
  { id: 'floor-lavender-diamond', name: 'Lavender Diamond Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Lilac floor patterned with delicate diamonds.' },
  { id: 'floor-vet-clinic', name: 'Vet Clinic Floor', category: 'floor', price: 280, rarity: 'Basic', icon: '▤', desc: 'Clean clinic floor with a friendly animal touch.' },
  { id: 'floor-cozy-bakery-brick', name: 'Cozy Bakery Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Warm checkered bakery tiles to match the brick walls.' },
  { id: 'floor-ice-palace', name: 'Ice Palace Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Glistening ice floor in pale frozen blue.' },
  { id: 'floor-cloud-palace', name: 'Cloud Palace Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Soft cloud-cream floor fit for a daydream.' },
  { id: 'floor-starry-celestial', name: 'Starry Celestial Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Deep twilight floor dusted with stars.' },
  { id: 'floor-botanical-sage', name: 'Botanical Sage Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Sage green floor with pressed botanical prints.' },
  { id: 'floor-vintage-florals', name: 'Vintage Florals Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Faded floral floor with a vintage charm.' },
  { id: 'floor-flower-shop', name: 'Flower Shop Floor', category: 'floor', price: 280, rarity: 'Basic', icon: '▤', desc: 'Fresh florist floor with leafy decoration.' },
  { id: 'floor-strawberry-cream-tile', name: 'Strawberry Cream Tile Floor', category: 'floor', price: 280, rarity: 'Basic', icon: '▤', desc: 'Cream floor tiled in sweet strawberry colours.' },
  { id: 'floor-80s-theme', name: '80s Theme Floor', category: 'floor', price: 320, rarity: 'Basic', icon: '▤', desc: 'Bright neon 80s floor with bold geometric tiles.' },
  { id: 'floor-coastal-shiplap', name: 'Coastal Shiplap Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Whitewashed shiplap floor with a breezy seaside feel.' },
  { id: 'floor-90s-theme', name: '90s Theme Floor', category: 'floor', price: 320, rarity: 'Basic', icon: '▤', desc: 'Playful 90s floor splashed with bright colour.' },
  { id: 'floor-vintage-rose-parlor', name: 'Vintage Rose Parlor Floor', category: 'floor', price: 340, rarity: 'Rare', icon: '▤', desc: 'Rose-patterned parlor floor with antique trim.' },
  { id: 'floor-2000s-theme', name: '2000s Theme Floor', category: 'floor', price: 320, rarity: 'Basic', icon: '▤', desc: 'Y2K floor with glossy pop accents.' },
  { id: 'floor-2010s-theme', name: '2010s Theme Floor', category: 'floor', price: 320, rarity: 'Basic', icon: '▤', desc: 'Modern 2010s floor with clean graphic lines.' },
  { id: 'floor-modern-minimalist-loft', name: 'Modern Minimalist Loft Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Sleek neutral loft floor with exposed brick hints.' },
  { id: 'floor-70s-theme', name: '70s Theme Floor', category: 'floor', price: 320, rarity: 'Basic', icon: '▤', desc: 'Retro 70s floor in warm earthy tones.' },
  { id: 'floor-pastel-candy-polka', name: 'Pastel Candy Polka Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Pastel floor dotted with candy-coloured polka dots.' },
  { id: 'floor-butterfly-room', name: 'Butterfly Room Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Dreamy floor fluttering with butterflies.' },
  { id: 'floor-emerald-study-library', name: 'Emerald Study Library Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Deep emerald library floor with dark wood boards.' },
  { id: 'floor-grannys-cottage', name: "Granny's Cottage Floor", category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Homely cottage floor with a gentle vintage print.' },
  { id: 'floor-ballroom', name: 'Ballroom Floor', category: 'floor', price: 400, rarity: 'Rare', icon: '▤', desc: 'Opulent ballroom floor with polished parquet.' },
  { id: 'floor-underwater-theme', name: 'Underwater Theme Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Ocean-blue floor rippling like water.' },
  { id: 'floor-library', name: 'Library Floor', category: 'floor', price: 340, rarity: 'Rare', icon: '▤', desc: 'Tall library floor framed with dark wood boards.' },
  { id: 'floor-stone-tower-flowers', name: 'Stone Tower Flowers Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Weathered tower flagstones draped with flowers.' },
  { id: 'floor-chinese-interior', name: 'Chinese Interior Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Red and gold floor with traditional Chinese latticework.' },
  { id: 'floor-japanese-house', name: 'Japanese House Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Shoji-style floor with natural wood framing.' },
  { id: 'floor-african-home', name: 'African Home Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Earth-toned floor with woven African patterns.' },
  { id: 'floor-scifi-spacecraft', name: 'Sci-Fi Spacecraft Floor', category: 'floor', price: 400, rarity: 'Rare', icon: '▤', desc: 'Sleek spacecraft floor with glowing panels.' },
  { id: 'floor-jane-austen-room', name: 'Jane Austen Room Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Elegant Regency floor in soft painted stripes.' },
  { id: 'floor-scientist-lair', name: 'Scientist Lair Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Moody laboratory floor with metal grating.' },
  { id: 'floor-art-studio', name: 'Art Studio Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Bright studio floor splashed with paint.' },
  { id: 'floor-gym', name: 'Gym Floor', category: 'floor', price: 320, rarity: 'Rare', icon: '▤', desc: 'Bold gym floor with motivational stripes.' },
  { id: 'floor-dance-club', name: 'Dance Club Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Neon-lit dance club floor with glowing lines.' },
  { id: 'floor-dance-class-room', name: 'Dance Class Room Floor', category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Polished dance studio floor with a barre.' },
  { id: 'floor-music-studio', name: 'Music Studio Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Acoustic studio floor for a home recording space.' },
  // Collection prize: arrives with the card 1 mushroom set, and is sold too.
  { id: 'floor-garden-balcony', name: 'Garden Balcony Floor', category: 'floor', price: 340, rarity: 'Rare', icon: '✿', desc: 'Open-air balcony floor covered in climbing greenery.', collectionReward: true },
  { id: 'floor-movie-studio', name: 'Movie Studio Floor', category: 'floor', price: 360, rarity: 'Rare', icon: '▤', desc: 'Backlot-style studio floor with dramatic lighting.' },
  { id: 'floor-cinema-room', name: 'Cinema Room Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Dark cinema floor with red carpet.' },
  { id: 'floor-trendy-fashion-design-studio', name: 'Trendy Fashion Design Studio Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Chic design studio floor with fabric swatches.' },
  { id: 'floor-commercial-kitchen', name: 'Commercial Kitchen Floor', category: 'floor', price: 320, rarity: 'Rare', icon: '▤', desc: 'Stainless steel kitchen floor with tiled splashback.' },
  { id: 'floor-fancy-restaurant', name: 'Fancy Restaurant Floor', category: 'floor', price: 380, rarity: 'Rare', icon: '▤', desc: 'Plush restaurant floor with warm sconce lighting.' },
  { id: 'floor-doctors-office', name: "Doctor's Office Floor", category: 'floor', price: 300, rarity: 'Basic', icon: '▤', desc: 'Bright clinic floor with a neat examination chart.' },
  { id: 'floor-modern-luxury-mansion', name: 'Modern Luxury Mansion Floor', category: 'floor', price: 440, rarity: 'Rare', icon: '▤', desc: 'Grand mansion floor with marble tiles.' },
];
const ROOM_SURFACE_ITEMS = ROOM_WALL_ITEMS.concat(ROOM_FLOOR_ITEMS);
const ROOM_WALL_IDS = ROOM_WALL_ITEMS.map((item) => item.id);
const ROOM_FLOOR_IDS = ROOM_FLOOR_ITEMS.map((item) => item.id);
const SKIN_TONE_OPTIONS = [
  { id: 'lightest', name: 'Lightest', swatch: '#f2c6b9', skinC: '#f2c6b9', skinShadeC: '#d99f8e', assetKey: 'avatar-skin-lightest' },
  { id: 'tan', name: 'Tan', swatch: '#d99b78', skinC: '#d99b78', skinShadeC: '#b97559', assetKey: 'avatar-skin-tan' },
  { id: 'black', name: 'Black', swatch: '#925a46', skinC: '#925a46', skinShadeC: '#6c3f35', assetKey: 'avatar-skin-black' },
  { id: 'darkest', name: 'Darkest', swatch: '#543745', skinC: '#543745', skinShadeC: '#382531', assetKey: 'avatar-skin-darkest' },
];
const DEFAULT_EYE_COLOR_ID = 'darkBrown';
const EYE_COLOR_OPTIONS = [
  { id: 'darkBrown', name: 'Dark Brown', swatch: '#5a382b' },
  { id: 'lightBrown', name: 'Light Brown', swatch: '#a66a3f' },
  { id: 'blue', name: 'Blue', swatch: '#4389d1' },
  { id: 'green', name: 'Green', swatch: '#4c9a57' },
];
// The frame around the header portrait. The plain wooden frame is the one every
// new save starts with — sign-up included — and the ornate rose frame that used
// to be the only frame unlocks at level 2. Both are chosen in Collection › Style
// › Frames, and the art files are the ones in assets/Frames.
const FRAMES = [
  { id: 'frame-warm-wood', name: 'Warm Wood', art: 'frame-warm-wood', level: 0 },
  { id: 'frame-rose-pearl', name: 'Rose Pearl', art: 'frame-rose-pearl', level: 2 },
];
const DEFAULT_FRAME_ID = FRAMES[0].id;

function frameIsOwned(frame) {
  if (!frame) return false;
  if (!frame.level) return true;
  const level = Math.max(1, Math.floor(Number(S && S.playerLevel) || 1));
  return level >= frame.level;
}

// The frame being worn. A save from before the frames existed, or one whose
// chosen frame has somehow gone, falls back to the wooden frame.
function equippedFrame() {
  const chosen = FRAMES.find((frame) => frame.id === (S && S.avatarFrameId));
  return chosen && frameIsOwned(chosen) ? chosen : FRAMES[0];
}
// Faces are being redrawn. Until the new set is added, avatarFaceAssetId
// returns nothing, so no face overlay is drawn for any expression or skin tone.
const LIGHT_SKIN_TONE_IDS = ['lightest', 'tan'];

// Sign-up dress up. The hair options are the twelve basic ponytails above.
const STARTER_HAIR_IDS = STARTER_HAIR_ITEMS.map((item) => item.id);
// The avatar is never bald: this is the hairstyle every new save starts with
// (and what an empty or retired style falls back to).
const DEFAULT_HAIR_ID = STARTER_HAIR_IDS[0];
// What the first dress up offers: the basic ponytails, the plain tee in black,
// dark blue and white, the high-waisted jeans in black, dark blue and light
// blue, and the three basic pairs of shoes, plus the skin and eye colours the
// form lists itself. Saving the avatar keeps only the pieces that were worn —
// the rest stay on sale in the shop (the hair as three shapes with a colour
// picker, the tees and jeans as one card each with a picker, the shoes as three
// pairs), so an outfit left behind can be bought later.
const STARTER_DRESS_ITEMS = {
  hair: STARTER_HAIR_IDS,
  tops: ['cloth-basic-tee-black', 'cloth-basic-tee-dark-blue', 'cloth-basic-tee-white'],
  bottoms: ['cloth-jeans-black', 'cloth-jeans-dark', 'cloth-jeans-light'],
  shoes: ['cloth-sneakers-blue', 'cloth-sneakers-pink', 'cloth-sneakers-purple'],
};
// The dress-up screen shows eight categories, and the console's eight buttons
// become those categories while it is open. Tights and stockings sit with
// accessories; makeup and effects are not offered here.
const DRESS_CATEGORY_NAV = {
  regular: [
    ['hair', 'Hair'], ['tops', 'Tops'], ['bottoms', 'Bottoms'], ['outerwear', 'Outerwear'],
    ['dresses', 'Dresses'], ['shoes', 'Shoes'], ['accessories', 'Accessories'],
    ['backgrounds', 'Backgrounds'],
  ],
  // Sign-up wears the wardrobe's own seven keys, with the one it has nothing
  // for (accessories) replaced by the skin and eye pickers.
  onboarding: [
    ['hair', 'Hair'], ['tops', 'Tops'], ['bottoms', 'Bottoms'], ['outerwear', 'Outerwear'],
    ['dresses', 'Dresses'], ['shoes', 'Shoes'], ['skin', 'Skin'], ['eyes', 'Eyes'],
  ],
};
const COLLECTION_CARD_COUNT = 50;
const COLLECTION_CARDS_PER_LEVEL = 5;
const COLLECTION_CARD_LEVEL_COUNT = COLLECTION_CARD_COUNT / COLLECTION_CARDS_PER_LEVEL;
const COLLECTION_CARD_LAYOUT_VERSION = 8;
const COLLECTION_ITEM_ID_MIGRATIONS = {
  'card6-gardening-hair-hat': 'card4-pumpkin-gardener-hair-hat',
  'card6-gardening-hair-no-hat': 'card4-pumpkin-gardener-hair-no-hat',
  'card6-gardening-gloves': 'card4-pumpkin-gardener-gloves',
  'card6-pumpkin-gardener-dress': 'card4-pumpkin-gardener-dress',
  'card6-pumpkin-gardener-boots': 'card4-pumpkin-gardener-boots',
  // Garden Shoes were a duplicate of the Green Ballet Shoes art, so an owner of
  // the old pair keeps the same shoes under the one id that remains.
  'card6-garden-shoes': 'cloth-green-ballet-shoes',
  // The bee set is card 3 and the butterfly set is card 6. Older saves used
  // the previous ids for the same clothes.
  'card4-bee-hair': 'card3-bee-hair',
  'card4-bee-jumper': 'card3-bee-jumper',
  'card4-bee-stockings': 'card3-bee-stockings',
  'card4-bee-skirt': 'card3-bee-skirt',
  'card3-butterfly-dress': 'card6-butterfly-dress',
  'card3-butterfly-bag': 'card6-butterfly-bag',
  'card3-butterfly-boots': 'card6-butterfly-boots',
  'card3-butterfly-hair': 'card6-butterfly-hair',
  'card3-butterfly-earrings': 'card6-butterfly-earrings',
  // The rustic starter set was redrawn as the cabin set, so a save keeps the
  // same piece in the same spot under the new id. The old sink's spot is taken
  // by the oven in the new set.
  'angle-fridge-rusty': 'cabin-fridge-rusty',
  'angle-fridge-restored': 'cabin-fridge-restored',
  'angle-sink-rusty': 'cabin-oven-rusty',
  'angle-sink-restored': 'cabin-oven-restored',
  'angle-bookcase-rusty': 'cabin-bookshelf-dusty',
  'angle-bookcase-restored': 'cabin-bookshelf-restored',
  'angle-bed-timber': 'cabin-bed-broken',
};
// The four starter bobs were replaced by the basic ponytails, so a save that
// wore or owns one keeps the same colour in the new style.
const STARTER_HAIR_ID_MIGRATIONS = {
  'hair-starter-black': 'hair-pony-black-full',
  'hair-starter-brown': 'hair-pony-brown-full',
  'hair-starter-blonde': 'hair-pony-blonde-full',
  'hair-starter-auburn': 'hair-pony-red-full',
};
const migrateCollectionItemId = (id) => COLLECTION_ITEM_ID_MIGRATIONS[id] || STARTER_HAIR_ID_MIGRATIONS[id] || id;
// Placed furniture keeps its own placement id. Only the catalogue id changes,
// and a record that stored the catalogue id in `id` is updated there.
function migratePlacedCatalogId(item) {
  if (!item || typeof item !== 'object') return item;
  const source = item.catalogId || item.id;
  const catalogId = migrateCollectionItemId(source);
  if (!catalogId || catalogId === source) return item;
  if (item.catalogId) return { ...item, catalogId };
  return { ...item, id: catalogId };
}
const COLLECTION_CARDS = Array.from({ length: COLLECTION_CARD_COUNT }, (_, index) => ({
  id: index + 1,
  level: Math.floor(index / COLLECTION_CARDS_PER_LEVEL) + 1,
  pieceIds: index === 0 ? [
    'card1-mushroom-bag', 'card1-mushroom-overalls', 'card1-mushroom-hair-hat',
    'card1-mushroom-shoes',
  ] : index === 1 ? [
    'card2-froggy-hair-hat', 'card2-froggy-shirt', 'card2-froggy-jacket',
    'card2-froggy-pants', 'card2-froggy-boots', 'card2-froggy-bag',
  ] : index === 2 ? [
    'card3-bee-hair', 'card3-bee-jumper', 'card3-bee-stockings', 'card3-bee-skirt',
  ] : index === 3 ? [
    'card4-pumpkin-gardener-hair-hat', 'card4-pumpkin-gardener-dress',
    'card4-pumpkin-gardener-boots', 'card4-pumpkin-gardener-gloves',
  ] : index === 4 ? [
    'card5-scarecrow-hair', 'card5-scarecrow-jacket', 'card5-scarecrow-pants',
    'card5-scarecrow-scarf', 'card5-scarecrow-bag', 'card5-scarecrow-boots',
  ] : index === 5 ? [
    'card6-butterfly-dress', 'card6-butterfly-bag', 'card6-butterfly-boots',
    'card6-butterfly-hair', 'card6-butterfly-earrings',
    'amethyst-dress', 'amethyst-hair',
  ] : [],
  look: index === 0 ? {
    hair: 'card1-mushroom-hair-hat',
    dress: 'card1-mushroom-overalls',
    top: '',
    outerwear: '',
    bottom: '',
    shoes: 'card1-mushroom-shoes',
    accessories: ['card1-mushroom-bag'],
  } : index === 1 ? {
    hair: 'card2-froggy-hair-hat',
    dress: '',
    top: 'card2-froggy-shirt',
    outerwear: 'card2-froggy-jacket',
    bottom: 'card2-froggy-pants',
    shoes: 'card2-froggy-boots',
    accessories: ['card2-froggy-bag'],
  } : index === 2 ? {
    hair: 'card3-bee-hair',
    dress: '',
    top: 'card3-bee-jumper',
    outerwear: '',
    bottom: 'card3-bee-skirt',
    tights: 'card3-bee-stockings',
    shoes: '',
    accessories: [],
  } : index === 3 ? {
    hair: 'card4-pumpkin-gardener-hair-hat',
    dress: 'card4-pumpkin-gardener-dress',
    top: '',
    outerwear: '',
    bottom: '',
    shoes: 'card4-pumpkin-gardener-boots',
    accessories: ['card4-pumpkin-gardener-gloves'],
  } : index === 4 ? {
    hair: 'card5-scarecrow-hair',
    dress: '',
    top: 'card5-scarecrow-jacket',
    outerwear: '',
    bottom: 'card5-scarecrow-pants',
    shoes: 'card5-scarecrow-boots',
    accessories: ['card5-scarecrow-scarf', 'card5-scarecrow-bag'],
  } : index === 5 ? {
    hair: 'card6-butterfly-hair',
    dress: 'card6-butterfly-dress',
    top: '',
    outerwear: '',
    bottom: '',
    shoes: 'card6-butterfly-boots',
    accessories: ['card6-butterfly-bag', 'card6-butterfly-earrings'],
  } : null,
}));
// Finishing a card set hands over its prizes (shown in a prize box). A card can
// carry more than one, so every entry is a list of catalogue ids.
const COLLECTION_CARD_REWARDS = {
  1: ['wall-garden-balcony', 'floor-garden-balcony'],
  2: ['effect-froggy', 'charm-frog'],
  3: ['charm-bee'],
  4: ['charm-gardener'],
  5: ['charm-farm'],
  6: ['background-butterfly-house'],
};
// Older saves stored a single reward id per card, so both shapes are accepted.
function collectionCardRewardIds(cardId) {
  const reward = COLLECTION_CARD_REWARDS[cardId];
  if (!reward) return [];
  return (Array.isArray(reward) ? reward : [reward]).filter(Boolean);
}
// Charms hang from the console's chain. Their art is drawn on the same
// 1170x2532 canvas as the chain itself, so when one is worn the chain's crop
// puts it exactly where the artwork placed it. `crop` is the charm's own pixels
// on that canvas, used for its tile in the Charms tab.
// The two balls on Chain top layer.png, in canvas pixels, that a charm's link
// hooks onto: the lower ball first (where a charm hangs past the chain's end),
// then the upper one. The chain holds one charm per ball; a third worn charm
// swaps the oldest one out.
const CHAIN_CHARM_SLOTS = [
  // `dxScreen` is a nudge in screen pixels, applied at the console's own scale.
  { x: 1073.5, y: 694, dxScreen: 3 },
  { x: 1024.5, y: 397, dxScreen: 3 },
];
// How a charm's canvas maps into the chain button: 1.051x, with the canvas
// origin at these offsets (see the crop numbers in console.css).
const CHAIN_CHARM_VIEW = {
  scale: 1.051,
  elementWidth: 200.7,
  elementHeight: 864,
  offsetX: -1007.9,
  offsetY: -118.76,
};
// The room a charm takes up on the chain, in chain-canvas pixels. Charms that
// are painted as tight crops rather than on the chain's own canvas are fitted to
// this box, so they hang at the same size as the ones drawn at canvas scale.
const CHAIN_CHARM_BOX = { w: 184, h: 260 };
// Every charm is hung a little smaller than the artwork's own size, so a charm
// reads as a pendant on the chain rather than covering it.
const CHAIN_CHARM_SIZE = 0.9;

// Every charm is hung by the top of its link ring: `anchor` is that point in the
// artwork's own pixels, so the ring's top middle sits on a connector bead. A
// charm with a `level` is earned by reaching that player level; the ones with a
// `hint` come with an outfit.
const CHARMS = [
  {
    id: 'charm-frog',
    name: 'Frog Charm',
    hint: 'Complete the froggy outfit to earn it.',
    art: 'assets/Charms/02_frog_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 0.9534,
    crop: { x: 32, y: 0, w: 193, h: 240 },
    anchor: { x: 128, y: 0 },
  },
  {
    id: 'charm-bee',
    name: 'Bee Charm',
    hint: 'Complete the bee outfit to earn it.',
    art: 'assets/Charms/03_honey_bee_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 0.9020,
    crop: { x: 22, y: 0, w: 204, h: 240 },
    anchor: { x: 128, y: 0 },
  },
  {
    id: 'charm-gardener',
    name: 'Pumpkin Charm',
    hint: 'Complete the pumpkin gardener outfit to earn it.',
    art: 'assets/Charms/04_pumpkin_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 0.8479,
    crop: { x: 20, y: 0, w: 217, h: 240 },
    anchor: { x: 127.5, y: 0 },
  },
  {
    id: 'charm-farm',
    name: 'Crow Charm',
    hint: 'Complete the scarecrow outfit to earn it.',
    art: 'assets/Charms/05_crow_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 1.0166,
    crop: { x: 38, y: 0, w: 181, h: 240 },
    anchor: { x: 127.5, y: 0 },
  },
  {
    id: 'charm-amethyst',
    name: 'Amethyst Charm',
    hint: 'Earn it with an outfit still to come.',
    art: 'assets/Charms/06_amethyst_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 0.9293,
    crop: { x: 29, y: 0, w: 198, h: 240 },
    anchor: { x: 127, y: 0 },
  },
  {
    id: 'charm-ruby',
    name: 'Ruby Charm',
    hint: 'Earn it with an outfit still to come.',
    art: 'assets/Charms/07_ruby_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 0.8519,
    crop: { x: 20, y: 0, w: 216, h: 240 },
    anchor: { x: 127.5, y: 0 },
  },
  {
    id: 'charm-emerald',
    name: 'Emerald Charm',
    hint: 'Earn it with an outfit still to come.',
    art: 'assets/Charms/08_emerald_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 1.0833,
    crop: { x: 46, y: 0, w: 164, h: 240 },
    anchor: { x: 127.5, y: 0 },
  },
  {
    id: 'charm-opal',
    name: 'Opal Charm',
    hint: 'Earn it with an outfit still to come.',
    art: 'assets/Charms/09_opal_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 1.0833,
    crop: { x: 47, y: 0, w: 162, h: 240 },
    anchor: { x: 128, y: 0 },
  },
  {
    id: 'charm-sapphire',
    name: 'Sapphire Charm',
    hint: 'Earn it with an outfit still to come.',
    art: 'assets/Charms/10_sapphire_charm.png',
    artSize: { w: 256, h: 256 },
    canvasScale: 1.0833,
    crop: { x: 46, y: 0, w: 164, h: 240 },
    anchor: { x: 128, y: 0 },
  },
];

// The rest of the chain arrives as the player levels up. One row per charm, in
// artwork order: id, name, picture file, that picture's size, the scale it hangs
// at, the crop its tile shows, the point its link ring hangs from, and the level
// that earns it. The level is stored on the row so taking a charm out does not
// move the ones that stay. Every new charm is painted on a 256 x 256 canvas with
// its link ring at the top, so the crop is the charm's own bounding box and the
// scale fits that box into the space a charm takes on the chain.
const CHARM_ROWS = [
  ['charm-pink-cow', 'Pink Cow Charm', '11_pink_cow_charm.png', 256, 256, 0.8519, 20, 0, 216, 240, 127.5, 0, 3],
  ['charm-capybara', 'Capybara Charm', '12_capybara_charm.png', 256, 256, 1.0833, 45, 0, 167, 240, 127.5, 0, 3],
  ['charm-axolotl', 'Axolotl Charm', '13_axolotl_charm.png', 256, 256, 0.8889, 24, 0, 207, 240, 127, 0, 4],
  ['charm-golden-retriever', 'Golden Retriever Charm', '14_golden_retriever_charm.png', 256, 256, 0.9583, 32, 0, 192, 240, 127, 0, 4],
  ['charm-calico-cat', 'Calico Cat Charm', '15_calico_cat_charm.png', 256, 256, 1.0109, 37, 0, 182, 240, 128, 0, 5],
  ['charm-water-drop', 'Water Drop Charm', '16_water_drop_charm.png', 256, 256, 1.0833, 47, 0, 162, 240, 128.5, 0, 5],
  ['charm-hanging-pot-plant', 'Hanging Pot Plant Charm', '17_hanging_pot_plant_charm.png', 256, 256, 1.0514, 40, 0, 175, 240, 127.5, 0, 6],
  ['charm-snowflake', 'Snowflake Charm', '18_snowflake_charm.png', 256, 256, 1.0222, 38, 0, 180, 240, 127.5, 0, 6],
  ['charm-fire-flame', 'Fire Flame Charm', '19_fire_flame_charm.png', 256, 256, 1.0833, 46, 0, 164, 240, 127.5, 0, 7],
  ['charm-rose', 'Rose Charm', '21_rose_charm.png', 256, 256, 0.9840, 35, 0, 187, 240, 127.5, 0, 7],
  ['charm-lavender', 'Lavender Charm', '22_lavender_charm.png', 256, 256, 1.0833, 49, 0, 158, 240, 127.5, 0, 8],
  ['charm-poppy', 'Poppy Charm', '23_poppy_charm.png', 256, 256, 0.9946, 35, 0, 185, 240, 127.5, 0, 8],
  ['charm-hydrangea', 'Hydrangea Charm', '24_hydrangea_charm.png', 256, 256, 0.9946, 35, 0, 185, 240, 127.5, 0, 9],
  ['charm-peony', 'Peony Charm', '25_peony_charm.png', 256, 256, 0.9892, 35, 0, 186, 240, 127.5, 0, 9],
  ['charm-disco-ball', 'Disco Ball Charm', '26_disco_ball_charm.png', 256, 256, 0.9340, 30, 0, 197, 240, 127.5, 0, 10],
  ['charm-tamagotchi', 'Tamagotchi Charm', '27_tamagotchi_charm.png', 256, 256, 1.0575, 41, 0, 174, 240, 127.5, 0, 10],
  ['charm-pink-flip-phone', 'Pink Flip Phone Charm', '28_pink_flip_phone_charm.png', 256, 256, 1.0833, 58, 0, 141, 240, 128, 0, 11],
  ['charm-avocado', 'Avocado Charm', '29_avocado_charm.png', 256, 256, 1.0833, 48, 0, 160, 240, 127, 0, 11],
  ['charm-vinyl-record', 'Vinyl Record Charm', '30_vinyl_record_charm.png', 256, 256, 0.9064, 27, 0, 203, 240, 128, 0, 12],
  ['charm-butterfly', 'Butterfly Charm', '31_butterfly_charm.png', 256, 256, 0.7731, 8, 0, 238, 184, 127.5, 0, 12],
  ['charm-dragonfly', 'Dragonfly Charm', '32_dragonfly_charm.png', 256, 256, 0.7667, 8, 0, 240, 226, 127.5, 0, 13],
  ['charm-ladybug', 'Ladybug Charm', '33_ladybug_charm.png', 256, 256, 1.0824, 43, 0, 170, 240, 127.5, 0, 13],
  ['charm-iridescent-beetle', 'Iridescent Beetle Charm', '34_iridescent_beetle_charm.png', 256, 256, 1.0000, 36, 0, 184, 240, 127.5, 0, 14],
  ['charm-cute-spider', 'Cute Spider Charm', '35_cute_spider_charm.png', 256, 256, 0.7667, 8, 0, 240, 205, 128, 0, 14],
  ['charm-picnic-basket', 'Picnic Basket Charm', '36_picnic_basket_charm.png', 256, 256, 1.0337, 39, 0, 178, 240, 127.5, 0, 15],
  ['charm-glass-slipper', 'Glass Slipper Charm', '37_glass_slipper_charm.png', 256, 256, 1.0833, 82, 0, 91, 240, 127.5, 0, 15],
  ['charm-purple-clam-shell', 'Purple Clam Shell Charm', '38_purple_clam_shell_charm.png', 256, 256, 0.8440, 19, 0, 218, 240, 127.5, 0, 16],
  ['charm-rose-glass-dome', 'Rose in Glass Dome Charm', '39_rose_in_glass_dome_charm.png', 256, 256, 1.0833, 54, 0, 147, 240, 127.5, 0, 16],
  ['charm-magical-hairbrush', 'Magical Hairbrush Charm', '40_magical_hairbrush_charm.png', 256, 256, 1.0833, 71, 0, 114, 240, 128, 0, 17],
  ['charm-polynesian', 'Polynesian Charm', '41_polynesian_charm.png', 256, 256, 0.9020, 26, 0, 204, 240, 127.5, 0, 17],
  ['charm-eiffel-tower', 'Eiffel Tower Charm', '42_eiffel_tower_charm.png', 256, 256, 1.0833, 54, 0, 149, 240, 128, 0, 18],
  ['charm-chinese-dumplings', 'Chinese Dumplings Bowl Charm', '43_chinese_dumplings_bowl_charm.png', 256, 256, 0.9064, 26, 0, 203, 240, 127.5, 0, 18],
  ['charm-japanese-ramen', 'Japanese Ramen Bowl Charm', '44_japanese_ramen_bowl_charm.png', 256, 256, 0.8288, 17, 0, 222, 240, 128, 0, 19],
  ['charm-giraffe', 'Giraffe Charm', '45_giraffe_charm.png', 256, 256, 0.9485, 31, 0, 194, 239, 128, 0, 19],
  ['charm-love-letter', 'Love Letter Envelope Charm', '47_love_letter_envelope_charm.png', 256, 256, 0.7731, 9, 0, 238, 224, 128, 0, 20],
  ['charm-historical-quill', 'Historical Document Quill Charm', '48_historical_document_quill_charm.png', 256, 256, 1.0337, 46, 0, 178, 240, 127.5, 0, 20],
  ['charm-sherlock-hat', 'Sherlock Holmes Hat Charm', '49_sherlock_holmes_hat_charm.png', 256, 256, 0.7830, 8, 0, 235, 211, 127, 0, 21],
  ['charm-bow-and-arrow', 'Bow and Arrow Charm', '50_bow_and_arrow_charm.png', 256, 256, 0.9634, 33, 0, 191, 240, 128, 0, 21],
  ['charm-art-palette', 'Art Palette Charm', '51_art_palette_charm.png', 256, 256, 0.8804, 23, 0, 209, 240, 127.5, 0, 22],
  ['charm-starry-night-easel', 'Mini Starry Night Easel Charm', '52_mini_starry_night_easel_charm.png', 256, 256, 1.0833, 50, 0, 156, 240, 127, 0, 22],
  ['charm-dumbbell', 'Dumbbell Charm', '53_dumbbell_charm.png', 256, 256, 0.7667, 8, 0, 240, 121, 128, 0, 23],
  ['charm-running-shoe', 'Running Shoe Charm', '54_running_shoe_charm.png', 256, 256, 0.9109, 8, 0, 202, 153, 127.5, 0, 23],
  ['charm-gymnast-leotard', 'Gymnast Leotard Charm', '55_gymnast_leotard_charm.png', 256, 256, 1.0833, 55, 0, 146, 240, 127.5, 0, 24],
  ['charm-ballet-shoes', 'Ballet Shoes Charm', '57_ballet_shoes_charm.png', 256, 256, 1.0833, 46, 0, 164, 240, 127.5, 0, 24],
  ['charm-boombox', 'Boombox Charm', '58_boombox_charm.png', 256, 256, 0.7667, 8, 0, 240, 196, 127, 0, 25],
  ['charm-guitar', 'Guitar Charm', '59_guitar_charm.png', 256, 256, 1.0833, 74, 0, 108, 240, 127, 0, 25],
  ['charm-violin', 'Violin Charm', '61_violin_charm.png', 256, 256, 1.0833, 75, 0, 106, 240, 127.5, 0, 26],
  ['charm-drumkit', 'Drumkit Charm', '62_drumkit_charm.png', 256, 256, 0.7863, 11, 0, 234, 240, 127.5, 0, 26],
  ['charm-romance-novel', 'Romance Novel Charm', '64_romance_novel_charm.png', 256, 256, 1.0222, 38, 0, 180, 240, 127.5, 0, 27],
  ['charm-projector', 'Old Fashioned Projector Charm', '65_old_fashioned_projector_charm.png', 256, 256, 0.8804, 29, 0, 209, 240, 127, 0, 27],
  ['charm-clapperboard', 'Clapperboard Charm', '66_clapperboard_charm.png', 256, 256, 0.9246, 29, 0, 199, 240, 128, 0, 28],
  ['charm-sewing-scissors', 'Sewing Scissors Charm', '67_sewing_scissors_charm.png', 256, 256, 1.0833, 52, 0, 151, 240, 127.5, 0, 28],
  ['charm-sewing-machine', 'Sewing Machine Charm', '68_sewing_machine_charm.png', 256, 256, 0.7764, 11, 0, 237, 219, 178.5, 0, 28],
  ['charm-charcuterie-board', 'Fancy Charcuterie Board Charm', '69_fancy_charcuterie_board_charm.png', 256, 256, 1.0879, 45, 0, 166, 239, 128, 0, 29],
  ['charm-electric-mixer', 'Electric Mixer Charm', '70_electric_mixer_charm.png', 256, 256, 1.0575, 40, 0, 174, 240, 128.5, 0, 29],
  ['charm-microphone', 'Microphone Charm', '71_microphone_charm.png', 256, 256, 1.0833, 54, 0, 148, 240, 127.5, 0, 30],
  ['charm-grammy-award', 'Grammy Award Charm', '72_grammy_award_charm.png', 256, 256, 1.0833, 60, 0, 136, 240, 127.5, 0, 30],
  ['charm-cute-dog-paw', 'Cute Dog Paw Charm', '73_cute_dog_paw_charm.png', 256, 256, 0.8214, 16, 0, 224, 240, 127.5, 0, 30],
];

// The rows become charms. Each one keeps the level written on its row.
CHARM_ROWS.forEach(([id, name, file, w, h, scale, cx, cy, cw, ch, ax, ay, level]) => {
  CHARMS.push({
    id,
    name,
    level,
    art: 'assets/Charms/' + file,
    artSize: { w, h },
    canvasScale: scale,
    crop: { x: cx, y: cy, w: cw, h: ch },
    anchor: { x: ax, y: ay },
  });
});

// Chain-canvas pixels per artwork pixel: charms painted on the chain's canvas
// already are 1:1; a tight crop is fitted to the size a charm takes on the chain.
function charmCanvasScale(charm) {
  if (charm && Number.isFinite(charm.canvasScale)) return charm.canvasScale;
  const size = charm && charm.artSize;
  if (!size || !size.w || !size.h) return 1;
  return Math.min(CHAIN_CHARM_BOX.w / size.w, CHAIN_CHARM_BOX.h / size.h);
}
const FURNITURE_ANGLE_ART = {
  'hobby-bookcase': { front: 'multi-bookcase-front', back: 'multi-bookcase-back' },
  'angle-sofa': { front: 'multi-sofa-front', back: 'multi-sofa-back' },
  'angle-armchair': { front: 'multi-armchair-front', back: 'multi-armchair-back' },
  'angle-bed': { front: 'multi-bed-blue', back: 'multi-bed-lavender' },
  'angle-dining-chair': { front: 'multi-chair-front', back: 'multi-chair-back' },
  'angle-table-mint': { front: 'multi-table-mint', back: 'multi-table-mint' },
  'angle-table-peach': { front: 'multi-table-peach', back: 'multi-table-peach' },
  'angle-bookcase': { front: 'multi-bookcase-front', back: 'multi-bookcase-back' },
  'angle-arcade-machine': { front: 'angle-arcade-machine-front', back: 'angle-arcade-machine-back' },
  'angle-l2-loveseat': { front: 'angle-l2-loveseat-front', back: 'angle-l2-loveseat-back' },
  'angle-l2-armchair': { front: 'angle-l2-armchair-front', back: 'angle-l2-armchair-back' },
  'angle-l2-coffee-table': { front: 'angle-l2-coffee-table-front', back: 'angle-l2-coffee-table-back' },
  'angle-l2-tv-cabinet': { front: 'angle-l2-tv-cabinet-front', back: 'angle-l2-tv-cabinet-back' },
  'angle-l2-floor-lamp': { front: 'angle-l2-floor-lamp', back: 'angle-l2-floor-lamp' },
  'angle-l2-dining-table': { front: 'angle-l2-dining-table-front', back: 'angle-l2-dining-table-back' },
  'angle-l2-fridge': { front: 'angle-l2-fridge-front', back: 'angle-l2-fridge-back' },
  'angle-l2-sink-counter': { front: 'angle-l2-sink-counter-front', back: 'angle-l2-sink-counter-back' },
  'angle-l2-stove': { front: 'angle-l2-stove-front', back: 'angle-l2-stove-back' },
  'angle-l2-patisserie-shelf': { front: 'angle-l2-patisserie-shelf', back: 'angle-l2-patisserie-shelf' },
  'angle-bed-patchwork': { front: 'angle-bed-patchwork-front', back: 'angle-bed-patchwork-back' },
  'angle-bed-lavender-canopy': { front: 'angle-bed-lavender-canopy-front', back: 'angle-bed-lavender-canopy-back' },
  'angle-bed-garden': { front: 'angle-bed-garden-front', back: 'angle-bed-garden-back' },
  'angle-sofa-peony': { front: 'angle-sofa-peony-front', back: 'angle-sofa-peony-back' },
  'angle-sofa-lavender': { front: 'angle-sofa-lavender-front', back: 'angle-sofa-lavender-back' },
  'angle-sofa-garden': { front: 'angle-sofa-garden-front', back: 'angle-sofa-garden-back' },
  'angle-counter-blush': { front: 'angle-counter-blush-front', back: 'angle-counter-blush-back' },
  'angle-counter-lavender': { front: 'angle-counter-lavender-front', back: 'angle-counter-lavender-back' },
  'angle-counter-ivy': { front: 'angle-counter-ivy-front', back: 'angle-counter-ivy-back' },
  'angle-fridge-peony': { front: 'angle-fridge-peony-front', back: 'angle-fridge-peony-back' },
  'angle-fridge-lavender': { front: 'angle-fridge-lavender-front', back: 'angle-fridge-lavender-back' },
  'angle-fridge-ivy': { front: 'angle-fridge-ivy-front', back: 'angle-fridge-ivy-back' },
  'angle-sink-blush': { front: 'angle-sink-blush-front', back: 'angle-sink-blush-back' },
  'angle-sink-lavender': { front: 'angle-sink-lavender-front', back: 'angle-sink-lavender-back' },
  'angle-sink-mint': { front: 'angle-sink-mint-front', back: 'angle-sink-mint-back' },
  'angle-sink-rustic': { front: 'angle-sink-rustic-front', back: 'angle-sink-rustic-back' },
  'cabin-bed-broken': { front: 'cabin-bed-broken-front', back: 'cabin-bed-broken-back' },
  'cabin-bed-restored': { front: 'cabin-bed-restored-front', back: 'cabin-bed-restored-back' },
  'cabin-bookshelf-dusty': { front: 'cabin-bookshelf-dusty-front', back: 'cabin-bookshelf-dusty-back' },
  'cabin-bookshelf-restored': { front: 'cabin-bookshelf-restored-front', back: 'cabin-bookshelf-restored-back' },
  'cabin-fridge-rusty': { front: 'cabin-fridge-rusty-front', back: 'cabin-fridge-rusty-back' },
  'cabin-fridge-restored': { front: 'cabin-fridge-restored-front', back: 'cabin-fridge-restored-back' },
  'cabin-oven-rusty': { front: 'cabin-oven-rusty-front', back: 'cabin-oven-rusty-back' },
  'cabin-oven-restored': { front: 'cabin-oven-restored-front', back: 'cabin-oven-restored-back' },
  'hobby-sewing-pink': { front: 'hobby-sewing-pink-front', back: 'hobby-sewing-pink-back' },
  'hobby-sewing-lavender': { front: 'hobby-sewing-lavender-front', back: 'hobby-sewing-lavender-back' },
  'hobby-sewing-green': { front: 'hobby-sewing-green-front', back: 'hobby-sewing-green-back' },
  'angle-oven-peony': { front: 'angle-oven-peony-front', back: 'angle-oven-peony-back' },
  'angle-oven-lavender': { front: 'angle-oven-lavender-front', back: 'angle-oven-lavender-back' },
  'angle-oven-ivy': { front: 'angle-oven-ivy-front', back: 'angle-oven-ivy-back' },
  'angle-lamp-peony': { front: 'angle-lamp-peony', back: 'angle-lamp-peony' },
  'angle-lamp-lavender': { front: 'angle-lamp-lavender', back: 'angle-lamp-lavender' },
  'angle-lamp-ivy': { front: 'angle-lamp-ivy', back: 'angle-lamp-ivy' },
  'hobby-treadmill-pink': { front: 'hobby-treadmill-pink-front', back: 'hobby-treadmill-pink-back' },
  'hobby-treadmill-lavender': { front: 'hobby-treadmill-lavender-front', back: 'hobby-treadmill-lavender-back' },
  'hobby-treadmill-woodland': { front: 'hobby-treadmill-woodland-front', back: 'hobby-treadmill-woodland-back' },
  'hobby-easel-pink': { front: 'hobby-easel-pink-front', back: 'hobby-easel-pink-back' },
  'hobby-easel-lavender': { front: 'hobby-easel-lavender-front', back: 'hobby-easel-lavender-back' },
  'hobby-easel-woodland': { front: 'hobby-easel-woodland-front', back: 'hobby-easel-woodland-back' },
  'rarefind-bed-celestial': { front: 'rarefind-bed-celestial-front', back: 'rarefind-bed-celestial-back' },
  'rarefind-bed-strawberry': { front: 'rarefind-bed-strawberry-front', back: 'rarefind-bed-strawberry-back' },
  'rarefind-bed-teddy': { front: 'rarefind-bed-teddy-front', back: 'rarefind-bed-teddy-back' },
  'rarefind-bed-vintage-strawberry': { front: 'rarefind-bed-vintage-strawberry-front', back: 'rarefind-bed-vintage-strawberry-back' },
  'rarefind-sofa-strawberry': { front: 'rarefind-sofa-strawberry-front', back: 'rarefind-sofa-strawberry-back' },
  'rarefind-sofa-bear': { front: 'rarefind-sofa-bear-front', back: 'rarefind-sofa-bear-back' },
  'rarefind-sofa-mermaid': { front: 'rarefind-sofa-mermaid-front', back: 'rarefind-sofa-mermaid-back' },
  'rarefind-armchair-mermaid': { front: 'rarefind-armchair-mermaid-front', back: 'rarefind-armchair-mermaid-back' },
  'rarefind-dresser-mermaid': { front: 'rarefind-dresser-mermaid-front', back: 'rarefind-dresser-mermaid-back' },
  'pet-decor-tree-classic': { front: 'pet-decor-tree-classic-front', back: 'pet-decor-tree-classic-back' },
  'pet-decor-tree-pink': { front: 'pet-decor-tree-pink-front', back: 'pet-decor-tree-pink-back' },
  'pet-decor-tree-blue': { front: 'pet-decor-tree-blue-front', back: 'pet-decor-tree-blue-back' },
  'pet-decor-tower-blue': { front: 'pet-decor-tower-blue', back: 'pet-decor-tower-blue' },
  'pet-decor-tower-green': { front: 'pet-decor-tower-green', back: 'pet-decor-tower-green' },
  'hobby-tv-pink': { front: 'hobby-tv-pink-front', back: 'hobby-tv-pink-back' },
  'hobby-tv-lavender': { front: 'hobby-tv-lavender-front', back: 'hobby-tv-lavender-back' },
  'hobby-tv-blue': { front: 'hobby-tv-blue-front', back: 'hobby-tv-blue-back' },
  'hobby-computer-beige': { front: 'hobby-computer-beige-front', back: 'hobby-computer-beige-back' },
  'hobby-computer-black': { front: 'hobby-computer-black-front', back: 'hobby-computer-black-back' },
  'hobby-computer-blue': { front: 'hobby-computer-beige-front', back: 'hobby-computer-blue' },
  'hobby-drafting-table-pink': { front: 'hobby-drafting-table-pink-front', back: 'hobby-drafting-table-pink-back' },
  'hobby-drafting-table-blue': { front: 'hobby-drafting-table-blue-front', back: 'hobby-drafting-table-blue-back' },
  'hobby-guitar': { front: 'hobby-guitar-acoustic-front', back: 'hobby-guitar-acoustic-back' },
  'hobby-guitar-electric': { front: 'hobby-guitar-electric-front', back: 'hobby-guitar-electric-back' },
  'hobby-drum-kit': { front: 'hobby-drum-kit-front', back: 'hobby-drum-kit-back' },
  'hobby-upright-piano': { front: 'hobby-upright-piano-front', back: 'hobby-upright-piano-back' },
  'hobby-grand-piano': { front: 'hobby-grand-piano-front', back: 'hobby-grand-piano-back' },
  'hobby-boombox': { front: 'hobby-boombox-front', back: 'hobby-boombox-back' },
  'hobby-sheet-music-stand': { front: 'hobby-sheet-music-stand-front', back: 'hobby-sheet-music-stand-back' },
  'hobby-yoga-mat': { front: 'hobby-yoga-mat-front', back: 'hobby-yoga-mat-back' },
  'hobby-dumbbells': { front: 'hobby-dumbbell-rack-front', back: 'hobby-dumbbell-rack-back' },
  'hobby-green-screen': { front: 'hobby-green-screen-front', back: 'hobby-green-screen-back' },
  'hobby-video-camera': { front: 'hobby-video-camera-front', back: 'hobby-video-camera-back' },
  'hobby-microphone': { front: 'hobby-standing-microphone-front', back: 'hobby-standing-microphone-back' },
  'hobby-mannequin-classic': { front: 'hobby-mannequin-classic-front', back: 'hobby-mannequin-classic-back' },
  'hobby-mannequin-wire': { front: 'hobby-mannequin-wire-front', back: 'hobby-mannequin-wire-back' },
  'hobby-mannequin-pink': { front: 'hobby-mannequin-pink-front', back: 'hobby-mannequin-pink-back' },
  'blush-bedroom-bed': { front: 'blush-bedroom-bed-front', back: 'blush-bedroom-bed-back' },
  'blush-bedroom-nightstand-lamp': { front: 'blush-bedroom-nightstand-lamp-front', back: 'blush-bedroom-nightstand-lamp-back' },
  'blush-bedroom-vanity-table': { front: 'blush-bedroom-vanity-table-front', back: 'blush-bedroom-vanity-table-back' },
  'blush-bedroom-vanity-stool': { front: 'blush-bedroom-vanity-stool-front', back: 'blush-bedroom-vanity-stool-back' },
  'blush-bedroom-chest-dresser': { front: 'blush-bedroom-chest-dresser-front', back: 'blush-bedroom-chest-dresser-back' },
  'blush-bedroom-wardrobe-armoire': { front: 'blush-bedroom-wardrobe-armoire-front', back: 'blush-bedroom-wardrobe-armoire-back' },
  'blush-bedroom-plush-armchair': { front: 'blush-bedroom-plush-armchair-front', back: 'blush-bedroom-plush-armchair-back' },
  'blush-bedroom-arched-floor-mirror': { front: 'blush-bedroom-arched-floor-mirror-front', back: 'blush-bedroom-arched-floor-mirror-back' },
  'blush-bedroom-tufted-bed-bench': { front: 'blush-bedroom-tufted-bed-bench-front', back: 'blush-bedroom-tufted-bed-bench-back' },
  'blush-bedroom-potted-peony': { front: 'blush-bedroom-potted-peony-front', back: 'blush-bedroom-potted-peony-back' },
  'blush-bedroom-wall-sconce': { front: 'blush-bedroom-wall-sconce', back: 'blush-bedroom-wall-sconce' },
  'blush-bedroom-framed-bow-art': { front: 'blush-bedroom-framed-bow-art', back: 'blush-bedroom-framed-bow-art' },
  'blush-bedroom-floating-book-shelf': { front: 'blush-bedroom-floating-book-shelf', back: 'blush-bedroom-floating-book-shelf' },
};
if (typeof FURNITURE_BATCHES !== 'undefined') {
  FURNITURE_BATCHES.forEach((row) => {
    FURNITURE_ANGLE_ART[row.id] = row.back
      ? { front: row.id + '-front', back: row.id + '-back' }
      : { front: row.id, back: row.id };
  });
}
if (typeof FURNITURE_THEME_ANGLE_ART !== 'undefined') {
  Object.assign(FURNITURE_ANGLE_ART, FURNITURE_THEME_ANGLE_ART);
}
const RETIRED_CLOTHING_IDS = [
  'cloth-peach-gingham-dress', 'cloth-tee', 'cloth-skirt', 'cloth-jeans', 'cloth-sweater', 'cloth-sneakers',
  'cloth-shorts', 'cloth-mint-shoes', 'cloth-sunny-tee', 'cloth-high-tops', 'cloth-mary-jane-shoes',
  'rare-dress', 'rare-coat', 'rare-boots', 'rare-robe',
  'cloth-purple-blouse-1', 'cloth-purple-blouse-2', 'cloth-cinder-gown', 'cloth-damsel-gown',
  'cloth-formal-gown', 'cloth-mermaid-dress', 'cloth-purple-royal', 'cloth-denim-shorts',
  'cloth-basic-denim-shorts', 'cloth-light-denim-shorts', 'cloth-blue-star-tshirt', 'cloth-pink-sneakers',
  'cloth-lavender-off-shoulder-top', 'cloth-lavender-collared-sweater',
  'cloth-lavender-bow-skirt', 'cloth-pleated-pink-skirt',
  'cloth-pink-mary-jane-shoes', 'cloth-purple-mary-janes', 'cloth-black-strappy-heels',
  // The mushroom and froggy caps are part of their hairstyles now.
  'card1-mushroom-hat', 'card2-froggy-hat',
  // Garden Shoes were a second copy of the Green Ballet Shoes art; the Level 2
  // Green Ballet Shoes are the pair that stays.
  'card6-garden-shoes',
  // The card 6 pumpkin dress was a duplicate of the card 4 dress.
  'card6-pumpkin-gardener-dress',
  // These pieces left the game. A save that owns one drops it. An equipped
  // dress falls back to nothing in that slot; accessories are cleared below.
  'cloth-purple-beret', 'cloth-purple-choker-set', 'cloth-purple-tiara',
  'cloth-sunshine-handbag', 'cloth-damsel-dress',
];
// Caps that became part of a hairstyle. A save that owns the cap or the
// cap-free hair gets both styles, so nobody loses a look they paid for.
const CAP_HAIR_SETS = [
  { capId: 'card1-mushroom-hat', cappedHairId: 'card1-mushroom-hair-hat', hairId: 'card1-mushroom-hair' },
  { capId: 'card2-froggy-hat', cappedHairId: 'card2-froggy-hair-hat', hairId: 'card2-froggy-hair' },
];
const RETIRED_HAIR_IDS = [
  'hair-brown-ponytail', 'hair-pony', 'hair-bob', 'hair-blue-bun-bow', 'hair-blue-bob-star', 'hair-bow-pigtails', 'hair-pixie',
  'hair-pink-ponytails', 'hair-ash-blonde', 'hair-bow-buns',
  'rare-hair-aurora', 'rare-hair-curls', 'rare-hair-bows',
  'hair-cornrows', 'hair-side-braid',
  // Tinted colourways of the basic hairstyles are gone: every style is sold in
  // its own colour only, and these ids no longer exist in the catalogue.
  'hair-black-bob-chestnut', 'hair-black-bob-honey', 'hair-black-bob-auburn',
  'hair-black-pixie-chestnut', 'hair-black-pixie-honey', 'hair-black-pixie-auburn',
  'hair-brown-curls-chestnut', 'hair-brown-curls-honey', 'hair-brown-curls-auburn',
  'hair-natural-red-chestnut', 'hair-natural-red-honey', 'hair-natural-red-auburn',
  'hair-side-fringe-ponytail-chestnut', 'hair-side-fringe-ponytail-honey', 'hair-side-fringe-ponytail-auburn',
  'hair-braided-updo-chestnut', 'hair-braided-updo-honey', 'hair-braided-updo-auburn',
  'hair-long-chestnut', 'hair-long-honey', 'hair-long-auburn',
  'hair-half-updo-chestnut', 'hair-half-updo-honey', 'hair-half-updo-auburn',
  'hair-blue-bun-pink-bow-chestnut', 'hair-blue-bun-pink-bow-honey', 'hair-blue-bun-pink-bow-auburn',
  'hair-space-buns-chestnut', 'hair-space-buns-honey', 'hair-space-buns-auburn',
  // These hairstyles left the game. A save that owns or wears one drops it
  // and falls back to the starter hair, the same as any other retired style.
  'hair-long', 'hair-blue-bun-pink-bow', 'hair-space-buns',
];
const RETIRED_FLOOR_IDS = [
  'floor-blush-plank', 'floor-lavender', 'floor-mint-checker', 'floor-honey-herringbone', 'floor-rose-brick', 'floor-plank', 'floor-stone',
  'floor-rustic-wood', 'floor-carpet', 'floor-plank-natural', 'floor-plank-grey', 'floor-plank-pink', 'floor-cobblestone',
  'floor-carpet-pink', 'floor-tile-white-octagon', 'floor-tile-cream-diamond', 'floor-tile-pink-diamond', 'floor-tile-blue-diamond',
  'floor-tile-purple-diamond', 'floor-tile-lavender-octagon', 'floor-tile-blue-octagon', 'floor-tile-peach-octagon',
  'floor-tile-pink-heart', 'floor-rug-sandy-beach', 'floor-beach-shoreline', 'floor-rug-dolphin-wave', 'floor-rug-heart-patchwork',
  'floor-rug-celestial', 'floor-rug-persian', 'floor-rustic-planks',
  // The old wall and floor art was replaced by the new theme set.
  'floor-blue-checker', 'floor-blue-shag-rug', 'floor-charcoal', 'floor-charcoal-shag-rug',
  'floor-cream-carpet', 'floor-cream-checker', 'floor-dark-wood-planks', 'floor-dusty-rose-carpet',
  'floor-green-checker', 'floor-green-grass-path', 'floor-grey-checker', 'floor-light-wood-planks',
  'floor-pink-fur-rug', 'floor-rose-checker', 'floor-rose-fur-rug', 'floor-scandinavian-green',
  'floor-scandinavian-red', 'floor-white-wood-planks',
];
const RETIRED_WALL_IDS = [
  'wall-pink-stripe', 'wall-blue-floral', 'wall-wood-panel', 'wall-rose-brick', 'wall-yellow-gingham',
  'wall-brick-pink', 'wall-brick-blue', 'wall-paint-blue', 'wall-stripes-pink', 'wall-deep-blue', 'wall-granny-floral',
  'wall-stars-clouds', 'wall-vintage', 'wall-stripes-purple', 'wall-vintage-2', 'wall-plain-white',
  'wall-blue-wood-wainscot', 'wall-cream-yellow-white-wainscot', 'wall-cream-wood-wainscot', 'wall-lilac-wood-trim',
  'wall-lilac-wood-wainscot', 'wall-mint-white-wainscot', 'wall-mint-wood-wainscot', 'wall-red-brick',
  'wall-light-blue-brick', 'wall-weathered-wood', 'wall-rustic-planks',
  // The old wall and floor art was replaced by the new theme set.
  'wall-night-sky', 'wall-rose-garden-arch', 'wall-scandinavian-pink', 'wall-scandinavian-white',
  'wall-scandinavian-black', 'wall-scandinavian-blue', 'wall-scandinavian-green',
  'wall-scandinavian-purple', 'wall-scandinavian-red', 'wall-scandinavian-yellow',
];
const RETIRED_BACKGROUND_IDS = [
  'background-sakura', 'background-city', 'background-sewing-shop-2',
  // The two garden backdrops were replaced by the Sunflower Field prize.
  'background-overgrown-garden', 'background-sunflower-garden',
];
const RETIRED_PLACEHOLDER_FURNITURE_IDS = ['furn-chair', 'furn-rug', 'furn-lamp', 'furn-plant', 'furn-table'];
const RETIRED_FURNITURE_PREFIXES = [
  'basic-bed-', 'basic-wardrobe-', 'basic-fridge-', 'basic-oven-', 'basic-stove-',
  'basic-sofa-', 'basic-chair-', 'basic-rug-', 'basic-clock-', 'basic-dresser-', 'basic-desk-', 'basic-table-',
  'rare-bed-', 'rare-sofa-', 'rare-armchair-', 'rare-fridge-', 'rare-oven-', 'rare-rug-', 'rarefind-rug-', 'rare-standing-clock-',
  'pet-bed', 'pet-bowl', 'pet-scratcher', 'pet-cat-tree', 'pet-toy', 'pet-fish-toy', 'pet-bone-toy',
  'rare-pet-bed', 'rare-pet-toy',
];
const RETIRED_FURNITURE_IDS = [
  'bed', 'fridge', 'stove', 'basic-window-pink', 'rare-sofa', 'rare-loveseat', 'rare-vanity', 'rare-swing',
  'pet-fish', 'rare-fish-tank', 'rarefind-bed-mermaid', 'rarefind-bookcase-mermaid',
  'angle-sofa-garden', 'hobby-sketching', 'rarefind-wardrobe-mermaid',
];
function isRetiredFurnitureId(id) {
  return typeof id === 'string' && (RETIRED_FURNITURE_IDS.includes(id) ||
    RETIRED_FURNITURE_PREFIXES.some((prefix) => id.startsWith(prefix)));
}

// Starting room: the worn cabin set sits in these spots, and every piece is also
// owned in the inventory so it can be put away, moved and restored.
//   the door sits on the left wall around rows 2-3 (see ROOM_CAL.door)
//   fridge and oven sit together on the lower-left kitchen side, with the oven
//   turned against the left wall and joined to the fridge's screen-right side
//   bed and bookcase along the screen right wall (the gy = 0 edge), shifted
//   left so they sit nearer the middle of that wall: the bookcase lies flat
//   against it (rotation 1, a 2 x 1 footprint) and still draws its front art,
//   with the bed turned so its headboard is against the wall.
const DEFAULT_ROOM_ITEMS = [
  { id: 'placed_cabin-fridge-rusty', catalogId: 'cabin-fridge-rusty', sprite: 'decor', gx: 0, gy: 6, w: 1, h: 1, rotation: 0 },
  { id: 'placed_cabin-oven-rusty', catalogId: 'cabin-oven-rusty', sprite: 'decor', gx: 1, gy: 6, w: 1, h: 1, rotation: 1 },
  { id: 'placed_cabin-bookshelf-dusty', catalogId: 'cabin-bookshelf-dusty', sprite: 'decor', gx: 2, gy: 0, w: 2, h: 1, rotation: 1 },
  // The bed is turned so its headboard rests against the back wall.
  { id: 'placed_cabin-bed-broken', catalogId: 'cabin-bed-broken', sprite: 'decor', gx: 4, gy: 0, w: 2, h: 3, rotation: 1 },
];
// Restoring a worn piece swaps it for the clean version of the same footprint.
const RESTORE_COST = 50;
const RESTORABLE_FURNITURE = {
  'cabin-fridge-rusty': 'cabin-fridge-restored',
  'cabin-oven-rusty': 'cabin-oven-restored',
  'cabin-bookshelf-dusty': 'cabin-bookshelf-restored',
  'cabin-bed-broken': 'cabin-bed-restored',
};
// The clean versions are not handed out beside the worn ones: a piece is only
// owned in its restored form once the player has paid to restore it.
const RESTORED_STARTER_FURNITURE_IDS = new Set(Object.values(RESTORABLE_FURNITURE));
// The two back walls each carry an eight-by-four isometric grid of cells: eight
// columns wide and four rows tall, for hanging decorations (posters, clocks,
// windows, shelves). Their four corners were measured off the neon green grid
// template the room picture is temporarily showing, whose own wall grid is eight
// columns by four rows: each wall's outer end, the seven vertical lines between
// its columns and the corner seam between the two walls. They are kept as
// fractions of the picture: the top-left corner of each wall, its top-right one,
// its bottom-right one and its bottom-left one.
const LEFT_WALL_CORNERS = {
  topLeft: { x: 0.0781, y: 0.3841 },
  topRight: { x: 0.4948, y: 0.1445 },
  bottomRight: { x: 0.4948, y: 0.3737 },
  bottomLeft: { x: 0.0781, y: 0.6133 },
};
const RIGHT_WALL_CORNERS = {
  topLeft: { x: 0.4948, y: 0.1445 },
  topRight: { x: 0.9115, y: 0.3763 },
  bottomRight: { x: 0.9115, y: 0.6107 },
  bottomLeft: { x: 0.4948, y: 0.3737 },
};
const WALL_COLS = 8;
const WALL_ROWS = 4;
// The door is cut through the back-left wall, so nothing can hang over the
// columns it takes up.
const WALL_DOOR_COLUMNS = [4, 5];
// Both eight-by-four grids were drawn over the walls while the corners were
// being checked. They are off again now the rooms use the drawn coverings.
const SHOW_WALL_GRIDS = false;
const SINGLE_BED_IDS = ['basic-bed-pink', 'basic-bed-blue', 'angle-bed'];
// Footprints are measured on the 8 × 8 floor grid and kept small so several
// pieces fit in one room. Every placeable item is sized from this table or, for
// new shop items, from defaultFurnitureSize below.
const FURNITURE_SIZES = {
  // Beds lie with their long side across the room (down-right), so their grid
  // highlight follows the base of the bed rather than crossing it.
  'bed': [3, 2],
  'basic-bed-pink': [3, 1], 'basic-bed-blue': [3, 1], 'angle-bed': [3, 1],
  'basic-bed-lavender': [3, 2], 'basic-bed-patchwork': [3, 2], 'basic-bed-rose': [3, 2], 'basic-bed-cream': [3, 2],
  'rare-bed-mermaid': [3, 2], 'rare-bed-royal': [3, 2], 'rare-bed-teddy': [3, 2], 'rare-bed-garden': [3, 2], 'rare-bed-moonlight': [3, 2],
  'angle-bed-patchwork': [3, 2], 'angle-bed-lavender-canopy': [3, 2], 'angle-bed-garden': [3, 2],
  'rarefind-bed-celestial': [3, 2], 'rarefind-bed-strawberry': [3, 2], 'rarefind-bed-teddy': [3, 2], 'rarefind-bed-vintage-strawberry': [3, 2],
  'furn-rug': [2, 3], 'rare-sofa': [3, 1], 'rare-vanity': [2, 1],
  'rarefind-rug-large-strawberry': [3, 4], 'rarefind-rug-bear': [2, 3], 'rarefind-rug-strawberry': [2, 3],
  'rarefind-sofa-strawberry': [3, 1], 'rarefind-sofa-bear': [3, 1], 'rarefind-sofa-mermaid': [3, 1],
  'rarefind-armchair-mermaid': [1, 1], 'rarefind-dresser-mermaid': [2, 1],
  'rare-swing': [1, 1], 'rare-loveseat': [2, 1],
  'hobby-sewing': [2, 1], 'hobby-bookcase': [1, 2],
  'hobby-dumbbells': [1, 1], 'hobby-yoga-mat': [1, 1], 'hobby-microphone': [1, 1],
  'hobby-guitar': [1, 1], 'hobby-drum-kit': [2, 1], 'hobby-ballet-barre': [2, 1],
  'hobby-upright-piano': [1, 2], 'hobby-grand-piano': [2, 2],
  'hobby-tv-pink': [1, 3], 'hobby-tv-lavender': [1, 3], 'hobby-tv-blue': [1, 3], 'hobby-tv-console': [1, 3],
  'hobby-computer-beige': [1, 2], 'hobby-computer-black': [1, 2], 'hobby-computer-pink': [1, 2], 'hobby-computer-blue': [1, 2],
  'hobby-drafting-table-pink': [1, 2], 'hobby-drafting-table-blue': [1, 2], 'hobby-full-length-mirror': [1, 2],
  'hobby-guitar-electric': [1, 1], 'hobby-boombox': [1, 1], 'hobby-sheet-music-stand': [1, 2],
  'hobby-green-screen': [2, 1], 'hobby-video-camera': [1, 1],
  'hobby-mannequin-classic': [1, 1], 'hobby-mannequin-wire': [1, 1], 'hobby-mannequin-pink': [1, 1],
  'angle-sofa': [2, 1], 'angle-armchair': [1, 1], 'angle-dining-chair': [1, 2],
  'angle-table-mint': [2, 2], 'angle-table-peach': [2, 2], 'angle-bookcase': [1, 2],
  'angle-sofa-peony': [3, 1], 'angle-sofa-lavender': [3, 1], 'angle-sofa-garden': [3, 1],
  'angle-counter-blush': [3, 1], 'angle-counter-lavender': [3, 1], 'angle-counter-ivy': [3, 1],
  'angle-fridge-peony': [1, 2], 'angle-fridge-lavender': [1, 2], 'angle-fridge-ivy': [1, 2],
  'angle-sink-blush': [1, 1], 'angle-sink-lavender': [1, 1], 'angle-sink-mint': [1, 1], 'angle-sink-rustic': [1, 1],
  'cabin-bed-broken': [3, 2], 'cabin-bed-restored': [3, 2],
  'cabin-bookshelf-dusty': [1, 2], 'cabin-bookshelf-restored': [1, 2],
  'cabin-fridge-rusty': [1, 1], 'cabin-fridge-restored': [1, 1],
  'cabin-oven-rusty': [1, 1], 'cabin-oven-restored': [1, 1],
  'hobby-sewing-pink': [2, 1], 'hobby-sewing-lavender': [2, 1], 'hobby-sewing-green': [2, 1],
  'angle-oven-peony': [1, 1], 'angle-oven-lavender': [1, 1], 'angle-oven-ivy': [1, 1],
  'angle-lamp-peony': [1, 1], 'angle-lamp-lavender': [1, 1], 'angle-lamp-ivy': [1, 1],
  'angle-arcade-machine': [2, 1],
  'hobby-treadmill-pink': [2, 1], 'hobby-treadmill-lavender': [2, 1], 'hobby-treadmill-woodland': [2, 1],
  'hobby-easel-pink': [1, 2], 'hobby-easel-lavender': [1, 2], 'hobby-easel-woodland': [1, 2],
  'pet-cat': [1, 1], 'pet-cat-brown': [1, 1], 'pet-cat-white': [1, 1],
  'pet-dog': [2, 1], 'pet-dog-sausage': [1, 1], 'pet-dog-maltese': [1, 1],
  'pet-decor-tree-classic': [1, 1], 'pet-decor-tree-pink': [1, 1], 'pet-decor-tree-blue': [1, 1],
  'pet-decor-bed-classic': [1, 1], 'pet-decor-bed-pink': [1, 1], 'pet-decor-bed-blue': [1, 1],
  'pet-decor-bed-classic-large': [2, 1], 'pet-decor-bed-pink-large': [2, 1], 'pet-decor-bed-blue-large': [2, 1],
  'pet-decor-feeder-classic': [1, 1], 'pet-decor-feeder-pink': [1, 1], 'pet-decor-feeder-blue': [1, 1],
  'pet-decor-tower-blue': [1, 1], 'pet-decor-tower-green': [1, 1],
  'pet-fish-tank-classic': [2, 1], 'pet-fish-tank-modern-black': [2, 1], 'pet-fish-tank-scandi-white': [2, 1],
};
function rotatedFootprint(size, rotation) {
  return rotation % 2 ? { w: size.h, h: size.w } : { w: size.w, h: size.h };
}
function bedGridSize(item) {
  const catalogId = typeof item === 'string' ? item : item && (item.catalogId || item.id);
  if (!catalogId) return null;
  const catalogItem = shopItemById(catalogId);
  if (catalogItem && catalogItem.category === 'pets') return null;
  const label = (catalogId + ' ' + (catalogItem ? catalogItem.name : '')).toLowerCase().replace(/[-_]+/g, ' ');
  if (!/\bbed\b/.test(label)) return null;
  const rotation = item && typeof item === 'object' && Number.isFinite(item.rotation) ? item.rotation : 0;
  return furnitureFootprint(catalogId, rotation);
}
// How much wall each flat piece covers, in wall grid cells: the wall is 8 cells
// across and 6 up, so a picture two cells square hangs about a quarter of its
// width. Anything not listed here takes a single cell.
const WALL_ART_SIZES = {
  'angle-l5-cloud-shelf': [2, 1],
  'angle-l5-teakettle-shelf': [2, 1],
  'angle-l5-plate-rack': [2, 1],
  'angle-l5-ribbon-banner': [3, 1],
  'angle-l5-crescent-sconce': [1, 1],
  'angle-l5-shell-sconce': [1, 1],
  'angle-l5-lotus-lamp': [1, 1],
  'angle-l5-star-lamp': [1, 1],
  'angle-l5-butterfly-lamp': [1, 1],
  'angle-l5-flower-frame': [1, 1],
  'angle-l5-chandelier-lamp': [2, 2],
  'angle-l5-fashion-pinboard': [2, 2],
  'angle-l5-ribbon-tapestry': [2, 2],
  'angle-l5-rose-window': [2, 2],
};
function wallItemFootprint(item) {
  const catalogId = typeof item === 'string' ? item : item && (item.catalogId || item.id);
  // A piece the tile table measures for a wall takes the cells it names there.
  const tileSpec = FURNITURE_TILE_SPECS[catalogId];
  if (tileSpec && tileSpec.surface !== 'floor') {
    return {
      w: Math.max(1, Math.round(tileSpec.wCols || 1)),
      h: Math.max(1, Math.ceil(tileSpec.hRows || 1)),
    };
  }
  if (isWallClockItem(item)) return { w: 2, h: 2 };
  if (catalogId === 'hobby-full-length-mirror') return { w: 3, h: 3 };
  const wallArt = WALL_ART_SIZES[catalogId];
  if (wallArt) return { w: wallArt[0], h: wallArt[1] };
  const catalogItem = typeof shopItemById === 'function' ? shopItemById(catalogId) : null;
  if (catalogItem && Array.isArray(catalogItem.wallSize)) return { w: catalogItem.wallSize[0], h: catalogItem.wallSize[1] };
  if (item && typeof item === 'object' && Number.isInteger(item.wallW) && Number.isInteger(item.wallH)) {
    return { w: item.wallW, h: item.wallH };
  }
  return { w: 1, h: 1 };
}

/* ---------------- one tile footprint per piece ----------------
   A piece is not drawn at a size of its own. Its picture is cropped tight to the
   pixels it paints, then drawn across the isometric cells its footprint covers,
   with its bottom-front corner on the near corner of those cells. So a piece that
   takes three cells is as wide as those three cells on screen, and it lines up
   with the floor grid instead of floating over it. */

// What each kind of piece stands on (floor, or one of the two back walls), how
// many cells it takes across (wCols) and deep (dRows, or hRows on a wall), and
// where its bottom-front corner sits inside its own picture (anchorX: 0 is the
// left edge, 1 the right one). Anything not listed starts from the sizes above,
// with an anchor found in its own art.
const FURNITURE_TILE_SPECS = {
  // bedroom_bed_front-Photoroom.png: the pastel bed lies three across and two deep.
  'basic-bed-pink': { surface: 'floor', wCols: 3, dRows: 2, anchorX: 0.55 },
  // bedroom_armoire_front.png: narrow, two cells deep.
  'angle-l8-bedroom-armoire': { surface: 'floor', wCols: 1, dRows: 2, anchorX: 0.27 },
  // bedroom_boho_nightstand_front.png: one cell, its front corner left of centre.
  'angle-l12-bedroom-boho-nightstand': { surface: 'floor', wCols: 1, dRows: 1, anchorX: 0.39 },
  // bedroom_cameo_frame.png: a small frame on the back-right wall.
  'angle-l8-bedroom-cameo-frame': { surface: 'rightWall', wCols: 1, hRows: 1.5 },
};

// Each piece's cropped picture, found once from the pixels it paints: the tight
// box around them (so empty padding never skews the size or the placement) and
// the bottom-front corner, read from the lowest rows of those pixels.
const FURNITURE_SPRITE_METRICS = new Map();

function furnitureSpriteMetrics(sprite) {
  if (!sprite || !sprite.width || !sprite.height) return null;
  if (FURNITURE_SPRITE_METRICS.has(sprite)) return FURNITURE_SPRITE_METRICS.get(sprite);
  let metrics = null;
  try {
    const pixels = sprite.getContext('2d', { willReadFrequently: true })
      .getImageData(0, 0, sprite.width, sprite.height).data;
    let minX = sprite.width, minY = sprite.height, maxX = -1, maxY = -1;
    for (let y = 0; y < sprite.height; y++) {
      for (let x = 0; x < sprite.width; x++) {
        if (pixels[(y * sprite.width + x) * 4 + 3] <= 12) continue;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
    if (maxX >= 0) {
      // The bottom-front corner: the average X of the lowest two or three rows of
      // opaque pixels, read across the cropped picture.
      const lastRow = maxY;
      const firstRow = Math.max(minY, lastRow - 2);
      let sumX = 0, count = 0;
      for (let y = firstRow; y <= lastRow; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (pixels[(y * sprite.width + x) * 4 + 3] <= 12) continue;
          sumX += x;
          count += 1;
        }
      }
      const cropW = maxX - minX + 1;
      metrics = {
        cropX: minX,
        cropY: minY,
        cropW,
        cropH: maxY - minY + 1,
        anchorX: count ? Math.min(1, Math.max(0, (sumX / count - minX) / cropW)) : 0.5,
      };
    }
  } catch (error) {
    metrics = null;
  }
  FURNITURE_SPRITE_METRICS.set(sprite, metrics);
  return metrics;
}

// The cells a placed piece covers and the anchor it hangs from. A piece turned
// sideways is drawn mirrored, so its anchor mirrors with it and its footprint
// swaps across and deep.
function furnitureTileSpec(item) {
  const catalogId = typeof item === 'string' ? item : item && (item.catalogId || item.id);
  const override = FURNITURE_TILE_SPECS[catalogId] || null;
  const rotation = item && typeof item === 'object' && Number.isFinite(item.rotation) ? item.rotation : 0;
  if (isWallMountedItem(item) || (override && override.surface !== 'floor')) {
    const size = wallItemFootprint(item);
    return {
      surface: override && override.surface !== 'floor'
        ? override.surface
        : (item && item.wallSide === 'left' ? 'leftWall' : 'rightWall'),
      wCols: size.w,
      dRows: size.h,
      anchorX: override && Number.isFinite(override.anchorX) ? override.anchorX : null,
      wall: true,
    };
  }
  const footprint = furnitureFloorFootprint(item);
  const flipped = rotation % 2 === 1;
  return {
    surface: 'floor',
    wCols: footprint.w,
    dRows: footprint.h,
    anchorX: override && Number.isFinite(override.anchorX)
      ? (flipped ? 1 - override.anchorX : override.anchorX)
      : null,
    wall: false,
  };
}

// Half of one floor tile across the room. It comes from the floor's own span,
// not from where a piece happens to stand, so every piece keeps one size: a
// three-by-three bed is as wide in a corner as it is in the middle.
function floorUnitHalfWidth() {
  const corners = FLOOR_CORNERS;
  const width = geo ? geo.W : 1;
  return Math.max(1, ((corners.right.x - corners.left.x) * width) / (2 * GRID_COLS));
}

// A dragged floor piece is snapped inside the grid at its full footprint: past
// any border it locks flush against that border instead of shrinking, cropping
// or slipping out of the room.
function clampFloorCell(col, row, wCols, dRows) {
  return {
    col: Math.max(0, Math.min(GRID_COLS - wCols, Math.round(col))),
    row: Math.max(0, Math.min(GRID_ROWS - dRows, Math.round(row))),
  };
}

// A dragged wall piece is kept inside the wall grid, and off the door on the
// back-left wall by snapping to whichever side of it is nearer.
function clampWallColumn(side, col, wCols) {
  if (side !== 'left') return col;
  const doorStart = WALL_DOOR_COLUMNS[0];
  const doorEnd = WALL_DOOR_COLUMNS[WALL_DOOR_COLUMNS.length - 1] + 1;
  if (col + wCols <= doorStart || col >= doorEnd) return col;
  const options = [];
  if (doorStart - wCols >= 0) options.push({ col: doorStart - wCols, distance: Math.abs(col - (doorStart - wCols)) });
  if (doorEnd <= WALL_COLS - wCols) options.push({ col: doorEnd, distance: Math.abs(doorEnd - col) });
  if (!options.length) return col;
  options.sort((a, b) => a.distance - b.distance);
  return options[0].col;
}

// The wall cell nearest a pixel on a wall, even off the wall itself: the read
// back is clamped to the wall, so a piece dragged past the wall stops flush
// against its edge.
function wallCellFromPoint(px, py, side) {
  const point = wallPoint(px, py, side);
  return {
    col: Math.max(0, Math.min(WALL_COLS - 1, Math.round(point.col))),
    row: Math.max(0, Math.min(WALL_ROWS - 1, Math.round(point.row))),
  };
}

// A floor piece drawn across the cells it stands on: its width is half a tile
// for every cell it takes both ways, so it is the same size everywhere in the
// room, and its bottom-front corner sits on the near corner of its cells. Nothing
// is clipped away, so a tall piece on the back border rises in front of the wall.
function drawTiledFloorPiece(ctx, it, art, depth, rotation) {
  const metrics = furnitureSpriteMetrics(art) || {
    cropX: 0, cropY: 0, cropW: art.width, cropH: art.height, anchorX: 0.5,
  };
  const footprint = furnitureFloorFootprint(it);
  const spec = furnitureTileSpec(it);
  const flipped = rotation % 2 === 1;
  const anchor = spec.anchorX == null
    ? (flipped ? 1 - metrics.anchorX : metrics.anchorX)
    : spec.anchorX;
  const targetW = Math.max(1, Math.round((footprint.w + footprint.h) * floorUnitHalfWidth()));
  const targetH = Math.max(1, Math.round(targetW * (metrics.cropH / metrics.cropW)));
  const base = gridToScreen(footprint.gx + footprint.w, footprint.gy + footprint.h);
  const drawX = Math.round(base.x - anchor * targetW);
  const drawY = Math.round(base.y - targetH);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flipped) {
    ctx.translate(drawX + targetW, drawY);
    ctx.scale(-1, 1);
    ctx.drawImage(art, metrics.cropX, metrics.cropY, metrics.cropW, metrics.cropH, 0, 0, targetW, targetH);
  } else {
    ctx.drawImage(art, metrics.cropX, metrics.cropY, metrics.cropW, metrics.cropH, drawX, drawY, targetW, targetH);
  }
  ctx.restore();
  HIT.push({ x: drawX, y: drawY, w: targetW, h: targetH, depth, id: it.id });
}

// The cells a drag is over, tinted green where the piece can go and red where it
// would collide, so it can be seen locking cleanly against the room's border.
function drawDragFootprint() {
  if (!decorDrag || !decorDrag.cell) return;
  const cell = decorDrag.cell;
  ctx.save();
  ctx.fillStyle = cell.valid ? 'rgba(112, 208, 148, 0.34)' : 'rgba(224, 106, 118, 0.34)';
  ctx.strokeStyle = cell.valid ? 'rgba(74, 170, 116, 0.92)' : 'rgba(186, 66, 82, 0.92)';
  ctx.lineWidth = 2;
  if (cell.wall) {
    const metrics = wallGridMetrics();
    for (let column = cell.col; column < cell.col + cell.w; column++) {
      for (let row = cell.row; row < cell.row + cell.h; row++) {
        const points = wallCellPoints(cell.side, column, row, metrics);
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  } else {
    for (let column = cell.col; column < cell.col + cell.w; column++) {
      for (let row = cell.row; row < cell.row + cell.h; row++) {
        const points = [
          gridToScreen(column, row),
          gridToScreen(column + 1, row),
          gridToScreen(column + 1, row + 1),
          gridToScreen(column, row + 1),
        ];
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
function wallSpaceCount(item) {
  const size = wallItemFootprint(item);
  return size.w * size.h;
}
function isWallMountedItem(item) {
  const catalogId = typeof item === 'string' ? item : item && (item.catalogId || item.id);
  if (!catalogId) return false;
  if (item && typeof item === 'object' && item.wallMounted && !item.catalogId) return true;
  const catalogItem = typeof shopItemById === 'function' ? shopItemById(catalogId) : null;
  if (catalogItem && catalogItem.wallMounted) return true;
  return catalogId.startsWith('basic-clock-') || catalogId.startsWith('rarefind-clock-') ||
    catalogId === 'basic-window-pink' || catalogId === 'hobby-full-length-mirror' ||
    LEVEL_FIVE_WALL_IDS.includes(catalogId);
}
function isWallClockItem(item) {
  const catalogId = typeof item === 'string' ? item : item && (item.catalogId || item.id);
  return !!catalogId && (catalogId.startsWith('basic-clock-') || catalogId.startsWith('rarefind-clock-') || catalogId === 'basic-window-pink');
}
const PROFILE_SKILLS = [
  ['cooking', 'Cooking'], ['sketching', 'Drawing'], ['dancing', 'Dancing'],
  ['fitness', 'Fitness'], ['painting', 'Painting'], ['singing', 'Singing'],
  ['sewing', 'Sewing'], ['writing', 'Writing'], ['musicality', 'Musicality'],
  ['charisma', 'Charisma'], ['knowledge', 'Knowledge'],
];
const CAREER_LADDERS = {
  artist: ['Art Student', 'Studio Assistant', 'Working Artist', 'Gallery Artist', 'Art Director'],
  fitness: ['Trainee Coach', 'Fitness Coach', 'Senior Instructor', 'Head Trainer', 'Studio Director'],
  'personal-trainer': ['Trainee Trainer', 'Personal Trainer', 'Senior Trainer', 'Head Trainer', 'Fitness Director'],
  gymnast: ['Gymnastics Trainee', 'Junior Gymnast', 'Competitive Gymnast', 'Elite Gymnast', 'Olympic Gymnast'],
  dancer: ['Dance Student', 'Ensemble Dancer', 'Featured Dancer', 'Principal Dancer', 'Artistic Director'],
  musician: ['Music Student', 'Session Musician', 'Recording Artist', 'Music Director', 'Legendary Musician'],
  author: ['Junior Writer', 'Contributor', 'Published Author', 'Bestselling Author', 'Lead Author'],
  actress: ['Background Performer', 'Supporting Actress', 'Rising Star', 'Leading Actress', 'Award Winner'],
  fashion: ['Design Assistant', 'Junior Designer', 'Fashion Designer', 'Lead Designer', 'Creative Director'],
  chef: ['Prep Cook', 'Line Cook', 'Sous Chef', 'Head Chef', 'Executive Chef'],
  popstar: ['Street Performer', 'Backup Vocalist', 'Rising Star', 'Headliner', 'Pop Icon'],
  vet: ['Vet Assistant', 'Junior Veterinarian', 'Veterinarian', 'Senior Veterinarian', 'Clinic Director'],
};
const CAREER_SKILLS = {
  artist: ['painting', 'sketching'], fitness: ['fitness'],
  'personal-trainer': ['fitness'], gymnast: ['fitness'], dancer: ['dancing'],
  musician: ['musicality'], author: ['writing'], actress: ['charisma'],
  fashion: ['sewing', 'sketching'], chef: ['cooking'],
  popstar: ['singing', 'dancing'], vet: ['knowledge'],
};
function defaultRoomItems() { return DEFAULT_ROOM_ITEMS.map((item) => ({ ...item })); }
function getRoomItems() { return S && Array.isArray(S.roomItems) ? S.roomItems : DEFAULT_ROOM_ITEMS; }
const MAX_ROOMS = 10;
const ROOM_COST_STEP = 750;
function roomUnlockCost(roomIndex) { return roomIndex * ROOM_COST_STEP; }
function unlockedRoomCount() {
  if (!S) return 1;
  const savedCount = Number(S.unlockedRoomCount);
  if (Number.isInteger(savedCount)) return Math.max(1, Math.min(MAX_ROOMS, savedCount));
  return S.secondRoomUnlocked ? 2 : 1;
}
function activeRoomIndex() {
  const index = S ? Number(S.activeRoomIndex) : 0;
  return Number.isInteger(index) && index >= 0 && index < unlockedRoomCount() ? index : 0;
}
function emptyRoomSnapshot() {
  return { roomItems: [], roomWallId: ROOM_DEFAULT_WALL_ID, roomFloorId: ROOM_DEFAULT_FLOOR_ID };
}
function roomSnapshotFromState() {
  return {
    roomItems: Array.isArray(S.roomItems) ? S.roomItems.map((item) => ({ ...item })) : [],
    roomWallId: S.roomWallId || ROOM_DEFAULT_WALL_ID,
    roomFloorId: S.roomFloorId || ROOM_DEFAULT_FLOOR_ID,
  };
}
function normalizeRoomSnapshot(room) {
  const source = room && typeof room === 'object' ? room : {};
  const occupiedWallCells = new Set();
  const placedFloorItems = [];
  const wallCellsAreFree = (side, col, row, size) => {
    if (col < 0 || row < 0 || col + size.w > WALL_COLS || row + size.h > WALL_ROWS) return false;
    if (wallCellInDoorway({ side, col }, size)) return false;
    for (let x = col; x < col + size.w; x++) {
      for (let y = row; y < row + size.h; y++) {
        if (occupiedWallCells.has(side + ':' + x + ':' + y)) return false;
      }
    }
    return true;
  };
  const reserveWallCells = (side, col, row, size) => {
    for (let x = col; x < col + size.w; x++) {
      for (let y = row; y < row + size.h; y++) occupiedWallCells.add(side + ':' + x + ':' + y);
    }
  };
  const roomItems = Array.isArray(source.roomItems) ? source.roomItems.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    const id = item.catalogId || item.id;
    return !RETIRED_CLOTHING_IDS.includes(id) && !RETIRED_PLACEHOLDER_FURNITURE_IDS.includes(id) && !isRetiredFurnitureId(id);
  }).map((item) => {
    const normalized = { ...item };
    const catalogId = normalized.catalogId || normalized.id;
    const previousRotation = Number.isFinite(normalized.rotation) ? Math.trunc(normalized.rotation) : 0;
    normalized.rotation = ((previousRotation % 4) + 4) % 4;
    if (isWallMountedItem(normalized)) {
      normalized.wallMounted = true;
      normalized.w = 1;
      normalized.h = 1;
      const size = wallItemFootprint(normalized);
      let cell = ['left', 'right'].includes(normalized.wallSide) && Number.isInteger(normalized.wallCol) &&
        Number.isInteger(normalized.wallRow) && wallCellsAreFree(normalized.wallSide, normalized.wallCol, normalized.wallRow, size)
        ? { side: normalized.wallSide, col: normalized.wallCol, row: normalized.wallRow } : null;
      if (!cell) {
        for (const side of ['right', 'left']) {
          for (let row = 0; row < WALL_ROWS && !cell; row++) {
            for (let col = 0; col < WALL_COLS; col++) {
              if (wallCellsAreFree(side, col, row, size)) { cell = { side, col, row }; break; }
            }
          }
          if (cell) break;
        }
      }
      if (cell) {
        normalized.wallSide = cell.side;
        normalized.wallCol = cell.col;
        normalized.wallRow = cell.row;
        reserveWallCells(cell.side, cell.col, cell.row, size);
      }
      normalized.wallW = size.w;
      normalized.wallH = size.h;
      normalized.gx = 0;
      normalized.gy = 0;
      normalized.rotation = isWallClockItem(normalized) && previousRotation % 2 ? 1 : 0;
      return normalized;
    }
    const size = bedGridSize(normalized) || furnitureFootprint(catalogId, normalized.rotation);
    normalized.w = size.w;
    normalized.h = size.h;
    const edgeMargin = PET_ANIMAL_IDS.includes(catalogId) ? PET_EDGE_MARGIN : FLOOR_EDGE_MARGIN;
    const originalGX = Number(normalized.gx), originalGY = Number(normalized.gy);
    const canPlaceAt = (gx, gy) => gx >= edgeMargin && gy >= edgeMargin &&
      gx + size.w <= GRID - edgeMargin && gy + size.h <= GRID - edgeMargin &&
      !placedFloorItems.some((other) => gx < other.gx + other.w && gx + size.w > other.gx &&
        gy < other.gy + other.h && gy + size.h > other.gy);
    let gx = Math.max(edgeMargin, Math.min(Number.isFinite(originalGX) ? Math.round(originalGX) : 0, GRID - edgeMargin - size.w));
    let gy = Math.max(edgeMargin, Math.min(Number.isFinite(originalGY) ? Math.round(originalGY) : 0, GRID - edgeMargin - size.h));
    if (!canPlaceAt(gx, gy)) {
      const step = 1;
      let replacement = null;
      for (let y = edgeMargin; y <= GRID - edgeMargin - size.h && !replacement; y += step) {
        for (let x = edgeMargin; x <= GRID - edgeMargin - size.w; x += step) {
          if (canPlaceAt(x, y)) { replacement = { gx: x, gy: y }; break; }
        }
      }
      if (replacement) { gx = replacement.gx; gy = replacement.gy; }
    }
    normalized.gx = gx;
    normalized.gy = gy;
    placedFloorItems.push(normalized);
    return normalized;
  }) : [];
  return {
    roomItems,
    roomWallId: ROOM_WALL_IDS.includes(source.roomWallId) ? source.roomWallId : ROOM_DEFAULT_WALL_ID,
    roomFloorId: ROOM_FLOOR_IDS.includes(source.roomFloorId) ? source.roomFloorId : ROOM_DEFAULT_FLOOR_ID,
  };
}
function saveCurrentRoomState() {
  if (!S) return;
  S.unlockedRoomCount = unlockedRoomCount();
  S.secondRoomUnlocked = S.unlockedRoomCount > 1;
  S.activeRoomIndex = activeRoomIndex();
  if (!Array.isArray(S.rooms)) S.rooms = [];
  while (S.rooms.length < MAX_ROOMS) S.rooms.push(null);
  S.rooms[S.activeRoomIndex] = roomSnapshotFromState();
}
// The door sits on the left-back wall between tiles 5 and 6; its clickable area
// is ROOM_CAL.door.
const DOOR_GY = 5.5;

// The floor's four corners, as fractions of the shared room frame: the back
// corner is the grid's (0, 0), the right (GRID_COLS, 0), the front
// (GRID_COLS, GRID_ROWS) and the left (0, GRID_ROWS). They are measured off the
// thin outline's own floor diamond — its wall sides run vertically, its floor
// corners kink at the wall bases and its bottom vertex is the silhouette's
// lowest point — and the floor picture is stretched by the matching affine
// (see resizeRoom) so its corners reach those points.
const FLOOR_CORNERS = {
  top: { x: 0.4943, y: 0.379 },
  right: { x: 0.9245, y: 0.6172 },
  bottom: { x: 0.5052, y: 0.8594 },
  left: { x: 0.0742, y: 0.6172 },
};
const GRID_COLS = GRID;
const GRID_ROWS = GRID;

// where the imported room picture's floor grid sits inside the picture
// (fractions of the image): the back corner, the whole step from it to the right
// corner across and to the left corner down, and the door's clickable area, all
// taken from the four corners above so everything on the floor shares one grid.
const ROOM_CAL = {
  tx: FLOOR_CORNERS.top.x, ty: FLOOR_CORNERS.top.y,
  htw: (FLOOR_CORNERS.right.x - FLOOR_CORNERS.top.x) / GRID_COLS,
  hth: (FLOOR_CORNERS.bottom.y - FLOOR_CORNERS.top.y) / GRID_ROWS,
  door: { x: 0.345, y: 0.232, w: 0.105, h: 0.23 },
};
const OBJ = {
  bed: {
    name: 'Cozy Bed',
    desc: 'A soft bed with a lavender quilt.',
    actions: [{ label: 'Take a nap', need: 'comfort' }],
  },
  fridge: {
    name: 'Fridge',
    desc: 'Stocked with pastel snacks.',
    actions: [{ label: 'Grab a treat', need: 'fun' }],
  },
  stove: {
    name: 'Stove',
    desc: 'A mint-green stove.',
    actions: [{ label: 'Cook a meal', skillId: 'cooking', skillName: 'Cooking', xp: 25, cost: 4 }],
  },
  door: {
    name: 'Front Door',
    desc: 'Set a focus timer and step away to do something real.',
    actions: [],
  },
};

/* ---------------- storage ---------------- */

function loadUsers() {
  try { return JSON.parse(localStorage.getItem('pastel_users_v1')) || {}; }
  catch (e) { return {}; }
}
let USERS = loadUsers();
let S = null;
let multiplierCoinStillImage = null;
let multiplierCoinAnimationFrame = 0;
// The 2× coin going into the console's coin slot, one picture per frame. The last
// frame is empty, so the coin has vanished by the time the run ends. Each picture
// is painted on white and the coin spins in a small window of it, so only that
// window is kept, with the white cleared; console.js places it on the slot.
const MULTIPLIER_COIN_FRAME_DIR = './assets/console/Coin Animation frames/2x_coin_side_slot_frame_';
const MULTIPLIER_COIN_FRAME_COUNT = 16;
const MULTIPLIER_COIN_FRAME_MS = 70;
const MULTIPLIER_COIN_WINDOW = { x: 440, y: 210, w: 148, h: 300 };
const MULTIPLIER_COIN_FRAMES = [];
let multiplierCoinFramesStarted = false;
let multiplierCoinPlayTimer = 0;
let multiplierCoinPlayDone = null;
let isPreviewSession = false;
let profileDressCategory = 'hair';
let profileDressMode = false;
let onboardingDressUp = false;
let dressPreviewLook = null;
let dressPreviewBackgroundId = null;
let activeTaskCategory = 'personal';

function saveUsers() { localStorage.setItem('pastel_users_v1', JSON.stringify(USERS)); }

// TEMPORARY testing switch: while it is on, every piece of clothing, furniture
// and charm the game can own is handed over as if it had been bought. It is
// off now, so the wardrobe and Decorate hold only what was bought or earned;
// flips on or off: while it is on every piece is handed over, and while it is
// off the wardrobe and Decorate hold only what was bought or earned.
const TEMP_UNLOCK_ALL_OWNED = false;

function careerUnlockableItems() {
  return SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS, ROOM_SURFACE_ITEMS).filter((item) => item.careerUnlock);
}
function grantCareerLevelRewards() {
  if (!S || !Array.isArray(S.inventory)) return [];
  return SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS).filter((item) => {
    const unlock = item.careerUnlock;
    return item.careerReward && unlock && S.career === unlock.careerId && S.careerLevel >= unlock.level;
  }).filter((item) => {
    if (S.inventory.includes(item.id)) return false;
    S.inventory.push(item.id);
    return true;
  });
}
function grantRareFurnitureForUnlockAll() {
  if (!S || !Array.isArray(S.inventory)) return;
  const grantedItems = new Set(Array.isArray(S.unlockAllGrantedItems) ? S.unlockAllGrantedItems : []);
  const items = SHOP_RARE_ITEMS.filter((item) => item.category === 'furniture').concat(careerUnlockableItems());
  items.forEach((item) => {
    if (S.inventory.includes(item.id)) return;
    S.inventory.push(item.id);
    grantedItems.add(item.id);
  });
  S.unlockAllGrantedItems = Array.from(grantedItems);
}
function grantCareerUnlockablesForUnlockNow() {
  if (!S || !Array.isArray(S.inventory)) return;
  const granted = new Set(Array.isArray(S.unlockNowGrantedItems) ? S.unlockNowGrantedItems : []);
  careerUnlockableItems().forEach((item) => {
    if (S.inventory.includes(item.id)) return;
    S.inventory.push(item.id);
    granted.add(item.id);
  });
  S.unlockNowGrantedItems = Array.from(granted);
}
// The Unlockables gift code hands over every catalogue item the game can own, so
// Dress Up and Decorate fill up in one go. Retired ids and anything already in
// the wardrobe are left alone.
function grantEveryItemForUnlockables() {
  if (!S || !Array.isArray(S.inventory)) return 0;
  const retired = new Set([
    ...RETIRED_CLOTHING_IDS, ...RETIRED_HAIR_IDS, ...RETIRED_FLOOR_IDS,
    ...RETIRED_WALL_IDS, ...RETIRED_BACKGROUND_IDS, ...RETIRED_PLACEHOLDER_FURNITURE_IDS,
  ]);
  const ids = new Set();
  SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS, ROOM_SURFACE_ITEMS).forEach((item) => {
    if (item && item.id) ids.add(item.id);
  });
  // Card pieces and the cap-free hairstyles a capped style hands over are not
  // all listed in the shop, so they are added by hand.
  COLLECTION_CARDS.forEach((card) => {
    (card.pieceIds || []).forEach((id) => ids.add(id));
  });
  Object.entries(HAIR_SWAP_PAIRS).forEach(([cappedId, hairId]) => {
    ids.add(cappedId);
    ids.add(hairId);
  });
  STARTER_ROOM_FURNITURE_IDS.forEach((id) => ids.add(id));
  CHARMS.forEach((charm) => ids.add(charm.id));
  // The unlockables code also fills the Flowers tab, so every bloom can be seen
  // without growing them one morning at a time.
  S.flowersGrown = FLOWERS.map((flower) => flower.id);
  ids.add(DEFAULT_HAIR_ID);
  // What the code itself handed over is remembered, so switching it off can take
  // back only those pieces and leave bought and earned ones alone.
  const grantedItems = new Set(Array.isArray(S.unlockablesGrantedItems) ? S.unlockablesGrantedItems : []);
  let added = 0;
  ids.forEach((id) => {
    if (retired.has(id) || RESTORED_STARTER_FURNITURE_IDS.has(id) || S.inventory.includes(id)) return;
    S.inventory.push(id);
    grantedItems.add(id);
    added += 1;
  });
  S.unlockablesGrantedItems = Array.from(grantedItems);
  return added;
}
// The temporary switch hands over every piece of clothing, furniture and charm
// the game can own, so Dress Up, Decorate and the Charms tab fill up: the shop's
// clothing, wall, floor and furniture, the card pieces, the two versions of every
// capped hairstyle and every charm that would otherwise unlock by levelling up.
// Retired ids and anything already owned are left alone, and what this handed
// over is remembered so it can be taken back again.
function grantEveryItemForTemporaryUnlock() {
  if (!S || !Array.isArray(S.inventory)) return 0;
  const retired = new Set([
    ...RETIRED_CLOTHING_IDS, ...RETIRED_HAIR_IDS, ...RETIRED_FLOOR_IDS,
    ...RETIRED_WALL_IDS, ...RETIRED_BACKGROUND_IDS, ...RETIRED_PLACEHOLDER_FURNITURE_IDS,
  ]);
  const ids = new Set();
  SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS, ROOM_SURFACE_ITEMS).forEach((item) => {
    if (item && item.id) ids.add(item.id);
  });
  // Collection card outfit pieces are earned through their cards rather than
  // handed over by the temporary unlock, so only the cap-free hairstyles a
  // capped style hands over are added by hand here.
  Object.entries(HAIR_SWAP_PAIRS).forEach(([cappedId, hairId]) => {
    ids.add(cappedId);
    ids.add(hairId);
  });
  STARTER_ROOM_FURNITURE_IDS.forEach((id) => ids.add(id));
  // The chain's charms are otherwise earned one every few levels, so they are
  // handed over here too and every one can be hung from the chain.
  CHARMS.forEach((charm) => ids.add(charm.id));
  ids.add(DEFAULT_HAIR_ID);
  const grantedItems = new Set(Array.isArray(S.tempUnlockGrantedItems) ? S.tempUnlockGrantedItems : []);
  let added = 0;
  ids.forEach((id) => {
    if (retired.has(id) || RESTORED_STARTER_FURNITURE_IDS.has(id) || S.inventory.includes(id)) return;
    S.inventory.push(id);
    grantedItems.add(id);
    added += 1;
  });
  S.tempUnlockGrantedItems = Array.from(grantedItems);
  return added;
}
// Switching the temporary switch off takes back only the pieces it handed over.
// Anything bought, earned, worn or standing in the room or on the wall stays.
function removeTemporaryUnlock() {
  if (!S || !Array.isArray(S.tempUnlockGrantedItems)) return;
  const grantedItems = new Set(S.tempUnlockGrantedItems);
  const usedItems = new Set();
  (Array.isArray(S.storage) ? S.storage : []).concat(Array.isArray(S.roomItems) ? S.roomItems : [])
    .forEach((item) => usedItems.add(item.catalogId || item.id));
  if (S.roomWallId) usedItems.add(S.roomWallId);
  if (S.roomFloorId) usedItems.add(S.roomFloorId);
  const removedItems = new Set();
  S.inventory = S.inventory.filter((id) => {
    if (!grantedItems.has(id) || usedItems.has(id)) return true;
    removedItems.add(id);
    return false;
  });
  S.tempUnlockGrantedItems = [];
  // A charm it handed over comes off the chain as well as out of the wardrobe,
  // so the chain is not left holding one that is no longer owned.
  S.wornCharms = (Array.isArray(S.wornCharms) ? S.wornCharms : [])
    .filter((id) => !removedItems.has(id));
  if (S.look) {
    ['hair', 'top', 'dress', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => {
      if (removedItems.has(S.look[slot])) S.look[slot] = '';
    });
    if (!S.look.hair) S.look.hair = DEFAULT_HAIR_ID;
    S.look.accessories = (Array.isArray(S.look.accessories) ? S.look.accessories : [])
      .filter((id) => !removedItems.has(id));
  }
}
function normalizeState() {
  migrateGoalSave();
  S.coins = Number.isFinite(S.coins) ? S.coins : 0;
  S.multiplierCoins = Math.max(0, Math.floor(Number(S.multiplierCoins) || 0));
  S.earningsMultiplierDay = typeof S.earningsMultiplierDay === 'string' ? S.earningsMultiplierDay : '';
  const todayCoinLedgerDay = wakeDayKey();
  const savedCoinLedger = S.dailyCoinEarnings && typeof S.dailyCoinEarnings === 'object' ? S.dailyCoinEarnings : {};
  S.dailyCoinEarnings = {
    day: todayCoinLedgerDay,
    baseCoins: savedCoinLedger.day === todayCoinLedgerDay
      ? Math.max(0, Number(savedCoinLedger.baseCoins) || 0) : 0,
  };
  S.pendingMultiplierCoinOffers = Math.max(0, Math.floor(Number(S.pendingMultiplierCoinOffers) || 0));
  S.stashedMultiplierCoins = Math.min(S.multiplierCoins, Math.max(0, Math.floor(Number(S.stashedMultiplierCoins) || 0)));
  S.workAlarmEnabled = !!S.workAlarmEnabled;
  S.workAlarmSound = ['gentle', 'bright', 'melody'].includes(S.workAlarmSound) ? S.workAlarmSound : 'gentle';
  S.energy = Number.isFinite(S.energy) ? Math.max(0, Math.min(ENERGY_MAX, S.energy)) : ENERGY_MAX;
  Object.keys(S.skills || {}).forEach((skillId) => {
    S.skills[skillId] = Math.max(0, Number(S.skills[skillId]) || 0);
  });
  S.careerLevel = Number.isFinite(S.careerLevel) ? Math.max(1, S.careerLevel) : 1;
  S.careerXP = Number.isFinite(S.careerXP) ? Math.max(0, S.careerXP) : 0;
  S.unlimitedMoney = !!S.unlimitedMoney;
  S.unlimitedEnergy = !!S.unlimitedEnergy;
  S.unlockAllItems = !!S.unlockAllItems;
  S.fillNeedsGiftActive = !!S.fillNeedsGiftActive;
  const rareFurnitureWasUnlocked = !!S.rareFurnitureShopUnlocked;
  S.rareFindsGiftActive = !!S.rareFindsGiftActive;
  S.openShopGiftActive = S.openShopGiftActive === undefined
    ? rareFurnitureWasUnlocked && !S.rareFindsGiftActive : !!S.openShopGiftActive;
  S.rareFurnitureShopUnlocked = rareFurnitureWasUnlocked || S.rareFindsGiftActive || S.openShopGiftActive;
  S.skills = S.skills && typeof S.skills === 'object' && !Array.isArray(S.skills) ? S.skills : {};
  S.skills.musicality = Math.max(Number(S.skills.musicality) || 0, Number(S.skills.piano) || 0,
    Number(S.skills.guitar) || 0, Number(S.skills.drumming) || 0);
  Object.keys(S.skills).forEach((skillId) => {
    S.skills[skillId] = Math.max(0, Number(S.skills[skillId]) || 0);
  });
  delete S.skills.piano;
  delete S.skills.guitar;
  delete S.skills.drumming;
  S.playerLevel = Number.isFinite(S.playerLevel) ? Math.max(1, Math.floor(S.playerLevel)) : 1;
  const hasStoredPlayerXP = Number.isFinite(S.playerXP);
  if (hasStoredPlayerXP) {
    S.playerXP = Math.max(0, S.playerXP);
  } else {
    const earnedSkillXP = Object.values(S.skills).reduce((total, points) => total + Math.max(0, Number(points) || 0), 0);
    S.playerXP = earnedSkillXP + Math.max(0, S.careerLevel - 1) * 50;
  }
  if (S.playerXPProgressionVersion !== PLAYER_XP_PROGRESSION_VERSION) {
    const totalPlayerXP = hasStoredPlayerXP
      ? (S.playerLevel - 1) * PLAYER_XP_FIRST_LEVEL_REQUIREMENT + S.playerXP
      : S.playerXP;
    S.playerLevel = 1;
    S.playerXP = totalPlayerXP;
    S.playerXPProgressionVersion = PLAYER_XP_PROGRESSION_VERSION;
  }
  while (S.playerXP >= playerXPRequirement(S.playerLevel)) {
    S.playerXP -= playerXPRequirement(S.playerLevel);
    S.playerLevel++;
  }
  const savedCollectionLevel = Math.max(1, Math.floor(Number(S.collectionUnlockedLevel) || 1));
  S.collectionUnlockedLevel = Math.min(COLLECTION_CARD_LEVEL_COUNT,
    Math.max(savedCollectionLevel, Math.min(COLLECTION_CARD_LEVEL_COUNT, S.playerLevel)));
  S.collectionCompletedCards = Array.isArray(S.collectionCompletedCards)
    ? Array.from(new Set(S.collectionCompletedCards.map(Number).filter((id) =>
      Number.isInteger(id) && id >= 1 && id <= COLLECTION_CARD_COUNT))) : [];
  if ((Number(S.collectionCardLayoutVersion) || 0) < 2) {
    // The old Card 3 was the butterfly set; Card 5's old scarecrow set is no longer a collection.
    const completedCards = new Set(S.collectionCompletedCards);
    if (completedCards.delete(3)) completedCards.add(4);
    completedCards.delete(5);
    S.collectionCompletedCards = Array.from(completedCards).sort((left, right) => left - right);
    S.collectionCardLayoutVersion = 2;
  }
  if ((Number(S.collectionCardLayoutVersion) || 0) < 5) {
    // Cards 3, 4 and 5 changed, while Card 6 was removed.
    S.collectionCompletedCards = S.collectionCompletedCards.filter((cardId) =>
      ![3, 4, 5, 6].includes(cardId));
    S.collectionCardLayoutVersion = 5;
  }
  if ((Number(S.collectionCardLayoutVersion) || 0) < 6) {
    // Card 6 now contains the Butterfly set, so prior completion does not carry over.
    S.collectionCompletedCards = S.collectionCompletedCards.filter((cardId) => cardId !== 6);
    S.collectionCardLayoutVersion = 6;
  }
  if ((Number(S.collectionCardLayoutVersion) || 0) < 7) {
    // Card 5 gained boots, so prior completion does not carry over.
    S.collectionCompletedCards = S.collectionCompletedCards.filter((cardId) => cardId !== 5);
    S.collectionCardLayoutVersion = 7;
  }
  if ((Number(S.collectionCardLayoutVersion) || 0) < COLLECTION_CARD_LAYOUT_VERSION) {
    // Card 3 is only the bee set and card 6 is the butterfly set.
    // Completions already recorded stay recorded.
    S.collectionCardLayoutVersion = COLLECTION_CARD_LAYOUT_VERSION;
  }
  S.collectionRewardsClaimed = Array.isArray(S.collectionRewardsClaimed)
    ? Array.from(new Set(S.collectionRewardsClaimed.map(Number).filter((id) =>
      Number.isInteger(id) && id >= 1 && id <= COLLECTION_CARD_COUNT))) : [];
  // Flowers grown to full bloom, for the collection's Flowers tab.
  S.flowersGrown = Array.isArray(S.flowersGrown)
    ? Array.from(new Set(S.flowersGrown.filter((id) => FLOWERS.some((flower) => flower.id === id)))) : [];
  if (typeof normalizeUnlockedWallpapers === 'function') normalizeUnlockedWallpapers();
  S.look = S.look && typeof S.look === 'object' ? S.look : {};
  if (typeof S.onboardingComplete !== 'boolean') S.onboardingComplete = true;
  ['hair', 'top', 'dress', 'outerwear', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => { if (!S.look[slot]) S.look[slot] = ''; });
  const savedAccessories = Array.isArray(S.look.accessories) ? S.look.accessories.slice() : [];
  if (typeof S.look.accessory === 'string' && S.look.accessory) savedAccessories.push(S.look.accessory);
  S.look.accessories = Array.from(new Set(savedAccessories.filter((id) => typeof id === 'string' && id)));
  delete S.look.accessory;
  ['hair', 'top', 'dress', 'outerwear', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => {
    S.look[slot] = migrateCollectionItemId(S.look[slot]);
  });
  S.look.accessories = Array.from(new Set(S.look.accessories.map(migrateCollectionItemId)));
  if (typeof S.look.topTucked !== 'boolean') S.look.topTucked = false;
  if (!SKIN_TONE_OPTIONS.some((option) => option.id === S.look.skinTone)) S.look.skinTone = 'lightest';
  if (!EYE_COLOR_OPTIONS.some((option) => option.id === S.look.eyeColor)) S.look.eyeColor = DEFAULT_EYE_COLOR_ID;
  // A retired tinted colourway falls back to the same hairstyle in its own
  // colour, so a player keeps the shape they picked.
  if (RETIRED_HAIR_IDS.includes(S.look.hair)) {
    const baseHairId = String(S.look.hair).replace(/-(chestnut|honey|auburn)$/, '');
    if (baseHairId !== S.look.hair && shopItemById(baseHairId)) S.look.hair = baseHairId;
  }
  if (RETIRED_HAIR_IDS.includes(S.look.hair)) S.look.hair = '';
  // A hairstyle is always worn, so an empty or retired style falls back to the
  // first starter look instead of leaving the avatar bald.
  if (!S.look.hair) S.look.hair = DEFAULT_HAIR_ID;
  S.inventory = Array.isArray(S.inventory)
    ? S.inventory.map(migrateCollectionItemId) : [];
  const hadLegacyButterflySunglasses = S.inventory.includes('card3-butterfly-sunglasses') ||
    S.look.accessories.includes('card3-butterfly-sunglasses');
  if (hadLegacyButterflySunglasses) {
    S.inventory = S.inventory.filter((id) => id !== 'card3-butterfly-sunglasses');
    if (!S.inventory.includes('cloth-orange-sunnies')) S.inventory.push('cloth-orange-sunnies');
    S.look.accessories = S.look.accessories.map((id) =>
      id === 'card3-butterfly-sunglasses' ? 'cloth-orange-sunnies' : id);
  }
  if (!S.inventory.includes(S.look.hair)) S.inventory.push(S.look.hair);
  // TEMPORARY, for testing: every uploaded background is owned during dress up
  // so all of them can be tried from the Backgrounds category.
  if (DRESS_UP_BACKGROUND_TESTING) {
    DRESS_UP_BACKGROUND_ITEMS.forEach((item) => {
      if (!S.inventory.includes(item.id)) S.inventory.push(item.id);
    });
  }
  if (S.avatarBackgroundId && !DRESS_UP_BACKGROUND_BY_ID.has(S.avatarBackgroundId)) {
    S.avatarBackgroundId = '';
  }
  if (S.avatarBackgroundId) loadBackgroundArt(S.avatarBackgroundId);
  // A charm whose picture was taken out of the game is skipped. An old save can
  // still name it; that name is dropped so nothing tries to draw a missing picture.
  S.inventory = S.inventory.filter((id) =>
    !(typeof id === 'string' && id.indexOf('charm-') === 0 &&
      !CHARMS.some((charm) => charm.id === id)));
  // Any number of owned charms can hang from the chain at once. Saves that wore
  // a single charm (S.wornCharm) are carried over to the list.
  S.wornCharms = Array.isArray(S.wornCharms)
    ? S.wornCharms.filter((id) => typeof id === 'string' && id) : [];
  if (typeof S.wornCharm === 'string' && S.wornCharm) S.wornCharms.push(S.wornCharm);
  delete S.wornCharm;
  S.wornCharms = Array.from(new Set(S.wornCharms)).filter((id) =>
    S.inventory.includes(id) && CHARMS.some((charm) => charm.id === id));
  // The chain has one connector per charm; keep the most recently worn ones.
  if (S.wornCharms.length > CHAIN_CHARM_SLOTS.length) {
    S.wornCharms = S.wornCharms.slice(-CHAIN_CHARM_SLOTS.length);
  }
  S.taskStreak = S.taskStreak && typeof S.taskStreak === 'object' ? S.taskStreak : {};
  S.taskStreak.count = Number.isFinite(S.taskStreak.count) ? Math.max(0, S.taskStreak.count) : 0;
  S.taskStreak.lastDay = S.taskStreak.lastDay || '';
  S.taskStreak.startDay = S.taskStreak.startDay || '';
  S.taskStreak.claimed = Array.isArray(S.taskStreak.claimed) ? S.taskStreak.claimed : [];
  S.taskFolders = Array.isArray(S.taskFolders) && S.taskFolders.length ? S.taskFolders : ['General'];
  S.tasks = Array.isArray(S.tasks) ? S.tasks : [];
  S.friends = Array.isArray(S.friends) ? S.friends : [];
  S.tasks.forEach((task) => {
    if (!task || typeof task !== 'object') return;
    const savedLevel = task.energyLevel != null && task.energyLevel !== '' ? task.energyLevel : task.difficulty;
    task.energyLevel = taskEnergyTag(savedLevel);
    task.delegated = !!task.delegated;
    const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
    subtasks.forEach((step) => {
      if (!step || typeof step !== 'object') return;
      step.completed = !!step.completed;
      step.rewarded = typeof step.rewarded === 'boolean' ? step.rewarded : step.completed;
      step.rewardSnapshot = step.rewardSnapshot && typeof step.rewardSnapshot === 'object'
        ? step.rewardSnapshot : null;
    });
    const savedProgress = Number.isFinite(task.progressPercent)
      ? Math.max(0, Math.min(100, Math.round(task.progressPercent))) : (task.completed ? 100 : 0);
    if (task.completed && task.repeatMs && task.nextAt > Date.now()) {
      subtasks.forEach((step) => { step.completed = true; step.rewarded = true; });
    }
    if (subtasks.length) {
      let completedCount = subtasks.filter((step) => step.completed).length;
      const targetCount = Math.max(completedCount, taskStepCountForProgress(savedProgress, subtasks.length));
      for (let index = 0; index < subtasks.length && completedCount < targetCount; index++) {
        if (subtasks[index].completed) continue;
        subtasks[index].completed = true;
        subtasks[index].rewarded = false;
        subtasks[index].rewardSnapshot = null;
        completedCount++;
      }
      task.progressPercent = Math.round(completedCount / subtasks.length * 100);
    } else {
      task.progressPercent = savedProgress;
    }
    task.completionRewarded = typeof task.completionRewarded === 'boolean'
      ? task.completionRewarded : !!task.completed;
    task.completionRewardSnapshot = task.completionRewardSnapshot && typeof task.completionRewardSnapshot === 'object'
      ? task.completionRewardSnapshot : null;
    task.goalCategory = resolvedGoalCategory(task, 'personal');
    delete task.difficulty;
  });
  S.cleaningSetup = S.cleaningSetup && typeof S.cleaningSetup === 'object' ? S.cleaningSetup : {};
  S.cleaningSetup.complete = !!S.cleaningSetup.complete;
  const cleaningRooms = new Set(window.cleaningTasks.roomOptions.map((room) => room.id));
  const cleaningTemplates = new Map(window.cleaningTasks.taskTemplates.map((task) => [task.id, task]));
  S.cleaningSetup.rooms = Array.isArray(S.cleaningSetup.rooms)
    ? Array.from(new Set(S.cleaningSetup.rooms.filter((id) => cleaningRooms.has(id)))) : [];
  S.cleaningSetup.taskIds = Array.isArray(S.cleaningSetup.taskIds)
    ? Array.from(new Set(S.cleaningSetup.taskIds.filter((id) => cleaningTemplates.has(id) &&
      S.cleaningSetup.rooms.includes(cleaningTemplates.get(id).roomId)))) : [];
  const cleaningNextDue = S.cleaningSetup.nextDue && typeof S.cleaningSetup.nextDue === 'object'
    ? S.cleaningSetup.nextDue : {};
  S.cleaningSetup.nextDue = Object.fromEntries(Object.entries(cleaningNextDue).filter(([id, timestamp]) =>
    S.cleaningSetup.taskIds.includes(id) && Number.isFinite(timestamp) && timestamp > 0));
  S.petSetup = S.petSetup && typeof S.petSetup === 'object' && !Array.isArray(S.petSetup)
    ? S.petSetup : { complete: false, petIds: [], taskIds: [], tasks: [] };
  S.petSetup.complete = !!S.petSetup.complete;
  S.petSetup.petIds = Array.isArray(S.petSetup.petIds) ? S.petSetup.petIds : [];
  S.petSetup.tasks = Array.isArray(S.petSetup.tasks) ? S.petSetup.tasks : [];
  // The mushroom and froggy caps used to be separate accessories. Saves that
  // own either the cap or the cap-free hair now get the capped hairstyle plus
  // its cap-free version, and a worn cap becomes its hairstyle.
  if (Array.isArray(S.inventory)) {
    CAP_HAIR_SETS.forEach(({ capId, cappedHairId, hairId }) => {
      if (!S.inventory.includes(capId) && !S.inventory.includes(hairId)) return;
      if (!S.inventory.includes(cappedHairId)) S.inventory.push(cappedHairId);
      if (!S.inventory.includes(hairId)) S.inventory.push(hairId);
    });
    Object.entries(HAIR_SWAP_PAIRS).forEach(([cappedHairId, hairId]) => {
      if (!S.inventory.includes(cappedHairId) && !S.inventory.includes(hairId)) return;
      if (!S.inventory.includes(cappedHairId)) S.inventory.push(cappedHairId);
      if (!S.inventory.includes(hairId)) S.inventory.push(hairId);
    });
  }
  if (Array.isArray(S.look.accessories)) {
    const wornCaps = CAP_HAIR_SETS.filter(({ capId }) => S.look.accessories.includes(capId));
    if (wornCaps.length) {
      S.look.accessories = S.look.accessories.filter((id) =>
        !CAP_HAIR_SETS.some((set) => set.capId === id));
      const wornCap = wornCaps[0];
      if (!S.look.hair || S.look.hair === wornCap.hairId) S.look.hair = wornCap.cappedHairId;
    }
  }
  S.inventory = Array.isArray(S.inventory) ? S.inventory.filter((id) =>
    !RETIRED_CLOTHING_IDS.includes(id) && !RETIRED_HAIR_IDS.includes(id) && !RETIRED_FLOOR_IDS.includes(id) &&
    !RETIRED_WALL_IDS.includes(id) && !RETIRED_BACKGROUND_IDS.includes(id) &&
    !RETIRED_PLACEHOLDER_FURNITURE_IDS.includes(id) && !isRetiredFurnitureId(id)) : [];
  S.unlockAllGrantedItems = S.unlockAllItems && Array.isArray(S.unlockAllGrantedItems)
    ? Array.from(new Set(S.unlockAllGrantedItems.map(migrateCollectionItemId).filter((id) => typeof id === 'string' && S.inventory.includes(id)))) : [];
  if (S.unlockAllItems) grantRareFurnitureForUnlockAll();
  // The unlockables code is a switch of its own: once it has been redeemed the
  // wardrobe, the flowers and the charms stay filled on every load, which is what
  // the code promises. The list of what it handed over is pruned to what is
  // still owned, so a deactivation later takes back the right pieces.
  S.unlockablesGiftActive = !!S.unlockablesGiftActive;
  S.unlockablesGrantedItems = S.unlockablesGiftActive && Array.isArray(S.unlockablesGrantedItems)
    ? Array.from(new Set(S.unlockablesGrantedItems
      .filter((id) => typeof id === 'string' && S.inventory.includes(id)))) : [];
  if (S.unlockablesGiftActive) grantEveryItemForUnlockables();
  S.unlockNowGiftActive = !!S.unlockNowGiftActive;
  S.unlockNowGrantedItems = S.unlockNowGiftActive && Array.isArray(S.unlockNowGrantedItems)
    ? Array.from(new Set(S.unlockNowGrantedItems.map(migrateCollectionItemId).filter((id) => typeof id === 'string' && S.inventory.includes(id)))) : [];
  if (S.unlockNowGiftActive) grantCareerUnlockablesForUnlockNow();
  // TEMPORARY, for testing: every piece of clothing and furniture is handed
  // over while TEMP_UNLOCK_ALL_OWNED is on, and taken back once it is off.
  S.tempUnlockGrantedItems = Array.isArray(S.tempUnlockGrantedItems)
    ? Array.from(new Set(S.tempUnlockGrantedItems.filter((id) => typeof id === 'string'))) : [];
  if (TEMP_UNLOCK_ALL_OWNED) {
    // Collection card outfit pieces are earned through their cards rather than
    // handed over by the temporary unlock, so they no longer start the game
    // owned. Anything this handed over before is taken back here, and any card
    // whose pieces went with it is no longer marked complete.
    const cardPieceIds = new Set(COLLECTION_CARDS.flatMap((card) => card.pieceIds || []));
    const tempGranted = new Set(S.tempUnlockGrantedItems);
    const staleCardPieces = new Set(Array.from(tempGranted).filter((id) => cardPieceIds.has(id)));
    if (staleCardPieces.size) {
      S.inventory = S.inventory.filter((id) => !staleCardPieces.has(id));
      S.tempUnlockGrantedItems = S.tempUnlockGrantedItems.filter((id) => !staleCardPieces.has(id));
      const affectedCards = COLLECTION_CARDS.filter((card) =>
        (card.pieceIds || []).some((id) => staleCardPieces.has(id))).map((card) => card.id);
      S.collectionCompletedCards = (Array.isArray(S.collectionCompletedCards) ? S.collectionCompletedCards : [])
        .filter((id) => !affectedCards.includes(id));
      const look = S.look && typeof S.look === 'object' ? S.look : {};
      ['hair', 'top', 'dress', 'outerwear', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => {
        if (staleCardPieces.has(look[slot])) look[slot] = '';
      });
      if (Array.isArray(look.accessories)) {
        look.accessories = look.accessories.filter((id) => !staleCardPieces.has(id));
      }
    }
    grantEveryItemForTemporaryUnlock();
  } else removeTemporaryUnlock();
  grantCareerLevelRewards();
  // Every player owns the starter room pieces, even on a save made before they
  // existed — unless that piece has already been restored to its clean version,
  // in which case the rusty one is gone for good.
  const placedFurnitureNow = () => {
    const current = Array.isArray(S.roomItems) ? S.roomItems : [];
    const otherRooms = Array.isArray(S.rooms)
      ? S.rooms.map((room) => room && Array.isArray(room.roomItems) ? room.roomItems : []) : [];
    return current.concat(...otherRooms);
  };
  STARTER_ROOM_FURNITURE_IDS.forEach((id) => {
    const restoredId = RESTORABLE_FURNITURE[id];
    const placedNow = placedFurnitureNow();
    const upgraded = !!restoredId && (S.inventory.includes(restoredId) ||
      placedNow.some((entry) => (entry.catalogId || entry.id) === restoredId));
    if (upgraded) return;
    if (!S.inventory.includes(id)) S.inventory.push(id);
  });
  // A clean version handed over by an unlock code while the worn one is still
  // in use is dropped again so both are never owned at once. If the clean
  // version is already standing in a room, the worn one is the duplicate and
  // is replaced everywhere.
  Object.entries(RESTORABLE_FURNITURE).forEach(([wornId, restoredId]) => {
    const placedFurniture = placedFurnitureNow();
    const restoredPlaced = placedFurniture.some((entry) => (entry.catalogId || entry.id) === restoredId);
    if (!restoredPlaced) {
      if (S.inventory.includes(wornId) && S.inventory.includes(restoredId)) {
        S.inventory = S.inventory.filter((id) => id !== restoredId);
        if (Array.isArray(S.tempUnlockGrantedItems)) {
          S.tempUnlockGrantedItems = S.tempUnlockGrantedItems.filter((id) => id !== restoredId);
        }
        if (Array.isArray(S.unlockablesGrantedItems)) {
          S.unlockablesGrantedItems = S.unlockablesGrantedItems.filter((id) => id !== restoredId);
        }
      }
      return;
    }
    S.inventory = S.inventory.filter((id) => id !== wornId);
    if (!S.inventory.includes(restoredId)) S.inventory.push(restoredId);
    placedFurniture.forEach((entry) => {
      if ((entry.catalogId || entry.id) === wornId) entry.catalogId = restoredId;
    });
    (Array.isArray(S.storage) ? S.storage : []).forEach((entry) => {
      if ((entry.catalogId || entry.id) === wornId) entry.catalogId = restoredId;
    });
  });
  // The default wall and floor are owned by everyone and always equipped.
  if (!S.inventory.includes(ROOM_DEFAULT_WALL_ID)) S.inventory.push(ROOM_DEFAULT_WALL_ID);
  if (!S.inventory.includes(ROOM_DEFAULT_FLOOR_ID)) S.inventory.push(ROOM_DEFAULT_FLOOR_ID);
  if (!S.roomWallId) S.roomWallId = ROOM_DEFAULT_WALL_ID;
  if (!S.roomFloorId) S.roomFloorId = ROOM_DEFAULT_FLOOR_ID;
  S.roomWallId = ROOM_WALL_IDS.includes(S.roomWallId) && S.inventory.includes(S.roomWallId)
    ? S.roomWallId : ROOM_DEFAULT_WALL_ID;
  S.roomFloorId = ROOM_FLOOR_IDS.includes(S.roomFloorId) && S.inventory.includes(S.roomFloorId)
    ? S.roomFloorId : ROOM_DEFAULT_FLOOR_ID;
  // The career backgrounds are retired, so no save carries one any more.
  delete S.roomBackgroundId;
  // A save keeps the frame it chose; anything else (including every save made
  // before the frames existed) starts on the wooden frame.
  S.avatarFrameId = FRAMES.some((frame) => frame.id === S.avatarFrameId)
    ? S.avatarFrameId : DEFAULT_FRAME_ID;
  S.wishlist = Array.isArray(S.wishlist) ? S.wishlist
    .map((entry) => ({ ...entry, id: migrateCollectionItemId(entry.id) }))
    .filter((entry, index, entries) => entries.findIndex((candidate) => candidate.id === entry.id) === index)
    .filter((entry) =>
      !RETIRED_CLOTHING_IDS.includes(entry.id) && !RETIRED_HAIR_IDS.includes(entry.id) &&
      !RETIRED_FLOOR_IDS.includes(entry.id) && !RETIRED_WALL_IDS.includes(entry.id) &&
      !RETIRED_BACKGROUND_IDS.includes(entry.id) && !RETIRED_PLACEHOLDER_FURNITURE_IDS.includes(entry.id) &&
      !isRetiredFurnitureId(entry.id)) : [];
  S.storage = Array.isArray(S.storage) ? S.storage.map(migratePlacedCatalogId).filter((item) =>
    !RETIRED_CLOTHING_IDS.includes(item.catalogId || item.id) && !RETIRED_HAIR_IDS.includes(item.catalogId || item.id) &&
    !RETIRED_PLACEHOLDER_FURNITURE_IDS.includes(item.catalogId || item.id) && !isRetiredFurnitureId(item.catalogId || item.id)) : [];
  S.look.outerwear = typeof S.look.outerwear === 'string' ? S.look.outerwear : '';
  S.look.dress = typeof S.look.dress === 'string' ? S.look.dress : '';
  // Dresses used to fill the top and bottom slots at once. They have a slot of
  // their own now, which leaves the top free so it can be worn underneath.
  if (!S.look.dress && S.look.top && S.look.top === S.look.bottom) {
    const legacyDressItem = shopItemById(S.look.top);
    const legacyIsDress = legacyDressItem
      ? dressCategoryFor(legacyDressItem) === 'dresses'
      : ['rare-dress', 'cloth-jeans'].includes(S.look.top);
    if (legacyIsDress) {
      S.look.dress = S.look.top;
      S.look.top = '';
      S.look.bottom = '';
    }
  }
  if (S.look.top === 'card2-froggy-jacket') {
    // The Froggy Jacket moved from Tops to the new Outerwear slot.
    S.look.outerwear = 'card2-froggy-jacket';
    S.look.top = '';
  }
  // The bee stockings used to take the bottom slot. They are a tights layer now,
  // so a save wearing them keeps them on, under whatever else is worn.
  if (S.look.bottom === 'card3-bee-stockings') {
    S.look.tights = 'card3-bee-stockings';
    S.look.bottom = '';
  }
  ['hair', 'top', 'dress', 'outerwear', 'bottom', 'tights', 'shoes', 'effect'].forEach((slot) => {
    if (RETIRED_CLOTHING_IDS.includes(S.look[slot])) S.look[slot] = '';
  });
  // Accessories are a list. Drop any removed piece so the slot falls back to
  // wearing nothing, which is the default.
  S.look.accessories = (Array.isArray(S.look.accessories) ? S.look.accessories : [])
    .filter((id) => !RETIRED_CLOTHING_IDS.includes(id) && !RETIRED_HAIR_IDS.includes(id));
  S.roomItems = Array.isArray(S.roomItems) ? S.roomItems.map(migratePlacedCatalogId).filter((item) =>
    !RETIRED_CLOTHING_IDS.includes(item.catalogId || item.id) &&
    !RETIRED_PLACEHOLDER_FURNITURE_IDS.includes(item.catalogId || item.id) &&
    !isRetiredFurnitureId(item.catalogId || item.id)) : defaultRoomItems();
  const legacyRoomLayout = S.roomLayoutVersion !== 3;
  const occupiedWallCells = new Set();
  const wallCellsAreFree = (side, col, row, size) => {
    if (col < 0 || row < 0 || col + size.w > WALL_COLS || row + size.h > WALL_ROWS) return false;
    if (wallCellInDoorway({ side, col }, size)) return false;
    for (let x = col; x < col + size.w; x++) {
      for (let y = row; y < row + size.h; y++) {
        if (occupiedWallCells.has(side + ':' + x + ':' + y)) return false;
      }
    }
    return true;
  };
  const reserveWallCells = (side, col, row, size) => {
    for (let x = col; x < col + size.w; x++) {
      for (let y = row; y < row + size.h; y++) occupiedWallCells.add(side + ':' + x + ':' + y);
    }
  };
  let wallCellCursor = 0;
  S.roomItems.forEach((item) => {
    const previousRotation = Number.isFinite(item.rotation) ? Math.trunc(item.rotation) : 0;
    item.rotation = legacyRoomLayout
      ? (previousRotation % 2 ? 1 : 0)
      : ((previousRotation % 4) + 4) % 4;
    if (!item.catalogId) item.catalogId = item.id;
    if (isWallMountedItem(item)) {
      item.wallMounted = true;
      item.w = 1;
      item.h = 1;
      const size = wallItemFootprint(item);
      const validWallCell = ['left', 'right'].includes(item.wallSide) &&
        Number.isInteger(item.wallCol) && Number.isInteger(item.wallRow) &&
        wallCellsAreFree(item.wallSide, item.wallCol, item.wallRow, size);
      if (!validWallCell) {
        let cell = null;
        while (wallCellCursor < WALL_COLS * WALL_ROWS * 2 && !cell) {
          const index = wallCellCursor++;
          const side = index < WALL_COLS * WALL_ROWS ? 'right' : 'left';
          const offset = index % (WALL_COLS * WALL_ROWS);
          const candidate = { side, col: offset % WALL_COLS, row: Math.floor(offset / WALL_COLS) };
          if (wallCellsAreFree(candidate.side, candidate.col, candidate.row, size)) cell = candidate;
        }
        if (cell) {
          item.wallSide = cell.side;
          item.wallCol = cell.col;
          item.wallRow = cell.row;
        }
      }
      if (['left', 'right'].includes(item.wallSide) && Number.isInteger(item.wallCol) && Number.isInteger(item.wallRow) &&
          wallCellsAreFree(item.wallSide, item.wallCol, item.wallRow, size)) {
        reserveWallCells(item.wallSide, item.wallCol, item.wallRow, size);
      }
      item.wallW = size.w;
      item.wallH = size.h;
      item.gx = 0;
      item.gy = 0;
      item.rotation = isWallClockItem(item) && previousRotation % 2 ? 1 : 0;
      return;
    }
    const bedSize = bedGridSize(item);
    if (bedSize) {
      item.w = bedSize.w;
      item.h = bedSize.h;
      item.gx = Math.max(0, Math.min(Number(item.gx) || 0, GRID - item.w));
      item.gy = Math.max(0, Math.min(Number(item.gy) || 0, GRID - item.h));
      if (!canPlaceFurniture(item, item.gx, item.gy, item.id)) {
        let replacement = null;
        for (let gy = 0; gy <= GRID - item.h && !replacement; gy++) {
          for (let gx = 0; gx <= GRID - item.w; gx++) {
            if (canPlaceFurniture(item, gx, gy, item.id)) { replacement = { gx, gy }; break; }
          }
        }
        if (replacement) { item.gx = replacement.gx; item.gy = replacement.gy; }
      }
    }
  });
  S.roomItems.filter((item) => bedGridSize(item)).forEach((item) => {
    if (canPlaceFurniture(item, item.gx, item.gy, item.id)) return;
    for (let gy = 0; gy <= GRID - FLOOR_EDGE_MARGIN - item.h; gy++) {
      let found = false;
      for (let gx = 0; gx <= GRID - FLOOR_EDGE_MARGIN - item.w; gx++) {
        if (!canPlaceFurniture(item, gx, gy, item.id)) continue;
        item.gx = gx;
        item.gy = gy;
        found = true;
        break;
      }
      if (found) break;
    }
  });
  const floorItems = S.roomItems.filter((item) => !isWallMountedItem(item));
  S.roomItems = S.roomItems.filter((item) => isWallMountedItem(item));
  floorItems.forEach((item) => {
    const bedSize = bedGridSize(item);
    const catalogId = item.catalogId || item.id;
    const isDumbbells = catalogId === 'hobby-dumbbells';
    const size = bedSize || furnitureFootprint(catalogId, item.rotation);
    item.w = isDumbbells ? 1 : size.w;
    item.h = isDumbbells ? 1 : size.h;
    const preferredGX = Number.isFinite(Number(item.gx)) ? Math.round(Number(item.gx)) : 0;
    const preferredGY = Number.isFinite(Number(item.gy)) ? Math.round(Number(item.gy)) : 0;
    const placementStep = 1;
    let placement = null;
    if (canPlaceFurniture(item, preferredGX, preferredGY)) placement = { gx: preferredGX, gy: preferredGY };
    if (!placement) {
      let bestDistance = Infinity;
      for (let gy = 0; gy <= GRID - FLOOR_EDGE_MARGIN - item.h; gy += placementStep) {
        for (let gx = 0; gx <= GRID - FLOOR_EDGE_MARGIN - item.w; gx += placementStep) {
          const distance = Math.abs(gx - preferredGX) + Math.abs(gy - preferredGY);
          if (distance >= bestDistance || !canPlaceFurniture(item, gx, gy)) continue;
          placement = { gx, gy };
          bestDistance = distance;
        }
      }
    }
    if (placement) {
      item.gx = placement.gx;
      item.gy = placement.gy;
      S.roomItems.push(item);
    } else {
      S.storage.push({ ...item });
    }
  });
  S.storage.forEach((item) => {
    const catalogId = item.catalogId || item.id;
    const previousRotation = Number.isFinite(item.rotation) ? Math.trunc(item.rotation) : 0;
    item.rotation = legacyRoomLayout
      ? (previousRotation % 2 ? 1 : 0)
      : ((previousRotation % 4) + 4) % 4;
    if (isWallMountedItem(item)) {
      const size = wallItemFootprint(item);
      item.wallMounted = true;
      item.w = 1;
      item.h = 1;
      item.wallW = size.w;
      item.wallH = size.h;
      item.rotation = isWallClockItem(item) && previousRotation % 2 ? 1 : 0;
    } else {
      const bedSize = bedGridSize(item);
      const size = bedSize || furnitureFootprint(catalogId, item.rotation);
      if (catalogId === 'hobby-dumbbells') {
        item.w = 1;
        item.h = 1;
      } else {
        item.w = size.w;
        item.h = size.h;
      }
    }
  });
  S.roomLayoutVersion = 3;
  // The starter bookcase used to stand past the bed's head in the far corner,
  // then beside the bed but sticking out into the room. It belongs flat along
  // the wall, rotated so its 2 x 1 footprint hugs it, still front facing. A save
  // still holding either starter spot is turned once; a bookcase the player has
  // moved or rotated themselves is left alone.
  if (!S.roomBookcaseRotated) {
    S.roomBookcaseRotated = true;
    const starterBookcase = S.roomItems.find((item) =>
      ['cabin-bookshelf-dusty', 'cabin-bookshelf-restored', 'angle-bookcase-rusty', 'angle-bookcase-restored'].includes(item.catalogId || item.id) &&
      item.gy === 0 && !item.rotation && (item.gx === 7 || item.gx === 5));
    if (starterBookcase) {
      const footprint = furnitureFootprint(starterBookcase.catalogId || starterBookcase.id, 1);
      const targetGX = 4;
      const targetGY = 0;
      const targetFree = !S.roomItems.some((other) => other !== starterBookcase &&
        !isWallMountedItem(other) &&
        targetGX < other.gx + other.w && targetGX + footprint.w > other.gx &&
        targetGY < other.gy + other.h && targetGY + footprint.h > other.gy);
      if (targetFree) {
        starterBookcase.gx = targetGX;
        starterBookcase.gy = targetGY;
        starterBookcase.rotation = 1;
        starterBookcase.w = footprint.w;
        starterBookcase.h = footprint.h;
      }
    }
  }
  // The bed and bookcase were pushed two squares further into the corner than
  // they should sit. A save still holding those exact starter spots slides them
  // left once; anything the player has moved themselves stays put.
  if (!S.roomFurnitureShifted) {
    S.roomFurnitureShifted = true;
    const shiftStarterItem = (catalogIds, fromGX, toGX, footprint) => {
      const item = S.roomItems.find((entry) =>
        catalogIds.includes(entry.catalogId || entry.id) &&
        entry.gx === fromGX && entry.gy === 0);
      if (!item) return;
      const free = !S.roomItems.some((other) => other !== item &&
        !isWallMountedItem(other) &&
        toGX < other.gx + other.w && toGX + footprint.w > other.gx &&
        0 < other.gy + other.h && 0 + footprint.h > other.gy);
      if (free) item.gx = toGX;
    };
    shiftStarterItem(['cabin-bookshelf-dusty', 'cabin-bookshelf-restored', 'angle-bookcase-rusty', 'angle-bookcase-restored'], 4, 2,
      furnitureFootprint('cabin-bookshelf-dusty', 1));
    shiftStarterItem(['cabin-bed-broken', 'angle-bed-timber'], 6, 4,
      furnitureFootprint('cabin-bed-broken', 0));
  }
  // The default kitchen pieces move three cells to screen left, and the bed
  // turns so its headboard rests against the wall. A save still holding the
  // exact starting spots moves with them; anything moved by hand stays put.
  if (!S.roomKitchenShifted) {
    S.roomKitchenShifted = true;
    const shiftKitchenPiece = (catalogIds, fromGY, toGY) => {
      const item = S.roomItems.find((entry) =>
        catalogIds.includes(entry.catalogId || entry.id) &&
        !isWallMountedItem(entry) && entry.gx === 0 && entry.gy === fromGY);
      if (!item) return;
      const moved = { ...item, gx: 0, gy: toGY };
      if (canPlaceFurniture(moved, moved.gx, moved.gy, item.id)) item.gy = toGY;
    };
    shiftKitchenPiece(['cabin-fridge-rusty', 'cabin-fridge-restored'], 3, 6);
    shiftKitchenPiece(['cabin-oven-rusty', 'cabin-oven-restored'], 4, 7);
  }
  if (!S.roomKitchenLayoutV2) {
    S.roomKitchenLayoutV2 = true;
    const starterOven = S.roomItems.find((entry) =>
      ['cabin-oven-rusty', 'cabin-oven-restored'].includes(entry.catalogId || entry.id) &&
      !isWallMountedItem(entry) && entry.gx === 0 && entry.gy === 7);
    if (starterOven) {
      const moved = { ...starterOven, gx: 1, gy: 6 };
      if (canPlaceFurniture(moved, moved.gx, moved.gy, starterOven.id)) {
        starterOven.gx = moved.gx;
        starterOven.gy = moved.gy;
      }
    }
  }
  if (!S.roomKitchenLayoutV3) {
    S.roomKitchenLayoutV3 = true;
    const starterOven = S.roomItems.find((entry) =>
      ['cabin-oven-rusty', 'cabin-oven-restored'].includes(entry.catalogId || entry.id) &&
      !isWallMountedItem(entry) && entry.gx === 1 && entry.gy === 6 && !Number(entry.rotation));
    if (starterOven) starterOven.rotation = 1;
  }
  if (!S.roomBedTurned) {
    S.roomBedTurned = true;
    const bed = S.roomItems.find((entry) =>
      ['cabin-bed-broken', 'cabin-bed-restored', 'angle-bed-timber'].includes(entry.catalogId || entry.id) &&
      entry.gx === 4 && entry.gy === 0 && !entry.rotation);
    if (bed) {
      const footprint = furnitureFootprint(bed.catalogId || bed.id, 1);
      const turned = {
        ...bed,
        rotation: 1,
        w: footprint.w,
        h: footprint.h,
        gx: Math.max(0, Math.min(Number(bed.gx) || 0, GRID - footprint.w)),
        gy: 0,
      };
      if (canPlaceFurniture(turned, turned.gx, turned.gy, bed.id)) Object.assign(bed, turned);
    }
  }
  const savedRoomCount = Number(S.unlockedRoomCount);
  S.unlockedRoomCount = Number.isInteger(savedRoomCount)
    ? Math.max(1, Math.min(MAX_ROOMS, savedRoomCount)) : (S.secondRoomUnlocked ? 2 : 1);
  S.secondRoomUnlocked = S.unlockedRoomCount > 1;
  const savedActiveRoomIndex = Number(S.activeRoomIndex);
  S.activeRoomIndex = Number.isInteger(savedActiveRoomIndex) && savedActiveRoomIndex >= 0 &&
    savedActiveRoomIndex < S.unlockedRoomCount ? savedActiveRoomIndex : 0;
  const savedRooms = Array.isArray(S.rooms) ? S.rooms : [];
  const rooms = Array(MAX_ROOMS).fill(null);
  for (let index = 0; index < S.unlockedRoomCount; index++) {
    if (savedRooms[index]) rooms[index] = normalizeRoomSnapshot(savedRooms[index]);
  }
  rooms[S.activeRoomIndex] = roomSnapshotFromState();
  if (!rooms[0]) rooms[0] = { roomItems: defaultRoomItems(), roomWallId: ROOM_DEFAULT_WALL_ID, roomFloorId: ROOM_DEFAULT_FLOOR_ID };
  for (let index = 1; index < S.unlockedRoomCount; index++) {
    if (!rooms[index]) rooms[index] = emptyRoomSnapshot();
  }
  S.rooms = rooms;
  if (!S.work || !Number.isFinite(S.work.endsAt) || !Number.isFinite(S.work.startedAt)) S.work = null;
  S.pendingWorkPayout = S.pendingWorkPayout && typeof S.pendingWorkPayout === 'object' &&
    Number.isFinite(Number(S.pendingWorkPayout.coins))
    ? {
      coins: Math.max(0, Math.floor(Number(S.pendingWorkPayout.coins))),
      baseCoins: Math.max(0, Number(S.pendingWorkPayout.baseCoins) || Number(S.pendingWorkPayout.coins) || 0),
      coinAwards: Array.isArray(S.pendingWorkPayout.coinAwards) ? S.pendingWorkPayout.coinAwards : [],
      xp: Math.max(0, Math.floor(Number(S.pendingWorkPayout.xp) || 0)),
      // The day the shift was worked, so the slip keeps its own date across a
      // reload; a save from before slips had dates falls back to today.
      at: Number.isFinite(Number(S.pendingWorkPayout.at)) ? Number(S.pendingWorkPayout.at) : null,
    } : null;
}
function save() {
  if (!S) return;
  saveCurrentRoomState();
  S.lastSeen = Date.now();
  if (isPreviewSession) {
    localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(S));
    return;
  }
  USERS[S.name] = { pass: S._pass, data: S };
  saveUsers();
}

/* ---------------- auth ---------------- */

let pickedCareer = null;

function initAuth() {
  const list = $('#careers');
  CAREERS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.name;
    b.onclick = () => {
      pickedCareer = c.id;
      list.querySelectorAll('button').forEach((x) => x.classList.remove('sel'));
      b.classList.add('sel');
    };
    list.appendChild(b);
  });

  $('#tab-login').onclick = () => switchTab(true);
  $('#tab-signup').onclick = () => switchTab(false);

  $('#form-login').onsubmit = (e) => {
    e.preventDefault();
    const name = $('#li-user').value.trim();
    const pass = $('#li-pass').value;
    const rec = USERS[name];
    if (!rec || rec.pass !== pass) { toast('Wrong username or password'); return; }
    isPreviewSession = false;
    S = rec.data;
    S._pass = pass;
    normalizeState();
    enterApp();
  };

  $('#form-signup').onsubmit = (e) => {
    e.preventDefault();
    const name = $('#su-user').value.trim();
    const pass = $('#su-pass').value;
    if (!name || !pass) { toast('Please fill in your username and password'); return; }
    if (USERS[name]) { toast('That username is taken'); return; }
    if (!pickedCareer) { toast('Pick a career to start your life'); return; }
    // Testing: a sign up starts a fresh guest preview rather than a stored
    // account, so the first dress up and Neish's tutorial can be walked through
    // from the very beginning as often as they are needed. With the login
    // skipped, there is nothing to sign in to afterwards anyway.
    if (SKIP_LOGIN_FOR_NOW) {
      try { localStorage.removeItem(PREVIEW_STORAGE_KEY); } catch (error) {}
      S = null;
      isPreviewSession = false;
      startPreviewSession(pickedCareer);
      return;
    }
    isPreviewSession = false;
    S = {
      name,
      career: pickedCareer,
      needs: { comfort: 0, fun: 0, social: 0, hygiene: 0 },
      wakeMinutes: LIFE_BALANCE.defaultWakeMinutes,
      goalsSaveVersion: LIFE_BALANCE.goalsSaveVersion,
      dayHistory: [],
      energy: ENERGY_MAX,
      unlimitedEnergy: false,
      coins: 0,
      careerLevel: 1,
      careerXP: 0,
      playerLevel: 1,
      playerXP: 0,
       collectionUnlockedLevel: 1,
       collectionCompletedCards: [],
      collectionRewardsClaimed: [],
      flowersGrown: [],
      unlimitedMoney: false,
      onboardingComplete: false,
      // The first-launch tutorial has not been seen yet, so Neish walks the
      // player through the basics the first time this save is opened.
      tutorialCompleted: false,
      rareFurnitureShopUnlocked: false,
      skills: {},
      look: { hair: DEFAULT_HAIR_ID, top: '', dress: '', outerwear: '', bottom: '', tights: '', shoes: '', makeup: '', effect: '', accessories: [], topTucked: false, skinTone: 'lightest', eyeColor: DEFAULT_EYE_COLOR_ID },
      taskStreak: { count: 0, lastDay: '', startDay: '', claimed: [] },
      work: null,
      taskFolders: ['General'],
      tasks: [],
      friends: [],
      cleaningSetup: { complete: false, rooms: [], taskIds: [], nextDue: {} },
      inventory: STARTER_ROOM_FURNITURE_IDS.concat([ROOM_DEFAULT_WALL_ID, ROOM_DEFAULT_FLOOR_ID]),
      wishlist: [],
      storage: [],
      roomItems: defaultRoomItems(),
      roomWallId: ROOM_DEFAULT_WALL_ID,
      roomFloorId: ROOM_DEFAULT_FLOOR_ID,
      roomLayoutVersion: 3,
      lastSeen: Date.now(),
    };
    S._pass = pass;
    // A new save is filled in exactly the way a login fills an old one — the
    // daily goals, the energy clock, the rooms, the frame and the rest — because
    // the game reads those fields straight away. It keeps onboardingComplete
    // false, which is what sends the player to the first dress up.
    normalizeState();
    save();
    enterApp();
  };
}

function startPreviewSession(career) {
  let preview = null;
  try { preview = JSON.parse(localStorage.getItem(PREVIEW_STORAGE_KEY)); }
  catch (e) {}
  S = preview && typeof preview === 'object' && !Array.isArray(preview) ? preview : {
    name: 'Guest',
    career: career || 'artist',
    needs: { comfort: 0, fun: 0, social: 0, hygiene: 0 },
    wakeMinutes: LIFE_BALANCE.defaultWakeMinutes,
    goalsSaveVersion: LIFE_BALANCE.goalsSaveVersion,
    dayHistory: [],
    energy: ENERGY_MAX,
    unlimitedEnergy: false,
    coins: 0,
    careerLevel: 1,
    careerXP: 0,
    playerLevel: 1,
    playerXP: 0,
       collectionUnlockedLevel: 1,
       collectionCompletedCards: [],
      collectionRewardsClaimed: [],
      flowersGrown: [],
    unlimitedMoney: false,
    // A guest starts as a brand new player too: the first dress up and Neish's
    // tutorial open on the first run, which is what a fresh sign up is testing.
    onboardingComplete: false,
    tutorialCompleted: false,
    skills: {},
    look: { hair: DEFAULT_HAIR_ID, top: '', dress: '', outerwear: '', bottom: '', tights: '', shoes: '', makeup: '', effect: '', accessories: [], topTucked: false, skinTone: 'lightest', eyeColor: DEFAULT_EYE_COLOR_ID },
    taskStreak: { count: 0, lastDay: '', startDay: '', claimed: [] },
    work: null,
    taskFolders: ['General'],
    tasks: [],
    cleaningSetup: { complete: false, rooms: [], taskIds: [], nextDue: {} },
    inventory: [ROOM_DEFAULT_WALL_ID, ROOM_DEFAULT_FLOOR_ID],
    wishlist: [],
    storage: [],
    roomItems: defaultRoomItems(),
    roomWallId: ROOM_DEFAULT_WALL_ID,
    roomFloorId: ROOM_DEFAULT_FLOOR_ID,
    roomLayoutVersion: 3,
    lastSeen: Date.now(),
  };
  S.name = 'Guest';
  S._pass = '';
  isPreviewSession = true;
  normalizeState();
  enterApp();
}

function switchTab(showLogin) {
  $('#tab-login').classList.toggle('on', showLogin);
  $('#tab-signup').classList.toggle('on', !showLogin);
  $('#form-login').classList.toggle('hidden', !showLogin);
  $('#form-signup').classList.toggle('hidden', showLogin);
}

/* ---------------- app entry ---------------- */

function enterApp() {
  document.body.classList.add('app-live');
  $('#auth').classList.add('hidden');
  $('#app').classList.remove('hidden');
  $('#uname').textContent = S.name;
  $('#ujob').textContent = careerName();
  currentScreen = S.work ? 'tasks' : 'room';
  ensureScreenAssets(currentScreen);
  if (raf !== null) cancelAnimationFrame(raf);
  raf = null;
  roomTransition = null;
  roomStage.style.transform = '';
  roomStage.style.opacity = '';
  buildNeeds();
  fillFolderSelects();
  renderTasks();
  applyOffline();
  resizeRoom();
  processWork();
  updateUI();
  if (geo) drawRoom();
  lastFrame = performance.now();
  raf = requestAnimationFrame(loop);
  // A new save goes to the first dress up last, once everything else has been
  // drawn and the room is live, so nothing in this refresh can put another
  // screen over it. Every other save is left where it was.
  if (S.onboardingComplete === false) startOnboardingDressUp();
  else maybeShowEnergyCheckIn();
  if (window.GameAudio) {
    GameAudio.endBoot();
    GameAudio.setActive(true);
  }
}

function careerName() {
  const c = CAREERS.find((c) => c.id === S.career);
  return c ? c.name : 'Citizen';
}

// One picture per need and fill stage. The ring is part of the art: cream when
// empty, half coloured at half, and fully coloured when full. The files are
// square and already transparent outside the badge.
const MOOD_JAR_ART = {
  comfort: {
    empty: 'assets/mood-jars/comfort_empty.png',
    half: 'assets/mood-jars/comfort_half.png',
    full: 'assets/mood-jars/comfort_full.png',
  },
  fun: {
    empty: 'assets/mood-jars/fun_empty.png',
    half: 'assets/mood-jars/fun_half.png',
    full: 'assets/mood-jars/fun_full.png',
  },
  social: {
    empty: 'assets/mood-jars/social_empty.png',
    half: 'assets/mood-jars/social_half.png',
    full: 'assets/mood-jars/social_full.png',
  },
  hygiene: {
    empty: 'assets/mood-jars/hygiene_empty.png',
    half: 'assets/mood-jars/hygiene_half.png',
    full: 'assets/mood-jars/hygiene_full.png',
  },
};

function moodJarSrc(key, value) {
  const amount = Math.max(0, Math.min(100, Number(value) || 0));
  const stage = amount >= 100 ? 'full' : amount > 0 ? 'half' : 'empty';
  const art = MOOD_JAR_ART[key];
  return (art && art[stage]) || 'assets/mood-jars/jar-empty.png';
}

function buildNeeds() {
  const box = $('#needs');
  box.innerHTML = '';
  NEEDS.forEach(([key, label]) => {
    const row = document.createElement('div');
    row.className = 'need';
    row.dataset.need = key;
    const img = document.createElement('img');
    img.className = 'njar';
    // The jars carry no caption of their own; the name is kept as the image's
    // alternative text so it is still read out.
    img.alt = label;
    img.draggable = false;
    img.src = moodJarSrc(key, 0);
    row.append(img);
    box.appendChild(row);
  });
}

function renderRoomControls() {
  const up = $('#roomup');
  const down = $('#roomdown');
  if (!up || !down || !S) return;
  const current = activeRoomIndex();
  const nextRoom = current + 1;
  const unlocked = unlockedRoomCount();
  const canGoUp = nextRoom < MAX_ROOMS;
  const nextRoomUnlocked = nextRoom < unlocked;
  up.classList.toggle('hidden', !canGoUp);
  up.textContent = nextRoomUnlocked ? '↑' : '↑ ' + roomUnlockCost(nextRoom);
  up.setAttribute('aria-label', nextRoomUnlocked
    ? 'Go to room ' + (nextRoom + 1)
    : 'Unlock room ' + (nextRoom + 1) + ' for ' + roomUnlockCost(nextRoom) + ' coins');
  up.title = up.getAttribute('aria-label');
  down.classList.toggle('hidden', current === 0);
  down.setAttribute('aria-label', 'Go to room ' + current);
  down.title = down.getAttribute('aria-label');
}

function applyRoomSwitch(index) {
  const destination = normalizeRoomSnapshot(S.rooms[index] || emptyRoomSnapshot());
  S.activeRoomIndex = index;
  S.roomItems = destination.roomItems;
  S.roomWallId = destination.roomWallId;
  S.roomFloorId = destination.roomFloorId;
  selectedDecorId = null;
  roomPetAnimations.clear();
  pendingRoomPopupId = null;
  ensureScreenAssets(currentScreen);
  if (currentScreen === 'decorate') renderDecorPanel();
  updateUI();
  save();
}

function switchRoom(index) {
  if (!S || roomTransition || !Number.isInteger(index) || index < 0 ||
      index >= unlockedRoomCount() || index === activeRoomIndex()) return;
  saveCurrentRoomState();
  closePopup();
  const direction = index > activeRoomIndex() ? 1 : -1;
  roomTransition = { index, direction, phase: 'out', startedAt: performance.now(), duration: 280 };
}

function openRoomPurchaseConfirmation(roomIndex, cost) {
  const popup = $('#popup');
  const backdrop = $('#popupback');
  popup.classList.add('floor-purchase-confirm');
  backdrop.classList.add('floor-purchase-back');
  popup.innerHTML = '<h3>New Floor</h3>' +
    '<p class="pdesc">Are you sure you want to purchase another floor?</p>' +
    '<p class="floor-purchase-cost">Room ' + (roomIndex + 1) + ' · ' + cost + ' coins</p>';
  const actions = document.createElement('div');
  actions.className = 'floor-purchase-actions';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'floor-purchase-cancel';
  cancel.textContent = 'Cancel';
  cancel.onclick = closePopup;
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.className = 'primary';
  confirm.textContent = 'Purchase';
  confirm.onclick = () => {
    if (!S || roomTransition || activeRoomIndex() + 1 !== roomIndex || unlockedRoomCount() > roomIndex) {
      closePopup();
      return;
    }
    if (!S.unlimitedMoney && S.coins < cost) {
      closePopup();
      toast('You need ' + (cost - S.coins) + ' more coins to unlock room ' + (roomIndex + 1));
      return;
    }
    if (!S.unlimitedMoney) S.coins -= cost;
    S.unlockedRoomCount = roomIndex + 1;
    S.secondRoomUnlocked = true;
    if (!Array.isArray(S.rooms)) S.rooms = [];
    S.rooms[roomIndex] = emptyRoomSnapshot();
    closePopup();
    save();
    toast('Room ' + (roomIndex + 1) + ' unlocked!');
    switchRoom(roomIndex);
  };
  actions.append(cancel, confirm);
  popup.appendChild(actions);
  backdrop.classList.remove('hidden');
}

function goUpstairs() {
  if (!S || roomTransition) return;
  const nextRoom = activeRoomIndex() + 1;
  if (nextRoom >= MAX_ROOMS) return;
  if (nextRoom >= unlockedRoomCount()) {
    const cost = roomUnlockCost(nextRoom);
    if (!S.unlimitedMoney && S.coins < cost) {
      toast('You need ' + (cost - S.coins) + ' more coins to unlock room ' + (nextRoom + 1));
      return;
    }
    openRoomPurchaseConfirmation(nextRoom, cost);
    return;
  }
  switchRoom(nextRoom);
}

// Which sheets a catalogue piece is drawn from. A piece can have a front and a
// back view, a separate thumbnail or tint source, or variants of its own.
function assetKeysForCatalogId(catalogId) {
  const keys = [];
  if (!catalogId || typeof ASSET_CROPS === 'undefined' || typeof ASSET_FILES === 'undefined') return keys;
  const added = new Set();
  const addCrop = (cropId) => {
    if (!cropId) return;
    const crop = ASSET_CROPS[cropId];
    if (!crop || !crop.img || !Object.prototype.hasOwnProperty.call(ASSET_FILES, crop.img)) return;
    if (added.has(crop.img)) return;
    added.add(crop.img);
    keys.push(crop.img);
  };
  const addItem = (id) => {
    if (!id) return;
    addCrop(id);
    addCrop(id + '-back');
    const item = shopItemById(id) || null;
    if (item) {
      if (item.thumbnailId) addCrop(item.thumbnailId);
      if (item.tintOf) addCrop(item.tintOf);
    }
    if (isFishTankId(id) && typeof FISH_TANK_FRAME_COUNT === 'number') {
      for (let index = 1; index <= FISH_TANK_FRAME_COUNT; index++) {
        addCrop(id + '-frame-' + String(index).padStart(2, '0'));
      }
    }
    const angles = FURNITURE_ANGLE_ART[id] || (item && FURNITURE_ANGLE_ART[item.id]);
    if (angles) {
      addCrop(angles.front);
      addCrop(angles.back);
    }
    if (typeof HAIR_SWAP_PAIRS !== 'undefined') {
      if (HAIR_SWAP_PAIRS[id]) addCrop(HAIR_SWAP_PAIRS[id]);
      Object.keys(HAIR_SWAP_PAIRS).forEach((cappedId) => {
        if (HAIR_SWAP_PAIRS[cappedId] === id) addCrop(cappedId);
      });
    }
    return item;
  };
  const item = addItem(catalogId);
  if (item && Array.isArray(item.variants)) {
    item.variants.forEach(([variantId]) => addItem(variantId));
  }
  return keys;
}

function assetKeysForLook(look) {
  const keys = [];
  if (!look || typeof assetKeysForCatalogId !== 'function') return keys;
  const add = (id) => {
    if (id) keys.push(...assetKeysForCatalogId(id));
  };
  ['hair', 'top', 'dress', 'outerwear', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => add(look[slot]));
  if (Array.isArray(look.accessories)) look.accessories.forEach(add);
  if (look.accessory) add(look.accessory);
  if (typeof skinToneOption === 'function') {
    const option = skinToneOption(look);
    if (option && option.assetKey) keys.push(...assetKeysForCatalogId(option.assetKey));
  }
  if (typeof avatarFaceAssetId === 'function') {
    const faceId = avatarFaceAssetId(look);
    if (faceId) keys.push(...assetKeysForCatalogId(faceId));
  }
  keys.push(...assetKeysForCatalogId('avatar-arm-mask'));
  keys.push(...assetKeysForCatalogId('avatar-face-mask'));
  return keys;
}

function assetKeysForCatalogEntries(entries) {
  const keys = [];
  if (!Array.isArray(entries)) return keys;
  entries.forEach((entry) => {
    if (entry) keys.push(...assetKeysForCatalogId(entry.catalogId || entry.id));
  });
  return keys;
}

// The sheets the open screen actually shows. Anything else stays in the idle
// queue until it is asked for (or until the idle prefetch reaches it).
function ensureScreenAssets(screen) {
  if (typeof requestAssets !== 'function') return;
  const keys = [];
  const addCatalog = (id) => {
    if (id) keys.push(...assetKeysForCatalogId(id));
  };
  // The top bar shows the portrait frame, the room outline is needed on the room
  // and the avatar is on the portrait and dress up screens.
  keys.push('roomOutline', 'moodFrame', 'paycheck', 'developerOhNoFace');
  const look = (typeof currentAvatarLook === 'function' ? currentAvatarLook() : null) || (S && S.look) || {};
  keys.push(...assetKeysForLook(look));
  if (screen === 'dressup') keys.push('manni-bust');
  if ((screen === 'room' || screen === 'decorate' || screen === 'townmap') && typeof getRoomItems === 'function') {
    keys.push(...assetKeysForCatalogEntries(getRoomItems()));
  }
  if (screen === 'decorate' && S) {
    keys.push(...assetKeysForCatalogEntries(S.storage));
    if (typeof decorCategoryEntries === 'function' && typeof decorCategory !== 'undefined' && decorCategory !== 'surfaces') {
      keys.push(...assetKeysForCatalogEntries(decorCategoryEntries(decorCategory)));
    }
  }
  if (screen === 'shop' && typeof shopItemsForCategory === 'function') {
    keys.push(...assetKeysForCatalogEntries(shopItemsForCategory(Date.now())));
  }
  if (screen === 'collection' && typeof COLLECTION_CARDS !== 'undefined') {
    keys.push('cardFrameGold', 'cardFrameSilver', 'frameWarmWood', 'frameRosePearl');
    COLLECTION_CARDS.forEach((card) => {
      (card.pieceIds || []).forEach(addCatalog);
      if (card.look) keys.push(...assetKeysForLook(card.look));
    });
  }
  if (screen === 'tasks') {
    keys.push('cleaningRoomIcons', 'cleaningUtilityIcons');
    if (typeof ASSET_FILES !== 'undefined') {
      Object.keys(ASSET_FILES).forEach((key) => {
        if (key.startsWith('pet') || key.startsWith('hobby')) keys.push(key);
      });
    }
  }
  if (screen === 'diary' || screen === 'profile' || screen === 'streaks') {
    keys.push('frameWarmWood', 'frameRosePearl');
  }
  if (typeof replaceVisibleAssetKeys === 'function') replaceVisibleAssetKeys(keys);
  requestAssets(keys, true);
}

function showScreen(screen) {
  if (S && S.work) screen = 'tasks';
  if (window.weeklyHabitStreaks && window.weeklyHabitStreaks.isOpen() && screen !== currentScreen) window.weeklyHabitStreaks.close(false);
  if (profileDressMode && screen !== 'dressup') {
    // Leaving dress up without pressing Save throws the preview away.
    profileDressMode = false;
    dressPreviewLook = null;
    dressPreviewBackgroundId = null;
    renderAvatarBackground();
    drawProfileAvatar();
  }
  const previousScreen = currentScreen;
  currentScreen = ['tasks', 'shop', 'townmap', 'decorate', 'profile', 'dressup', 'collection', 'streaks', 'diary'].includes(screen) ? screen : 'room';
  ensureScreenAssets(currentScreen);
  // The pinch belongs to looking around the room, so any other screen lets it go
  // and the room opens whole again.
  if (currentScreen !== 'room' && currentScreen !== 'decorate') resetRoomZoom();
  // Decorating is a session: the room as it was is kept from the moment the screen
  // opens, so the back key can put it all back. Any other way out keeps what was
  // done and writes it.
  if (currentScreen === 'decorate' && previousScreen !== 'decorate') beginDecorSession();
  else if (previousScreen === 'decorate' && currentScreen !== 'decorate') endDecorSession();
  // The variant picker belongs to the shop screens, so leaving for another screen
  // puts it away rather than leaving it covering the screen you moved to. It stays
  // open on the town map while choosing a cabinet there.
  if (currentScreen !== 'shop' && currentScreen !== 'townmap' && variantPickerIsOpen()) closeJeansColourPicker();
  // The coin box belongs to the console's screen too, so a move to another screen
  // puts it away. updateUI re-shows the screen it is already on every second,
  // which is not a move, so only a real change closes it.
  if (previousScreen !== currentScreen && typeof closeMultiplierCoinPrompt === 'function') {
    closeMultiplierCoinPrompt();
  }
  // Leaving the diary locks it again, so the passcode is asked for next time.
  if (previousScreen !== currentScreen && previousScreen === 'diary' && window.diaryPage) window.diaryPage.close();
  // A flower that was mid-bloom when the player left Profile goes back into its
  // own panel rather than staying pinned over the screen.
  if (currentScreen !== 'profile') endStarJarPop();
  const onRoom = currentScreen === 'room' || currentScreen === 'decorate';
  const roomWasHidden = $('#roomscreen').classList.contains('hidden');
  $('#topbar').classList.remove('hidden');
  $('#roomscreen').classList.toggle('hidden', !onRoom);
  $('#tasksscreen').classList.toggle('hidden', currentScreen !== 'tasks');
  $('#shopscreen').classList.toggle('hidden', currentScreen !== 'shop');
  $('#townmapscreen').classList.toggle('hidden', currentScreen !== 'townmap');
  // Leaving the street lets its painting go and closes the shop behind it, so
  // the town is opened fresh next time.
  if (currentScreen !== 'townmap' && typeof resetTownMap === 'function') resetTownMap();
  $('#profilescreen').classList.toggle('hidden', currentScreen !== 'profile');
  $('#diaryscreen').classList.toggle('hidden', currentScreen !== 'diary');
  $('#dressupscreen').classList.toggle('hidden', currentScreen !== 'dressup');
  // The dress-up border frames the whole box showing the avatar.
  const dressupBorder = $('#dressup-border');
  if (dressupBorder) dressupBorder.classList.toggle('hidden', currentScreen !== 'dressup');
  $('#collectionscreen').classList.toggle('hidden', currentScreen !== 'collection');
  $('#streaksscreen').classList.toggle('hidden', currentScreen !== 'streaks');
  $('#needs').classList.toggle('hidden', currentScreen === 'decorate');
  $('#decor-room-actions').classList.toggle('hidden', currentScreen !== 'decorate');
  $('#roomtab').classList.toggle('on', currentScreen === 'room');
  $('#weekly-streak-button').classList.toggle('on', currentScreen === 'streaks');
  $('#weekly-streak-button').disabled = !!(S && S.work);
  $('#tasktab').classList.toggle('on', currentScreen === 'tasks');
  $('#shoptab').classList.toggle('on', currentScreen === 'shop' || currentScreen === 'townmap');
  $('#decortab').classList.toggle('on', currentScreen === 'decorate');
  $('#profiletab').classList.toggle('on', currentScreen === 'diary');
  $('#dressuptab').classList.toggle('on', currentScreen === 'dressup');
  $('#collectiontab').classList.toggle('on', currentScreen === 'collection');
  $('#roomtab').disabled = !!(S && S.work);
  // The mood jars only fill the foot of the lower screen on the room, so every
  // other tab gets the whole of it. The console's screens are fitted here, before
  // the room is measured again below, so the room is fitted to the height it is
  // going to have.
  if (window.DreamConsole && typeof window.DreamConsole.refreshScreens === 'function') {
    window.DreamConsole.refreshScreens();
  }
  renderRoomControls();
  if (onRoom && roomWasHidden) resizeRoom();
  // Decorating takes the furniture out of the lower screen and puts the room's
  // full width in its place, so the canvas is fitted again after the change.
  else if (onRoom) requestAnimationFrame(resizeRoom);
  if (geo && onRoom) drawRoom();
  if (!raf) {
    lastFrame = performance.now();
    raf = requestAnimationFrame(loop);
  }
  refreshScrollHints();
  syncDressCategoryTabs();
  syncDecorCategoryTabs();
  if (window.GameAudio) GameAudio.setScene(currentScreen === 'townmap' ? 'shop' : currentScreen);
  applyInterfaceTheme();
}

function initDecorate() {
  $('#decortab').onclick = () => {
    showScreen('decorate');
    renderDecorPanel();
  };
  $('#roomup').onclick = goUpstairs;
  $('#roomdown').onclick = () => switchRoom(activeRoomIndex() - 1);
  $('#rotateFurniture').onclick = rotateSelectedFurniture;
  $('#storeFurniture').onclick = storeSelectedFurniture;
  const sortButton = $('#decor-sort-button');
  if (sortButton) {
    sortButton.onclick = (event) => {
      event.stopPropagation();
      toggleDecorSortMenu();
    };
  }
  document.querySelectorAll('#decor-sort-menu [data-decor-sort]').forEach((option) => {
    option.onclick = (event) => {
      event.stopPropagation();
      setDecorSort(option.dataset.decorSort);
    };
  });
  document.addEventListener('click', (event) => {
    const menu = $('#decor-sort-menu');
    if (!menu || menu.classList.contains('hidden')) return;
    if (event.target instanceof Element && event.target.closest('#decor-sort-menu, #decor-sort-button')) return;
    closeDecorSortMenu();
  });
}

function initProfile() {
  // The key opens the diary; the flower button is the way to Profile and the plant
  // pot now, so this key no longer goes there.
  $('#profiletab').onclick = () => {
    if (profileDressMode) { cancelDressUp(); return; }
    showScreen('diary');
    if (window.diaryPage) window.diaryPage.open();
  };
  const starJarButton = $('#star-jar-button');
  if (starJarButton) starJarButton.onclick = openStarJar;
  const flowerRewardAdd = $('#flower-reward-add');
  if (flowerRewardAdd) flowerRewardAdd.onclick = closeFlowerReward;
  $('#collectiontab').onclick = () => {
    showScreen('collection');
    renderCollectionScreen();
  };
  const collectionOutfitsTab = $('#collection-tab-outfits');
  if (collectionOutfitsTab) collectionOutfitsTab.onclick = () => selectCollectionTab('outfits');
  const collectionCharmsTab = $('#collection-tab-charms');
  if (collectionCharmsTab) collectionCharmsTab.onclick = () => selectCollectionTab('charms');
  const collectionFlowersTab = $('#collection-tab-flowers');
  if (collectionFlowersTab) collectionFlowersTab.onclick = () => selectCollectionTab('flowers');
  const collectionStyleTab = $('#collection-tab-style');
  if (collectionStyleTab) collectionStyleTab.onclick = () => selectCollectionTab('style');
  const wallpaperPrev = $('#collection-wallpaper-prev');
  const wallpaperNext = $('#collection-wallpaper-next');
  if (wallpaperPrev) wallpaperPrev.onclick = () => stepWallpaperPage(-1);
  if (wallpaperNext) wallpaperNext.onclick = () => stepWallpaperPage(1);
  const wallpaperMoving = $('#wallpaper-motion-moving');
  const wallpaperStill = $('#wallpaper-motion-still');
  if (wallpaperMoving) wallpaperMoving.onclick = () => setWallpaperMotion(true);
  if (wallpaperStill) wallpaperStill.onclick = () => setWallpaperMotion(false);
  const consoleScreen = document.getElementById('console-screen');
  if (consoleScreen && typeof ResizeObserver === 'function' && !consoleScreen.dataset.wallpaperFit) {
    consoleScreen.dataset.wallpaperFit = '1';
    new ResizeObserver(() => {
      if (collectionTab === 'style') fitWallpaperPages();
    }).observe(consoleScreen);
  }
  renderChainCharms();
  $('#dressuptab').onclick = () => {
    if (!S || profileDressMode) return;
    profileDressMode = true;
    dressPreviewLook = { ...S.look };
    dressPreviewBackgroundId = S.avatarBackgroundId || '';
    profileDressCategory = 'hair';
    showScreen('dressup');
    applyDressUpChrome();
    renderAvatarBackground();
    drawProfileAvatar();
    renderDressItems();
  };
  // There is no Cancel button: leaving the screen without saving is what
  // discards the preview, so the handler is simply gone.
  const dressCancelButton = $('#dresscancel');
  if (dressCancelButton) dressCancelButton.onclick = cancelDressUp;
  // Save and Reset used to sit over the avatar; the console's own save key does
  // the saving now and Back throws the preview away, so both are gone.
  $('#onboarding-save-avatar').onclick = () => finishOnboardingAvatar();
  $('#top-tuck-toggle').onclick = toggleTopTuck;
  $('#dress-layer-up').onclick = () => shiftDressShoeLayer(1);
  $('#dress-layer-down').onclick = () => shiftDressShoeLayer(-1);
  $('#creationhome').onclick = closeCreationShowcase;
  $('#creationshare').onclick = shareCreation;
  const dressCategories = $('#dresscategories');
  if (dressCategories) {
    dressCategories.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('.dress-category') : null;
      if (!button || !button.dataset.dressCategory) return;
      profileDressCategory = button.dataset.dressCategory;
      renderDressItems();
    });
  }
  const categoryReset = $('#dressreset');
  if (categoryReset) categoryReset.onclick = resetDressCategory;
  // The wake-up time and the gift codes both live in Settings now, so nothing
  // here reaches for them any more.
  // Profile no longer shows a character box, so the Edit Body button is gone
  // with it; the sheet it opened is still here, ready if it comes back.
  const editBodyButton = $('#editbody');
  if (editBodyButton) editBodyButton.onclick = openEditBody;
  $('#editbody-change').onclick = confirmEditBody;
  $('#editbody-cancel').onclick = cancelEditBody;
  $('#editbody-backdrop').addEventListener('click', (event) => {
    if (event.target === $('#editbody-backdrop')) cancelEditBody();
  });
  const cardPrizeCollect = $('#cardprize-collect');
  if (cardPrizeCollect) cardPrizeCollect.onclick = collectCardPrize;
  $('#cardviewer-backdrop').addEventListener('click', (event) => {
    if (event.target === $('#cardviewer-backdrop')) closeCollectionCardViewer();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCollectionCardViewer();
  });
}

// A gift code is redeemed, and can be taken back off again, in Settings, so its
// messages go to the line under the redeem field there.
function setGiftMessage(text) {
  const message = $('#settings-gift-message');
  if (message) message.textContent = text;
}

// The "tasks" code drops a starter set into My Tasks: two for each mood jar
// category, at mixed energy levels, so the day has something real to work with.
const GIFT_TASKS = [
  ['health', 'Take a 15 minute walk outside', 'low'],
  ['health', 'Do a short workout or stretch', 'high'],
  ['comfort', 'Make a warm drink and take five quiet minutes', 'low'],
  ['comfort', 'Tidy your cosy corner', 'medium'],
  ['social', 'Send a message to someone you miss', 'low'],
  ['social', 'Plan a catch-up with a friend', 'medium'],
  ['hygiene', 'Wash your face and brush your teeth', 'low'],
  ['hygiene', 'Change your bedsheets', 'high'],
];

// Adds whichever of those tasks are not already in the list, and says how many
// it added. A second redemption therefore tops the list up rather than filling it
// with duplicates.
function addGiftTasks() {
  if (!S || !Array.isArray(S.tasks)) return 0;
  const folder = S.taskFolders.includes('General') ? 'General' : (S.taskFolders[0] || 'General');
  const existing = new Set(S.tasks.map((task) => String((task && task.title) || '').trim().toLowerCase()));
  const now = Date.now();
  let added = 0;
  GIFT_TASKS.forEach(([goal, title, energyLevel], index) => {
    if (existing.has(title.toLowerCase())) return;
    S.tasks.unshift({
      id: 'task_' + (now + index) + '_' + Math.random().toString(36).slice(2, 7),
      title,
      energyLevel: taskEnergyTag(energyLevel),
      folder,
      repeatMs: 0,
      repeatLabel: '',
      goalCategory: goalCategory(goal, 'comfort'),
      completed: false,
      nextAt: 0,
      progressPercent: 0,
      createdAt: now,
      completionRewarded: false,
      completionRewardSnapshot: null,
      subtasks: [],
      giftCode: 'tasks',
    });
    added += 1;
  });
  return added;
}

// One place handles a code. Codes are redeemed in Settings; this returns the
// message to show there and whether the code worked.
function applyGiftCode(rawCode) {
  if (!S) return { ok: false, message: '' };
  if (!LIFE_BALANCE.developerCodes) return { ok: false, message: 'Gift codes are turned off.' };
  const code = String(rawCode || '').trim().toLowerCase();
  if (!code) return { ok: false, message: 'Type a code first.' };
  const done = (message) => {
    save();
    updateUI();
    renderProfile();
    if (typeof toast === 'function') toast(message);
    return { ok: true, message };
  };
  if (code === 'fillneeds') {
    NEEDS.forEach(([key]) => { S.needs[key] = 100; });
    S.fillNeedsGiftActive = true;
    return done('All mood jars filled.');
  }
  if (code === 'deplete') {
    // Developer shortcut only. A jar steps down a whole stage, never a stray
    // point value, and ordinary play never calls this.
    NEEDS.forEach(([key]) => {
      const next = Math.max(0, (Number(S.needs[key]) || 0) - 50);
      S.needs[key] = next >= 100 ? 100 : next > 0 ? 50 : 0;
    });
    return done('All mood jars stepped down one stage.');
  }
  if (code === 'unlimitedcoins') {
    S.unlimitedMoney = true;
    S.unlimitedEnergy = true;
    S.energy = ENERGY_MAX;
    return done('Unlimited coins and energy are active.');
  }
  if (code === 'unlockall') {
    S.unlockAllItems = true;
    grantRareFurnitureForUnlockAll();
    return done('All locked items are unlocked, and career unlockables are now owned in Dress Up.');
  }
  if (code === 'unlocknow') {
    S.unlockNowGiftActive = true;
    grantCareerUnlockablesForUnlockNow();
    return done('All career unlockables are now owned in Dress Up.');
  }
  if (code === 'rarefinds' || code === 'open shop') {
    S.rareFindsGiftActive = true;
    S.rareFurnitureShopUnlocked = true;
    return done('All rare furniture is now available in the Furniture shop.');
  }
  if (code === 'tasks') {
    const added = addGiftTasks();
    if (!added) return { ok: false, message: 'Those tasks are already in your list.' };
    // The tasks land in one folder, so widen the list's filter or the new ones
    // would be hidden behind whatever folder the Tasks screen was showing.
    const folderFilter = $('#folderfilter');
    if (folderFilter && folderFilter.value && folderFilter.value !== '*') folderFilter.value = '*';
    renderTasks();
    return done(added + (added === 1 ? ' task added' : ' tasks added') + '.');
  }
  if (code === 'unlockables') {
    S.unlockablesGiftActive = true;
    const added = grantEveryItemForUnlockables();
    const message = added
      ? added + (added === 1 ? ' item' : ' items') + ' unlocked for Dress Up and Decorate.'
      : 'The unlockables code is on: every item is already in your wardrobe.';
    // Every list the code fills is redrawn, so the wardrobe, the room's
    // furniture, the flowers and the charms are all there straight away.
    if (typeof renderDressItems === 'function' && profileDressMode) renderDressItems();
    if (typeof renderDecorPanel === 'function' && currentScreen === 'decorate') renderDecorPanel();
    if (typeof renderFlowersGrid === 'function' && currentScreen === 'collection' && collectionTab === 'flowers') renderFlowersGrid();
    if (typeof renderCharmsGrid === 'function' && currentScreen === 'collection' && collectionTab === 'charms') renderCharmsGrid();
    if (typeof updateCollectionSummary === 'function' && currentScreen === 'collection') updateCollectionSummary();
    return done(message);
  }
  if (code === 'coin') {
    // A stored coin, exactly as if one had been stashed from the earn offer, so
    // the two counters move together the way normalizeState expects.
    S.multiplierCoins = Math.max(0, Math.floor(Number(S.multiplierCoins) || 0)) + 1;
    S.stashedMultiplierCoins = Math.max(0, Math.floor(Number(S.stashedMultiplierCoins) || 0)) + 1;
    return done('One 2× multiplier coin added.');
  }
  return { ok: false, message: 'That code was not recognized.' };
}

function renderActiveGiftCodes() {
  const list = $('#active-gift-codes');
  if (!list) return;
  list.textContent = '';
  const activeCodes = [];
  if (S && (S.unlimitedMoney || S.unlimitedEnergy)) {
    activeCodes.push({
      label: 'Unlimitedcoins · Unlimited coins & energy',
      ariaLabel: 'Deactivate Unlimitedcoins code',
      remove: removeUnlimitedCoinsGift,
    });
  }
  if (S && S.rareFindsGiftActive) {
    activeCodes.push({
      label: 'RareFinds · Rare furniture in the Furniture shop',
      ariaLabel: 'Deactivate RareFinds code',
      remove: removeRareFindsGift,
    });
  }
  if (S && S.unlockAllItems) {
    activeCodes.push({
      label: 'Unlockall · Career unlockables in Dress Up',
      ariaLabel: 'Deactivate Unlockall code',
      remove: removeUnlockAllGift,
    });
  }
  if (S && S.unlockNowGiftActive) {
    activeCodes.push({
      label: 'Unlocknow · Career unlockables in Dress Up',
      ariaLabel: 'Deactivate Unlocknow code',
      remove: removeUnlockNowGift,
    });
  }
  if (S && S.unlockablesGiftActive) {
    activeCodes.push({
      label: 'Unlockables · Every item in Dress Up and Decorate',
      ariaLabel: 'Deactivate Unlockables code',
      remove: removeUnlockablesGift,
    });
  }
  if (S && S.fillNeedsGiftActive) {
    activeCodes.push({
      label: 'FillNeeds · All mood jars filled',
      ariaLabel: 'Remove FillNeeds code',
      remove: removeFillNeedsGift,
    });
  }
  list.classList.toggle('hidden', !activeCodes.length);
  activeCodes.forEach((activeCode) => {
    const chip = document.createElement('div');
    chip.className = 'active-gift-code';
    const label = document.createElement('span');
    label.textContent = activeCode.label;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', activeCode.ariaLabel);
    remove.title = 'Deactivate code';
    remove.onclick = activeCode.remove;
    chip.append(label, remove);
    list.appendChild(chip);
  });
}

function removeFillNeedsGift() {
  if (!S) return;
  S.fillNeedsGiftActive = false;
  save();
  renderProfile();
  setGiftMessage('FillNeeds code removed.');
  toast('FillNeeds code removed');
}

function removeUnlimitedCoinsGift() {
  if (!S) return;
  S.unlimitedMoney = false;
  S.unlimitedEnergy = false;
  save();
  updateUI();
  renderProfile();
  setGiftMessage('Unlimited coins and energy turned off.');
  toast('Unlimited coins and energy deactivated');
}

function removeRareFindsGift() {
  if (!S) return;
  S.rareFindsGiftActive = false;
  S.rareFurnitureShopUnlocked = !!S.openShopGiftActive;
  save();
  renderProfile();
  setGiftMessage('RareFinds code deactivated.');
  toast('Rare furniture access removed');
}

// Switching the unlockables code off takes back the pieces it handed over and
// leaves everything bought, earned or standing in the room alone.
function removeUnlockablesGift() {
  if (!S) return;
  S.unlockablesGiftActive = false;
  const grantedItems = new Set(Array.isArray(S.unlockablesGrantedItems) ? S.unlockablesGrantedItems : []);
  const usedItems = new Set();
  (Array.isArray(S.storage) ? S.storage : []).concat(Array.isArray(S.roomItems) ? S.roomItems : [])
    .forEach((item) => usedItems.add(item.catalogId || item.id));
  const removedItems = new Set();
  S.inventory = S.inventory.filter((id) => {
    if (!grantedItems.has(id) || usedItems.has(id)) return true;
    removedItems.add(id);
    return false;
  });
  S.unlockablesGrantedItems = [];
  if (S.look) {
    ['hair', 'top', 'dress', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => {
      if (removedItems.has(S.look[slot])) S.look[slot] = '';
    });
    if (!S.look.hair) S.look.hair = DEFAULT_HAIR_ID;
    S.look.accessories = (Array.isArray(S.look.accessories) ? S.look.accessories : [])
      .filter((id) => !removedItems.has(id));
  }
  if (removedItems.has(S.avatarBackgroundId)) S.avatarBackgroundId = '';
  save();
  updateUI();
  renderAvatarBackground();
  renderProfile();
  if (currentScreen === 'shop') renderShop();
  if (currentScreen === 'decorate' && typeof renderDecorPanel === 'function') renderDecorPanel();
  if (window.GameAudio) GameAudio.play('click');
  toast('Unlockables code deactivated');
}

function removeUnlockAllGift() {
  if (!S) return;
  S.unlockAllItems = false;
  const grantedItems = new Set(Array.isArray(S.unlockAllGrantedItems) ? S.unlockAllGrantedItems : []);
  const earnedRewards = new Set(SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS).filter((item) => {
    const unlock = item.careerUnlock;
    return item.careerReward && unlock && S.career === unlock.careerId && S.careerLevel >= unlock.level;
  }).map((item) => item.id));
  const usedItems = new Set();
  (Array.isArray(S.storage) ? S.storage : []).concat(Array.isArray(S.roomItems) ? S.roomItems : [])
    .forEach((item) => usedItems.add(item.catalogId || item.id));
  const removedItems = new Set();
  S.inventory = S.inventory.filter((id) => {
    if (!grantedItems.has(id) || earnedRewards.has(id) || usedItems.has(id)) return true;
    removedItems.add(id);
    return false;
  });
  S.unlockAllGrantedItems = [];
  if (S.look) {
    ['hair', 'top', 'dress', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => {
      if (removedItems.has(S.look[slot])) S.look[slot] = '';
    });
    if (!S.look.hair) S.look.hair = DEFAULT_HAIR_ID;
    S.look.accessories = (Array.isArray(S.look.accessories) ? S.look.accessories : [])
      .filter((id) => !removedItems.has(id));
  }
  if (removedItems.has(S.avatarBackgroundId)) S.avatarBackgroundId = '';
  save();
  updateUI();
  renderAvatarBackground();
  renderProfile();
  if (currentScreen === 'shop') renderShop();
  setGiftMessage('Unlockall code deactivated; code-granted items were removed.');
  toast('Unlockall code deactivated');
}

function removeUnlockNowGift() {
  if (!S) return;
  S.unlockNowGiftActive = false;
  const grantedItems = new Set(Array.isArray(S.unlockNowGrantedItems) ? S.unlockNowGrantedItems : []);
  const earnedRewards = new Set(SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS).filter((item) => {
    const unlock = item.careerUnlock;
    return item.careerReward && unlock && S.career === unlock.careerId && S.careerLevel >= unlock.level;
  }).map((item) => item.id));
  const usedItems = new Set();
  (Array.isArray(S.storage) ? S.storage : []).concat(Array.isArray(S.roomItems) ? S.roomItems : [])
    .forEach((item) => usedItems.add(item.catalogId || item.id));
  const removedItems = new Set();
  S.inventory = S.inventory.filter((id) => {
    if (!grantedItems.has(id) || earnedRewards.has(id) || usedItems.has(id)) return true;
    removedItems.add(id);
    return false;
  });
  S.unlockNowGrantedItems = [];
  if (S.look) {
    ['hair', 'top', 'dress', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => {
      if (removedItems.has(S.look[slot])) S.look[slot] = '';
    });
    if (!S.look.hair) S.look.hair = DEFAULT_HAIR_ID;
    S.look.accessories = (Array.isArray(S.look.accessories) ? S.look.accessories : [])
      .filter((id) => !removedItems.has(id));
  }
  if (removedItems.has(S.avatarBackgroundId)) S.avatarBackgroundId = '';
  save();
  updateUI();
  renderAvatarBackground();
  renderProfile();
  if (currentScreen === 'shop') renderShop();
  setGiftMessage('Unlocknow code deactivated; code-granted items were removed.');
  toast('Unlocknow code deactivated');
}

function renderProfile() {
  if (!S) return;
  // The name, career and unlimited-funds badge lived in the profile's character
  // box, which the screen no longer has.
  const nameField = $('#profile-name');
  if (nameField) nameField.textContent = S.name;
  const careerField = $('#profile-career');
  if (careerField) careerField.textContent = careerName();
  const unlimitedBadge = $('#unlimitedbadge');
  if (unlimitedBadge) unlimitedBadge.classList.toggle('hidden', !S.unlimitedMoney);
  renderActiveGiftCodes();
  drawProfileAvatar();
  renderDressItems();
  renderSkillBars();
  renderCareerProfile();
  renderStreakProfile();
}

function currentAvatarLook() { return dressPreviewLook || (S && S.look) || {}; }

function collectionUnlockedCardCount() {
  if (!S) return 0;
  return Math.min(COLLECTION_CARD_COUNT,
    Math.max(1, Math.floor(Number(S.collectionUnlockedLevel) || 1)) * COLLECTION_CARDS_PER_LEVEL);
}

function collectionCardIsComplete(card) {
  if (!S || !card) return false;
  if (S.collectionCompletedCards.includes(card.id)) return true;
  if (card.id > collectionUnlockedCardCount()) return false;
  const pieces = Array.isArray(card.pieceIds) ? card.pieceIds : [];
  return pieces.length > 0 && pieces.every((itemId) => S.inventory.includes(itemId));
}

function checkCollectionCardCompletions() {
  if (!S) return 0;
  const unlockedCount = collectionUnlockedCardCount();
  const completed = new Set(S.collectionCompletedCards);
  const newlyCompleted = [];
  COLLECTION_CARDS.forEach((card) => {
    if (card.id > unlockedCount || completed.has(card.id) || !card.pieceIds.length) return;
    if (card.pieceIds.every((itemId) => S.inventory.includes(itemId))) {
      completed.add(card.id);
      newlyCompleted.push(card.id);
    }
  });
  if (!newlyCompleted.length) {
    const pendingPrize = pendingCollectionPrizeCardId();
    if (pendingPrize && currentScreen === 'collection') openCardPrize(pendingPrize);
    return 0;
  }
  S.collectionCompletedCards = Array.from(completed).sort((left, right) => left - right);
  grantPlayerXP(newlyCompleted.length * 25);
  newlyCompleted.forEach(() => offerWallpaperUnlock('outfitCard'));
  save();
  // Finishing a card opens its prize box only on the collection page; a card
  // completed from the shop or on startup waits there for its reward.
  const prizeCardId = newlyCompleted.find((cardId) => collectionCardRewardIds(cardId).length);
  if (prizeCardId && currentScreen === 'collection') openCardPrize(prizeCardId);
  else if (newlyCompleted.length && window.GameAudio) GameAudio.play('card', { musical: true });
  return newlyCompleted.length;
}

// A finished card that is still missing one of its prizes. This also lets the
// prize box reopen after a reload if the player left before collecting, and it
// hands over a prize added to a card that was finished before the prize existed.
function pendingCollectionPrizeCardId() {
  if (!S || !Array.isArray(S.collectionCompletedCards)) return 0;
  const card = COLLECTION_CARDS.find((entry) => {
    const rewardIds = collectionCardRewardIds(entry.id);
    return rewardIds.length > 0 && S.collectionCompletedCards.includes(entry.id) &&
      rewardIds.some((rewardId) => !S.inventory.includes(rewardId));
  });
  return card ? card.id : 0;
}

let cardPrizeCardId = 0;
let cardPrizeAnimation = 0;
let cardPrizeRevealed = false;
let cardPrizeVideo = null;
let cardPrizeFallbackTimer = 0;

// The prize box is filmed on a green screen, so every frame is keyed before it
// is shown: the screen colour is dropped, its soft edge faded out, and the green
// cast left on the fringe pulled back to the box's own colour. Only the area the
// video covers is read back, which keeps the per-frame pixel work small.
function drawCardPrizeFrame(source) {
  const stage = $('#cardprize-stage');
  if (!stage || !source) return;
  const context = stage.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  const sourceWidth = source.videoWidth || source.naturalWidth || source.width;
  const sourceHeight = source.videoHeight || source.naturalHeight || source.height;
  if (!sourceWidth || !sourceHeight) return;
  context.clearRect(0, 0, stage.width, stage.height);
  context.imageSmoothingEnabled = false;
  const scale = Math.min(stage.width / sourceWidth, stage.height / sourceHeight);
  const width = Math.round(sourceWidth * scale);
  const height = Math.round(sourceHeight * scale);
  const left = Math.round((stage.width - width) / 2);
  const top = Math.round((stage.height - height) / 2);
  context.drawImage(source, left, top, width, height);
  removeGreenScreen(context, left, top, width, height);
}

function removeGreenScreen(context, left, top, width, height) {
  let pixels;
  try { pixels = context.getImageData(left, top, width, height); }
  catch (error) { return; }
  const data = pixels.data;
  // A still with a real alpha channel only needs the fringe pass. Video frames
  // stay opaque, so they keep the full green-screen key below.
  if (typeof pixelsHaveRealAlpha === 'function' && pixelsHaveRealAlpha(data) &&
      typeof gentleChromaEdgePass === 'function') {
    gentleChromaEdgePass(data, width, height);
    context.putImageData(pixels, left, top);
    return;
  }
  for (let index = 0; index < data.length; index += 4) {
    const alpha = data[index + 3];
    if (!alpha) continue;
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const greenExcess = Math.min(green - red, green - blue);
    if (greenExcess > 24 && green > 65) {
      data[index + 3] = 0;
    } else if (greenExcess > 8 && green > 65) {
      // Soft edge: fade it with the screen and take the green out of its colour.
      data[index + 3] = Math.round(alpha * (1 - (greenExcess - 8) / 16));
      data[index + 1] = Math.max(red, blue);
    }
  }
  context.putImageData(pixels, left, top);
}

function drawCardPrizeReveal(cardId) {
  const stage = $('#cardprize-stage');
  if (!stage) return;
  const context = stage.getContext('2d');
  if (!context) return;
  context.clearRect(0, 0, stage.width, stage.height);
  // The prize box shows one picture: the first prize of the card that has art.
  const prizeIds = collectionCardRewardIds(cardId);
  const prizeId = prizeIds.find((rewardId) => ASSETS[rewardId] && ASSETS[rewardId].width) || '';
  const prizeArt = prizeId ? ASSETS[prizeId] : null;
  const prizeItem = prizeId ? shopItemById(prizeId) : null;
  const frame = ASSETS.cardFrameGold;
  const pad = 10;
  const maxW = stage.width - pad * 2;
  const maxH = stage.height - pad * 2;
  context.imageSmoothingEnabled = false;
  if (prizeArt && prizeItem && prizeItem.category === 'backgrounds') {
    // A backdrop is framed like a picture: the gold frame keeps its own shape
    // and the art is painted across the whole of it, cropped to fit, so the
    // border hugs the picture instead of floating around a small thumbnail.
    const frameAspect = frame && frame.width && frame.height
      ? frame.width / frame.height : prizeArt.width / prizeArt.height;
    let frameW = maxW;
    let frameH = frameW / frameAspect;
    if (frameH > maxH) {
      frameH = maxH;
      frameW = frameH * frameAspect;
    }
    const frameX = (stage.width - frameW) / 2;
    const frameY = (stage.height - frameH) / 2;
    const cover = Math.max(frameW / prizeArt.width, frameH / prizeArt.height);
    const drawW = prizeArt.width * cover;
    const drawH = prizeArt.height * cover;
    context.save();
    context.beginPath();
    context.rect(frameX, frameY, frameW, frameH);
    context.clip();
    context.drawImage(prizeArt, 0, 0, prizeArt.width, prizeArt.height,
      frameX + (frameW - drawW) / 2, frameY + (frameH - drawH) / 2, drawW, drawH);
    context.restore();
    if (frame) context.drawImage(frame, frameX, frameY, frameW, frameH);
    return;
  }
  if (frame) context.drawImage(frame, pad, pad, maxW, maxH);
  if (prizeArt) {
    const boxW = maxW * 0.72;
    const boxH = maxH * 0.72;
    const scale = Math.min(boxW / prizeArt.width, boxH / prizeArt.height);
    const width = prizeArt.width * scale;
    const height = prizeArt.height * scale;
    context.drawImage(prizeArt, (stage.width - width) / 2, (stage.height - height) / 2, width, height);
  }
}

function clearCardPrizeFallback() {
  if (cardPrizeFallbackTimer) clearTimeout(cardPrizeFallbackTimer);
  cardPrizeFallbackTimer = 0;
}

function openCardPrize(cardId) {
  if (!S || cardPrizeCardId || !collectionCardRewardIds(cardId).length) return;
  const backdrop = $('#cardprize-backdrop');
  if (!backdrop) return;
  cardPrizeCardId = cardId;
  cardPrizeRevealed = false;
  const stage = $('#cardprize-stage');
  if (stage) {
    const context = stage.getContext('2d');
    if (context) context.clearRect(0, 0, stage.width, stage.height);
  }
  const title = $('#cardprize-title');
  if (title) title.textContent = 'Card ' + String(cardId).padStart(2, '0') + ' complete!';
  // A wall or floor prize is cut on demand, so fetch it now and repaint the
  // reveal if it lands after the box has already been opened.
  collectionCardRewardIds(cardId).forEach((rewardId) => {
    loadRoomSurface(rewardId, () => {
      if (cardPrizeCardId && cardPrizeRevealed) drawCardPrizeReveal(cardPrizeCardId);
    });
  });
  const copy = $('#cardprize-copy');
  if (copy) copy.textContent = 'Open the box to see your prize.';
  const collect = $('#cardprize-collect');
  if (collect) collect.classList.add('hidden');
  backdrop.classList.remove('hidden');
  if (window.GameAudio) GameAudio.playGift();
  if (!cardPrizeVideo) {
    cardPrizeVideo = $('#cardprize-video');
    if (cardPrizeVideo) {
      cardPrizeVideo.addEventListener('ended', revealCardPrize);
      cardPrizeVideo.addEventListener('error', revealCardPrize);
    }
  }
  if (cardPrizeVideo) {
    try {
      cardPrizeVideo.currentTime = 0;
      const playing = cardPrizeVideo.play();
      if (playing && playing.catch) playing.catch(() => {});
    } catch (error) {}
  }
  if (cardPrizeAnimation) cancelAnimationFrame(cardPrizeAnimation);
  const paint = () => {
    if (!cardPrizeCardId) { cardPrizeAnimation = 0; return; }
    if (!cardPrizeRevealed && cardPrizeVideo && cardPrizeVideo.readyState >= 2) drawCardPrizeFrame(cardPrizeVideo);
    cardPrizeAnimation = requestAnimationFrame(paint);
  };
  cardPrizeAnimation = requestAnimationFrame(paint);
  clearCardPrizeFallback();
  cardPrizeFallbackTimer = setTimeout(() => { if (!cardPrizeRevealed) revealCardPrize(); }, 6500);
}

function revealCardPrize() {
  if (!cardPrizeCardId || cardPrizeRevealed) return;
  cardPrizeRevealed = true;
  clearCardPrizeFallback();
  if (cardPrizeVideo) {
    try { cardPrizeVideo.pause(); } catch (error) {}
  }
  drawCardPrizeReveal(cardPrizeCardId);
  const rewardItems = collectionCardRewardIds(cardPrizeCardId)
    .map((rewardId) => shopItemById(rewardId)).filter(Boolean);
  const copy = $('#cardprize-copy');
  if (copy) {
    // Room surfaces (walls and floors) are worn by the room, not by the avatar.
    const forRoom = rewardItems.length > 0 &&
      rewardItems.every((rewardItem) => rewardItem.category === 'wall' || rewardItem.category === 'floor');
    const destination = forRoom ? ' for your room' : ' for Dress Up';
    if (rewardItems.length === 1) {
      const rewardItem = rewardItems[0];
      const rewardKind = rewardItem.category === 'backgrounds' ? 'background'
        : rewardItem.category === 'effects' ? 'effect'
          : rewardItem.category === 'wall' ? 'wall'
            : rewardItem.category === 'floor' ? 'floor' : 'item';
      copy.textContent = 'You unlocked a new ' + rewardKind + destination + '.';
    } else if (rewardItems.length > 1) {
      copy.textContent = 'You unlocked ' + rewardItems.length + ' new prizes' + destination + '.';
    } else {
      copy.textContent = 'You unlocked a new prize' + destination + '.';
    }
    // Charms are not dress-up or room items, so they are called out separately.
    const charmPrizes = collectionCardRewardIds(cardPrizeCardId)
      .map((rewardId) => CHARMS.find((charm) => charm.id === rewardId))
      .filter(Boolean);
    if (charmPrizes.length) {
      copy.textContent += ' ' + charmPrizes.map((charm) => charm.name).join(' and ') +
        (charmPrizes.length === 1 ? ' is' : ' are') + ' in your Charms tab.';
    }
  }
  const collect = $('#cardprize-collect');
  if (collect) { collect.classList.remove('hidden'); collect.focus(); }
}

function closeCardPrize() {
  const backdrop = $('#cardprize-backdrop');
  if (backdrop) backdrop.classList.add('hidden');
  if (cardPrizeAnimation) cancelAnimationFrame(cardPrizeAnimation);
  cardPrizeAnimation = 0;
  clearCardPrizeFallback();
  if (cardPrizeVideo) {
    try { cardPrizeVideo.pause(); cardPrizeVideo.currentTime = 0; } catch (error) {}
  }
  cardPrizeCardId = 0;
  cardPrizeRevealed = false;
}

function collectCardPrize() {
  const cardId = cardPrizeCardId;
  if (!cardId || !S) return;
  const rewardIds = collectionCardRewardIds(cardId);
  closeCardPrize();
  if (!Array.isArray(S.collectionRewardsClaimed)) S.collectionRewardsClaimed = [];
  if (!S.collectionRewardsClaimed.includes(cardId)) S.collectionRewardsClaimed.push(cardId);
  rewardIds.forEach((rewardId) => {
    if (rewardId && !S.inventory.includes(rewardId)) S.inventory.push(rewardId);
  });
  save();
  updateUI();
  toast('Collected');
  if (currentScreen === 'dressup' && typeof renderDressItems === 'function') renderDressItems();
  if (currentScreen === 'collection' && typeof renderCollectionScreen === 'function') renderCollectionScreen();
}

function drawCollectionCardAvatar(canvas, card, isComplete) {
  if (!canvas || !S) return;
  const savedPreviewLook = dressPreviewLook;
  dressPreviewLook = card.look && typeof card.look === 'object'
    ? { ...S.look, ...card.look } : { ...S.look };
  // The card's frame border runs over the artwork, so the figure is given a
  // margin above and below rather than being drawn edge to edge.
  drawAvatarPreview(canvas, 'neutral', { topFraction: 0.06, bottomFraction: 0.035 });
  dressPreviewLook = savedPreviewLook;
  if (isComplete) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.save();
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = '#5d526b';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();
}

function drawCollectionPieceThumbnail(canvas, itemId, owned) {
  if (!canvas) return;
  drawStorageThumbnail(canvas, { catalogId: itemId });
  if (owned) return;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = image.data;
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const backgroundDistance = Math.abs(pixels[offset] - 245) +
      Math.abs(pixels[offset + 1] - 239) + Math.abs(pixels[offset + 2] - 235);
    if (backgroundDistance < 40) {
      pixels[offset + 3] = 0;
    } else {
      pixels[offset] = 93;
      pixels[offset + 1] = 82;
      pixels[offset + 2] = 107;
    }
  }
  context.putImageData(image, 0, 0);
}

let collectionFrameObserver = null;

// The frame art is sized to the card's own box so its border lines sit exactly
// on the card edges, whatever height the finished or unfinished card has.
function drawCollectionCardFrame(card) {
  if (!card) return;
  const canvas = card.querySelector('.collection-card-frame');
  if (!canvas) return;
  const art = ASSETS[card.classList.contains('complete') ? 'cardFrameGold' : 'cardFrameSilver'];
  const rect = card.getBoundingClientRect();
  const width = Math.round(rect.width);
  const height = Math.round(rect.height);
  if (width < 2 || height < 2) return;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!art) return;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art, 0, 0, width, height);
}

// The Collection screen has the outfit cards, the charms that can hang from
// the console's chain, the flowers, and the Style tab (shell colours and
// wallpapers).
let collectionTab = 'outfits';

function charmIsOwned(charm) {
  if (!charm || !S) return false;
  if (Array.isArray(S.inventory) && S.inventory.includes(charm.id)) return true;
  // The chain's own charms are earned by levelling up: one every three levels.
  return Number.isFinite(charm.level)
    && Math.max(1, Math.floor(Number(S.playerLevel) || 1)) >= charm.level;
}

// What a charm still to be earned asks for: a level for the chain's own charms,
// the outfit that brings it for the sets.
function charmHint(charm) {
  if (!charm) return 'Earn this charm first.';
  if (charm.hint) return charm.hint;
  if (Number.isFinite(charm.level)) return 'Reach level ' + charm.level + ' to earn it.';
  return 'Earn this charm first.';
}

// Charm art comes off a white backdrop. The cut-out leaves a pale wash on every
// outline, which reads as a halo against the dark chain, and a piece with a hole
// through it (the sewing machine's throat) keeps a white pocket the cut-out
// could not reach. Both are fixed once, in the charm's own pixels, and the
// cleaned canvas is what the tiles and the chain then draw from.
const charmArtCache = new Map();

// A white patch that never touches the outside of the picture is background left
// sealed inside the art.
function clearSealedWhite(px, w, h) {
  const seen = new Uint8Array(w * h);
  const white = (p) => {
    const i = p * 4;
    return px[i + 3] > 8 && Math.min(px[i], px[i + 1], px[i + 2]) >= 245;
  };
  const stack = [];
  for (let p = 0; p < w * h; p++) {
    if (seen[p] || !white(p)) continue;
    stack.length = 0;
    stack.push(p);
    seen[p] = 1;
    const cells = [];
    let open = false;
    while (stack.length) {
      const q = stack.pop();
      cells.push(q);
      const x = q % w;
      const neighbours = [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w];
      for (const n of neighbours) {
        if (n < 0 || n >= w * h || px[n * 4 + 3] <= 8) { open = true; continue; }
        if (seen[n] || !white(n)) continue;
        seen[n] = 1;
        stack.push(n);
      }
    }
    if (!open && cells.length > 200) cells.forEach((q) => { px[q * 4 + 3] = 0; });
  }
}

// The pale rim is white that got mixed into the edge pixels. Every pixel the
// background shows through takes the colour of the art just inside it, keeping
// its own softness, and only where it really is paler than that art, so a dark
// outline stays dark.
function despillCharmEdges(px, w, h) {
  const count = w * h;
  const solid = new Uint8Array(count);
  for (let p = 0; p < count; p++) {
    if (px[p * 4 + 3] < 250) continue;
    const x = p % w, y = (p / w) | 0;
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) continue;
    if (px[(p - 1) * 4 + 3] < 250 || px[(p + 1) * 4 + 3] < 250 ||
        px[(p - w) * 4 + 3] < 250 || px[(p + w) * 4 + 3] < 250) continue;
    solid[p] = 1;
  }
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (let p = 0; p < count; p++) {
    const i = p * 4;
    if (!px[i + 3]) continue;
    const x = p % w, y = (p / w) | 0;
    const onEdge = px[i + 3] < 250 ||
      !(x > 0 && y > 0 && x < w - 1 && y < h - 1) ||
      px[(p - 1) * 4 + 3] < 250 || px[(p + 1) * 4 + 3] < 250 ||
      px[(p - w) * 4 + 3] < 250 || px[(p + w) * 4 + 3] < 250;
    if (!onEdge) continue;
    let red = 0, green = 0, blue = 0, found = 0;
    for (const [dx, dy] of directions) {
      for (let step = 1; step <= 6; step++) {
        const nx = x + dx * step, ny = y + dy * step;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) break;
        const q = ny * w + nx;
        if (!solid[q]) continue;
        red += px[q * 4];
        green += px[q * 4 + 1];
        blue += px[q * 4 + 2];
        found++;
        break;
      }
    }
    if (!found) continue;
    red /= found;
    green /= found;
    blue /= found;
    const paler = (px[i] + px[i + 1] + px[i + 2]) - (red + green + blue);
    if (paler <= 12) continue;
    const take = Math.min(1, paler / 90);
    px[i] = Math.round(px[i] + (red - px[i]) * take);
    px[i + 1] = Math.round(px[i + 1] + (green - px[i + 1]) * take);
    px[i + 2] = Math.round(px[i + 2] + (blue - px[i + 2]) * take);
  }
}

function cleanCharmArt(image, charm) {
  const w = image.naturalWidth || image.width;
  const h = image.naturalHeight || image.height;
  if (!w || !h) return null;
  // The two charms painted straight onto the chain's own canvas are already at
  // the chain's resolution and stay as they are; cleaning a picture that large
  // would cost far more than it is worth.
  if (Math.max(w, h) > 800) return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0);
  const data = context.getImageData(0, 0, w, h);
  const px = data.data;
  if (charm.whitePockets) clearSealedWhite(px, w, h);
  despillCharmEdges(px, w, h);
  context.putImageData(data, 0, 0);
  return canvas;
}

// Hands the charm's cleaned art to `use` as soon as it is ready; art already
// cleaned is handed over straight away.
function withCharmArt(charm, use) {
  if (!charm || typeof use !== 'function') return;
  let entry = charmArtCache.get(charm.id);
  if (!entry) {
    entry = { canvas: null, waiting: [], url: '' };
    charmArtCache.set(charm.id, entry);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      entry.canvas = cleanCharmArt(image, charm) || image;
      const waiting = entry.waiting;
      entry.waiting = [];
      waiting.forEach((paint) => paint(entry.canvas));
      // A charm already on the chain redraws itself now its art is clean.
      if (S && Array.isArray(S.wornCharms) && S.wornCharms.includes(charm.id)) renderChainCharms();
    };
    image.onerror = () => { entry.waiting = []; };
    image.src = charm.art;
  }
  if (entry.canvas) {
    use(entry.canvas);
    return;
  }
  entry.waiting.push(use);
}

// What the chain's <img> is pointed at: the cleaned art once it exists, the
// file itself until then.
function charmArtUrl(charm) {
  const entry = charm && charmArtCache.get(charm.id);
  if (!entry || !entry.canvas) return (charm && charm.art) || '';
  if (!entry.url) {
    try {
      entry.url = entry.canvas.toDataURL('image/png');
    } catch (error) {
      entry.url = charm.art;
    }
  }
  return entry.url;
}

function drawCharmTile(canvas, charm, owned) {
  if (!canvas || !charm) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const paint = (art) => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (!art) return;
    const crop = charm.crop;
    const scale = Math.min(canvas.width / crop.w, canvas.height / crop.h) * 0.94;
    const drawW = Math.max(1, Math.round(crop.w * scale));
    const drawH = Math.max(1, Math.round(crop.h * scale));
    context.imageSmoothingEnabled = false;
    context.globalAlpha = owned ? 1 : 0.22;
    context.drawImage(art, crop.x, crop.y, crop.w, crop.h,
      Math.round((canvas.width - drawW) / 2), Math.round((canvas.height - drawH) / 2),
      drawW, drawH);
    context.globalAlpha = 1;
  };
  withCharmArt(charm, paint);
}

// Puts the worn charms on the console's chain. Every charm's art shares the
// chain's canvas, so each one is placed at that canvas's scale and lands where
// the artwork drew it; extra charms are nudged up and along the chain so they
// hang together, and all of them sit under the chain's own top links and swing
// with it because they live inside the chain button.
function renderChainCharms() {
  const chain = $('#console-keychain');
  if (!chain) return;
  const layer = chain.querySelector('.console-keychain-charms');
  if (!layer) return;
  const worn = S && Array.isArray(S.wornCharms)
    ? CHARMS.filter((charm) => S.wornCharms.includes(charm.id) && charmIsOwned(charm))
    : [];
  // The chain is drawn at the console's own scale: its on-screen width against
  // the art units it covers. A nudge given in screen pixels is converted back
  // into chain-canvas units with it.
  const consoleEl = $('#console');
  const chainWidth = chain.getBoundingClientRect().width;
  const consoleScale = chainWidth > 2
    ? chainWidth / CHAIN_CHARM_VIEW.elementWidth
    : (Number(consoleEl && consoleEl.dataset.consoleScale) || (1 / 3));
  // The chain is redrawn only when the set of worn charms changes, or when the
  // console is laid out at a new scale and the placements need remeasuring, or
  // when a charm's art has finished being cleaned.
  const signature = worn.map((charm) => {
    const entry = charmArtCache.get(charm.id);
    return charm.id + (entry && entry.canvas ? '*' : '');
  }).join('|') + '@' + consoleScale.toFixed(4);
  if (layer.dataset.charms !== signature) {
    layer.dataset.charms = signature;
    layer.textContent = '';
    worn.forEach((charm, index) => {
      const image = document.createElement('img');
      image.alt = '';
      image.draggable = false;
      image.src = charmArtUrl(charm);
      // The charm's link ring is pinned to one of the chain's connector beads;
      // the artwork is fitted to the chain's own scale around that point.
      const slot = CHAIN_CHARM_SLOTS[Math.min(index, CHAIN_CHARM_SLOTS.length - 1)];
      const slotX = slot.x + (Number(slot.dxScreen) || 0) / (CHAIN_CHARM_VIEW.scale * consoleScale);
      // Shrinking around the anchor keeps the ring on its bead while the charm
      // itself gets smaller.
      const scale = charmCanvasScale(charm) * CHAIN_CHARM_SIZE;
      const anchor = charm.anchor || { x: 0, y: 0 };
      const artW = charm.artSize && charm.artSize.w ? charm.artSize.w : CHAIN_CHARM_VIEW.elementWidth;
      const left = ((slotX - anchor.x * scale) * CHAIN_CHARM_VIEW.scale + CHAIN_CHARM_VIEW.offsetX) /
        CHAIN_CHARM_VIEW.elementWidth * 100;
      const top = ((slot.y - anchor.y * scale) * CHAIN_CHARM_VIEW.scale + CHAIN_CHARM_VIEW.offsetY) /
        CHAIN_CHARM_VIEW.elementHeight * 100;
      const width = (artW * scale * CHAIN_CHARM_VIEW.scale) / CHAIN_CHARM_VIEW.elementWidth * 100;
      image.style.left = left.toFixed(3) + '%';
      image.style.top = top.toFixed(3) + '%';
      image.style.width = width.toFixed(3) + '%';
      image.style.zIndex = String(20 - index);
      layer.appendChild(image);
    });
  }
  layer.hidden = worn.length === 0;
}

function toggleCharm(id) {
  if (!S) return;
  const charm = CHARMS.find((entry) => entry.id === id);
  if (!charm) return;
  if (!charmIsOwned(charm)) {
    toast(charmHint(charm));
    return;
  }
  const wearing = S.wornCharms.includes(id);
  let swappedOut = null;
  if (wearing) {
    S.wornCharms = S.wornCharms.filter((entry) => entry !== id);
  } else {
    S.wornCharms = S.wornCharms.concat(id);
    // One charm per connector: a third one takes the oldest off the chain.
    while (S.wornCharms.length > CHAIN_CHARM_SLOTS.length) {
      swappedOut = S.wornCharms.shift();
    }
  }
  save();
  renderChainCharms();
  renderCharmsGrid();
  updateCollectionSummary();
  if (window.GameAudio) GameAudio.play('click');
  const swappedCharm = swappedOut ? CHARMS.find((entry) => entry.id === swappedOut) : null;
  toast(wearing
    ? charm.name + ' taken off your chain.'
    : swappedCharm
      ? swappedCharm.name + ' came off, and ' + charm.name + ' is on your chain.'
      : charm.name + ' is on your chain.');
}

function renderCharmsGrid() {
  const grid = $('#charms-grid');
  if (!grid || !S) return;
  grid.innerHTML = '';
  CHARMS.forEach((charm) => {
    const owned = charmIsOwned(charm);
    const worn = owned && S.wornCharms.includes(charm.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'charm-card' + (owned ? '' : ' locked') + (worn ? ' worn' : '');
    card.setAttribute('aria-pressed', String(worn));
    card.setAttribute('aria-label', charm.name + (owned
      ? (worn ? ', worn on your chain' : ', tap to hang it on your chain')
      : ', not earned yet. ' + charmHint(charm)));
    const canvas = document.createElement('canvas');
    canvas.className = 'charm-thumb';
    canvas.width = 132;
    canvas.height = 156;
    canvas.setAttribute('aria-hidden', 'true');
    drawCharmTile(canvas, charm, owned);
    card.appendChild(canvas);
    card.addEventListener('click', () => toggleCharm(charm.id));
    grid.appendChild(card);
  });
}

// Flowers grown to full bloom in the daily pot. The Flowers tab keeps a
// silhouette for any that have not been grown yet.
function noteFlowerGrown(flower, options) {
  if (!S || !flower) return false;
  if (!Array.isArray(S.flowersGrown)) S.flowersGrown = [];
  if (S.flowersGrown.includes(flower.id) || !FLOWERS.some((entry) => entry.id === flower.id)) return false;
  S.flowersGrown.push(flower.id);
  save();
  if (currentScreen === 'collection') renderCollectionScreen();
  if (!(options && options.quiet)) toast(flower.name + ' added to your Flowers collection.');
  return true;
}

const flowerImages = new Map();

function flowerImage(flower, stage) {
  const key = flower.id + ':' + stage;
  let image = flowerImages.get(key);
  if (!image) {
    image = new Image();
    image.decoding = 'async';
    image.src = flowerStageArt(flower, stage);
    flowerImages.set(key, image);
  }
  return image;
}

// The Flowers tab tile: the full bloom once it has been grown, and a silhouette
// of the same bloom until then, so its shape is a mystery, not its name.
function drawFlowerTile(canvas, flower, grown) {
  if (!canvas || !flower) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const paint = () => {
    const image = flowerImage(flower, FLOWER_STAGE_COUNT - 1);
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (!image.naturalWidth) return;
    const scale = Math.min(canvas.width / image.width, canvas.height / image.height) * 0.94;
    const drawW = Math.max(1, Math.round(image.width * scale));
    const drawH = Math.max(1, Math.round(image.height * scale));
    context.imageSmoothingEnabled = false;
    context.globalAlpha = grown ? 1 : 0.94;
    context.drawImage(image,
      Math.round((canvas.width - drawW) / 2), Math.round((canvas.height - drawH) / 2), drawW, drawH);
    context.globalAlpha = 1;
    if (grown) return;
    context.save();
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = '#5d526b';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.restore();
  };
  const image = flowerImage(flower, FLOWER_STAGE_COUNT - 1);
  if (image.complete && image.naturalWidth) paint();
  else image.addEventListener('load', paint, { once: true });
}

function renderFlowersGrid() {
  const grid = $('#flowers-grid');
  if (!grid || !S) return;
  grid.innerHTML = '';
  FLOWERS.forEach((flower) => {
    const grown = flowerGrown(flower);
    const card = document.createElement('div');
    card.className = 'charm-card flower-card' + (grown ? '' : ' locked');
    card.setAttribute('aria-label', grown
      ? flower.name + ', grown'
      : 'Mystery flower, not grown yet. Grow it fully in the daily flower pot.');
    const canvas = document.createElement('canvas');
    canvas.className = 'charm-thumb';
    canvas.width = 132;
    canvas.height = 156;
    canvas.setAttribute('aria-hidden', 'true');
    drawFlowerTile(canvas, flower, grown);
    card.appendChild(canvas);
    grid.appendChild(card);
  });
}

function updateCollectionSummary() {
  const summary = $('#collection-progress');
  if (!summary || !S) return;
  if (collectionTab === 'charms') {
    const earned = CHARMS.filter(charmIsOwned).length;
    summary.textContent = earned + ' / ' + CHARMS.length + ' charms earned';
    return;
  }
  if (collectionTab === 'flowers') {
    const grown = FLOWERS.filter(flowerGrown).length;
    summary.textContent = grown + ' / ' + FLOWERS.length + ' flowers grown';
    return;
  }
  if (collectionTab === 'style') {
    const themes = wallpaperThemesInCollection();
    const unlocked = themes.filter((theme) => wallpaperUnlocked(theme.id)).length;
    summary.textContent = unlocked + ' / ' + themes.length + ' wallpapers';
    return;
  }
  const completed = new Set(S.collectionCompletedCards);
  summary.textContent = completed.size + ' / ' + COLLECTION_CARD_COUNT +
    ' sets complete · ' + collectionUnlockedCardCount() + ' / ' + COLLECTION_CARD_COUNT + ' cards unlocked';
}

function selectCollectionTab(tab) {
  collectionTab = tab === 'charms' ? 'charms'
    : tab === 'flowers' ? 'flowers'
    : tab === 'style' ? 'style'
    : 'outfits';
  const outfitsGrid = $('#collection-grid');
  const charmsGrid = $('#charms-grid');
  const flowersGrid = $('#flowers-grid');
  const styleGrid = $('#collection-style');
  if (outfitsGrid) outfitsGrid.classList.toggle('hidden', collectionTab !== 'outfits');
  if (charmsGrid) charmsGrid.classList.toggle('hidden', collectionTab !== 'charms');
  if (flowersGrid) flowersGrid.classList.toggle('hidden', collectionTab !== 'flowers');
  if (styleGrid) styleGrid.classList.toggle('hidden', collectionTab !== 'style');
  const collectionScreen = $('#collectionscreen');
  if (collectionScreen) collectionScreen.classList.toggle('is-style', collectionTab === 'style');
  [
    ['#collection-tab-outfits', 'outfits'],
    ['#collection-tab-charms', 'charms'],
    ['#collection-tab-flowers', 'flowers'],
    ['#collection-tab-style', 'style'],
  ].forEach(([selector, name]) => {
    const button = $(selector);
    if (!button) return;
    const on = collectionTab === name;
    button.classList.toggle('on', on);
    button.setAttribute('aria-selected', String(on));
  });
  if (collectionTab === 'charms') renderCharmsGrid();
  if (collectionTab === 'flowers') renderFlowersGrid();
  if (collectionTab === 'style') renderStyleCollection();
  updateCollectionSummary();
}

let wallpaperCollectionPage = 0;
let wallpaperCollectionPageSize = 0;

function wallpaperThemesInCollection() {
  if (typeof WALLPAPER_THEMES === 'undefined') return [];
  return WALLPAPER_THEMES.filter((theme) => theme && theme.id !== 'plain');
}

function renderStyleCollection() {
  syncShellColourControls();
  syncInterfaceThemeControls();
  renderWallpaperGrid();
  renderFramePicker();
}

// Collection › Style · Frames: the portrait frame in use and every frame the
// player can swap in. The wooden frame is there from the start; the rose frame
// arrives at level 2, so its tile shows locked until then.
function renderFramePicker() {
  const picker = $('#collection-frame-picker');
  if (!picker || !S) return;
  const worn = equippedFrame();
  picker.textContent = '';
  FRAMES.forEach((frame) => {
    const owned = frameIsOwned(frame);
    const active = owned && frame.id === worn.id;
    const card = document.createElement(owned ? 'button' : 'div');
    if (card.tagName === 'BUTTON') card.type = 'button';
    card.className = 'collection-frame-choice' + (owned ? '' : ' locked') + (active ? ' on' : '');
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', String(active));
    card.setAttribute('aria-label', owned
      ? frame.name + (active ? ', on your portrait' : ', tap to wear it')
      : frame.name + ', unlocks at level ' + frame.level);
    const art = document.createElement('canvas');
    art.width = 96;
    art.height = 96;
    drawFrameThumbnail(art, frame);
    card.appendChild(art);
    if (owned) {
      card.onclick = () => {
        if (S.avatarFrameId === frame.id) return;
        S.avatarFrameId = frame.id;
        save();
        drawMoodPortrait();
        renderFramePicker();
        if (window.GameAudio) GameAudio.play('click');
      };
    }
    picker.appendChild(card);
  });
}

function drawFrameThumbnail(canvas, frame) {
  const g = canvas.getContext('2d');
  if (!g) return;
  const w = canvas.width;
  const h = canvas.height;
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#F5EFEB';
  g.fillRect(0, 0, w, h);
  const art = ASSETS[frame.art];
  if (!art || !art.width) return;
  g.imageSmoothingEnabled = false;
  const scale = w / art.width;
  g.drawImage(art, 0, 0, w, art.height * scale);
}

function renderWallpaperGrid() {
  const grid = $('#collection-wallpaper-grid');
  if (!grid || !S) return;
  normalizeUnlockedWallpapers();
  const choice = interfaceThemeChoice();
  grid.textContent = '';
  wallpaperThemesInCollection().forEach((theme) => {
    const unlocked = wallpaperUnlocked(theme.id);
    const ready = typeof wallpaperThemeReady === 'function' && wallpaperThemeReady(theme);
    const active = unlocked && ready && choice.themeId === theme.id;
    const card = document.createElement(unlocked && ready ? 'button' : 'div');
    if (card.tagName === 'BUTTON') card.type = 'button';
    card.className = 'collection-wallpaper' + (unlocked ? '' : ' is-locked') + (active ? ' is-on' : '') + (unlocked && !ready ? ' is-waiting' : '');
    card.setAttribute('aria-label', unlocked
      ? (ready
        ? theme.name + (active ? ', on your screen' : ', tap to use it')
        : theme.name + ', unlocked, tile still being painted')
      : 'Wallpaper still being painted');
    if (unlocked && ready) card.setAttribute('aria-pressed', active ? 'true' : 'false');
    const preview = document.createElement('span');
    preview.className = 'collection-wallpaper-preview' + (ready ? '' : ' is-empty');
    if (ready) {
      const image = document.createElement('img');
      image.alt = '';
      image.draggable = false;
      image.src = theme.image;
      preview.appendChild(image);
    } else {
      preview.textContent = unlocked ? 'Soon' : '???';
    }
    card.appendChild(preview);
    if (unlocked && ready) {
      card.addEventListener('click', () => {
        getGameSettings().themeId = theme.id;
        syncInterfaceThemeControls();
        applyInterfaceTheme();
        save();
        renderWallpaperGrid();
        if (window.GameAudio) GameAudio.play('click');
      });
    }
    grid.appendChild(card);
  });
  requestAnimationFrame(() => fitWallpaperPages());
}

function fitWallpaperPages() {
  const box = $('#collection-style');
  const grid = $('#collection-wallpaper-grid');
  const pager = $('#collection-wallpaper-pager');
  const label = $('#collection-wallpaper-page');
  const prev = $('#collection-wallpaper-prev');
  const next = $('#collection-wallpaper-next');
  if (!box || !grid || collectionTab !== 'style') return;
  const cards = Array.from(grid.children);
  if (!cards.length) {
    if (pager) pager.classList.add('hidden');
    return;
  }
  const apply = (size) => {
    const pages = Math.max(1, Math.ceil(cards.length / size));
    if (wallpaperCollectionPage > pages - 1) wallpaperCollectionPage = pages - 1;
    if (wallpaperCollectionPage < 0) wallpaperCollectionPage = 0;
    const start = wallpaperCollectionPage * size;
    cards.forEach((card, index) => {
      card.hidden = index < start || index >= start + size;
    });
    wallpaperCollectionPageSize = size;
    if (pager) pager.classList.toggle('hidden', pages <= 1);
    if (label) label.textContent = (wallpaperCollectionPage + 1) + ' / ' + pages;
    if (prev) prev.disabled = wallpaperCollectionPage <= 0;
    if (next) next.disabled = wallpaperCollectionPage >= pages - 1;
  };
  const overflows = () => box.scrollHeight > box.clientHeight + 2;
  let size = cards.length > 4 ? 4 : cards.length;
  apply(size);
  let guard = 0;
  while (guard < 8 && size > 2 && overflows()) {
    size = Math.max(2, size - 2);
    apply(size);
    guard += 1;
  }
}

function stepWallpaperPage(delta) {
  wallpaperCollectionPage += delta;
  fitWallpaperPages();
}

function renderCollectionScreen() {
  if (!S) return;
  checkCollectionCardCompletions();
  const grid = $('#collection-grid');
  if (!grid) return;
  const unlockedCount = collectionUnlockedCardCount();
  grid.innerHTML = '';
  if (collectionFrameObserver) {
    collectionFrameObserver.disconnect();
    collectionFrameObserver = null;
  }
  if (typeof ResizeObserver === 'function') {
    collectionFrameObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => drawCollectionCardFrame(entry.target));
    });
  }
  COLLECTION_CARDS.forEach((card) => {
    const unlocked = card.id <= unlockedCount;
    const complete = collectionCardIsComplete(card);
    const pieces = Array.isArray(card.pieceIds) ? card.pieceIds : [];
    const ownedPieces = pieces.filter((itemId) => S.inventory.includes(itemId)).length;
    const article = document.createElement('article');
    article.className = 'collection-card' + (unlocked ? '' : ' locked') + (complete ? ' complete' : '');
    const openCard = () => openCollectionCardViewer(card, complete, unlocked);
    article.tabIndex = 0;
    article.setAttribute('role', 'button');
    article.addEventListener('click', openCard);
    article.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openCard();
    });
    const frame = document.createElement('canvas');
    frame.className = 'collection-card-frame';
    frame.setAttribute('aria-hidden', 'true');
    article.appendChild(frame);
    const heading = document.createElement('div');
    heading.className = 'collection-card-header';
    const name = document.createElement('strong');
    name.textContent = 'Card ' + String(card.id).padStart(2, '0');
    const level = document.createElement('small');
    level.textContent = 'Level ' + card.level;
    heading.append(name, level);
    const art = document.createElement('div');
    art.className = 'collection-card-art';
    const avatar = document.createElement('canvas');
    avatar.className = 'collection-card-avatar';
    avatar.width = 288;
    avatar.height = 368;
    avatar.setAttribute('role', 'img');
    avatar.setAttribute('aria-label', complete ? 'Completed collection avatar' : 'Silhouette collection avatar');
    drawCollectionCardAvatar(avatar, card, complete);
    const cardTheme = outfitThemeForCard(card);
    if (cardTheme) {
      const scene = document.createElement('img');
      scene.className = 'outfit-theme-background';
      scene.alt = '';
      scene.decoding = 'async';
      scene.loading = 'lazy';
      scene.src = cardTheme.file;
      art.appendChild(scene);
    }
    art.appendChild(avatar);
    if (!unlocked) {
      const lock = document.createElement('div');
      lock.className = 'collection-card-lock';
      lock.textContent = 'Unlocks at Player Level ' + card.level;
      art.appendChild(lock);
    }
    // The card shows no caption of its own: the progress line is kept for the
    // card's label, so the outfit art has the whole card to itself.
    const statusText = !unlocked ? 'Locked' : complete
      ? 'Set complete!'
      : pieces.length ? ownedPieces + ' / ' + pieces.length + ' outfit pieces collected'
        : 'Outfit pieces will be added later';
    article.setAttribute('aria-label',
      'View Card ' + String(card.id).padStart(2, '0') + ': ' + statusText);
    article.append(heading, art);
    grid.appendChild(article);
  });
  requestAnimationFrame(() => {
    grid.querySelectorAll('.collection-card').forEach((card) => {
      drawCollectionCardFrame(card);
      if (collectionFrameObserver) collectionFrameObserver.observe(card);
    });
  });
  selectCollectionTab(collectionTab);
}

// Tapping a card opens a larger look at the outfit: full colour once every
// piece is collected, a silhouette before that.
let cardViewerSparkleFrame = null;

// The card's own frame is painted around the enlarged outfit, and a complete
// (gold) frame gets twinkling sparkles along its border.
function paintCollectionCardViewerFrame(complete, sparkles, seconds) {
  const canvas = $('#cardviewer-frame');
  const panel = $('#cardviewer-panel');
  if (!canvas || !panel) return;
  const canvasRect = canvas.getBoundingClientRect();
  const panelRect = panel.getBoundingClientRect();
  const width = Math.round(canvasRect.width);
  const height = Math.round(canvasRect.height);
  if (width < 2 || height < 2) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const left = panelRect.left - canvasRect.left;
  const top = panelRect.top - canvasRect.top;
  const frameWidth = Math.round(panelRect.width);
  const frameHeight = Math.round(panelRect.height);
  if (frameWidth < 2 || frameHeight < 2) return;
  const art = ASSETS[complete ? 'cardFrameGold' : 'cardFrameSilver'];
  if (art) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(art, left, top, frameWidth, frameHeight);
  }
  if (!sparkles) return;
  const band = Math.max(5, Math.min(frameWidth, frameHeight) * 0.05);
  sparkles.forEach((sparkle) => {
    const wave = Math.sin(seconds * sparkle.speed * 2 + sparkle.phase);
    const glow = Math.max(0, wave) ** 2;
    if (glow < 0.03) return;
    const offset = ((sparkle.offset + sparkle.drift * seconds) % 1 + 1) % 1;
    const x = sparkle.side === 1 ? left + frameWidth - band
      : sparkle.side === 3 ? left + band
        : left + offset * frameWidth;
    const y = sparkle.side === 0 ? top + band
      : sparkle.side === 2 ? top + frameHeight - band
        : top + offset * frameHeight;
    const size = sparkle.size * (0.5 + glow);
    ctx.save();
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#fff6cf';
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.34, y);
    ctx.lineTo(x + size * 0.34, y);
    ctx.moveTo(x, y - size * 0.34);
    ctx.lineTo(x, y + size * 0.34);
    ctx.stroke();
    ctx.fillRect(x - size * 0.15, y - size * 0.15, size * 0.3, size * 0.3);
    ctx.restore();
  });
}

function stopCollectionCardViewerFrame() {
  if (cardViewerSparkleFrame) cancelAnimationFrame(cardViewerSparkleFrame);
  cardViewerSparkleFrame = null;
}

function startCollectionCardViewerFrame(complete) {
  stopCollectionCardViewerFrame();
  paintCollectionCardViewerFrame(complete, null, 0);
  if (!complete) return;
  const sparkles = Array.from({ length: 20 }, () => ({
    side: Math.floor(Math.random() * 4),
    offset: Math.random(),
    speed: 0.7 + Math.random() * 0.9,
    drift: (Math.random() < 0.5 ? -1 : 1) * (0.01 + Math.random() * 0.02),
    size: 3 + Math.random() * 4,
    phase: Math.random() * Math.PI * 2,
  }));
  const started = performance.now();
  const tick = (now) => {
    const canvas = $('#cardviewer-frame');
    const backdrop = $('#cardviewer-backdrop');
    if (!canvas || !backdrop || backdrop.classList.contains('hidden')) {
      cardViewerSparkleFrame = null;
      return;
    }
    paintCollectionCardViewerFrame(true, sparkles, (now - started) / 1000);
    cardViewerSparkleFrame = requestAnimationFrame(tick);
  };
  cardViewerSparkleFrame = requestAnimationFrame(tick);
}

function openCollectionCardViewer(card, complete, unlocked) {
  if (!card || !S) return;
  const backdrop = $('#cardviewer-backdrop');
  const canvas = $('#cardviewer-canvas');
  if (!backdrop || !canvas) return;
  const pieces = Array.isArray(card.pieceIds) ? card.pieceIds : [];
  const ownedPieces = pieces.filter((itemId) => S.inventory.includes(itemId)).length;
  $('#cardviewer-title').textContent = 'Card ' + String(card.id).padStart(2, '0');
  $('#cardviewer-status').textContent = !unlocked
    ? 'Locked — unlocks at player level ' + card.level
    : complete ? 'Set complete!'
      : pieces.length ? ownedPieces + ' / ' + pieces.length + ' outfit pieces collected'
        : 'Outfit pieces will be added later';
  drawCollectionCardAvatar(canvas, card, complete);
  showOutfitThemeBackground($('#cardviewer-outfit-background'), outfitThemeForCard(card));
  const pieceGrid = $('#cardviewer-pieces');
  pieceGrid.innerHTML = '';
  if (!pieces.length) {
    const empty = document.createElement('p');
    empty.className = 'cardviewer-empty';
    empty.textContent = 'Outfit pieces will be added later.';
    pieceGrid.appendChild(empty);
  } else {
    pieces.forEach((itemId) => {
      const item = shopItemById(itemId);
      const owned = S.inventory.includes(itemId);
      const piece = document.createElement('div');
      piece.className = 'cardviewer-piece' + (owned ? ' owned' : ' missing');
      const thumbnail = document.createElement('canvas');
      thumbnail.className = 'cardviewer-piece-canvas';
      thumbnail.width = 112;
      thumbnail.height = 128;
      thumbnail.setAttribute('role', 'img');
      thumbnail.setAttribute('aria-label', 'Outfit piece');
      drawCollectionPieceThumbnail(thumbnail, itemId, owned);
      piece.append(thumbnail);
      pieceGrid.appendChild(piece);
    });
  }
  backdrop.classList.remove('hidden');
  requestAnimationFrame(() => startCollectionCardViewerFrame(complete));
}

function closeCollectionCardViewer() {
  const backdrop = $('#cardviewer-backdrop');
  if (!backdrop || backdrop.classList.contains('hidden')) return;
  stopCollectionCardViewerFrame();
  showOutfitThemeBackground($('#cardviewer-outfit-background'), null);
  backdrop.classList.add('hidden');
}

function skinToneOption(lookOverride) {
  const look = lookOverride || currentAvatarLook();
  return SKIN_TONE_OPTIONS.find((option) => option.id === look.skinTone) || SKIN_TONE_OPTIONS[0];
}

function eyeColorOption(lookOverride) {
  const look = lookOverride || currentAvatarLook();
  return EYE_COLOR_OPTIONS.find((option) => option.id === look.eyeColor) || EYE_COLOR_OPTIONS[0];
}

// The face set is named by skin tone, eye colour and expression. Dark brown and
// light brown eyes share the brown-eye art; smiling is the happy mood.
const FACE_EYE_ART_KEYS = { darkBrown: 'brown', lightBrown: 'brown', blue: 'blue', green: 'green' };
const FACE_EXPRESSION_ART_KEYS = { neutral: 'neutral', bored: 'neutral', sad: 'sad', happy: 'smiling' };

function avatarFaceAssetId(lookOverride, expression = 'neutral') {
  const look = lookOverride || currentAvatarLook();
  const skin = SKIN_TONE_OPTIONS.some((option) => option.id === look.skinTone)
    ? look.skinTone : SKIN_TONE_OPTIONS[0].id;
  const eyes = FACE_EYE_ART_KEYS[eyeColorOption(look).id];
  const faceExpression = FACE_EXPRESSION_ART_KEYS[expression];
  if (!eyes || !faceExpression) return '';
  return 'avatar-face-' + skin + '-' + eyes + '-' + faceExpression;
}

function avatarCharacterArt(lookOverride) {
  const option = skinToneOption(lookOverride);
  return ASSETS[option.assetKey] || null;
}

function hasEquippedLook() {
  const look = currentAvatarLook();
  return ['hair', 'top', 'dress', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].some((slot) => !!look[slot]) ||
    (Array.isArray(look.accessories) && look.accessories.length > 0);
}

function profileAvatarLook(lookOverride) {
  const look = lookOverride || currentAvatarLook();
  const skinTone = skinToneOption(look);
  const hairStyles = {
    'hair-half-updo': 'long', 'rare-headband': 'bob',
    'hair-cornrow-updo': 'buns',
  };
  const topStyles = {
    'cloth-tee': ['tee', '#f7a8c4'], 'cloth-sunny-tee': ['tee', '#f9e08c'],
    'cloth-sweater': ['sweater', '#c3aee8'], 'cloth-jeans': ['tee', '#a3c8ee'],
    'rare-coat': ['sweater', '#f3b3c9'], 'rare-robe': ['sweater', '#c3aee8'],
    'rare-dress': ['sweater', '#d8b7e8'],
  };
  const hairId = look.hair || '';
  // The room and shop avatars are drawn in pixels, which only know a handful of
  // styles, so a dress falls back to a simple top and skirt silhouette.
  const top = topStyles[look.top] || (look.dress ? ['sweater', '#dcb6e8'] : null);
  const bottomId = look.dress ? 'rare-dress'
    : (look.bottom || (look.top === 'rare-dress' || look.top === 'cloth-jeans' ? look.top : ''));
  const shoeColors = {
    'cloth-sneakers': '#f7a8c4', 'cloth-mint-shoes': '#9edec0',
    'cloth-high-tops': '#f9e08c', 'rare-boots': '#c3aee8',
  };
  return {
    skinC: skinTone.skinC,
    skinShadeC: skinTone.skinShadeC,
    hair: hairStyles[hairId] || 'none',
    hairC: '#b98a5e',
    top: top ? top[0] : 'tank',
    topC: top ? top[1] : '#ffffff',
    bottom: bottomId === 'cloth-skirt' ? 'skirt' :
      bottomId === 'cloth-shorts' ? 'shorts' :
      bottomId === 'cloth-jeans' || bottomId.startsWith('cloth-jeans-') ? 'jeans' :
      bottomId === 'rare-dress' ? 'skirt' : 'panties',
    botC: bottomId === 'cloth-jeans' || bottomId === 'cloth-jeans-light' ? '#a3c8ee' :
      bottomId === 'cloth-jeans-dark' ? '#43597e' :
      bottomId === 'cloth-jeans-black' ? '#232733' :
      bottomId === 'cloth-jeans-low' ? '#8fa9d0' :
      bottomId === 'cloth-shorts' ? '#9edec0' :
      bottomId === 'rare-dress' ? '#d8b7e8' : '#f9c9a8',
    shoes: look.shoes === 'rare-boots' || look.shoes === 'cloth-high-tops' ? 'boots' :
      ['cloth-sneakers', 'cloth-mint-shoes'].includes(look.shoes) ? 'sneakers' : 'none',
    shoeC: shoeColors[look.shoes] || '#f7a8c4',
    accessories: Array.isArray(look.accessories) ? look.accessories : (look.accessory ? [look.accessory] : []),
  };
}

function drawProfileAvatar() {
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForLook(typeof currentAvatarLook === 'function' ? currentAvatarLook() : (S && S.look) || {}), true);
  }
  drawAvatarPreview($('#profilecv'));
  // The dress-up figure is drawn a little smaller and a little lower than the
  // plain preview, so a tall hairstyle or a hat has room above it and nothing is
  // clipped by the box's top or bottom edge.
  drawAvatarPreview($('#dresscanvas'), 'neutral', {
    topFraction: 0.035,
    bottomFraction: 0.015,
    scaleFactor: 0.93,
    offsetFraction: 0.02,
  });
  renderDressupOutfitBackground();
  drawMoodPortrait();
}

function canToggleTopTuck(look) {
  return !!(look && look.top && look.bottom && !look.dress && look.top !== look.bottom &&
    !['rare-dress', 'cloth-jeans'].includes(look.top) && !['rare-dress', 'cloth-jeans'].includes(look.bottom));
}

function renderTopTuckControl() {
  const button = $('#top-tuck-toggle');
  if (!button) return;
  const look = dressPreviewLook || (S && S.look) || {};
  const available = !onboardingDressUp && profileDressMode &&
    (profileDressCategory === 'tops' || profileDressCategory === 'bottoms') &&
    canToggleTopTuck(look);
  button.classList.toggle('hidden', !available);
  button.textContent = look.topTucked === false ? 'Tuck' : 'Untuck';
}

function toggleTopTuck() {
  if (!S || !profileDressMode) return;
  const look = dressPreviewLook || (dressPreviewLook = { ...S.look });
  if (!canToggleTopTuck(look)) return;
  look.topTucked = look.topTucked === false;
  drawProfileAvatar();
  renderTopTuckControl();
}

function dressShoeLayer(look) {
  return Math.max(0, Math.min(2, Math.round(Number(look && look.shoeLayer) || 0)));
}

function dressAccessoryLayer(look) {
  return Math.max(0, Math.min(1, Math.round(Number(look && look.accessoryLayer) || 1)));
}

// Necklaces and chokers sit under the hairstyle; scarves and everything else
// that goes over the head stay in front of it.
function accessoryLayersUnderHair(accessoryId) {
  const item = shopItemById(accessoryId) || {};
  const text = (accessoryId + ' ' + (item.name || '')).toLowerCase();
  return /necklace|choker/.test(text);
}

function activeDressLayerInfo() {
  const look = dressPreviewLook || (S && S.look) || {};
  const accessories = Array.isArray(look.accessories) ? look.accessories : [];
  if (profileDressCategory === 'shoes' && look.shoes) {
    const value = dressShoeLayer(look);
    return { kind: 'shoe', value, max: 2 };
  }
  if (profileDressCategory === 'accessories' && accessories.length) {
    const value = dressAccessoryLayer(look);
    return { kind: 'accessory', value, max: 1 };
  }
  return null;
}

function renderDressShoeLayerControl() {
  const wrap = $('#dress-layer-controls');
  const up = $('#dress-layer-up');
  const down = $('#dress-layer-down');
  if (!wrap || !up || !down) return;
  const info = onboardingDressUp || !profileDressMode ? null : activeDressLayerInfo();
  wrap.classList.toggle('hidden', !info);
  if (!info) return;
  up.disabled = info.value >= info.max;
  down.disabled = info.value <= 0;
}

function shiftDressShoeLayer(delta) {
  if (!S || !profileDressMode) return;
  const look = dressPreviewLook || (dressPreviewLook = { ...S.look });
  const info = activeDressLayerInfo();
  if (!info) return;
  const next = Math.max(0, Math.min(info.max, info.value + delta));
  if (next === info.value) return;
  if (info.kind === 'shoe') look.shoeLayer = next;
  else look.accessoryLayer = next;
  drawProfileAvatar();
  renderDressItems();
}

function drawFittedClothing(ctx, image, x, y, w, h) {
  if (!image) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, x, y, w, h);
  return true;
}

function drawPreviewHair(ctx, x, y, w, h, hairId) {
  if (!hairId) return;
  const colors = hairId === 'rare-hair-aurora'
    ? ['#c3aee8', '#f7a8c4', '#9edec0']
    : ['#b98a5e', '#a97855', '#d8b38a'];
  ctx.fillStyle = colors[0];
  const capX = x + w * 0.29, capY = y + h * 0.015, capW = w * 0.43, capH = h * 0.045;
  ctx.fillRect(capX, capY, capW, capH);
  if (hairId === 'rare-hair-curls' || hairId === 'rare-hair-aurora') {
    ctx.fillRect(x + w * 0.28, y + h * 0.045, w * 0.08, h * 0.14);
    ctx.fillRect(x + w * 0.65, y + h * 0.045, w * 0.08, h * 0.14);
  } else if (hairId === 'hair-buns' || hairId === 'rare-headband') {
    ctx.fillRect(x + w * 0.28, y + h * 0.045, w * 0.08, h * 0.11);
    ctx.fillRect(x + w * 0.65, y + h * 0.045, w * 0.08, h * 0.11);
  }
  if (hairId === 'hair-buns') {
    ctx.fillRect(x + w * 0.22, y + h * 0.005, w * 0.12, h * 0.045);
    ctx.fillRect(x + w * 0.65, y + h * 0.005, w * 0.12, h * 0.045);
  }
  if (hairId === 'rare-hair-aurora') {
    ctx.fillStyle = colors[1];
    ctx.fillRect(x + w * 0.29, y + h * 0.08, w * 0.06, h * 0.12);
    ctx.fillStyle = colors[2];
    ctx.fillRect(x + w * 0.66, y + h * 0.08, w * 0.06, h * 0.12);
  }
  if (hairId === 'rare-headband') {
    ctx.fillStyle = '#f7a8c4';
    ctx.fillRect(x + w * 0.29, y + h * 0.055, w * 0.43, h * 0.018);
  }
}

function clothingCanvasFrame(x, y, w, h, look) {
  const art = avatarCharacterArt(look);
  const meta = art && art._cropMeta;
  if (!meta || !meta.mw || !meta.mh) return { x, y, w, h };
  const frameW = w / meta.mw;
  const frameH = h / meta.mh;
  return { x: x - meta.mx * frameW, y: y - meta.my * frameH, w: frameW, h: frameH };
}

/* ---------------- the reference masks ----------------
   Each mask is a neon silhouette painted over the avatar's own picture. Only its
   shape is wanted, so its alpha is cut to one bit once and then used to cut a
   clothing or hair layer: the layer is painted into a scratch canvas the size of
   the avatar frame, the mask is cut into it, and what is left is laid over the
   character. The skin underneath then shows through, and no green is ever drawn. */

const AVATAR_MASK_CANVASES = new Map();
const AVATAR_MASK_SCRATCHES = new Map();

function avatarMaskCanvas(maskId) {
  // A mask is drawn as soon as its art arrives, so an avatar painted before that
  // is not remembered as having no mask: the next draw reads it and cuts.
  const cached = AVATAR_MASK_CANVASES.get(maskId);
  if (cached) return cached;
  const art = ASSETS[maskId];
  if (!art || !art.width || !art.height) return null;
  const canvas = document.createElement('canvas');
  canvas.width = art.width;
  canvas.height = art.height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(art, 0, 0);
  const image = g.getImageData(0, 0, canvas.width, canvas.height);
  const px = image.data;
  const w = canvas.width, h = canvas.height;
  const solid = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) solid[p] = px[p * 4 + 3] > 128 ? 1 : 0;
  // One pixel is shaved off the outline, so the cut comes back just inside the
  // skin it uncovers. Cut exactly on the line and the garment shows as a thin
  // rim of its own colour round the hand, or round the chin, that it cuts.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const inside = solid[p] && x > 0 && y > 0 && x < w - 1 && y < h - 1 &&
        solid[p - 1] && solid[p + 1] && solid[p - w] && solid[p + w];
      px[p * 4 + 3] = inside ? 255 : 0;
    }
  }
  g.putImageData(image, 0, 0);
  AVATAR_MASK_CANVASES.set(maskId, canvas);
  return canvas;
}

// `cut` keeps just a rectangle of the mask, as frame fractions, so a sleeve line
// can stop the arm's cut above the hand. Without one the whole mask is used.
function drawMaskedAvatarLayer(ctx, maskId, frame, cut, drawLayer) {
  const mask = avatarMaskCanvas(maskId);
  if (!mask || !drawLayer) return;
  const width = Math.max(1, Math.round(frame.w));
  const height = Math.max(1, Math.round(frame.h));
  const key = width + 'x' + height;
  let scratch = AVATAR_MASK_SCRATCHES.get(key);
  if (!scratch) {
    scratch = document.createElement('canvas');
    scratch.width = width;
    scratch.height = height;
    AVATAR_MASK_SCRATCHES.set(key, scratch);
  }
  const g = scratch.getContext('2d');
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, width, height);
  g.imageSmoothingEnabled = false;
  drawLayer(g, { x: 0, y: 0, w: width, h: height });
  // Nothing outside the mask is left, so a layer is never painted back over the
  // clothes as a whole.
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(mask, 0, 0, width, height);
  // A cut keeps one rectangle of that: anything outside it goes too, so with a
  // sleeve only the hand below the sleeve line comes back.
  if (cut) {
    g.fillStyle = '#000';
    g.fillRect(width * cut.x, height * cut.y, width * cut.w, height * cut.h);
  }
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(scratch, Math.round(frame.x), Math.round(frame.y));
}

function hexToRgbChannels(hex) {
  const value = String(hex || '').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  const int = parseInt(full, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

// Recolours a hair sprite while keeping the original strand shading, so one
// bob drawing can serve every starter colour.
function tintHairSprite(source, colour) {
  if (!source || !source.width || !source.height) return null;
  const width = source.width, height = source.height;
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, width, height);
  const px = image.data;
  let minLum = 255, maxLum = 0;
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
    if (px[i + 3] <= 12) continue;
    const lum = 0.3 * px[i] + 0.6 * px[i + 1] + 0.1 * px[i + 2];
    if (lum < minLum) minLum = lum;
    if (lum > maxLum) maxLum = lum;
  }
  if (!(maxLum > minLum)) { minLum = 0; maxLum = 255; }
  const target = hexToRgbChannels(colour);
  const shadow = target.map((channel) => Math.round(channel * 0.55));
  const highlight = target.map((channel) => Math.round(Math.min(255, channel * 1.18 + 26)));
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
    if (px[i + 3] <= 12) continue;
    const lum = 0.3 * px[i] + 0.6 * px[i + 1] + 0.1 * px[i + 2];
    const shade = (lum - minLum) / (maxLum - minLum);
    px[i] = Math.round(shadow[0] + (highlight[0] - shadow[0]) * shade);
    px[i + 1] = Math.round(shadow[1] + (highlight[1] - shadow[1]) * shade);
    px[i + 2] = Math.round(shadow[2] + (highlight[2] - shadow[2]) * shade);
  }
  ctx.putImageData(image, 0, 0);
  if (source._cropMeta) out._cropMeta = { ...source._cropMeta };
  return out;
}

function ensureStarterHairSprites() {
  return STARTER_HAIR_IDS.every((id) => !!hairSpriteFor(id));
}

// Resolves a hair id to artwork, tinting the base hairstyle on first use for
// the sign-up starter colours.
function hairSpriteFor(id) {
  if (!id) return null;
  if (ASSETS[id]) return ASSETS[id];
  const item = shopItemById(id);
  if (!item || !item.tintOf || !item.tintColour) return null;
  const base = ASSETS[item.tintOf];
  if (!base) return null;
  const sprite = tintHairSprite(base, item.tintColour);
  if (sprite) ASSETS[id] = sprite;
  return sprite;
}

const HAIR_THUMB_CACHE = new Map();

// Small tinted copy for shop and inventory thumbnails, so the four starter
// colours never keep four full-size canvases in memory.
function hairThumbSpriteFor(id) {
  if (!id) return null;
  if (ASSETS[id]) return ASSETS[id];
  const item = shopItemById(id);
  if (!item || !item.tintOf || !item.tintColour) return ASSETS[id] || null;
  if (HAIR_THUMB_CACHE.has(id)) return HAIR_THUMB_CACHE.get(id);
  const base = ASSETS[item.tintOf];
  if (!base) return null;
  const scale = Math.min(1, 260 / Math.max(base.width, base.height));
  if (scale >= 1) {
    const full = hairSpriteFor(id);
    if (full) HAIR_THUMB_CACHE.set(id, full);
    return full;
  }
  const small = document.createElement('canvas');
  small.width = Math.max(1, Math.round(base.width * scale));
  small.height = Math.max(1, Math.round(base.height * scale));
  const thumb = small.getContext('2d');
  thumb.imageSmoothingEnabled = false;
  thumb.drawImage(base, 0, 0, small.width, small.height);
  if (base._cropMeta) small._cropMeta = { ...base._cropMeta };
  const tinted = tintHairSprite(small, item.tintColour);
  if (tinted) HAIR_THUMB_CACHE.set(id, tinted);
  return tinted;
}

// Layers that sit behind the avatar's body: the collection effect and bag
// straps. Called before the body art is painted.
function drawAvatarBackdropLayers(ctx, x, y, w, h, look) {
  if (!look) return;
  const accessories = Array.isArray(look.accessories)
    ? look.accessories : (look.accessory ? [look.accessory] : []);
  const frame = clothingCanvasFrame(x, y, w, h, look);
  // Effects and bag straps are pixel art. Nearest-neighbour keeps them crisp
  // when they are scaled into the avatar frame.
  const smoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  const drawFull = (art) => {
    if (art) drawFittedClothing(ctx, art, frame.x, frame.y, frame.w, frame.h);
  };
  // Effects glow behind the avatar, so they never cover the outfit.
  if (look.effect && ASSETS[look.effect]) drawFull(ASSETS[look.effect]);
  // A dress with a back layer wears it behind the avatar, under the front
  // layer that is painted over the body afterwards.
  if (look.dress && ASSETS[look.dress + '-back']) drawFull(ASSETS[look.dress + '-back']);
  if (accessories.includes('card1-mushroom-bag')) drawFull(ASSETS['card1-mushroom-bag-back']);
  if (accessories.includes('card2-froggy-bag')) drawFull(ASSETS['card2-froggy-bag-back']);
  if (accessories.includes('card6-butterfly-bag')) drawFull(ASSETS['card6-butterfly-bag-back']);
  if (accessories.includes('card5-scarecrow-bag')) drawFull(ASSETS['card5-scarecrow-bag-back']);
  ctx.imageSmoothingEnabled = smoothing;
}

function drawPreviewAppearance(ctx, x, y, w, h, lookOverride, faceExpression = 'neutral') {
  const look = lookOverride || currentAvatarLook();
  const clothingFrame = clothingCanvasFrame(x, y, w, h, look);
  const accessories = Array.isArray(look.accessories)
    ? look.accessories : (look.accessory ? [look.accessory] : []);
  const drawFullFrame = (art) => {
    if (art) drawFittedClothing(ctx, art, clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h);
  };
  // The bags' straps sit behind the body; their front pockets are painted
  // over the clothing further down.
  const wearsMushroomBag = accessories.includes('card1-mushroom-bag');
  const wearsFroggyBag = accessories.includes('card2-froggy-bag');
  const wearsButterflyBag = accessories.includes('card6-butterfly-bag');
  const wearsScarecrowBag = accessories.includes('card5-scarecrow-bag');
  const wearsScarecrowScarf = accessories.includes('card5-scarecrow-scarf');
  // The butterfly earrings sit over the hair.
  const butterflyEarrings = accessories.includes('card6-butterfly-earrings')
    ? ASSETS['card6-butterfly-earrings'] : null;
  const faceArt = ASSETS[avatarFaceAssetId(look, faceExpression)];
  if (faceArt) drawFittedClothing(ctx, faceArt, clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h);
  const drawTop = () => {
    if (!look.top) return;
    const topBoxes = {
      'cloth-tee': [0.04, 0.197, 0.95, 0.325],
      'cloth-sunny-tee': [0.19, 0.205, 0.62, 0.25],
      'cloth-sweater': [0.02, 0.22, 1.08, 0.32],
      'cloth-jeans': [0.14, 0.19, 0.72, 0.39],
      'rare-dress': [0.18, 0.20, 0.64, 0.43],
      'rare-coat': [0.16, 0.20, 0.68, 0.27],
      'rare-robe': [0.16, 0.20, 0.68, 0.28],
    };
    const box = topBoxes[look.top] || [0.20, 0.205, 0.56, 0.25];
    const topBox = CLOTHING_FULL_FRAME_IDS.includes(look.top)
      ? [clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h]
      : [x + w * box[0], y + h * box[1], w * box[2], h * box[3]];
    if (!drawFittedClothing(ctx, ASSETS[look.top], ...topBox) && !CLOTHING_FULL_FRAME_IDS.includes(look.top)) {
      const color = profileAvatarLook(look).topC;
      ctx.fillStyle = color;
      ctx.fillRect(topBox[0] + topBox[2] * 0.18, topBox[1] + topBox[3] * 0.12, topBox[2] * 0.64, topBox[3] * 0.76);
    }
  };
  // The dress paints over the top underneath it and takes the place of the
  // bottom layer, so a shirt can still be worn beneath a dress.
  const drawDress = () => {
    if (!look.dress) return;
    const dressBox = CLOTHING_FULL_FRAME_IDS.includes(look.dress)
      ? [clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h]
      : [x + w * 0.16, y + h * 0.19, w * 0.68, h * 0.44];
    drawFittedClothing(ctx, ASSETS[look.dress], ...dressBox);
  };
  const drawBottom = () => {
    if (look.dress) return;
    if (look.bottom && look.bottom !== look.top && !['rare-dress', 'cloth-jeans'].includes(look.bottom)) {
      const bottomBox = CLOTHING_FULL_FRAME_IDS.includes(look.bottom)
        ? [clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h]
        : look.bottom === 'cloth-shorts'
          ? [x + w * 0.22, y + h * 0.45, w * 0.56, h * 0.12]
          : look.bottom.startsWith('cloth-jeans-')
            ? [x + w * 0.18, y + h * 0.43, w * 0.64, h * 0.44]
            : [x + w * 0.20, y + h * 0.45, w * 0.60, h * 0.14];
      if (!drawFittedClothing(ctx, ASSETS[look.bottom], ...bottomBox) && !CLOTHING_FULL_FRAME_IDS.includes(look.bottom)) {
        ctx.fillStyle = profileAvatarLook(look).botC;
        ctx.fillRect(bottomBox[0] + bottomBox[2] * 0.12, bottomBox[1], bottomBox[2] * 0.76, bottomBox[3] * 0.72);
      }
    }
  };
  // Tights cover the legs under whatever is worn over them, so they are painted
  // before the trousers, skirt or dress.
  const drawTights = () => {
    if (!look.tights) return;
    const tightsBox = CLOTHING_FULL_FRAME_IDS.includes(look.tights)
      ? [clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h]
      : [x + w * 0.20, y + h * 0.44, w * 0.60, h * 0.46];
    drawFittedClothing(ctx, ASSETS[look.tights], ...tightsBox);
  };
  const drawShoes = () => {
    if (!look.shoes) return;
    const shoeBox = CLOTHING_FULL_FRAME_IDS.includes(look.shoes)
      ? [clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h]
      : look.shoes === 'cloth-mint-shoes'
        ? [x + w * 0.20, y + h * 0.78, w * 0.60, h * 0.20]
        : [x + w * 0.20, y + h * 0.89, w * 0.60, h * 0.10];
    if (!drawFittedClothing(ctx, ASSETS[look.shoes], ...shoeBox) && !CLOTHING_FULL_FRAME_IDS.includes(look.shoes)) {
      ctx.fillStyle = profileAvatarLook(look).shoeC;
      ctx.fillRect(shoeBox[0] + shoeBox[2] * 0.12, shoeBox[1] + shoeBox[3] * 0.3, shoeBox[2] * 0.76, shoeBox[3] * 0.45);
    }
  };
  // 0 = over trousers but under skirts/dresses (default), 1 = in front of
  // those too, 2 = in front of accessories as well.
  const shoeLayer = Math.max(0, Math.min(2, Math.round(Number(look.shoeLayer) || 0)));
  // Shoes always paint over trousers, but under skirts and dresses.
  const bottomIsSkirt = !look.dress && ['cloth-skirt', 'card3-bee-skirt'].includes(look.bottom);
  drawTights();
  if (look.topTucked !== false) {
    drawTop();
    if (!bottomIsSkirt) drawBottom();
  } else {
    if (!bottomIsSkirt) drawBottom();
    drawTop();
  }
  if (shoeLayer === 0) drawShoes();
  if (bottomIsSkirt) drawBottom();
  drawDress();
  // The body the clothes are worn over: the arm and the hand at the hip are cut
  // out of every layer above them by the reference mask, so the hand stays
  // visible through the clothes. A sleeved piece stops that cut at the sleeve
  // line, so the cuff stays over the arm and only the hand comes through.
  // The body's own picture is what comes back through the cut, so no separate
  // arm picture is kept for each skin tone.
  const skinArt = avatarCharacterArt(look);
  const armIsSleeved = !!look.outerwear || SLEEVED_CLOTHING_IDS.includes(look.top) ||
    SLEEVED_CLOTHING_IDS.includes(look.dress);
  const drawSkin = (g, box) => drawFittedClothing(g, skinArt, box.x, box.y, box.w, box.h);
  const sleeveCut = {
    x: 0, y: AVATAR_SLEEVE_LINE, w: 1, h: 1 - AVATAR_SLEEVE_LINE,
  };
  const revealArm = () => {
    if (!skinArt) return;
    drawMaskedAvatarLayer(ctx, AVATAR_ARM_MASK, clothingFrame, armIsSleeved ? sleeveCut : null, drawSkin);
  };
  revealArm();
  if (look.outerwear) {
    // Outerwear always paints over the top and the bottom, tucked or not.
    const outerBox = CLOTHING_FULL_FRAME_IDS.includes(look.outerwear)
      ? [clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h]
      : [x + w * 0.14, y + h * 0.18, w * 0.72, h * 0.5];
    drawFittedClothing(ctx, ASSETS[look.outerwear], ...outerBox);
  }
  // The exposed hand stays on top of the coat or jacket so it is not swallowed
  // by the outerwear at the waist.
  revealArm();
  if (shoeLayer === 1) drawShoes();
  // The bag's front pocket goes over every clothing layer.
  if (wearsMushroomBag || wearsFroggyBag || wearsButterflyBag || wearsScarecrowBag) {
    const bagSmoothing = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    if (wearsMushroomBag) drawFullFrame(ASSETS['card1-mushroom-bag-front']);
    if (wearsFroggyBag) drawFullFrame(ASSETS['card2-froggy-bag-front']);
    if (wearsButterflyBag) drawFullFrame(ASSETS['card6-butterfly-bag-front']);
    if (wearsScarecrowBag) drawFullFrame(ASSETS['card5-scarecrow-bag-front']);
    ctx.imageSmoothingEnabled = bagSmoothing;
  }
  const drawAccessory = (accessoryId) => {
    if (accessoryId === 'card1-mushroom-bag' || accessoryId === 'card2-froggy-bag' || accessoryId === 'card6-butterfly-bag' ||
        accessoryId === 'card5-scarecrow-bag' || accessoryId === 'card5-scarecrow-scarf' ||
        accessoryId === 'card6-butterfly-earrings') return;
    if (accessoryId === 'rare-earrings') {
      ctx.fillStyle = '#f2d879';
      ctx.fillRect(x + w * 0.27, y + h * 0.12, w * 0.03, h * 0.02);
      ctx.fillRect(x + w * 0.69, y + h * 0.12, w * 0.03, h * 0.02);
    }
    if (CLOTHING_FULL_FRAME_IDS.includes(accessoryId)) {
      drawFittedClothing(ctx, ASSETS[accessoryId], clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h);
    }
  };
  // Necklaces and chokers sit behind the hairstyle; all other accessories stay
  // in front unless the layer arrows in the Accessories tab move them behind.
  const accessoryLayer = dressAccessoryLayer(look);
  const underHairAccessories = accessories.filter((id) =>
    accessoryLayer === 0 || accessoryLayersUnderHair(id));
  const overHairAccessories = accessories.filter((id) => !underHairAccessories.includes(id));
  underHairAccessories.forEach(drawAccessory);

  const hairArt = hairSpriteFor(look.hair);
  if (hairArt) {
    // Hair is authored on the same full canvas as the body, so it is painted
    // into that same rectangle. Nearest-neighbour keeps the pixels crisp and
    // the aspect ratio is the frame's own, with no per-style nudge.
    const smoothing = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    drawFittedClothing(ctx, hairArt, clothingFrame.x, clothingFrame.y, clothingFrame.w, clothingFrame.h);
    ctx.imageSmoothingEnabled = smoothing;
  } else if (look.hair) drawPreviewHair(ctx, x, y, w, h, look.hair);
  if (hairArt && faceArt) {
    // The chin shows through the hair: the face is cut to the chin's own
    // reference mask and painted back over the hairstyle.
    drawMaskedAvatarLayer(ctx, AVATAR_FACE_MASK, clothingFrame, null,
      (g, box) => drawFittedClothing(g, faceArt, box.x, box.y, box.w, box.h));
  }

  if (look.makeup) {
    ctx.fillStyle = '#d879a8';
    ctx.fillRect(x + w * 0.43, y + h * 0.105, w * 0.025, h * 0.01);
    ctx.fillRect(x + w * 0.54, y + h * 0.105, w * 0.025, h * 0.01);
  }
  // Earrings sit over the hair, so they stay visible on long styles.
  if (butterflyEarrings) {
    const smoothing = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    drawFullFrame(butterflyEarrings);
    ctx.imageSmoothingEnabled = smoothing;
  }
  if (wearsScarecrowScarf) {
    drawFullFrame(ASSETS['card5-scarecrow-scarf']);
    if (faceArt) drawFullFrame(faceArt);
  }
  overHairAccessories.forEach(drawAccessory);
  if (shoeLayer === 2) drawShoes();
}

// The avatar preview leaves only a hairline above and below the character, so
// the figure fills whatever frame it is drawn into. The header portrait works
// out its crop from the same two numbers, so they live here rather than being
// repeated in both places.
const AVATAR_PREVIEW_TOP_INSET = 0.015;
const AVATAR_PREVIEW_BOTTOM_INSET = 0.01;

function drawAvatarPreview(canvas, faceExpression = 'neutral', options) {
  if (!canvas || !S) return;
  const opts = options || {};
  const topFraction = Number.isFinite(opts.topFraction) ? opts.topFraction : AVATAR_PREVIEW_TOP_INSET;
  const bottomFraction = Number.isFinite(opts.bottomFraction) ? opts.bottomFraction : AVATAR_PREVIEW_BOTTOM_INSET;
  // Optional nudge down the frame, and an overall size trim, so a caller can make
  // room for a taller hairstyle without changing the default fit.
  const offsetFraction = Number.isFinite(opts.offsetFraction) ? opts.offsetFraction : 0;
  const scaleFactor = Number.isFinite(opts.scaleFactor) ? opts.scaleFactor : 1;
  const look = currentAvatarLook();
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, canvas.width, canvas.height);
  const art = avatarCharacterArt(look);
  if (art) {
    const meta = art._cropMeta || { mx: 0, my: 0, mw: 1, mh: 1 };
    // Only a hairline margin top and bottom, so the character fills the canvas
    // and sits centred in it rather than low in the frame.
    const topInset = Math.round(canvas.height * topFraction);
    const bottomInset = Math.round(canvas.height * bottomFraction);
    const availableHeight = canvas.height - topInset - bottomInset;
    const scale = Math.min(
      (canvas.width - 24) / (art.width * meta.mw),
      availableHeight / (art.height * meta.mh),
    ) * scaleFactor;
    const frameW = art.width * scale, frameH = art.height * scale;
    const w = frameW * meta.mw, h = frameH * meta.mh;
    const x = (canvas.width - w) / 2;
    const y = topInset + (availableHeight - h) / 2 + Math.round(canvas.height * offsetFraction);
    const frameX = x - meta.mx * frameW, frameY = y - meta.my * frameH;
    drawAvatarBackdropLayers(c, x, y, w, h, look);
    c.drawImage(art, frameX, frameY, frameW, frameH);
    drawPreviewAppearance(c, x, y, w, h, look, faceExpression || 'neutral');
    return;
  }
  const u = Math.min((canvas.width - 30) / 14, (canvas.height - 24) / 32);
  const ax = canvas.width / 2, ayBottom = canvas.height - 12;
  drawAvatar(c, ax, ayBottom, u, profileAvatarLook(look));
}

function dressCategoryFor(item) {
  // Makeup and effects are no longer offered in dress up, so nothing lists them.
  if (item.category === 'effects') return 'effects';
  if (item.category === 'backgrounds') return 'backgrounds';
  if (item.id === 'rare-headband' || item.id === 'rare-earrings') return 'accessories';
  if (item.category === 'makeup') return 'makeup';
  if (item.category === 'hair') return 'hair';
  if (item.category !== 'clothing') return '';
  const subcategory = item.clothingSubcategory;
  // Tights and stockings are listed with accessories, but they still wear in
  // their own layer, so the slot below checks the subcategory directly.
  if (subcategory === 'tights') return 'accessories';
  if (['tops', 'bottoms', 'outerwear', 'dresses', 'shoes', 'accessories'].includes(subcategory)) return subcategory;
  if (['cloth-sneakers', 'cloth-mint-shoes', 'cloth-high-tops', 'rare-boots'].includes(item.id)) return 'shoes';
  if (['cloth-skirt', 'cloth-shorts'].includes(item.id)) return 'bottoms';
  if (item.id === 'rare-dress' || item.id === 'cloth-jeans') return 'dresses';
  return 'tops';
}

function dressItemSlot(item) {
  // Tights are a layer of their own, so they can be worn under a skirt or a
  // pair of trousers instead of replacing them.
  if (item.category === 'clothing' && item.clothingSubcategory === 'tights') return 'tights';
  if (item.id === 'rare-headband' || item.id === 'rare-earrings' || dressCategoryFor(item) === 'accessories') return 'accessories';
  if (item.category === 'hair') return 'hair';
  if (item.category === 'makeup') return 'makeup';
  if (item.category === 'effects') return 'effect';
  if (isOnePieceOutfit(item)) return 'dress';
  if (dressCategoryFor(item) === 'outerwear') return 'outerwear';
  if (['cloth-skirt', 'cloth-shorts'].includes(item.id) || dressCategoryFor(item) === 'bottoms') return 'bottom';
  if (['cloth-sneakers', 'cloth-mint-shoes', 'cloth-high-tops', 'rare-boots'].includes(item.id) || dressCategoryFor(item) === 'shoes') return 'shoes';
  return 'top';
}

// Dresses have a slot of their own, so a top can stay on underneath one.
function isOnePieceOutfit(item) {
  return dressCategoryFor(item) === 'dresses';
}

function equippedItem(item, look) {
  if (item.category === 'backgrounds') {
    const backgroundId = profileDressMode && dressPreviewBackgroundId !== null
      ? dressPreviewBackgroundId : S.avatarBackgroundId;
    return backgroundId === item.id;
  }
  look = look || (profileDressMode ? dressPreviewLook : S.look) || S.look;
  if (isOnePieceOutfit(item)) return look.dress === item.id;
  const slot = dressItemSlot(item);
  return slot === 'accessories'
    ? Array.isArray(look.accessories) && look.accessories.includes(item.id)
    : look[slot] === item.id;
}

function applyDressItem(item) {
  if (!S || !profileDressMode) return;
  if (!onboardingDressUp && !S.inventory.includes(item.id)) return;
  if (window.GameAudio) GameAudio.play(item.category === 'backgrounds' || item.category === 'effects' ? 'click' : 'cloth');
  const look = dressPreviewLook || (dressPreviewLook = { ...S.look });
  if (item.category === 'backgrounds') {
    dressPreviewBackgroundId = dressPreviewBackgroundId === item.id ? '' : item.id;
    if (dressPreviewBackgroundId) loadBackgroundArt(dressPreviewBackgroundId);
    renderAvatarBackground();
    drawProfileAvatar();
    renderDressItems();
    return;
  }
  const slot = dressItemSlot(item);
  const isEquipped = equippedItem(item, look);
  if (slot === 'accessories') {
    const accessories = Array.isArray(look.accessories) ? look.accessories : [];
    look.accessories = isEquipped
      ? accessories.filter((id) => id !== item.id)
      : accessories.concat(item.id);
  } else if (slot === 'dress') {
    if (isEquipped) look.dress = '';
    else {
      look.dress = item.id;
      // A dress covers the legs, so the bottom layer steps aside.
      look.bottom = '';
    }
  } else if (slot === 'hair') {
    // A hairstyle is always worn: tapping the current style changes nothing
    // instead of removing it.
    look.hair = item.id;
  } else if (isEquipped) {
    look[slot] = '';
  } else {
    look[slot] = item.id;
    // Trousers and skirts take the dress off rather than hiding under it.
    if (slot === 'bottom') look.dress = '';
  }
  drawProfileAvatar();
  renderDressItems();
}

function cancelDressUp() {
  if (!S || onboardingDressUp) return;
  profileDressMode = false;
  dressPreviewLook = null;
  dressPreviewBackgroundId = null;
  renderAvatarBackground();
  drawProfileAvatar();
  showScreen('profile');
  renderProfile();
}

function saveDressUp() {
  if (!S || !profileDressMode) return;
  if (dressPreviewLook) S.look = { ...dressPreviewLook };
  if (dressPreviewBackgroundId !== null) S.avatarBackgroundId = dressPreviewBackgroundId;
  if (S.avatarBackgroundId) loadBackgroundArt(S.avatarBackgroundId);
  // The player stays on the screen: the outfit is kept and the console's save
  // key says so, so they can carry on dressing from where they were.
  save();
  renderAvatarBackground();
  drawProfileAvatar();
  if (window.GameAudio) GameAudio.play('confirm');
  toast('Outfit saved');
}

function drawCreationArtwork() {
  const canvas = $('#creationcanvas');
  if (!canvas || !S) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const background = S.avatarBackgroundId && ASSETS[S.avatarBackgroundId];
  if (background) {
    const scale = Math.max(canvas.width / background.width, canvas.height / background.height);
    const width = background.width * scale;
    const height = background.height * scale;
    ctx.drawImage(background, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#fceaf2');
    gradient.addColorStop(1, '#e2d4f0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const avatar = document.createElement('canvas');
  avatar.width = canvas.width;
  avatar.height = canvas.height;
  drawAvatarPreview(avatar);
  ctx.drawImage(avatar, 0, 0);
}

function openCreationShowcase() {
  drawCreationArtwork();
  $('#creation-showcase').classList.remove('hidden');
  $('#creationhome').focus();
}

function closeCreationShowcase() {
  $('#creation-showcase').classList.add('hidden');
  showScreen('room');
}

function creationJpegBlob(canvas) {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const encoded = dataUrl.split(',')[1];
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: 'image/jpeg' });
}

function downloadCreationJpeg(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'my-dream-life-avatar.jpg';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('JPEG saved; you can share it with friends from your photos.');
}

async function shareCreation() {
  const canvas = $('#creationcanvas');
  if (!canvas) return;
  let blob;
  try { blob = creationJpegBlob(canvas); }
  catch (error) { toast('Could not prepare your image to share.'); return; }
  let file;
  try { file = new File([blob], 'my-dream-life-avatar.jpg', { type: 'image/jpeg' }); }
  catch (error) { downloadCreationJpeg(blob); return; }
  const shareData = { files: [file], title: 'My Dream Life avatar', text: 'Here is my finished avatar!' };
  let supportsFileSharing = typeof navigator.share === 'function';
  try {
    if (supportsFileSharing && typeof navigator.canShare === 'function') {
      supportsFileSharing = navigator.canShare(shareData);
    }
  } catch (error) {
    supportsFileSharing = false;
  }
  if (supportsFileSharing) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }
  downloadCreationJpeg(blob);
}

// The cap-free version of a capped hairstyle, when the player owns both.
function hairSwapPartnerItem(item) {
  if (!S || !item) return null;
  const partnerId = HAIR_SWAP_PAIRS[item.id];
  if (!partnerId || !S.inventory.includes(item.id) || !S.inventory.includes(partnerId)) return null;
  return shopItemById(partnerId) || null;
}

function dressItemButton(item) {
  const button = document.createElement('button');
  button.type = 'button';
  const swapPartner = hairSwapPartnerItem(item);
  const wearsItem = equippedItem(item);
  // A capped hairstyle shares one wardrobe tile between both styles, and the
  // tile shows the one the player would switch to: the cap-free hair while the
  // cap is on, and the capped hair while the cap-free version is worn.
  const shown = swapPartner && wearsItem ? swapPartner : item;
  const isEquipped = wearsItem || (!!swapPartner && equippedItem(swapPartner));
  button.className = 'dress-item' + (isEquipped ? ' equipped' : '') + (item.category === 'backgrounds' ? ' background-item' : '');
  // Item names stay out of the game: tiles are identified by their artwork.
  const action = item.category === 'backgrounds' ? isEquipped ? 'Remove' : 'Apply' : isEquipped ? 'Remove' : 'Wear';
  const kind = item.category === 'backgrounds' ? 'background' : item.category === 'hair' ? 'hairstyle' : 'clothing item';
  button.setAttribute('aria-label', action + ' this ' + kind);
  if (item.category === 'backgrounds') {
    const thumbnail = document.createElement('img');
    thumbnail.className = 'dress-item-image';
    thumbnail.src = item.backgroundFile || '';
    thumbnail.alt = '';
    thumbnail.setAttribute('aria-hidden', 'true');
    thumbnail.draggable = false;
    button.appendChild(thumbnail);
  } else {
    const thumbnail = document.createElement('canvas');
    thumbnail.className = 'dress-item-image';
    thumbnail.width = 96;
    thumbnail.height = 112;
    drawStorageThumbnail(thumbnail, { catalogId: shown.id });
    button.appendChild(thumbnail);
  }
  button.onclick = () => applyDressItem(shown);
  return button;
}

// Edit Body: change skin and eye colour from the profile. Choices preview
// through dressPreviewLook on the profile portrait behind the modal and are
// only written to the save when the player presses Change.
function editBodyChoiceButton(option, selected, kind, onPick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'skin-tone-choice' + (selected ? ' selected' : '');
  button.setAttribute('aria-label', 'Set ' + kind + ' to ' + option.name);
  button.setAttribute('aria-pressed', String(selected));
  const swatch = document.createElement('span');
  swatch.className = 'skin-tone-swatch';
  swatch.style.backgroundColor = option.swatch;
  button.appendChild(swatch);
  button.onclick = onPick;
  return button;
}

function renderEditBodyChoices() {
  const skin = $('#editbody-skin');
  const eyes = $('#editbody-eyes');
  if (!skin || !eyes || !S) return;
  const look = dressPreviewLook || (dressPreviewLook = { ...S.look });
  skin.innerHTML = '';
  eyes.innerHTML = '';
  SKIN_TONE_OPTIONS.forEach((option) => {
    skin.appendChild(editBodyChoiceButton(option, look.skinTone === option.id, 'skin colour', () => {
      look.skinTone = option.id;
      renderEditBodyChoices();
      drawProfileAvatar();
    }));
  });
  EYE_COLOR_OPTIONS.forEach((option) => {
    eyes.appendChild(editBodyChoiceButton(option, look.eyeColor === option.id, 'eye colour', () => {
      look.eyeColor = option.id;
      renderEditBodyChoices();
      drawProfileAvatar();
    }));
  });
}

function openEditBody() {
  if (!S || $('#editbody-backdrop').classList.contains('hidden') === false) return;
  dressPreviewLook = { ...S.look };
  renderEditBodyChoices();
  $('#editbody-backdrop').classList.remove('hidden');
  playMenuButtonSound($('#editbody'));
}

function closeEditBodyBackdrop() {
  $('#editbody-backdrop').classList.add('hidden');
  dressPreviewLook = null;
  renderAvatarBackground();
  drawProfileAvatar();
}

function confirmEditBody() {
  if (!S || !dressPreviewLook) { closeEditBodyBackdrop(); return; }
  S.look.skinTone = dressPreviewLook.skinTone;
  S.look.eyeColor = dressPreviewLook.eyeColor;
  closeEditBodyBackdrop();
  save();
  // Settings is where the sheet is opened from now, and a toast would sit behind
  // its backdrop, so the confirmation goes on the line under the button.
  const status = $('#settings-edit-body-status');
  if (status) status.textContent = 'Body updated.';
  toast('Body updated');
}

function cancelEditBody() {
  closeEditBodyBackdrop();
}

/* ---------- sign-up dress up ---------- */
// The first dress up is the dress-up screen wearing only the starter set: the
// console's eight keys pick a category, that category's clothes scroll along
// the header band, and the main screen shows the avatar with "Save avatar"
// under her. Skin and eyes pick a colour rather than a garment. A tap wears
// the choice straight away, replacing what was in that slot.
function chooseOnboardingItem(item) {
  if (!S || !item) return;
  const look = dressPreviewLook || (dressPreviewLook = { ...S.look });
  if (window.GameAudio) GameAudio.play('cloth');
  const slot = dressItemSlot(item);
  if (slot === 'hair') look.hair = item.id;
  else if (slot === 'accessories') look.accessories = [item.id];
  else {
    look[slot] = item.id;
    // Trousers take the dress off rather than hiding under it.
    if (slot === 'bottom') look.dress = '';
  }
  drawProfileAvatar();
  renderDressItems();
}

// The first dress up is the dress-up screen wearing only the starter set: the
// console's eight keys pick a category, that category's clothes scroll by in the
// header band, and the main screen shows the avatar with "Save avatar" under her.
// Skin and eyes pick a colour instead of a garment.
function renderOnboardingDressItems() {
  const list = $('#dressitems');
  if (!list || !S) return;
  const look = dressPreviewLook || (dressPreviewLook = { ...S.look });
  const category = profileDressCategory;

  if (category === 'skin' || category === 'eyes') {
    const options = category === 'skin' ? SKIN_TONE_OPTIONS : EYE_COLOR_OPTIONS;
    const chosen = (category === 'skin' ? look.skinTone : look.eyeColor) || options[0].id;
    options.forEach((option) => {
      const selected = option.id === chosen;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dress-item dress-colour-item' + (selected ? ' equipped' : '');
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-label', (category === 'skin' ? 'Skin colour ' : 'Eye colour ') + option.name);
      const dot = document.createElement('span');
      dot.className = 'dress-swatch-dot';
      dot.style.backgroundColor = option.swatch;
      button.appendChild(dot);
      button.onclick = () => {
        if (window.GameAudio) GameAudio.play('click');
        if (category === 'skin') look.skinTone = option.id;
        else look.eyeColor = option.id;
        drawProfileAvatar();
        renderDressItems();
      };
      list.appendChild(button);
    });
    return;
  }

  const ids = STARTER_DRESS_ITEMS[category] || [];
  if (typeof requestAssets === 'function') {
    requestAssets(['manni-bust'], true);
    requestAssets(ids.flatMap((id) => assetKeysForCatalogId(id)), true);
  }
  if (!ids.length) {
    const empty = document.createElement('p');
    empty.className = 'dress-empty';
    empty.textContent = 'Nothing here yet — this arrives with the shop.';
    list.appendChild(empty);
    return;
  }
  ids.forEach((id) => {
    const item = shopItemById(id);
    if (!item) return;
    const selected = equippedItem(item, look);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dress-item' + (selected ? ' equipped' : '');
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', item.name);
    const thumbnail = document.createElement('canvas');
    thumbnail.className = 'dress-item-image';
    thumbnail.width = 96;
    thumbnail.height = 112;
    thumbnail.setAttribute('role', 'img');
    thumbnail.setAttribute('aria-label', item.name);
    drawStorageThumbnail(thumbnail, { catalogId: item.id });
    button.appendChild(thumbnail);
    button.onclick = () => chooseOnboardingItem(item);
    list.appendChild(button);
  });
}

function renderDressCategoryNav() {
  const nav = $('#dresscategories');
  if (!nav) return;
  const categories = onboardingDressUp ? DRESS_CATEGORY_NAV.onboarding : DRESS_CATEGORY_NAV.regular;
  const signature = (onboardingDressUp ? 'onboarding:' : 'regular:') + categories.map(([id]) => id).join(',');
  if (nav.dataset.signature !== signature) {
    nav.innerHTML = '';
    categories.forEach(([id, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dress-category';
      button.dataset.dressCategory = id;
      button.textContent = label;
      nav.appendChild(button);
    });
    nav.dataset.signature = signature;
  }
  if (!categories.some(([id]) => id === profileDressCategory)) profileDressCategory = categories[0][0];
  nav.querySelectorAll('.dress-category').forEach((button) => {
    button.classList.toggle('on', button.dataset.dressCategory === profileDressCategory);
  });
}

// While the dress-up screen is open the console's eight buttons stand in for the
// clothing categories, so the screen needs no tab strip of its own. Outside it
// they go back to being the game's screens.
const DRESS_TAB_BUTTONS = ['roomtab', 'dressuptab', 'collectiontab', 'weekly-streak-button', 'tasktab', 'shoptab', 'decortab', 'profiletab'];
const DRESS_TAB_LABELS = {
  roomtab: 'Room', dressuptab: 'Dress Up', collectiontab: 'Collection',
  'weekly-streak-button': 'Streaks', tasktab: 'Tasks', shoptab: 'Shop',
  decortab: 'Decorate', profiletab: 'Diary',
};
// Each clothing category has a picture of its own, so the eight keys stay icons
// while dress up is open instead of turning back into words.
const DRESS_TAB_ICONS = {
  hair: 'assets/Button Icons/Hair icon.png',
  tops: 'assets/Button Icons/Tshirt Icon.png',
  bottoms: 'assets/Button Icons/Bottoms Icon.png',
  outerwear: 'assets/Button Icons/Outerwear icon.png',
  dresses: 'assets/Button Icons/Dress Icon.png',
  shoes: 'assets/Button Icons/Shoes Icon.png',
  accessories: 'assets/Button Icons/Accessories Icon.png',
  backgrounds: 'assets/Button Icons/Background Icon.png',
  // The sign-up's two colour pickers take the pictures drawn for them.
  skin: 'assets/console/Paint Palette Button Icon.png',
  eyes: 'assets/console/Eye Button Icon.png',
};

// Decorating does the same: its eight groups go on the same eight keys, each with
// the picture drawn for it, and the furniture for the chosen one scrolls by in the
// console's top screen.
const DECOR_CATEGORIES = [
  ['bedroom', 'Bedroom', 'assets/console/Decorate mode button icons/Bed Icon-Photoroom.png'],
  ['bathroom', 'Bathroom', 'assets/console/Decorate mode button icons/Toilet Icon-Photoroom.png'],
  ['loungeroom', 'Loungeroom', 'assets/console/Decorate mode button icons/TV Icon-Photoroom.png'],
  ['wall', 'Wall', 'assets/console/Decorate mode button icons/Wall Clock Icon-Photoroom.png'],
  ['decor', 'Decorative', 'assets/console/Decorate mode button icons/Plants Icon-Photoroom.png'],
  ['hobby', 'Skills', 'assets/console/Decorate mode button icons/Sewing Machine Icon-Photoroom.png'],
  ['pets', 'Pets', 'assets/console/Decorate mode button icons/Pet Icon-Photoroom.png'],
  ['surfaces', 'Walls & Floors', 'assets/console/Decorate mode button icons/Paintbrush Icon-Photoroom.png'],
];
// The ways the furniture in a category can be ordered, in the order the menu
// offers them.
const DECOR_SORT_MODES = [
  ['newest', 'Newest → Oldest'],
  ['oldest', 'Oldest → Newest'],
  ['price-desc', 'Price: Highest → Lowest'],
  ['price-asc', 'Price: Lowest → Highest'],
  ['rare', 'Only Rare Finds'],
];
const DECOR_SORT_LABELS = {
  newest: 'Newest', oldest: 'Oldest', 'price-desc': 'Price ↓', 'price-asc': 'Price ↑', rare: 'Rare Finds',
};
// The eight pictures were cut with different amounts of space around them, so each
// is measured and redrawn into a square of the same size before it goes on a key.
// The cache holds the finished picture, or null while it is being made.
const DECOR_ICON_CACHE = new Map();
const DECOR_ICON_SIZE = 96;
const DECOR_ICON_FILL = 0.84;

function drawDecorIcon(image) {
  const canvas = document.createElement('canvas');
  canvas.width = DECOR_ICON_SIZE;
  canvas.height = DECOR_ICON_SIZE;
  const g = canvas.getContext('2d');
  if (!g) return '';
  // The picture is measured on a small copy of itself: the full-size one would
  // cost a few megabytes to read back for eight pictures at once.
  let source = { x: 0, y: 0, w: image.width, h: image.height };
  try {
    const probeScale = Math.min(1, 128 / Math.max(image.width, image.height));
    const probe = document.createElement('canvas');
    probe.width = Math.max(1, Math.round(image.width * probeScale));
    probe.height = Math.max(1, Math.round(image.height * probeScale));
    const pg = probe.getContext('2d', { willReadFrequently: true });
    pg.imageSmoothingEnabled = false;
    pg.drawImage(image, 0, 0, probe.width, probe.height);
    const pixels = pg.getImageData(0, 0, probe.width, probe.height).data;
    let x0 = probe.width, y0 = probe.height, x1 = -1, y1 = -1;
    for (let y = 0; y < probe.height; y++) {
      for (let x = 0; x < probe.width; x++) {
        if (pixels[(y * probe.width + x) * 4 + 3] <= 24) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    if (x1 >= 0) {
      source = {
        x: (x0 / probe.width) * image.width,
        y: (y0 / probe.height) * image.height,
        w: ((x1 - x0 + 1) / probe.width) * image.width,
        h: ((y1 - y0 + 1) / probe.height) * image.height,
      };
    }
  } catch (error) {
    source = { x: 0, y: 0, w: image.width, h: image.height };
  }
  const scale = Math.min(DECOR_ICON_SIZE / source.w, DECOR_ICON_SIZE / source.h) * DECOR_ICON_FILL;
  const drawW = source.w * scale;
  const drawH = source.h * scale;
  g.imageSmoothingEnabled = false;
  g.drawImage(image, source.x, source.y, source.w, source.h,
    (DECOR_ICON_SIZE - drawW) / 2, (DECOR_ICON_SIZE - drawH) / 2, drawW, drawH);
  return canvas.toDataURL('image/png');
}

function decorIconUrl(path) {
  if (!path) return '';
  const ready = DECOR_ICON_CACHE.get(path);
  if (ready) return ready;
  if (ready === null) return path;
  DECOR_ICON_CACHE.set(path, null);
  const image = new Image();
  image.onload = () => {
    const url = drawDecorIcon(image);
    if (url) DECOR_ICON_CACHE.set(path, url);
    else DECOR_ICON_CACHE.delete(path);
    if (decorTabsActive()) syncDecorCategoryTabs();
  };
  image.onerror = () => DECOR_ICON_CACHE.delete(path);
  image.src = path;
  return path;
}

function dressTabsActive() {
  // The first dress up is the dress-up screen too, so it borrows the same keys
  // and the same header row as the wardrobe.
  return currentScreen === 'dressup';
}

// Dress up borrows the console's top screen: the clothing scroller moves up into
// the header while the screen is open, and the main screen is left with nothing
// but the avatar and its Save/Cancel buttons. Leaving puts everything back.
function placeDressPicker() {
  const picker = $('#dressup-picker');
  const topbar = $('#topbar');
  const screen = $('#dressupscreen');
  if (!picker || !topbar || !screen) return;
  const active = dressTabsActive();
  const inHeader = picker.parentElement === topbar;
  if (active && !inHeader) {
    topbar.appendChild(picker);
    topbar.classList.add('dress-picker-mode');
    topbar.classList.remove('hidden');
  } else if (!active && inHeader) {
    screen.insertBefore(picker, screen.firstChild);
    topbar.classList.remove('dress-picker-mode');
  }
}

// The console draws each tab's text in its own span, and the button's own art is
// drawn on the face, so relabelling has to reach inside the button rather than
// replace its contents. The accessible name follows the label either way.
function setScreenTabLabel(button, label) {
  if (!button) return;
  const span = button.querySelector('.console-key-label');
  if (span) span.textContent = label;
  button.setAttribute('aria-label', label);
}

// The key's picture is swapped rather than the button's contents, so the console
// art around it stays where it is. The screen's own icon is remembered the first
// time it is replaced, so leaving dress up puts it back exactly.
function setScreenTabIcon(button, src) {
  if (!button) return;
  const icon = button.querySelector('.console-key-icon');
  if (!icon) return;
  if (src) {
    if (icon.dataset.screenIcon == null) icon.dataset.screenIcon = icon.getAttribute('src') || '';
    if (icon.getAttribute('src') !== src) icon.setAttribute('src', src);
  } else if (icon.dataset.screenIcon != null) {
    icon.setAttribute('src', icon.dataset.screenIcon);
    delete icon.dataset.screenIcon;
  }
}

function syncDressCategoryTabs() {
  const active = dressTabsActive();
  // Sign-up has its own eight: the wardrobe's icons, with skin and eyes in place
  // of the two it offers nothing for.
  const categories = onboardingDressUp ? DRESS_CATEGORY_NAV.onboarding : DRESS_CATEGORY_NAV.regular;
  const nav = $('#screen-nav');
  if (nav) nav.classList.toggle('dress-category-mode', active);
  DRESS_TAB_BUTTONS.forEach((id, index) => {
    const button = document.getElementById(id);
    if (!button) return;
    const category = active ? categories[index] : null;
    if (category) {
      if (button.dataset.dressLabel !== category[0]) {
        button.dataset.dressLabel = category[0];
        setScreenTabLabel(button, category[1]);
        button.setAttribute('data-dress-category', category[0]);
      }
      // The eighth key shows the Background picture while dress up is open.
      setScreenTabIcon(button, DRESS_TAB_ICONS[category[0]] || '');
      button.classList.toggle('on', profileDressCategory === category[0]);
    } else if (button.dataset.dressLabel) {
      delete button.dataset.dressLabel;
      button.removeAttribute('data-dress-category');
      setScreenTabLabel(button, DRESS_TAB_LABELS[id] || '');
      setScreenTabIcon(button, '');
    }
  });
  const strip = $('#dresscategories');
  if (strip) strip.classList.toggle('hidden', active);
  placeDressPicker();
}

function selectDressCategory(category) {
  if (!category || category === profileDressCategory) return;
  profileDressCategory = category;
  if (window.GameAudio) GameAudio.play('click');
  renderDressItems();
  // The chosen category is marked on its key, so the highlight has to move with
  // the tap rather than waiting for the screen to change.
  syncDressCategoryTabs();
}

// A capture listener on the nav stops the screens' own handlers from firing, so
// a tap picks a category instead of leaving dress up. The slider still leaves:
// it calls showScreen('room') itself after clicking Room.
function initDressCategoryTabs() {
  const nav = $('#screen-nav');
  if (!nav) return;
  nav.addEventListener('click', (event) => {
    if (!dressTabsActive()) return;
    const button = event.target instanceof Element ? event.target.closest('.screen-tab') : null;
    if (!button) return;
    const category = button.getAttribute('data-dress-category');
    if (!category) return;
    event.preventDefault();
    event.stopPropagation();
    selectDressCategory(category);
  }, true);
}

// Decorating borrows the same eight keys for its own groups, and the furniture
// scroller moves up into the console's top screen while it is open, so the lower
// screen is left to the room.
function decorTabsActive() {
  return currentScreen === 'decorate';
}

// The room as it stood when decorate opened: every piece, and the wall and floor
// on it. The back key puts all of it back; leaving any other way keeps the changes.
let decorSession = null;

function beginDecorSession() {
  if (!S) return;
  decorSession = {
    room: activeRoomIndex(),
    items: (Array.isArray(S.roomItems) ? S.roomItems : []).map((item) => ({ ...item })),
    wallId: S.roomWallId,
    floorId: S.roomFloorId,
  };
}

function endDecorSession() {
  // Save key, another screen or the flower: what is on the room now is kept.
  decorSession = null;
  if (typeof save === 'function') save();
}

function cancelDecorSession() {
  const session = decorSession;
  decorSession = null;
  if (!S || !session) return;
  // A room switch in the middle of decorating keeps the room that was left behind,
  // so only the room the session opened in is put back.
  if (session.room !== activeRoomIndex()) return;
  S.roomItems = session.items.map((item) => ({ ...item }));
  S.roomWallId = session.wallId;
  S.roomFloorId = session.floorId;
  selectedDecorId = null;
  save();
  if (geo) drawRoom();
}

function placeDecorPicker() {
  const picker = $('#decor-picker');
  const topbar = $('#topbar');
  const home = $('#decor-picker-home');
  if (!picker || !topbar || !home) return;
  const active = decorTabsActive();
  const inHeader = picker.parentElement === topbar;
  if (active && !inHeader) {
    topbar.appendChild(picker);
    topbar.classList.add('decor-picker-mode');
    // However decorate was opened, the group on show is filled in here.
    renderDecorPanel();
  } else if (!active && inHeader) {
    home.appendChild(picker);
    topbar.classList.remove('decor-picker-mode');
    closeDecorSortMenu();
  }
}

// Each key carries its group's picture and name, and the open group is the one
// marked. Leaving puts the game's own screens back on the keys.
function syncDecorCategoryTabs() {
  const active = decorTabsActive();
  const nav = $('#screen-nav');
  if (nav) nav.classList.toggle('decor-category-mode', active);
  DRESS_TAB_BUTTONS.forEach((id, index) => {
    const button = document.getElementById(id);
    if (!button) return;
    const category = active ? DECOR_CATEGORIES[index] : null;
    if (category) {
      setScreenTabLabel(button, category[1]);
      setScreenTabIcon(button, decorIconUrl(category[2]));
      button.setAttribute('data-decor-category', category[0]);
      button.dataset.decorApplied = '1';
      button.classList.toggle('on', decorCategory === category[0]);
    } else if (button.dataset.decorApplied && !dressTabsActive()) {
      delete button.dataset.decorApplied;
      button.removeAttribute('data-decor-category');
      setScreenTabLabel(button, DRESS_TAB_LABELS[id] || '');
      setScreenTabIcon(button, '');
    }
  });
  placeDecorPicker();
}

function initDecorCategoryTabs() {
  const nav = $('#screen-nav');
  if (!nav) return;
  nav.addEventListener('click', (event) => {
    if (!decorTabsActive()) return;
    const button = event.target instanceof Element ? event.target.closest('.screen-tab') : null;
    if (!button) return;
    const category = button.getAttribute('data-decor-category');
    if (!category) return;
    event.preventDefault();
    event.stopPropagation();
    selectDecorCategory(category);
  }, true);
}

// The console's three round keys: back, settings and save. Settings is wired in
// console.js, which forwards it to the header's own settings button; these two
// do the rest.
//
// Back closes whatever is in front of the game first — a dialog, then an open
// form, then dress up — and only then leaves the screen for the room. On the
// room with nothing open it has nothing left to close, so it does nothing.
const CONSOLE_BACK_DIALOGS = [
  ['#multiplier-coin-prompt', '#multiplier-coin-prompt-no'],
  ['#settings-backdrop', '#settings-close'],
  ['#editbody-backdrop', '#editbody-cancel'],
  ['#flower-reward-backdrop', '#flower-reward-add'],
  ['#variant-picker', '#variant-picker-cancel'],
  ['#multiplier-coin-offer-backdrop', '#multiplier-coin-offer-stash'],
  ['#creation-showcase', '#creationhome'],
];

const CONSOLE_BACK_FORMS = ['#taskform', '#folderform', '#cleaning-task-form', '#pets-task-form'];

function consoleBack() {
  if (!S) return;
  const cardViewer = $('#cardviewer-backdrop');
  if (cardViewer && !cardViewer.classList.contains('hidden')) {
    closeCollectionCardViewer();
    return;
  }
  for (const [backdropId, closeId] of CONSOLE_BACK_DIALOGS) {
    const backdrop = $(backdropId);
    if (!backdrop || backdrop.classList.contains('hidden')) continue;
    const closer = $(closeId);
    if (closer) {
      closer.click();
      return;
    }
  }
  for (const formId of CONSOLE_BACK_FORMS) {
    const form = $(formId);
    if (form && !form.classList.contains('hidden')) {
      form.classList.add('hidden');
      return;
    }
  }
  if (currentScreen === 'townmap') {
    // Back closes an open piece card first, then steps out of the shop to the
    // street, then leaves a shop sign for the street again.
    if (townMapInsideShopId) {
      if (townMapItemId) closeTownDetails();
      else leaveTownRoom();
      return;
    }
    if (townMapShopId) {
      townMapShopId = null;
      renderTownMap();
      return;
    }
  }
  if (currentScreen === 'decorate') {
    // Back is the cancel key while decorating: the room goes back to how it was
    // when the screen opened, and the changes are dropped rather than saved.
    cancelDecorSession();
    showScreen('room');
    return;
  }
  if (profileDressMode) {
    cancelDressUp();
    return;
  }
  if (currentScreen !== 'room') showScreen('room');
}

// The game saves itself as it goes, so this is a reassurance as much as
// anything: it writes the save and says so. In dress up it commits the outfit on
// screen, which is what Save means there.
function consoleSave() {
  if (!S) return;
  // The first dress up only previews its outfit, so the save key finishes the
  // sign-up step the same way "Save avatar" does.
  if (onboardingDressUp) {
    finishOnboardingAvatar();
    return;
  }
  if (profileDressMode && !onboardingDressUp) {
    saveDressUp();
    return;
  }
  save();
  if (window.GameAudio) GameAudio.play('confirm');
  toast('Saved');
  // Save also closes decorating, keeping what was put on the room.
  if (currentScreen === 'decorate') showScreen('room');
}

function initConsoleRoundKeys() {
  const back = $('#console-back');
  if (back) {
    back.addEventListener('click', () => {
      if (window.GameAudio) GameAudio.play('click');
      consoleBack();
    });
  }
  const gear = $('#console-gear');
  if (gear) {
    gear.addEventListener('click', () => {
      if (window.GameAudio) GameAudio.play('click');
      if (typeof window.openGameSettings === 'function') {
        window.openGameSettings();
        return;
      }
      // The panel is normally built by initSettings at load; if that has not
      // run, build it now so the settings key always does something.
      if (!$('#settings-backdrop') && typeof initSettings === 'function') initSettings();
      if (typeof window.openGameSettings === 'function') window.openGameSettings();
      else {
        const settingsButton = $('#settings-button');
        if (settingsButton) settingsButton.click();
      }
    });
  }
  const saveButton = $('#console-save');
  if (saveButton) saveButton.addEventListener('click', consoleSave);
}

function applyDressUpChrome() {
  const floatingSave = $('#onboarding-save-avatar');
  const resetButton = $('#dressreset');
  const tuckButton = $('#top-tuck-toggle');
  if (floatingSave) floatingSave.classList.toggle('hidden', !onboardingDressUp);
  if (resetButton) resetButton.classList.toggle('hidden', onboardingDressUp);
  if (tuckButton && onboardingDressUp) tuckButton.classList.add('hidden');
  const app = $('#app');
  if (app) app.classList.toggle('onboarding', onboardingDressUp);
  renderDressCategoryNav();
  syncDressCategoryTabs();
  if (!onboardingDressUp) {
    setScreenTabIcon($('#profiletab'), DRESS_TAB_ICONS.backgrounds);
  }
}

function startOnboardingDressUp() {
  if (!S) return;
  onboardingDressUp = true;
  profileDressMode = true;
  profileDressCategory = 'hair';
  dressPreviewLook = { ...S.look };
  // The form opens with the first choice of every outfit row on, so the header
  // portrait shows a dressed avatar and the last row never has to be forced.
  if (!dressPreviewLook.top) dressPreviewLook.top = STARTER_DRESS_ITEMS.tops[0];
  if (!dressPreviewLook.bottom) dressPreviewLook.bottom = STARTER_DRESS_ITEMS.bottoms[0];
  if (!dressPreviewLook.shoes) dressPreviewLook.shoes = STARTER_DRESS_ITEMS.shoes[0];
  dressPreviewBackgroundId = S.avatarBackgroundId || '';
  ensureStarterHairSprites();
  showScreen('dressup');
  applyDressUpChrome();
  renderAvatarBackground();
  drawProfileAvatar();
  renderDressItems();
}

function finishOnboardingAvatar() {
  if (!S) return;
  const look = dressPreviewLook || S.look;
  const missing = ['hair', 'top', 'bottom', 'shoes'].filter((slot) => !look[slot]);
  if (missing.length) {
    const labels = { hair: 'a hairstyle', top: 'a top', bottom: 'jeans', shoes: 'shoes' };
    toast('Choose ' + missing.map((slot) => labels[slot]).join(', ') + ' to save your avatar');
    return;
  }
  S.look = {
    ...look,
    accessories: Array.isArray(look.accessories) ? look.accessories.slice() : [],
    topTucked: typeof look.topTucked === 'boolean' ? look.topTucked : false,
  };
  // The outfit joins whatever is already owned rather than replacing it: a
  // wardrobe filled before sign-up (the starter set, or everything while the
  // testing switch is on) keeps every piece.
  [S.look.hair, S.look.top, S.look.dress, S.look.bottom, S.look.shoes].filter(Boolean)
    .concat(STARTER_ROOM_FURNITURE_IDS, [ROOM_DEFAULT_WALL_ID, ROOM_DEFAULT_FLOOR_ID])
    .forEach((id) => { if (id && !S.inventory.includes(id)) S.inventory.push(id); });
  S.onboardingComplete = true;
  onboardingDressUp = false;
  profileDressMode = false;
  dressPreviewLook = null;
  dressPreviewBackgroundId = null;
  applyDressUpChrome();
  save();
  renderAvatarBackground();
  drawProfileAvatar();
  showScreen('room');
  toast('Avatar saved');
  maybeShowEnergyCheckIn();
}

function previewDressItem(item) {
  const look = dressPreviewLook || (dressPreviewLook = { ...S.look });
  const slot = dressItemSlot(item);
  if (slot === 'accessories') {
    const accessories = Array.isArray(look.accessories) ? look.accessories : [];
    look.accessories = accessories.includes(item.id)
      ? accessories.filter((id) => id !== item.id)
      : accessories.concat(item.id);
  } else if (slot === 'hair') {
    look.hair = item.id;
  } else if (isOnePieceOutfit(item)) {
    if (equippedItem(item, look)) look.dress = '';
    else { look.dress = item.id; look.bottom = ''; }
  } else {
    look[slot] = equippedItem(item, look) ? '' : item.id;
    if (slot === 'top' && look.top === 'card3-bee-jumper') look.topTucked = false;
    // Trousers and skirts take the dress off rather than hiding under it.
    if (slot === 'bottom' && look[slot]) look.dress = '';
  }
  drawProfileAvatar();
  renderDressItems();
}

function renderDressItems() {
  renderDressCategoryNav();
  renderTopTuckControl();
  renderDressShoeLayerControl();
  if (!S || !$('#dressitems')) return;
  const list = $('#dressitems');
  list.innerHTML = '';
  if (onboardingDressUp) {
    renderOnboardingDressItems();
    return;
  }
  const titles = { hair: 'Hair', makeup: 'Makeup', tops: 'Tops', bottoms: 'Bottoms', tights: 'Tights', outerwear: 'Outerwear', dresses: 'Dresses', shoes: 'Shoes', accessories: 'Accessories', effects: 'Effects', backgrounds: 'Backgrounds' };
  const categoryTitle = $('#dresscategorytitle');
  if (categoryTitle) categoryTitle.textContent = titles[profileDressCategory] || 'Clothing';
  const items = SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS, DRESS_UP_BACKGROUND_ITEMS).filter((item) =>
    S.inventory.includes(item.id) && dressCategoryFor(item) === profileDressCategory &&
    // A capped hairstyle covers both versions with one flip tile, so the extra
    // style it hands over is not listed a second time.
    !(HAIR_SWAP_EXTRAS[item.id] && S.inventory.includes(HAIR_SWAP_EXTRAS[item.id])));
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogEntries(items), true);
    requestAssets(['manni-bust'], true);
  }
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'dress-empty';
    empty.textContent = ['tops', 'bottoms', 'outerwear', 'dresses', 'shoes'].includes(profileDressCategory)
      ? 'Clothing items will appear here when the new clothing collection is ready.'
      : 'No owned items in this category yet. Visit the Shop to find something you love.';
    list.appendChild(empty);
    return;
  }
  items.forEach((item) => list.appendChild(dressItemButton(item)));
}

function resetDressCategory() {
  if (!S) return;
  const look = profileDressMode ? (dressPreviewLook || (dressPreviewLook = { ...S.look })) : S.look;
  if (profileDressCategory === 'hair') {
    // A hairstyle is always worn, so Reset returns to the first starter style.
    look.hair = DEFAULT_HAIR_ID;
    if (!S.inventory.includes(DEFAULT_HAIR_ID)) S.inventory.push(DEFAULT_HAIR_ID);
  }
  else if (profileDressCategory === 'skin') look.skinTone = 'lightest';
  else if (profileDressCategory === 'tops') {
    look.top = '';
    look.topTucked = false;
  } else if (profileDressCategory === 'bottoms') look.bottom = '';
  else if (profileDressCategory === 'tights') look.tights = '';
  else if (profileDressCategory === 'outerwear') look.outerwear = '';
  else if (profileDressCategory === 'dresses') look.dress = '';
  else if (profileDressCategory === 'effects') look.effect = '';
  else if (profileDressCategory === 'shoes') look.shoes = '';
  else if (profileDressCategory === 'makeup') {
    look.makeup = '';
    look.eyeColor = DEFAULT_EYE_COLOR_ID;
  } else if (profileDressCategory === 'backgrounds') {
    if (profileDressMode) dressPreviewBackgroundId = '';
    else S.avatarBackgroundId = '';
  } else if (profileDressCategory === 'accessories') {
    // Tights are listed with accessories, so Reset clears them too.
    look.accessories = [];
    look.tights = '';
  }
  if (!profileDressMode) save();
  renderAvatarBackground();
  drawProfileAvatar();
  renderDressItems();
}

function renderSkillBars() {
  const box = $('#skilllist');
  box.innerHTML = '';
  const earned = PROFILE_SKILLS.map(([id, name]) => ({ id, name, xp: Math.max(0, Number(S.skills[id]) || 0) }))
    .filter((skill) => skill.xp > 0);
  if (!earned.length) return;
  earned.forEach((skill) => {
    const level = Math.floor(skill.xp / 100) + 1;
    const progress = skill.xp % 100;
    const row = document.createElement('div');
    row.className = 'skill-row';
    const title = document.createElement('div');
    title.className = 'skill-title';
    title.textContent = skill.name + ' · Level ' + level;
    const value = document.createElement('span');
    value.textContent = progress + ' / 100 XP';
    title.appendChild(value);
    const bar = document.createElement('div');
    bar.className = 'skill-bar';
    const fill = document.createElement('div');
    fill.className = 'skill-fill';
    fill.style.width = progress + '%';
    bar.appendChild(fill);
    row.append(title, bar);
    box.appendChild(row);
  });
}

function combinedMoodPercent() {
  if (!S || !S.needs) return 0;
  const total = NEEDS.reduce((sum, [key]) => {
    const value = Number(S.needs[key]);
    return sum + (Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0);
  }, 0);
  return NEEDS.length ? Math.round(total / NEEDS.length) : 0;
}

function careerSkillLevel(skillId) {
  return Math.floor(Math.max(0, Number(S.skills[skillId]) || 0) / 100) + 1;
}

function careerSkillsReadyForPromotion(targetLevel) {
  const related = CAREER_SKILLS[S.career] || [];
  return related.every((skillId) => careerSkillLevel(skillId) >= targetLevel);
}


function careerPromotionRequirement() {
  const related = CAREER_SKILLS[S.career] || [];
  const highestSkill = related.reduce((level, skill) => Math.max(level, Math.floor((Number(S.skills[skill]) || 0) / 100)), 0);
  return Math.max(60, S.careerLevel * 180 - highestSkill * 30);
}

function renderCareerProfile() {
  const ladder = CAREER_LADDERS[S.career] || ['Entry-level', 'Experienced', 'Senior', 'Lead', 'Director'];
  const level = Math.max(1, Math.min(S.careerLevel, ladder.length));
  $('#careerheading').textContent = careerName() + ' Career';
  $('#careerposition').textContent = ladder[level - 1];
  $('#careerlevelbadge').textContent = 'Level ' + level;
  const relatedSkills = CAREER_SKILLS[S.career] || [];
  const nextLevel = level + 1;
  const skillProgress = relatedSkills.map((skillId) => {
    const skill = PROFILE_SKILLS.find(([id]) => id === skillId);
    return (skill ? skill[1] : skillId) + ' L' + careerSkillLevel(skillId);
  }).join(', ');
  $('#careerprogresslabel').textContent = level >= ladder.length
    ? 'Top career position reached'
    : 'Skills for Level ' + nextLevel + ' (need Level ' + nextLevel + ' each): ' + skillProgress;
  const box = $('#careerladder');
  box.innerHTML = '';
  ladder.forEach((position, index) => {
    const row = document.createElement('div');
    row.className = 'career-step' + (index + 1 === level ? ' current' : index + 1 < level ? ' reached' : '');
    const marker = document.createElement('span');
    marker.className = 'career-marker';
    marker.textContent = index + 1 < level ? '✓' : String(index + 1);
    const label = document.createElement('span');
    label.textContent = position;
    row.append(marker, label);
    box.appendChild(row);
  });
}

function localDayKey(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function recordTaskStreak() {
  const streak = S.taskStreak;
  if (!streak) return;
  ensureRestToken();
  const today = localDayKey(new Date());
  if (streak.lastDay === today) return;
  const gap = streak.lastDay ? calendarDaysBetween(streak.lastDay, today) : 0;
  let savedByRest = false;
  if (!streak.lastDay || gap <= 1) {
    if (!streak.lastDay || gap > 1) {
      streak.count = 1;
      streak.startDay = today;
      streak.claimed = [];
    } else streak.count++;
  } else if (gap === 2 && ((S.restDay && S.restDay.available) || missedDayWasLowEnergy(streak.lastDay, today))) {
    const lowCovered = missedDayWasLowEnergy(streak.lastDay, today);
    if (!lowCovered && S.restDay && S.restDay.available) S.restDay.available = false;
    savedByRest = true;
    streak.count = Math.max(1, Number(streak.count) || 0) + 1;
    toast(lowCovered
      ? 'Your low-energy day counted as rest. Your streak is safe.'
      : 'Rest-day token used. Your streak is safe.');
  } else {
    streak.count = 1;
    streak.startDay = today;
    streak.claimed = [];
  }
  streak.lastDay = today;
  if (!Array.isArray(streak.claimed)) streak.claimed = [];
  let claimedMilestone = false;
  streakMilestoneList(streak.count).forEach((reward) => {
    if (streak.count < reward.days || streak.claimed.includes(reward.days)) return;
    streak.claimed.push(reward.days);
    claimedMilestone = true;
    const coinAward = awardDailyCoins(reward.coins);
    if (reward.energy) S.energy = S.unlimitedEnergy ? ENERGY_MAX : Math.min(ENERGY_MAX, S.energy + reward.energy);
    toast(reward.days + '-day task streak! +' + coinAward.coins + ' coins');
  });
  if (window.GameAudio) {
    if (savedByRest) GameAudio.play('rest', { musical: true, volume: 0.72 });
    if (claimedMilestone) GameAudio.play('streak', { musical: true, delay: savedByRest ? 280 : 0 });
  }
  if (savedByRest) save();
}

function renderStreakProfile() {
  const streak = S.taskStreak;
  ensureRestToken();
  const tokenText = S.restDay && S.restDay.available
    ? ' A rest-day token is ready and will save one missed day this week.'
    : ' This week\'s rest-day token has been used.';
  const lowText = isLowEnergyDay()
    ? ' Today is a low-energy day, so a quiet day can count as rest-day protection for your streak.'
    : '';
  $('#streaksummary').textContent = streak.count + ' day' + (streak.count === 1 ? '' : 's') + ' · One real task a day keeps it going.' + tokenText + lowText;
  const box = $('#streakrewards');
  box.innerHTML = '';
  const shown = LIFE_BALANCE.streakMilestones.map((reward) => ({ ...reward, repeating: false }));
  shown.push({ ...upcomingStreakMilestone(streak.count), repeating: true });
  shown.forEach((reward) => {
    const card = document.createElement('div');
    const claimed = streak.claimed.includes(reward.days);
    card.className = 'streak-card' + (claimed ? ' claimed' : '');
    const title = document.createElement('strong');
    title.textContent = reward.repeating
      ? 'Every 7 days after 14 · day ' + reward.days
      : reward.days + '-day streak';
    const gift = document.createElement('span');
    gift.textContent = '+' + reward.coins + ' coins' + (reward.energy ? ' · +' + reward.energy + ' energy' : '');
    const status = document.createElement('small');
    status.textContent = claimed ? 'Claimed' : Math.min(streak.count, reward.days) + ' / ' + reward.days + ' days';
    card.append(title, gift, status);
    box.appendChild(card);
  });
}

function showPlayerLevelUpNotification(level) {
  const existing = document.querySelector('.level-up-notification');
  if (existing) existing.remove();
  const notification = document.createElement('div');
  notification.className = 'level-up-notification';
  notification.setAttribute('role', 'status');
  notification.setAttribute('aria-live', 'assertive');
  const sparkles = document.createElement('div');
  sparkles.className = 'level-up-sparkles';
  sparkles.setAttribute('aria-hidden', 'true');
  sparkles.textContent = '✦ ✧ ✦';
  const heading = document.createElement('strong');
  heading.className = 'level-up-heading';
  heading.textContent = 'Congratulations!';
  const caption = document.createElement('span');
  caption.className = 'level-up-caption';
  caption.textContent = 'You reached';
  const levelLabel = document.createElement('span');
  levelLabel.className = 'level-up-level';
  levelLabel.textContent = 'Player Level ' + level;
  const message = document.createElement('span');
  message.className = 'level-up-message';
  message.textContent = 'Your hard work is paying off!';
  notification.append(sparkles, heading, caption, levelLabel, message);
  $('#toasts').appendChild(notification);
  setTimeout(() => notification.remove(), 4300);
}

function grantPlayerXP(amount) {
  if (!S || !Number.isFinite(amount) || amount <= 0) return 0;
  S.playerXP = Math.max(0, Number(S.playerXP) || 0) + amount;
  let levelsGained = 0;
  while (S.playerXP >= playerXPRequirement(S.playerLevel)) {
    S.playerXP -= playerXPRequirement(S.playerLevel);
    S.playerLevel = Math.max(1, Number(S.playerLevel) || 1) + 1;
    levelsGained++;
  }
  if (levelsGained) {
    S.collectionUnlockedLevel = Math.min(COLLECTION_CARD_LEVEL_COUNT,
      Math.max(Number(S.collectionUnlockedLevel) || 1, S.playerLevel));
    playLevelUpSound();
    showPlayerLevelUpNotification(S.playerLevel);
    for (let step = 0; step < levelsGained; step++) offerWallpaperUnlock('levelUp');
    if (currentScreen === 'shop') renderShop();
    if (currentScreen === 'collection') renderCollectionScreen();
    // The chain's own charms unlock by level, so that tab is redrawn too.
    if (currentScreen === 'collection' && collectionTab === 'charms') renderCharmsGrid();
  } else if (window.GameAudio) {
    GameAudio.play('xp', { volume: 0.8 });
  }
  return levelsGained;
}

function revokePlayerXP(amount) {
  if (!S || !Number.isFinite(amount) || amount <= 0) return;
  let totalXP = Math.max(0, Number(S.playerXP) || 0);
  const currentLevel = Math.max(1, Math.floor(Number(S.playerLevel) || 1));
  for (let level = 1; level < currentLevel; level++) totalXP += playerXPRequirement(level);
  totalXP = Math.max(0, totalXP - amount);
  S.playerLevel = 1;
  while (totalXP >= playerXPRequirement(S.playerLevel)) {
    totalXP -= playerXPRequirement(S.playerLevel);
    S.playerLevel++;
  }
  S.playerXP = totalXP;
  if (currentScreen === 'shop') renderShop();
}

function grantSkillXP(skillId, amount) {
  if (!S || !skillId || !Number.isFinite(amount) || amount <= 0) return;
  S.skills[skillId] = Math.max(0, Number(S.skills[skillId]) || 0) + amount;
  grantPlayerXP(amount);
}

function advanceCareer(minutes) {
  const ladder = CAREER_LADDERS[S.career] || [];
  if (!ladder.length) return;
  S.careerLevel = Math.min(S.careerLevel, ladder.length);
  const startingLevel = S.careerLevel;
  S.careerXP += Math.max(0, minutes);
  while (S.careerLevel < ladder.length) {
    const requirement = careerPromotionRequirement();
    const promotionChance = careerPromotionMoodChance();
    if (S.careerXP < requirement || !careerSkillsReadyForPromotion(S.careerLevel + 1) ||
        promotionChance <= 0 || Math.random() >= promotionChance) break;
    S.careerXP -= requirement;
    S.careerLevel++;
    grantPlayerXP(50);
    const careerRewards = grantCareerLevelRewards();
    offerWallpaperUnlock('promotion');
    toast('Promotion! You are now ' + ladder[S.careerLevel - 1] + '.' +
      (careerRewards.length ? ' A career reward was unlocked.' : ''));
  }
  if (S.careerLevel > startingLevel && currentScreen === 'shop') renderShop();
}

function isPlaceableFurniture(item) {
  return item.category === 'furniture' || item.category === 'hobby' ||
    (item.category === 'pets' && item.id !== 'pet-fish');
}

// Standard furniture footprints for the 8 × 8 floor, kept compact so several
// pieces furnish a room comfortably. Current items are listed in FURNITURE_SIZES;
// anything new falls back to these rules, so upcoming furniture matches without
// extra work.
//   Single bed 3×1 · Double/Queen bed 3×2 (the bed's long side lies along the
//   same direction as its picture's base) · Nightstand 1×1
//   Wardrobe/Clothing rack 2×1 · Dresser 2×1
//   Standard couch 3×1 · Loveseat 2×1 · Armchair 1×1
//   Coffee table 2×1 · TV stand 2×1 or 3×1
//   Desk 2×1 · Chair/Bar stool 1×1 · Dining chair 1×2 · Dining/Cafe table 2×2 · Bookshelf 1×1 or 2×1
//   Floor lamp/Potted plant 1×1 · Small rug 2×3 · Large rug 3×4
//   Kitchen counter 3×1 (filler 1×1) · Stove/Oven 1×1 · Sink 1×1 · Fridge 1×2
//   Pantry cupboard 1×1 · Kitchen island 3×1 or 3×2 · Bin 1×1
//   Cat/Small dog 1×1 · Golden Retriever/Labrador 2×1 · Pet bed 1×1 or 1×2
//   Pet bowls 1×1 · Cat tree/Scratching post 1×1 · Pet house/Kennel 1×2
function defaultFurnitureSize(catalogId, catalogItem) {
  const label = (catalogId + ' ' + (catalogItem ? catalogItem.name : '')).toLowerCase().replace(/[-_]+/g, ' ');
  const is = (pattern) => pattern.test(label);
  const isPetDecor = catalogItem && catalogItem.category === 'pets' &&
    (catalogId.startsWith('pet-decor-') || is(/\bbed\b|feeding station|feeder|food bowl|water bowl|cat tree|scratching post|house|kennel|tower/));
  const isPetAnimal = PET_ANIMAL_IDS.includes(catalogId) ||
    (/^pet-(cat|dog)(?:-|$)/.test(catalogId) && !isPetDecor) ||
    (catalogItem && catalogItem.category === 'pets' && !isPetDecor);
  if (isPetAnimal) return is(/golden retriever|labrador|labradoor|large dog|large breed/) ? [2, 1] : [1, 1];
  if (catalogItem && catalogItem.category === 'pets') {
    if (is(/\bbed\b/)) return is(/medium|large/) ? [1, 2] : [1, 1];
    if (is(/feeder|feeding station|food bowl|water bowl/)) return [1, 1];
    if (is(/house|kennel/)) return [1, 2];
    if (is(/cat tree|tree|tower|scratching post/)) return [1, 1];
  }
  if ((is(/\bbed\b/) && is(/\bsingle\b|\btwin\b/)) || SINGLE_BED_IDS.includes(catalogId)) return [3, 1];
  if (is(/\bbed\b/)) return [3, 2];
  if (is(/loveseat|love seat|two seat|2 seat/)) return [2, 1];
  if (is(/\bsofa\b|\bcouch\b/)) return [3, 1];
  if (is(/\barmchair\b/)) return [1, 1];
  if (is(/dining chair/)) return [1, 2];
  if (is(/\bchair\b|\bstool\b/)) return [1, 1];
  if (is(/nightstand|bedside table|side table|end table/)) return [1, 1];
  if (is(/coffee table/)) return [2, 1];
  if (is(/pantry/)) return [1, 1];
  if (is(/wardrobe|closet|cupboard|clothing rack/)) return [2, 1];
  if (is(/dresser|chest of drawers|vanity/)) return [2, 1];
  if (is(/sewing machine desk/)) return [2, 1];
  if (is(/tv stand|media stand|entertainment unit|television console|tv console/)) return is(/large|wide/) ? [1, 3] : [1, 2];
  if (is(/desk|workstation|drafting table/)) return [1, 2];
  if (is(/bookshelf|bookcase|book shelf/)) return is(/small|narrow/) ? [1, 1] : [2, 1];
  if (is(/kitchen island|\bisland\b/)) return is(/large|wide/) ? [3, 2] : [3, 1];
  if (is(/counter|countertop/)) return is(/filler|narrow/) ? [1, 1] : [3, 1];
  if (is(/sink/)) return [1, 1];
  if (is(/oven|stove|range/)) return [1, 1];
  if (is(/refrigerator|\bfridge\b/)) return [1, 2];
  if (is(/\brug\b/)) return is(/large|oversized/) ? [3, 4] : [2, 3];
  if (is(/floor lamp|\blamp\b|potted plant|\bplant\b/)) return [1, 1];
  if (is(/dining table|cafe table|\btable\b/)) return [2, 2];
  if (is(/trash|\brubbish\b|recycling|\bbin\b/)) return [1, 1];
  return [1, 1];
}

function furnitureFootprint(catalogId, rotation = 0) {
  const catalogItem = shopItemById(catalogId);
  // A piece the tile table measures takes the cells it names there, so the
  // footprint it snaps to is the one it is drawn on.
  const tileSpec = FURNITURE_TILE_SPECS[catalogId];
  if (tileSpec && tileSpec.surface === 'floor') {
    return rotatedFootprint({
      w: Math.max(1, Math.min(GRID, Math.round(Number(tileSpec.wCols) || 1))),
      h: Math.max(1, Math.min(GRID, Math.round(Number(tileSpec.dRows) || 1))),
    }, rotation);
  }
  const declaredSize = catalogItem && (catalogItem.gridSize || catalogItem.floorSize);
  const size = declaredSize || FURNITURE_SIZES[catalogId] || defaultFurnitureSize(catalogId, catalogItem);
  const width = Array.isArray(size) ? size[0] : size.w;
  const height = Array.isArray(size) ? size[1] : size.h;
  return rotatedFootprint({
    w: Math.max(1, Math.min(GRID, Math.round(Number(width) || 1))),
    h: Math.max(1, Math.min(GRID, Math.round(Number(height) || 1))),
  }, rotation);
}

function furnitureFloorSize(item) {
  return { w: item.w, h: item.h };
}

function furnitureFloorFootprint(item, gx = item.gx, gy = item.gy) {
  const size = furnitureFloorSize(item);
  return { gx, gy, w: size.w, h: size.h };
}

function furnitureName(item) {
  if (item.catalogId === 'bed') return 'Cozy Bed';
  if (item.catalogId === 'fridge') return 'Fridge';
  if (item.catalogId === 'stove') return 'Oven';
  const catalogItem = shopItemById(item.catalogId);
  return catalogItem ? catalogItem.name : 'Furniture';
}

function decorStorageEntries() {
  if (!S) return [];
  const itemsAcrossRooms = [getRoomItems()].concat(Array.isArray(S.rooms)
    ? S.rooms.map((room) => room && Array.isArray(room.roomItems) ? room.roomItems : []) : []);
  const placedCatalogIds = new Set(itemsAcrossRooms.flat().map((item) => item.catalogId || item.id));
  const storedCatalogIds = new Set(S.storage.map((item) => item.catalogId || item.id));
  const entries = S.storage.map((item) => {
    const catalogId = item.catalogId || item.id;
    const catalogItem = shopItemById(catalogId);
    const isPet = catalogItem ? catalogItem.category === 'pets' :
      catalogId.startsWith('pet-') || catalogId.startsWith('rare-pet-') || catalogId === 'rare-fish-tank';
    return {
      key: 'stored:' + item.id,
      catalogId,
      name: furnitureName(item),
      category: isWallMountedItem(catalogId) ? 'Wall decor' :
        catalogItem && catalogItem.category === 'hobby' ? 'Hobby' : isPet ? 'Pet supplies' : 'Furniture',
    };
  });
  SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS).forEach((item) => {
    if (!S.inventory.includes(item.id) || !isPlaceableFurniture(item) || placedCatalogIds.has(item.id) || storedCatalogIds.has(item.id)) return;
    entries.push({
      key: 'new:' + item.id,
      catalogId: item.id,
      name: item.name,
      category: isWallMountedItem(item) ? 'Wall decor' :
        item.category === 'hobby' ? 'Hobby' : item.category === 'pets' ? 'Pet supplies' : 'Furniture',
    });
  });
  const categoryOrder = { Furniture: 0, Hobby: 1, 'Wall decor': 2, 'Pet supplies': 3 };
  return entries.sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category] || a.name.localeCompare(b.name));
}

const STORAGE_THUMBNAIL_BOUNDS = new WeakMap();

const BATCH_PLACEMENT_BOUNDS = new WeakMap();

// The box the piece stands on. Tiny sparkles painted apart from the object
// stay in the picture, but they do not widen the base or lift it off the floor.
// A chair, a bath mat or a hanging towel is large enough to count.
function batchPlacementBounds(sprite) {
  if (BATCH_PLACEMENT_BOUNDS.has(sprite)) return BATCH_PLACEMENT_BOUNDS.get(sprite);
  const full = storageThumbnailBounds(sprite);
  let bounds = full;
  try {
    const width = sprite.width;
    const height = sprite.height;
    const pixels = sprite.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
    const comp = new Int32Array(width * height).fill(-1);
    const sizes = [];
    const boxes = [];
    const stack = [];
    let bestSize = 0;
    for (let p = 0; p < width * height; p++) {
      if (comp[p] !== -1 || pixels[p * 4 + 3] <= 12) continue;
      const id = sizes.length;
      sizes.push(0);
      boxes.push({ minX: width, minY: height, maxX: -1, maxY: -1 });
      comp[p] = id;
      stack.push(p);
      while (stack.length) {
        const q = stack.pop();
        const qx = q % width;
        const qy = (q - qx) / width;
        sizes[id]++;
        const box = boxes[id];
        if (qx < box.minX) box.minX = qx;
        if (qy < box.minY) box.minY = qy;
        if (qx > box.maxX) box.maxX = qx;
        if (qy > box.maxY) box.maxY = qy;
        if (sizes[id] > bestSize) bestSize = sizes[id];
        const next = [qx > 0 ? q - 1 : -1, qx < width - 1 ? q + 1 : -1, q - width, q + width];
        for (let n = 0; n < next.length; n++) {
          const index = next[n];
          if (index < 0 || index >= width * height || comp[index] !== -1 || pixels[index * 4 + 3] <= 12) continue;
          comp[index] = id;
          stack.push(index);
        }
      }
    }
    const minSize = Math.max(40, bestSize * 0.02);
    let minX = width, minY = height, maxX = -1, maxY = -1;
    for (let index = 0; index < boxes.length; index++) {
      if (sizes[index] < minSize) continue;
      const box = boxes[index];
      if (box.minX < minX) minX = box.minX;
      if (box.minY < minY) minY = box.minY;
      if (box.maxX > maxX) maxX = box.maxX;
      if (box.maxY > maxY) maxY = box.maxY;
    }
    if (maxX >= 0) bounds = { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
  } catch (error) {
    bounds = full;
  }
  BATCH_PLACEMENT_BOUNDS.set(sprite, bounds);
  return bounds;
}

function storageThumbnailBounds(sprite) {
  if (STORAGE_THUMBNAIL_BOUNDS.has(sprite)) return STORAGE_THUMBNAIL_BOUNDS.get(sprite);
  let bounds = null;
  try {
    const pixels = sprite.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, sprite.width, sprite.height).data;
    let minX = sprite.width, minY = sprite.height, maxX = -1, maxY = -1;
    for (let y = 0; y < sprite.height; y++) {
      for (let x = 0; x < sprite.width; x++) {
        if (pixels[(y * sprite.width + x) * 4 + 3] <= 12) continue;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
    if (maxX >= 0) bounds = { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
  } catch (error) {
    bounds = null;
  }
  STORAGE_THUMBNAIL_BOUNDS.set(sprite, bounds);
  return bounds;
}

// Hair, necklaces, earrings and other head accessories are worn around the
// head, so their display pictures stand on the Manni bust instead of floating
// on their own. The bust shares the clothing's full avatar frame, so the piece
// lands on it exactly where it sits on the avatar.
function usesManniBustDisplay(item, catalogId) {
  if (!item) return false;
  if (item.category === 'hair') return currentScreen !== 'dressup';
  const text = ((item.id || catalogId || '') + ' ' + (item.name || '')).toLowerCase();
  return /necklace|choker|earring|headband|head band|tiara|crown|sunnies|sunglasses|glasses|scarf|hair accessory|head accessory|headpiece|head piece|\bhat\b/.test(text);
}

function drawManniBustDisplay(g, canvas, item, catalogId) {
  if (!usesManniBustDisplay(item, catalogId)) return false;
  const bust = ASSETS['manni-bust'];
  if (!bust || !bust.width || !bust.height) return false;
  const thumbnailId = item && item.thumbnailId ? item.thumbnailId : catalogId;
  const art = hairThumbSpriteFor(thumbnailId) || ASSETS[thumbnailId] || null;
  // Hair, necklaces, earrings and other head accessories are worn around the
  // head, so their display pictures are zoomed in on the Manni head, with the
  // piece on it (a scarf included). The bust shares the clothing's avatar frame
  // and the crop is the same for both, so they line up inside the picture.
  // The crop is wide enough for the widest curls, so no hairstyle is clipped.
  const headDisplayCrop = { x: 0.20, y: 0.04, w: 0.64, h: 0.46 };
  const cropX = Math.round(bust.width * headDisplayCrop.x);
  const cropY = Math.round(bust.height * headDisplayCrop.y);
  const cropW = Math.max(1, Math.round(bust.width * headDisplayCrop.w));
  const cropH = Math.max(1, Math.round(bust.height * headDisplayCrop.h));
  const scale = Math.min(canvas.width / cropW, canvas.height / cropH);
  const drawW = cropW * scale, drawH = cropH * scale;
  const x = (canvas.width - drawW) / 2, y = (canvas.height - drawH) / 2;
  g.imageSmoothingEnabled = false;
  g.drawImage(bust, cropX, cropY, cropW, cropH, x, y, drawW, drawH);
  if (art) {
    g.drawImage(art, cropX, cropY, cropW, cropH, x, y, drawW, drawH);
  } else if (item && item.id === 'rare-earrings') {
    g.fillStyle = '#f2d879';
    g.fillRect(x + drawW * 0.28, y + drawH * 0.20, drawW * 0.03, drawH * 0.02);
    g.fillRect(x + drawW * 0.68, y + drawH * 0.20, drawW * 0.03, drawH * 0.02);
  } else if (item && item.id === 'rare-headband') {
    g.fillStyle = '#f7a8c4';
    g.fillRect(x + drawW * 0.28, y + drawH * 0.12, drawW * 0.43, drawH * 0.018);
  }
  return true;
}

// How many copies of a piece the player actually owns: the ones standing in a
// room, the extra ones kept in storage, or an inventory entry when none is out.
function ownedItemCopyCount(catalogId) {
  if (!S || !catalogId) return 0;
  let count = 0;
  const active = Math.max(0, Number(S.activeRoomIndex) || 0);
  if (Array.isArray(S.roomItems)) {
    S.roomItems.forEach((item) => {
      if ((item.catalogId || item.id) === catalogId) count += 1;
    });
  }
  if (Array.isArray(S.rooms)) {
    S.rooms.forEach((room, index) => {
      if (index === active || !room || !Array.isArray(room.roomItems)) return;
      room.roomItems.forEach((item) => {
        if ((item.catalogId || item.id) === catalogId) count += 1;
      });
    });
  }
  if (Array.isArray(S.storage)) {
    S.storage.forEach((item) => {
      if ((item.catalogId || item.id) === catalogId) count += 1;
    });
  }
  if (!count && Array.isArray(S.inventory)) {
    S.inventory.forEach((id) => {
      if (id === catalogId) count += 1;
    });
  }
  return count;
}

function drawStorageQuantityBadge(g, w, h, catalogId) {
  const count = ownedItemCopyCount(catalogId);
  if (count <= 1) return;
  const label = 'X' + count;
  const fontSize = Math.max(12, Math.round(w * 0.085));
  g.save();
  g.font = 'bold ' + fontSize + 'px monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const textWidth = g.measureText(label).width;
  const padX = Math.max(4, Math.round(fontSize * 0.32));
  const padY = Math.max(2, Math.round(fontSize * 0.18));
  const badgeWidth = Math.ceil(textWidth) + padX * 2;
  const badgeHeight = Math.ceil(fontSize) + padY * 2;
  const right = w - Math.max(3, Math.round(w * 0.025));
  const bottom = h - Math.max(3, Math.round(h * 0.025));
  const x = right - badgeWidth;
  const y = bottom - badgeHeight;
  g.fillStyle = 'rgba(43, 27, 61, 0.84)';
  g.fillRect(x, y, badgeWidth, badgeHeight);
  g.fillStyle = '#fff6fb';
  g.fillText(label, x + badgeWidth / 2, y + badgeHeight / 2 + 1);
  g.restore();
}

function drawStorageThumbnail(canvas, entry) {
  const g = canvas.getContext('2d');
  const item = shopItemById(entry.catalogId);
  // Clothing, hair, effects, furniture and pets are pixel art. The thumbnail
  // used to smooth clothing crops; nearest-neighbour keeps every crop crisp.
  g.imageSmoothingEnabled = false;
  const w = canvas.width, h = canvas.height;
  g.clearRect(0, 0, w, h);
  // The shop boxes and the card have their own cream behind a piece, so the
  // canvas stays clear there.
  if (!entry.bare) {
    g.fillStyle = '#F5EFEB';
    g.fillRect(0, 0, w, h);
  }
  // A head piece's display picture is shown on the Manni bust; that is the
  // whole picture, so nothing else is drawn over it here.
  if (drawManniBustDisplay(g, canvas, item, entry.catalogId)) {
    drawStorageQuantityBadge(g, w, h, entry.catalogId);
    return;
  }
  const thumbnailId = item && item.thumbnailId ? item.thumbnailId : entry.catalogId;
  // A piece that names another picture for its thumbnail falls back to its own
  // art when that one is not there, so no box is left empty for want of it.
  const sprite = furnitureAngleArt(thumbnailId, 0,
    hairThumbSpriteFor(thumbnailId) || ASSETS[thumbnailId]) ||
    (thumbnailId !== entry.catalogId
      ? furnitureAngleArt(entry.catalogId, 0,
        hairThumbSpriteFor(entry.catalogId) || ASSETS[entry.catalogId])
      : null);
  if (sprite) {
    const crop = item && (['clothing', 'hair', 'effects'].includes(item.category) || item.category === 'floor' || PET_ANIMAL_IDS.includes(entry.catalogId)) && sprite._cropMeta ? sprite._cropMeta : null;
    let sx = crop ? Math.round(crop.mx * sprite.width) : 0;
    let sy = crop ? Math.round(crop.my * sprite.height) : 0;
    let sourceW = crop ? Math.max(1, Math.round(crop.mw * sprite.width)) : sprite.width;
    let sourceH = crop ? Math.max(1, Math.round(crop.mh * sprite.height)) : sprite.height;
    if (item && (item.category === 'furniture' || isFishTankId(entry.catalogId))) {
      const bounds = storageThumbnailBounds(sprite);
      if (bounds) {
        sx = bounds.x;
        sy = bounds.y;
        sourceW = bounds.width;
        sourceH = bounds.height;
      }
    }
    const verticalOffset = Number(entry.verticalOffset) || 0;
    const scale = Math.min((w - 8) / sourceW, (h - 6 - verticalOffset * 2) / sourceH);
    const drawW = sourceW * scale, drawH = sourceH * scale;
    g.drawImage(sprite, sx, sy, sourceW, sourceH,
      (w - drawW) / 2, (h - drawH) / 2 + verticalOffset, drawW, drawH);
    drawStorageQuantityBadge(g, w, h, entry.catalogId);
    return;
  }
  // The shop on the street paints its own box behind a piece, so a piece whose
  // art has not arrived yet still gets a pastel placeholder rather than a blank
  // tile. The box is painted again as the art comes in.
  const color = item && item.category === 'pets' ? '#9ED3B2' :
    item && item.rarity === 'Unique' ? '#E2D4F0' : '#F9D1D6';
  g.fillStyle = color;
  g.fillRect(10, 7, w - 20, h - 14);
  g.strokeStyle = '#72558F';
  g.lineWidth = 2;
  g.strokeRect(10, 7, w - 20, h - 14);
  g.fillStyle = '#2B1B3D';
  g.font = '20px monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const fallback = { bed: '▱', fridge: '▥', stove: '▤' }[entry.catalogId] || '✦';
  g.fillText(item ? item.icon : fallback, w / 2, h / 2);
  drawStorageQuantityBadge(g, w, h, entry.catalogId);
}

/* ---------------- decorate categories, and ordering them ----------------
   Every piece of furniture belongs to one of the eight groups. The level
   furniture was drawn in a folder per room, so its art's file name says where it
   belongs; everything else is read from its name. */
function decorAssetPath(catalogId) {
  if (typeof ASSET_CROPS === 'undefined' || typeof ASSET_FILES === 'undefined') return '';
  const crop = ASSET_CROPS[catalogId];
  return crop && ASSET_FILES[crop.img] ? String(ASSET_FILES[crop.img]).toLowerCase() : '';
}

function decorCategoryFor(item) {
  const catalogId = typeof item === 'string' ? item : item && (item.catalogId || item.id);
  if (!catalogId) return 'decor';
  const catalogItem = shopItemById(catalogId) || {};
  const category = catalogItem.category || '';
  if (category === 'wall' || category === 'floor') return 'surfaces';
  if (isWallMountedItem(catalogId)) return 'wall';
  if (category === 'pets' || PET_ANIMAL_IDS.includes(catalogId) ||
      catalogId.startsWith('pet-') || catalogId === 'rare-fish-tank') return 'pets';
  if (category === 'hobby') return 'hobby';
  const path = decorAssetPath(catalogId);
  if (path.includes('bathroom_')) return 'bathroom';
  if (path.includes('bedroom_')) return 'bedroom';
  if (path.includes('loungeroom_') || path.includes('kitchen_')) return 'loungeroom';
  if (catalogItem.room === 'bathroom') return 'bathroom';
  if (catalogItem.room === 'bedroom') return 'bedroom';
  if (catalogItem.room === 'kitchen' || catalogItem.room === 'loungeroom') return 'loungeroom';
  const text = (catalogId + ' ' + (catalogItem.name || '')).toLowerCase();
  if (/bath|toilet|shower|jacuzzi|sauna|towel|pedicure|makeup|perfume|bathrobe|sink/.test(text)) return 'bathroom';
  if (/bed|nightstand|wardrobe|dresser|chaise|egg chair|privacy screen|trunk|jewel|mannequin|reading alcove|shoe carousel|vanity|canopy/.test(text)) return 'bedroom';
  if (/sofa|couch|armchair|loveseat|chair|table|television|\btv\b|media|bookcase|bookshelf|fireplace|piano|harp|record player|arcade|claw machine|fountain|gazebo|swing|kitchen|fridge|stove|oven|counter|island|kiosk|cart|hutch|hearth|patisserie|dining/.test(text)) return 'loungeroom';
  return 'decor';
}

function decorEntryPrice(entry) {
  const catalogItem = shopItemById(entry.catalogId) || {};
  return Number(catalogItem.price) || 0;
}

// Newness is the order things were bought in, which the inventory keeps: the last
// entry is the newest piece.
function decorEntryAge(entry) {
  return S && Array.isArray(S.inventory) ? S.inventory.indexOf(entry.catalogId) : -1;
}

function sortDecorEntries(entries, mode) {
  const name = (entry) => {
    const catalogItem = shopItemById(entry.catalogId) || {};
    return String(catalogItem.name || entry.catalogId);
  };
  const byName = (a, b) => name(a).localeCompare(name(b));
  const list = mode === 'rare'
    ? entries.filter((entry) => {
      const catalogItem = shopItemById(entry.catalogId) || {};
      return catalogItem.rarity === 'Rare' || catalogItem.rarity === 'Unique';
    })
    : entries.slice();
  return list.sort((a, b) => {
    if (mode === 'price-asc') return decorEntryPrice(a) - decorEntryPrice(b) || byName(a, b);
    if (mode === 'price-desc') return decorEntryPrice(b) - decorEntryPrice(a) || byName(a, b);
    if (mode === 'oldest') return decorEntryAge(a) - decorEntryAge(b) || byName(a, b);
    return decorEntryAge(b) - decorEntryAge(a) || byName(a, b);
  });
}

// One category, one list: what is standing in the room now and what is waiting in
// storage or still in the inventory, so the keys scroll through everything owned.
function decorCategoryEntries(category) {
  const merged = new Map();
  getRoomItems().forEach((item) => {
    const catalogId = item.catalogId || item.id;
    if (decorCategoryFor(catalogId) !== category) return;
    if (!merged.has(catalogId)) merged.set(catalogId, { key: item.id, catalogId, placed: true });
  });
  decorStorageEntries().forEach((entry) => {
    if (decorCategoryFor(entry.catalogId) !== category) return;
    // A stored copy takes the tile when there is one, so tapping it places that
    // copy; the quantity badge shows how many copies are owned in all.
    if (!merged.has(entry.catalogId) || entry.key.startsWith('stored:')) {
      if (!entry.key.startsWith('stored:') && merged.has(entry.catalogId)) return;
      merged.set(entry.catalogId, entry);
    }
  });
  return sortDecorEntries(Array.from(merged.values()), decorSortMode);
}

function renderDecorSort() {
  const label = $('#decor-sort-label');
  if (label) label.textContent = DECOR_SORT_LABELS[decorSortMode] || 'Newest';
  const button = $('#decor-sort-button');
  // Walls and floors are a fixed catalogue rather than owned furniture, so there
  // is nothing there to sort.
  if (button) button.classList.toggle('hidden', decorCategory === 'surfaces');
  document.querySelectorAll('#decor-sort-menu [data-decor-sort]').forEach((option) => {
    const on = option.dataset.decorSort === decorSortMode;
    option.classList.toggle('on', on);
    option.setAttribute('aria-checked', on ? 'true' : 'false');
  });
}

function closeDecorSortMenu() {
  const menu = $('#decor-sort-menu');
  const button = $('#decor-sort-button');
  const picker = $('#decor-picker');
  if (menu) menu.classList.add('hidden');
  if (picker) picker.classList.remove('sorting');
  if (button) button.setAttribute('aria-expanded', 'false');
}

function toggleDecorSortMenu() {
  const menu = $('#decor-sort-menu');
  const button = $('#decor-sort-button');
  const picker = $('#decor-picker');
  if (!menu) return;
  const open = menu.classList.contains('hidden');
  menu.classList.toggle('hidden', !open);
  if (picker) picker.classList.toggle('sorting', open);
  if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function setDecorSort(mode) {
  decorSortMode = DECOR_SORT_MODES.some(([id]) => id === mode) ? mode : 'newest';
  closeDecorSortMenu();
  renderDecorPanel();
}

function selectDecorCategory(category) {
  if (!category || category === decorCategory) return;
  decorCategory = category;
  closeDecorSortMenu();
  if (window.GameAudio) GameAudio.play('click');
  renderDecorPanel();
  syncDecorCategoryTabs();
}

function renderDecorPicker() {
  const list = $('#decor-picker-items');
  const category = DECOR_CATEGORIES.find((entry) => entry[0] === decorCategory) || DECOR_CATEGORIES[0];
  const title = $('#decor-picker-title');
  if (title) title.textContent = category[1];
  renderDecorSort();
  if (!list) return;
  if (decorCategory === 'surfaces') {
    renderDecorSurfaces();
    return;
  }
  list.innerHTML = '';
  const entries = decorCategoryEntries(decorCategory);
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogEntries(entries), true);
  }
  if (!entries.length) {
    const empty = document.createElement('span');
    empty.className = 'decor-picker-empty';
    empty.textContent = decorSortMode === 'rare'
      ? 'No rare finds here yet.' : 'Nothing here yet — buy some in the shop.';
    list.appendChild(empty);
    return;
  }
  entries.forEach((entry) => {
    const catalogItem = shopItemById(entry.catalogId) || {};
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'decor-picker-tile' + (selectedDecorId === entry.key ? ' selected' : '');
    button.setAttribute('aria-label', (catalogItem.name || 'Furniture') + (entry.placed ? ', in the room' : ''));
    const thumbnail = document.createElement('canvas');
    // The tile is as tall as the console's header band, so the picture is drawn
    // at a size that stays sharp when it is stretched up to it.
    thumbnail.width = 128;
    thumbnail.height = 128;
    drawStorageThumbnail(thumbnail, entry);
    button.appendChild(thumbnail);
    button.onclick = () => {
      selectedDecorId = entry.key;
      if (!entry.placed && entry.key.startsWith('stored:') && PET_ANIMAL_IDS.includes(entry.catalogId)) {
        placePetFromStorage(entry);
        renderDecorPanel();
        return;
      }
      if (window.GameAudio) GameAudio.play('furniture-select');
      renderDecorPanel();
    };
    list.appendChild(button);
  });
}

// The wall and floor art is full-canvas, so it is cut when a room actually asks
// for it rather than at startup. Each picture is kept once it has been cut, and
// the room repaints as soon as it arrives.
const roomSurfaceRequests = new Set();
function loadRoomSurface(id, onReady) {
  if (!id || typeof ASSET_CROPS === 'undefined' || !ASSET_CROPS[id]) return null;
  if (ASSETS[id] && ASSETS[id].width) {
    if (typeof onReady === 'function') onReady(ASSETS[id]);
    return ASSETS[id];
  }
  if (roomSurfaceRequests.has(id)) return null;
  const url = typeof ASSET_FILES !== 'undefined' ? ASSET_FILES[ASSET_CROPS[id].img] : '';
  if (!url) return null;
  roomSurfaceRequests.add(id);
  const image = new Image();
  image.decoding = 'async';
  image.onload = () => {
    roomSurfaceRequests.delete(id);
    const art = processRegion(image, ASSET_CROPS[id]);
    if (!art) return;
    ASSETS[id] = art;
    if (typeof onReady === 'function') onReady(art);
    if (typeof drawRoom === 'function' && (currentScreen === 'room' || currentScreen === 'decorate')) drawRoom();
    if (currentScreen === 'decorate') renderDecorSurfaces();
  };
  image.onerror = () => roomSurfaceRequests.delete(id);
  image.src = url;
  return null;
}

// A wall or floor picture is a whole-room canvas, far too heavy to keep decoded
// for an 88px tile. Each one is painted into a small canvas once, one file at a
// time, and that little canvas is what the panel draws from afterwards.
const surfaceThumbCache = new Map();
const surfaceThumbWaiters = new Map();
const surfaceThumbQueue = [];
let surfaceThumbBusy = false;

function paintSurfaceThumb(canvas, art, options) {
  if (!canvas || !art) return;
  const g = canvas.getContext('2d');
  if (!g) return;
  const w = art.naturalWidth || art.width;
  const h = art.naturalHeight || art.height;
  if (!w || !h) return;
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#F5EFEB';
  g.fillRect(0, 0, canvas.width, canvas.height);
  // A square tile shows the covering as a swatch, so the picture fills the tile
  // and is cropped rather than shrinking to a strip with bare edges either side.
  const fill = !!(options && options.fill);
  const scale = (fill ? Math.max : Math.min)(canvas.width / w, canvas.height / h);
  const width = w * scale;
  const height = h * scale;
  g.drawImage(art, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
}

function pumpSurfaceThumbQueue() {
  if (surfaceThumbBusy || !surfaceThumbQueue.length) return;
  const key = surfaceThumbQueue.shift();
  // A key ending in "|fill" is the square swatch; the plain one is the strip.
  const fill = key.slice(-5) === '|fill';
  const id = fill ? key.slice(0, -5) : key;
  const waiters = surfaceThumbWaiters.get(key) || [];
  if (surfaceThumbCache.has(key)) {
    waiters.forEach((canvas) => paintSurfaceThumb(canvas, surfaceThumbCache.get(key), { fill }));
    surfaceThumbWaiters.delete(key);
    pumpSurfaceThumbQueue();
    return;
  }
  const crop = typeof ASSET_CROPS !== 'undefined' ? ASSET_CROPS[id] : null;
  const url = crop && typeof ASSET_FILES !== 'undefined' ? ASSET_FILES[crop.img] : '';
  if (!url) {
    surfaceThumbWaiters.delete(key);
    pumpSurfaceThumbQueue();
    return;
  }
  surfaceThumbBusy = true;
  const image = new Image();
  image.onload = () => {
    const small = document.createElement('canvas');
    small.width = fill ? 128 : 88;
    small.height = fill ? 128 : 52;
    paintSurfaceThumb(small, image, { fill });
    surfaceThumbCache.set(key, small);
    (surfaceThumbWaiters.get(key) || []).forEach((canvas) => {
      if (canvas.isConnected) paintSurfaceThumb(canvas, small, { fill });
    });
    surfaceThumbWaiters.delete(key);
    surfaceThumbBusy = false;
    pumpSurfaceThumbQueue();
  };
  image.onerror = () => {
    surfaceThumbWaiters.delete(key);
    surfaceThumbBusy = false;
    pumpSurfaceThumbQueue();
  };
  image.src = url;
}

function drawSurfaceThumb(canvas, id, options) {
  if (!canvas || !id) return;
  // A square swatch and the wide strip the shop shows are two different
  // pictures, so each is cut once and kept under its own key.
  const fill = !!(options && options.fill);
  const cacheKey = fill ? id + '|fill' : id;
  const cached = surfaceThumbCache.get(cacheKey);
  if (cached) { paintSurfaceThumb(canvas, cached, options); return; }
  const applied = ASSETS[id];
  if (applied && applied.width) { paintSurfaceThumb(canvas, applied, options); return; }
  // Nothing small to draw yet: show the tile's own background and queue the file.
  const g = canvas.getContext('2d');
  if (g) {
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = '#F5EFEB';
    g.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (!surfaceThumbWaiters.has(cacheKey)) {
    surfaceThumbWaiters.set(cacheKey, []);
    surfaceThumbQueue.push(cacheKey);
  }
  surfaceThumbWaiters.get(cacheKey).push(canvas);
  pumpSurfaceThumbQueue();
}

function renderDecorSurfaces() {
  // The surfaces are one of the eight groups, so they are laid along the same
  // scroller as the furniture: a heading for the walls, their tiles, then the
  // floors and theirs.
  const root = $('#decor-picker-items');
  if (!root || !S || currentScreen !== 'decorate' || decorCategory !== 'surfaces') return;
  root.innerHTML = '';
  [
    { heading: 'Walls', items: ROOM_WALL_ITEMS, equipped: S.roomWallId },
    { heading: 'Floors', items: ROOM_FLOOR_ITEMS, equipped: S.roomFloorId },
  ].forEach((group) => {
    // Everything in the walls & floors catalogue belongs here: owned pieces can be
    // applied, and any sold piece can be bought right here.
    const entries = group.items.filter((item) => S.inventory.includes(item.id) ||
      (!item.shopHidden && !item.starterOnly));
    if (!entries.length) return;
    const heading = document.createElement('strong');
    heading.className = 'decor-surface-heading';
    heading.textContent = group.heading;
    root.appendChild(heading);
    entries.forEach((item) => {
      const owned = S.inventory.includes(item.id);
      const applied = owned && group.equipped === item.id;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'decor-surface-choice' + (applied ? ' selected' : '');
      button.disabled = applied;
      const surfaceKind = group.heading === 'Walls' ? 'wall surface' : 'floor surface';
      button.setAttribute('aria-label', owned
        ? applied ? 'This ' + surfaceKind + ' is applied' : 'Apply this ' + surfaceKind
        : 'Buy this ' + surfaceKind + ' for ' + item.price + ' coins');
      // The covering's square swatch, the same size as a piece of furniture's
      // thumbnail, so the walls and floors read at a glance in the band.
      const thumbnail = document.createElement('canvas');
      thumbnail.className = 'decor-surface-thumb';
      thumbnail.width = 128;
      thumbnail.height = 128;
      drawSurfaceThumb(thumbnail, item.id, { fill: true });
      button.appendChild(thumbnail);
      button.onclick = () => {
        if (owned) { equipRoomSurface(item.id); return; }
        purchaseShopItem(item.id);
        renderDecorPanel();
      };
      root.appendChild(button);
    });
  });
}

function renderDecorPanel() {
  if (!S) return;
  renderDecorPicker();
  const placed = getRoomItems();

  const selected = placed.find((item) => item.id === selectedDecorId);
  const rotateButton = $('#rotateFurniture');
  const isAnimatedPet = selected && PET_ANIMAL_IDS.includes(selected.catalogId || selected.id);
  rotateButton.disabled = !selected || isAnimatedPet || (isWallMountedItem(selected) && !isWallClockItem(selected));
  rotateButton.textContent = selected && isWallClockItem(selected) ? 'Flip L/R' : 'Rotate 90°';
  $('#storeFurniture').disabled = !selected;
}

function canPlaceFurniture(item, gx, gy, ignoreId) {
  const footprint = furnitureFloorFootprint(item, gx, gy);
  const petEdgeMargin = PET_ANIMAL_IDS.includes(item.catalogId || item.id)
    ? PET_EDGE_MARGIN : FLOOR_EDGE_MARGIN;
  if (isWallMountedItem(item) || !Number.isInteger(gx) || !Number.isInteger(gy) ||
      gx < petEdgeMargin || gy < petEdgeMargin ||
      gx + footprint.w > GRID - petEdgeMargin || gy + footprint.h > GRID - petEdgeMargin) return false;
  const playerPadding = furnitureWalkPadding(item);
  if (wander.x >= gx - playerPadding && wander.x < gx + footprint.w + playerPadding &&
      wander.y >= gy - playerPadding && wander.y < gy + footprint.h + playerPadding) return false;
  return !getRoomItems().some((other) => {
    if (other.id === ignoreId || isWallMountedItem(other)) return false;
    const otherFootprint = furnitureFloorFootprint(other);
    return gx < otherFootprint.gx + otherFootprint.w && gx + footprint.w > otherFootprint.gx &&
      gy < otherFootprint.gy + otherFootprint.h && gy + footprint.h > otherFootprint.gy;
  });
}

function wallGridMetrics() {
  const height = LEFT_WALL_CORNERS.bottomLeft.y - LEFT_WALL_CORNERS.topLeft.y;
  return {
    cols: WALL_COLS,
    rows: WALL_ROWS,
    cellHeight: (geo ? geo.H : 1) * height / WALL_ROWS,
  };
}

function wallCornersFor(side) {
  return side === 'left' ? LEFT_WALL_CORNERS : RIGHT_WALL_CORNERS;
}

// A wall grid point is interpolated across its wall from the top-left corner: u
// takes it along the wall towards the top-right corner, v down towards the
// bottom-left one, and the bottom-right corner catches the two at once
// (bilinear). Every point is rounded, so a decoration lands on the whole pixel
// it belongs to.
function wallGridToScreen(side, col, row, snap = true) {
  const corners = wallCornersFor(side);
  const u = col / WALL_COLS, v = row / WALL_ROWS;
  const width = geo ? geo.W : 1, height = geo ? geo.H : 1;
  const x = (1 - u) * (1 - v) * corners.topLeft.x + u * (1 - v) * corners.topRight.x +
    (1 - u) * v * corners.bottomLeft.x + u * v * corners.bottomRight.x;
  const y = (1 - u) * (1 - v) * corners.topLeft.y + u * (1 - v) * corners.topRight.y +
    (1 - u) * v * corners.bottomLeft.y + u * v * corners.bottomRight.y;
  return snap
    ? { x: Math.round(x * width), y: Math.round(y * height) }
    : { x: x * width, y: y * height };
}

// The same interpolation read backwards: which point of a wall a pixel is on.
// The pixel is first placed by the parallelogram the corners nearly make, and is
// then settled against the true mapping twice, so a tap is never off by a cell.
function wallPoint(px, py, side) {
  const corners = wallCornersFor(side);
  const width = geo ? geo.W : 1, height = geo ? geo.H : 1;
  const x = px / width, y = py / height;
  const alongX = corners.topRight.x - corners.topLeft.x;
  const alongY = corners.topRight.y - corners.topLeft.y;
  const downX = corners.bottomLeft.x - corners.topLeft.x;
  const downY = corners.bottomLeft.y - corners.topLeft.y;
  const det = alongX * downY - downX * alongY;
  let u = 0, v = 0;
  if (Math.abs(det) > 1e-9) {
    const ex = x - corners.topLeft.x, ey = y - corners.topLeft.y;
    u = (ex * downY - downX * ey) / det;
    v = (alongX * ey - ex * alongY) / det;
  }
  for (let pass = 0; pass < 2; pass += 1) {
    const at = wallGridToScreen(side, u * WALL_COLS, v * WALL_ROWS, false);
    const stepU = Math.max(0.001, 1 / (WALL_COLS * 64));
    const stepV = Math.max(0.001, 1 / (WALL_ROWS * 64));
    const alongU = wallGridToScreen(side, (u + stepU) * WALL_COLS, v * WALL_ROWS, false);
    const alongV = wallGridToScreen(side, u * WALL_COLS, (v + stepV) * WALL_ROWS, false);
    const ux = (alongU.x - at.x) / (stepU * width), uy = (alongU.y - at.y) / (stepU * height);
    const vx = (alongV.x - at.x) / (stepV * width), vy = (alongV.y - at.y) / (stepV * height);
    const ex = x - at.x / width, ey = y - at.y / height;
    const jacobian = ux * vy - vx * uy;
    if (Math.abs(jacobian) < 1e-9) break;
    u = Math.max(0, Math.min(1, u + (ex * vy - vx * ey) / jacobian));
    v = Math.max(0, Math.min(1, v + (ux * ey - ex * uy) / jacobian));
  }
  return { col: u * WALL_COLS, row: v * WALL_ROWS };
}

// A wall's four corners in pixels, for spotting which wall a pixel is on.
function wallCornerPoints(side) {
  return [
    wallGridToScreen(side, 0, 0),
    wallGridToScreen(side, WALL_COLS, 0),
    wallGridToScreen(side, WALL_COLS, WALL_ROWS),
    wallGridToScreen(side, 0, WALL_ROWS),
  ];
}

// A tap or a drag on either back wall finds that wall and snaps to the nearest
// cell on it; a pixel off both walls is on no cell at all.
function screenToWallGrid(px, py) {
  for (const side of ['left', 'right']) {
    if (!pointInPolygon(px, py, wallCornerPoints(side))) continue;
    const point = wallPoint(px, py, side);
    return {
      side,
      col: Math.max(0, Math.min(WALL_COLS - 1, Math.round(point.col))),
      row: Math.max(0, Math.min(WALL_ROWS - 1, Math.round(point.row))),
    };
  }
  return null;
}

function wallGridPoint(side, column, row, metrics) {
  return wallGridToScreen(side, column, row);
}

function wallFootprintPoints(side, column, row, width, height, metrics) {
  return [
    wallGridPoint(side, column, row, metrics),
    wallGridPoint(side, column + width, row, metrics),
    wallGridPoint(side, column + width, row + height, metrics),
    wallGridPoint(side, column, row + height, metrics),
  ];
}

function wallCellPoints(side, column, row, metrics) {
  return wallFootprintPoints(side, column, row, 1, 1, metrics);
}

function pointInPolygon(px, py, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

function wallCellAt(px, py) {
  return screenToWallGrid(px, py);
}

// The door is cut through the back-left wall over its own columns, so a piece
// cannot hang across them.
function wallCellInDoorway(cell, size) {
  if (cell.side !== 'left') return false;
  for (let column = cell.col; column < cell.col + size.w; column++) {
    if (WALL_DOOR_COLUMNS.includes(column)) return true;
  }
  return false;
}

function wallCellOccupied(cell, ignoreId, catalogItem) {
  const target = wallItemFootprint(catalogItem);
  if (cell.col < 0 || cell.row < 0 || cell.col + target.w > WALL_COLS || cell.row + target.h > WALL_ROWS) return true;
  if (wallCellInDoorway(cell, target)) return true;
  return getRoomItems().some((item) => {
    if (item.id === ignoreId || !isWallMountedItem(item) || item.wallSide !== cell.side) return false;
    const size = wallItemFootprint(item);
    return cell.col < item.wallCol + size.w && cell.col + target.w > item.wallCol &&
      cell.row < item.wallRow + size.h && cell.row + target.h > item.wallRow;
  });
}

function selectedCatalogItem() {
  if (!S || !selectedDecorId) return null;
  if (selectedDecorId.startsWith('new:')) return shopItemById(selectedDecorId.slice(4));
  if (selectedDecorId.startsWith('stored:')) {
    const stored = S.storage.find((item) => item.id === selectedDecorId.slice(7));
    return stored ? shopItemById(stored.catalogId || stored.id) : null;
  }
  const placed = getRoomItems().find((item) => item.id === selectedDecorId);
  return placed ? shopItemById(placed.catalogId || placed.id) : null;
}

function floorCellAt(px, py) {
  if (!geo.cal) {
    const u = (px - geo.W / 2) / (geo.tw / 2);
    const v = (py - geo.oy) / (geo.th / 2);
    const gx = Math.floor((u + v) / 2);
    const gy = Math.floor((v - u) / 2);
    return gx >= 0 && gy >= 0 && gx < GRID && gy < GRID ? { gx, gy } : null;
  }
  // The floor is one quad, so the pixel is read back across it rather than
  // through a half-tile step: a tap lands on the cell it is really over, and
  // one outside the floor is on no cell at all.
  if (!pointInPolygon(px, py, floorCornerPoints())) return null;
  const point = floorPoint(px, py);
  const gx = Math.floor(point.col);
  const gy = Math.floor(point.row);
  return gx >= 0 && gy >= 0 && gx < GRID && gy < GRID ? { gx, gy } : null;
}

function placeSelectedWallItem(cell) {
  if (!selectedDecorId || !cell) return;
  const placed = getRoomItems();
  let item = placed.find((entry) => entry.id === selectedDecorId);
  let stored = null;
  let catalogId = item && (item.catalogId || item.id);
  if (!item && selectedDecorId.startsWith('stored:')) {
    stored = S.storage.find((entry) => entry.id === selectedDecorId.slice(7));
    if (!stored) return;
    catalogId = stored.catalogId || stored.id;
  } else if (!item && selectedDecorId.startsWith('new:')) {
    catalogId = selectedDecorId.slice(4);
    if (!S.inventory.includes(catalogId)) return;
  }
  const catalogItem = shopItemById(catalogId);
  if (!catalogItem || !isWallMountedItem(catalogItem)) {
    toast('Select a wall clock or other wall item first');
    return;
  }
  const size = wallItemFootprint(catalogItem);
  // The cell is clamped onto the wall grid first, so a piece dropped at the
  // wall's edge locks flush against it (off the door on the back-left wall)
  // instead of being refused.
  const target = {
    side: cell.side === 'left' ? 'left' : 'right',
    col: clampWallColumn(cell.side === 'left' ? 'left' : 'right',
      Math.max(0, Math.min(WALL_COLS - size.w, cell.col)), size.w),
    row: Math.max(0, Math.min(WALL_ROWS - size.h, cell.row)),
  };
  if (wallCellOccupied(target, item && item.id, catalogItem)) {
    toast('That wall area is occupied or too close to the edge');
    return;
  }
  if (!item) {
    item = stored ? { ...stored } : {
      id: 'placed_' + catalogId,
      catalogId,
      sprite: 'decor',
      rotation: 0,
    };
    item.gx = 0;
    item.gy = 0;
    item.w = 1;
    item.h = 1;
    item.wallMounted = true;
    S.roomItems.push(item);
    if (stored) S.storage = S.storage.filter((entry) => entry.id !== stored.id);
  }
  item.wallMounted = true;
  item.wallSide = target.side;
  item.wallCol = target.col;
  item.wallRow = target.row;
  item.wallW = size.w;
  item.wallH = size.h;
  item.gx = 0;
  item.gy = 0;
  item.w = 1;
  item.h = 1;
  selectedDecorId = item.id;
  save();
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogId(item.catalogId || item.id), true);
  }
  renderDecorPanel();
  drawRoom();
  if (window.GameAudio) GameAudio.play('furniture-place');
  toast('Placed on the wall');
}

function placePetFromStorage(entry) {
  if (!entry || !PET_ANIMAL_IDS.includes(entry.catalogId)) return false;
  const storedId = entry.key.startsWith('stored:') ? entry.key.slice(7) : null;
  const storedItem = storedId ? S.storage.find((item) => item.id === storedId) : null;
  const size = furnitureFootprint(entry.catalogId);
  const candidate = storedItem
    ? { ...storedItem, w: Number.isFinite(storedItem.w) && storedItem.w > 0 ? storedItem.w : size.w,
      h: Number.isFinite(storedItem.h) && storedItem.h > 0 ? storedItem.h : size.h }
    : { id: 'placed_' + entry.catalogId, catalogId: entry.catalogId, sprite: 'decor', w: size.w, h: size.h, rotation: 0 };

  for (let gy = PET_EDGE_MARGIN; gy < GRID - PET_EDGE_MARGIN; gy++) {
    for (let gx = PET_EDGE_MARGIN; gx < GRID - PET_EDGE_MARGIN; gx++) {
      if (!canPlaceFurniture(candidate, gx, gy)) continue;
      placeSelectedFurniture(gx, gy);
      return true;
    }
  }
  toast('There is no free floor space for this pet.');
  return false;
}

function placeSelectedFurniture(gx, gy) {
  if (!selectedDecorId) { toast('Select a furniture piece first'); return; }
  const catalogItem = selectedCatalogItem();
  if (isWallMountedItem(catalogItem)) {
    toast('Wall-mounted items can only be placed on the wall grid');
    return;
  }
  const placed = getRoomItems();
  let item = placed.find((entry) => entry.id === selectedDecorId);
  const storedItem = selectedDecorId.startsWith('stored:')
    ? S.storage.find((entry) => entry.id === selectedDecorId.slice(7)) : null;
  // Whichever way the piece is being placed, its cell is clamped inside the
  // grid at its full footprint, so it locks flush to a border rather than
  // shrinking or sticking out of the room.
  const placementId = item ? (item.catalogId || item.id)
    : selectedDecorId.startsWith('new:') ? selectedDecorId.slice(4)
      : storedItem ? (storedItem.catalogId || storedItem.id) : null;
  if (placementId) {
    const currentRotation = item ? item.rotation || 0 : storedItem ? storedItem.rotation || 0 : 0;
    const size = bedGridSize(placementId) || furnitureFootprint(placementId, currentRotation);
    const cell = clampFloorCell(gx, gy, size.w, size.h);
    gx = cell.col;
    gy = cell.row;
  }
  if (!item && selectedDecorId.startsWith('stored:')) {
    if (!storedItem) return;
    item = { ...storedItem, gx, gy };
    if (!canPlaceFurniture(item, gx, gy)) { toast('That spot is occupied or outside the room'); return; }
    S.roomItems.push(item);
    S.storage = S.storage.filter((entry) => entry.id !== storedItem.id);
    selectedDecorId = item.id;
  } else if (!item && selectedDecorId.startsWith('new:')) {
    const id = selectedDecorId.slice(4);
    const newCatalogItem = shopItemById(id);
    if (!newCatalogItem || !S.inventory.includes(id) || !isPlaceableFurniture(newCatalogItem)) return;
    const size = furnitureFootprint(id);
    item = {
      id: 'placed_' + id,
      catalogId: id,
      sprite: 'decor',
      gx, gy,
      w: size.w,
      h: size.h,
      rotation: 0,
    };
    if (!canPlaceFurniture(item, gx, gy)) { toast('That spot is occupied or outside the room'); return; }
    S.roomItems.push(item);
    selectedDecorId = item.id;
  } else if (item) {
    if (!canPlaceFurniture(item, gx, gy, item.id)) { toast('That spot is occupied or outside the room'); return; }
    item.gx = gx;
    item.gy = gy;
  } else {
    return;
  }
  save();
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogId(item.catalogId || item.id), true);
  }
  renderDecorPanel();
  drawRoom();
  if (window.GameAudio) GameAudio.play('furniture-place');
  toast('Furniture placed');
}

function storeSelectedFurniture() {
  const index = getRoomItems().findIndex((entry) => entry.id === selectedDecorId);
  if (index < 0) return;
  const [item] = S.roomItems.splice(index, 1);
  const catalogItem = shopItemById(item.catalogId);
  // Every piece can always be taken back and placed again: make sure its
  // catalog entry is owned before it leaves the room, and keep the copy itself
  // in storage so extra copies bought in the shop are not lost.
  if (catalogItem && !S.inventory.includes(item.catalogId)) S.inventory.push(item.catalogId);
  if (!Array.isArray(S.storage)) S.storage = [];
  if (!S.storage.some((entry) => entry.id === item.id)) S.storage.push({ ...item });
  selectedDecorId = null;
  save();
  renderDecorPanel();
  drawRoom();
  if (window.GameAudio) GameAudio.play('furniture-remove');
  toast('Put in storage');
}

function rotateSelectedFurniture() {
  const item = getRoomItems().find((entry) => entry.id === selectedDecorId);
  if (!item || PET_ANIMAL_IDS.includes(item.catalogId || item.id)) return;
  if (isWallMountedItem(item) && !isWallClockItem(item)) {
    const catalog = shopItemById(item.catalogId || item.id);
    if (!(catalog && catalog.hasBack)) return;
    item.rotation = (item.rotation || 0) >= 2 ? 0 : 2;
    save();
    renderDecorPanel();
    drawRoom();
    if (window.GameAudio) GameAudio.play('furniture-rotate');
    toast('Furniture turned around');
    return;
  }
  if (isWallClockItem(item)) {
    item.rotation = item.rotation ? 0 : 1;
    save();
    renderDecorPanel();
    if (window.GameAudio) GameAudio.play('furniture-rotate');
    toast('Clock flipped left/right');
    return;
  }
  const rotation = ((item.rotation || 0) + 1) % 4;
  const catalogId = item.catalogId || item.id;
  const baseSize = bedGridSize(catalogId) || furnitureFootprint(catalogId);
  const size = rotatedFootprint(baseSize, rotation);
  // The footprint swaps across and deep, so the cell is clamped again straight
  // away: turning a piece at an edge cannot leave it sticking out of the room.
  const cell = clampFloorCell(item.gx, item.gy, size.w, size.h);
  const gx = cell.col;
  const gy = cell.row;
  const candidate = { ...item, gx, gy, rotation, w: size.w, h: size.h };
  if (!canPlaceFurniture(candidate, gx, gy, item.id)) {
    toast('There is not enough room to rotate this furniture here');
    return;
  }
  item.gx = gx;
  item.gy = gy;
  item.rotation = rotation;
  item.w = size.w;
  item.h = size.h;
  save();
  renderDecorPanel();
  drawRoom();
  if (window.GameAudio) GameAudio.play('furniture-rotate');
  toast('Furniture rotated 90°');
}

function drawWallGrid() {
  if (!SHOW_WALL_GRIDS) return;
  const metrics = wallGridMetrics();
  if (!(metrics.cellHeight > 0)) return;
  ctx.save();
  ctx.lineWidth = 1;
  ['left', 'right'].forEach((side) => {
    for (let column = 0; column < WALL_COLS; column++) {
      for (let row = 0; row < WALL_ROWS; row++) {
        const blocked = wallCellInDoorway({ side, col: column }, { w: 1, h: 1 });
        ctx.fillStyle = blocked ? 'rgba(190, 70, 70, 0.20)' : 'rgba(245, 239, 235, 0.05)';
        ctx.strokeStyle = blocked ? 'rgba(160, 55, 55, 0.55)' : 'rgba(114, 85, 143, 0.30)';
        const points = wallCellPoints(side, column, row, metrics);
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        ctx.lineTo(points[1].x, points[1].y);
        ctx.lineTo(points[2].x, points[2].y);
        ctx.lineTo(points[3].x, points[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  });
  const selected = getRoomItems().find((item) => item.id === selectedDecorId && isWallMountedItem(item));
  if (selected) {
    const size = wallItemFootprint(selected);
    const points = wallFootprintPoints(selected.wallSide, selected.wallCol, selected.wallRow, size.w, size.h, metrics);
    ctx.strokeStyle = '#E2A3B3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    ctx.lineTo(points[1].x, points[1].y);
    ctx.lineTo(points[2].x, points[2].y);
    ctx.lineTo(points[3].x, points[3].y);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawDecorGrid() {
  drawWallGrid();
  ctx.save();
  ctx.fillStyle = 'rgba(245, 239, 235, 0.16)';
  ctx.strokeStyle = 'rgba(43, 27, 61, 0.48)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < GRID; gx++) {
    for (let gy = 0; gy < GRID; gy++) {
      ctx.beginPath();
      ctx.moveTo(xAt(gx, gy), yAt(gx, gy));
      ctx.lineTo(xAt(gx + 1, gy), yAt(gx + 1, gy));
      ctx.lineTo(xAt(gx + 1, gy + 1), yAt(gx + 1, gy + 1));
      ctx.lineTo(xAt(gx, gy + 1), yAt(gx, gy + 1));
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(43, 27, 61, 0.48)';
  for (let gx = 0; gx <= GRID; gx++) {
    ctx.beginPath();
    ctx.moveTo(xAt(gx, 0), yAt(gx, 0));
    ctx.lineTo(xAt(gx, GRID), yAt(gx, GRID));
    ctx.stroke();
  }
  for (let gy = 0; gy <= GRID; gy++) {
    ctx.beginPath();
    ctx.moveTo(xAt(0, gy), yAt(0, gy));
    ctx.lineTo(xAt(GRID, gy), yAt(GRID, gy));
    ctx.stroke();
  }
  const selected = getRoomItems().find((item) => item.id === selectedDecorId);
  if (selected && !isWallMountedItem(selected)) {
    const footprint = furnitureFloorFootprint(selected);
    ctx.fillStyle = 'rgba(226, 163, 179, 0.26)';
    ctx.strokeStyle = 'rgba(226, 163, 179, 0.9)';
    ctx.lineWidth = 1.5;
    for (let gx = Math.floor(footprint.gx); gx < footprint.gx + footprint.w; gx++) {
      const cellStartX = Math.max(gx, footprint.gx);
      const cellEndX = Math.min(gx + 1, footprint.gx + footprint.w);
      for (let gy = Math.floor(footprint.gy); gy < footprint.gy + footprint.h; gy++) {
        const cellStartY = Math.max(gy, footprint.gy);
        const cellEndY = Math.min(gy + 1, footprint.gy + footprint.h);
        ctx.beginPath();
        ctx.moveTo(xAt(cellStartX, cellStartY), yAt(cellStartX, cellStartY));
        ctx.lineTo(xAt(cellEndX, cellStartY), yAt(cellEndX, cellStartY));
        ctx.lineTo(xAt(cellEndX, cellEndY), yAt(cellEndX, cellEndY));
        ctx.lineTo(xAt(cellStartX, cellEndY), yAt(cellStartX, cellEndY));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#E2A3B3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(xAt(footprint.gx, footprint.gy), yAt(footprint.gx, footprint.gy));
    ctx.lineTo(xAt(footprint.gx + footprint.w, footprint.gy), yAt(footprint.gx + footprint.w, footprint.gy));
    ctx.lineTo(xAt(footprint.gx + footprint.w, footprint.gy + footprint.h), yAt(footprint.gx + footprint.w, footprint.gy + footprint.h));
    ctx.lineTo(xAt(footprint.gx, footprint.gy + footprint.h), yAt(footprint.gx, footprint.gy + footprint.h));
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function grantCleaningStepReward(energyLevel, stepIndex, stepCount, source) {
  return grantCleaningRewardFraction(energyLevel, 1, stepCount, source);
}

function grantCleaningStepRewards(energyLevel, stepCount, stepsAwarded, source) {
  return grantCleaningRewardFraction(energyLevel, stepsAwarded, stepCount, source);
}

function setTaskCategory(category) {
  const petsHidden = !!(S && S.petSetup && S.petSetup.noPets);
  $('#pets-task-category').classList.toggle('hidden', petsHidden);
  if (petsHidden && category === 'pets') category = 'personal';
  if (!['personal', 'cleaning', 'pets', 'friends'].includes(category)) category = 'personal';
  activeTaskCategory = category;
  const cleaning = category === 'cleaning';
  const pets = category === 'pets';
  const friends = category === 'friends';
  const personal = !cleaning && !pets && !friends;
  $('#task-status-controls').classList.toggle('hidden', !personal);
  $('#personal-task-category').classList.toggle('on', personal);
  $('#personal-task-category').setAttribute('aria-pressed', personal ? 'true' : 'false');
  $('#cleaning-task-category').classList.toggle('on', cleaning);
  $('#cleaning-task-category').setAttribute('aria-pressed', cleaning ? 'true' : 'false');
  $('#pets-task-category').classList.toggle('on', pets);
  $('#pets-task-category').setAttribute('aria-pressed', pets ? 'true' : 'false');
  $('#friends-task-category').classList.toggle('on', friends);
  $('#friends-task-category').setAttribute('aria-pressed', friends ? 'true' : 'false');
  $('#personal-task-view').classList.toggle('hidden', !personal);
  $('#cleaning-task-view').classList.toggle('hidden', !cleaning);
  $('#pets-task-view').classList.toggle('hidden', !pets);
  $('#friends-task-view').classList.toggle('hidden', !friends);
  $('#addtask').classList.toggle('hidden', !personal);
  if (cleaning) {
    if (S && S.cleaningSetup && S.cleaningSetup.complete) window.cleaningTasks.render();
    else window.cleaningTasks.open(false);
  } else if (pets) {
    if (S && S.petSetup && S.petSetup.complete) window.petTasks.render();
    else window.petTasks.open(false);
  } else if (friends) {
    window.friendTasks.render();
  } else {
    renderTasks();
  }
}

function initTasks() {
  $('#roomtab').onclick = () => showScreen('room');
  $('#tasktab').onclick = () => { showScreen('tasks'); setTaskCategory(activeTaskCategory); };
  $('#personal-task-category').onclick = () => setTaskCategory('personal');
  $('#cleaning-task-category').onclick = () => setTaskCategory('cleaning');
  $('#pets-task-category').onclick = () => setTaskCategory('pets');
  $('#friends-task-category').onclick = () => setTaskCategory('friends');
  window.cleaningTasks.init({
    getState: () => S,
    save,
    toast,
    getAsset: (id) => ASSETS[id],
    rewardStep: grantCleaningStepReward,
    rewardSteps: (energyLevel, stepCount, stepsAwarded, source, task) => {
      const scale = task ? lockPayoutScale(task) : 1;
      return grantCleaningRewardFraction(energyLevel, stepsAwarded, stepCount, source, scale);
    },
    revokeSteps: revokeCleaningStepRewards,
    rewardAmounts: taskRewardAmounts,
    rewardTaskComplete: (energyLevel, task) => {
      const subject = task || { energyLevel, goalCategory: 'tidy' };
      const scale = lockPayoutScale(subject);
      const snapshot = grantCleaningCompletionReward(energyLevel, scale);
      noteFullTaskCompletion(subject, resolvedGoalCategory(subject, 'cleaning'), snapshot);
      return snapshot;
    },
    revokeTaskReward: revokeTaskRewards,
    canProgressTask,
  });
  window.petTasks.init({
    getState: () => S,
    save,
    toast,
    canProgressTask,
    recordTaskStreak,
    updateUI,
    rewardTask: (energyLevel, source, task) => {
      const subject = task || { energyLevel, goalCategory: 'heart' };
      const scale = lockPayoutScale(subject);
      const reward = grantTaskReward(energyLevel, undefined, true, scale);
      noteFullTaskCompletion(subject, resolvedGoalCategory(subject, 'pets'), reward);
      animateTaskRewardCoins(source, reward.coins);
      return reward;
    },
    revokeTaskReward: revokeTaskRewards,
    onNoPets: () => setTaskCategory('personal'),
  });
  window.friendTasks.init({ getState: () => S, save, toast, grantPlayerXP, updateUI });
  $('#addtask').onclick = () => {
    $('#folderform').classList.add('hidden');
    fillFolderSelects();
    $('#taskform').classList.toggle('hidden');
    if (!$('#taskform').classList.contains('hidden')) $('#tasktitle').focus();
  };
  $('#taskcancel').onclick = () => $('#taskform').classList.add('hidden');
  $('#addfolder').onclick = () => {
    $('#taskform').classList.add('hidden');
    $('#folderform').classList.toggle('hidden');
    if (!$('#folderform').classList.contains('hidden')) $('#foldername').focus();
  };
  $('#foldercancel').onclick = () => $('#folderform').classList.add('hidden');
  $('#folder-add-pet').onclick = () => {
    $('#folderform').classList.add('hidden');
    const hadNoPets = !!(S && S.petSetup && S.petSetup.noPets);
    if (hadNoPets) {
      S.petSetup.noPets = false;
      S.petSetup.complete = false;
      save();
    }
    setTaskCategory('pets');
    if (!hadNoPets && S && S.petSetup && S.petSetup.complete) window.petTasks.open(true);
  };
  $('#taskrepeat').onchange = () => $('#repeatoptions').classList.toggle('hidden', !$('#taskrepeat').checked);
  $('#folderfilter').onchange = renderTasks;
  $('#taskstatusfilter').onchange = renderTasks;
  $('#taskenergyfilter').onchange = renderTasks;

  $('#folderform').onsubmit = (e) => {
    e.preventDefault();
    const name = $('#foldername').value.trim();
    if (!name) return;
    if (S.taskFolders.some((folder) => folder.toLowerCase() === name.toLowerCase())) {
      toast('That folder already exists');
      return;
    }
    S.taskFolders.push(name);
    $('#foldername').value = '';
    $('#folderform').classList.add('hidden');
    fillFolderSelects();
    $('#folderfilter').value = name;
    save();
    renderTasks();
  };

  $('#taskform').onsubmit = (e) => {
    e.preventDefault();
    const title = $('#tasktitle').value.trim();
    if (!title) return;
    const energyLevel = taskEnergyTag($('#taskenergy').value);
    const folder = $('#taskfolder').value || S.taskFolders[0] || 'General';
    const repeating = $('#taskrepeat').checked;
    const count = Math.max(1, Math.min(365, Number($('#repeatvalue').value) || 1));
    const unitMs = { hour: 3600000, day: 86400000, week: 604800000 }[$('#repeatunit').value];
    const repeatMs = repeating ? clampRepeatMs(count * unitMs) : 0;
    const repeatLabel = repeating
      ? (count * unitMs < LIFE_BALANCE.minRepeatMs
        ? 'Every 4 hours'
        : 'Every ' + count + ' ' + $('#repeatunit').value + (count === 1 ? '' : 's'))
      : '';
    const subtasks = $('#tasksubtasks').value.split('\n').map((text) => text.trim()).filter(Boolean)
      .map((text) => ({ id: 'step_' + Math.random().toString(36).slice(2), title: text, completed: false, rewarded: false, rewardSnapshot: null }));
    S.tasks.unshift({
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      title, energyLevel, folder, repeatMs, repeatLabel, completed: false, nextAt: 0, progressPercent: 0,
      createdAt: Date.now(),
      completionRewarded: false, completionRewardSnapshot: null, subtasks,
    });
    $('#taskform').reset();
    $('#repeatoptions').classList.add('hidden');
    $('#taskform').classList.add('hidden');
    fillFolderSelects();
    save();
    renderTasks();
    toast('Task added');
  };
}

function fillFolderSelects() {
  const filter = $('#folderfilter');
  const selected = filter.value || '*';
  filter.innerHTML = '';
  const all = document.createElement('option');
  all.value = '*';
  all.textContent = 'All folders';
  filter.appendChild(all);
  S.taskFolders.forEach((folder) => {
    const option = document.createElement('option');
    option.value = folder;
    option.textContent = folder;
    filter.appendChild(option);
  });
  filter.value = S.taskFolders.includes(selected) || selected === '*' ? selected : '*';

  const select = $('#taskfolder');
  const previous = select.value;
  select.innerHTML = '';
  S.taskFolders.forEach((folder) => {
    const option = document.createElement('option');
    option.value = folder;
    option.textContent = folder;
    select.appendChild(option);
  });
  select.value = S.taskFolders.includes(previous) ? previous : (S.taskFolders[0] || 'General');
}

function taskIsDone(task, now) {
  now = now || Date.now();
  if (!task.completed) return false;
  return !task.repeatMs || now < (task.nextAt || 0);
}

function taskEnergyIndicator(level) {
  const energy = taskEnergyRank(level);
  const name = energyLevelLabel(level);
  const indicator = document.createElement('span');
  indicator.className = 'cleaning-energy cleaning-energy-' + energy;
  indicator.textContent = Array(energy).fill('⚡').join('');
  indicator.setAttribute('role', 'img');
  indicator.setAttribute('aria-label', name + ' energy');
  return indicator;
}

function taskStepCountForProgress(percent, stepCount) {
  const value = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  if (value >= 100) return stepCount;
  return Math.min(Math.max(0, stepCount - 1), Math.round(value * stepCount / 100));
}

function taskProgressPercent(task, done) {
  const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
  if (subtasks.length) {
    return Math.round(subtasks.filter((step) => step.completed).length / subtasks.length * 100);
  }
  if (done) return 100;
  return Number.isFinite(task.progressPercent)
    ? Math.max(0, Math.min(100, Math.round(task.progressPercent))) : 0;
}

function makeTaskProgressControl(task, value, disabled, onChange, className) {
  const wrapper = document.createElement('div');
  wrapper.className = 'completion-progress ' + className;
  const header = document.createElement('div');
  header.className = 'completion-progress-header';
  const label = document.createElement('span');
  label.textContent = 'Progress';
  const output = document.createElement('output');
  output.textContent = value + '%';
  header.append(label, output);
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'completion-progress-range';
  slider.min = '0';
  slider.max = '100';
  slider.step = '1';
  slider.value = String(value);
  slider.disabled = false;
  slider.setAttribute('aria-label', 'Progress for ' + task.title);
  const updatePreview = () => {
    const percent = Number(slider.value);
    const steps = Array.isArray(task.subtasks) ? task.subtasks.length : 0;
    const preview = steps ? Math.round(taskStepCountForProgress(percent, steps) / steps * 100) : percent;
    output.textContent = preview + '%';
    slider.style.setProperty('--task-progress', preview + '%');
    slider.setAttribute('aria-valuetext', preview + '% complete');
  };
  slider.addEventListener('input', updatePreview);
  slider.addEventListener('change', () => onChange(Number(slider.value), slider));
  updatePreview();
  wrapper.append(header, slider);
  return wrapper;
}

function resetExpiredTaskCycles() {
  if (!S) return false;
  const now = Date.now();
  let changed = false;
  S.tasks.forEach((task) => {
    if (!task || !task.repeatMs || !task.completed || !task.nextAt || task.nextAt > now) return;
    task.completed = false;
    task.delegated = false;
    task.nextAt = 0;
    task.progressPercent = 0;
    task.completionRewarded = false;
    task.completionRewardSnapshot = null;
    (task.subtasks || []).forEach((step) => {
      step.completed = false;
      step.rewarded = false;
      step.rewardSnapshot = null;
    });
    changed = true;
    releasePayoutScale(task);
    task.goalCredit = false;
  });
  if (changed) save();
  return changed;
}

function setPersonalTaskProgress(taskId, value, source) {
  const task = S && S.tasks.find((item) => item.id === taskId);
  if (!task) return;
  const percent = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const currentProgress = taskProgressPercent(task, taskIsDone(task));
  if (percent > currentProgress && !canProgressTask(task.energyLevel || 1)) {
    renderTasks();
    return;
  }
  const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
  const rewardsToRevoke = { coins: 0, energy: 0, xp: 0, multiplierCoins: 0 };
  task.completed = false;
  task.delegated = false;
  task.nextAt = 0;
  if (subtasks.length) {
    const targetCount = taskStepCountForProgress(percent, subtasks.length);
    let completedCount = subtasks.filter((step) => step.completed).length;
    const newlyCompleted = [];
    if (targetCount < completedCount) {
      for (let index = subtasks.length - 1; index >= 0 && completedCount > targetCount; index--) {
        const step = subtasks[index];
        if (!step.completed) continue;
        if (step.rewarded) addRewardAmounts(rewardsToRevoke, personalSubtaskRewardSnapshot(task, step, index));
        step.completed = false;
        step.rewarded = false;
        step.rewardSnapshot = null;
        completedCount--;
      }
    } else {
      for (let index = 0; index < subtasks.length && completedCount < targetCount; index++) {
        if (subtasks[index].completed) continue;
        subtasks[index].completed = true;
        newlyCompleted.push({ step: subtasks[index], index });
        completedCount++;
      }
    }
    if (targetCount < subtasks.length && task.completionRewarded) {
      addRewardAmounts(rewardsToRevoke, personalCompletionRewardSnapshot(task));
      task.completionRewarded = false;
      task.completionRewardSnapshot = null;
      task.goalCredit = false;
    }
    task.progressPercent = Math.round(completedCount / subtasks.length * 100);
    if (rewardsToRevoke.coins || rewardsToRevoke.energy || rewardsToRevoke.xp || rewardsToRevoke.multiplierCoins || rewardsToRevoke.goalCounted) {
      revokeTaskRewards(rewardsToRevoke);
    }
    releasePayoutIfIdle(task);
    const scale = lockPayoutScale(task);
    let coinsEarned = 0;
    subtasks.forEach((step, index) => {
      if (!step.completed || step.rewarded) return;
      const coinShare = taskSubtaskCoinReward(task, index);
      step.rewarded = true;
      step.rewardSnapshot = grantTaskReward(task.energyLevel || 1, coinShare, false, scale);
      coinsEarned += step.rewardSnapshot.coins;
    });
    if (coinsEarned) animateTaskRewardCoins(source, coinsEarned);
    if (newlyCompleted.length) recordTaskStreak();
    if (completedCount === subtasks.length) {
      completeTask(taskId, source);
      return;
    }
  } else {
    task.progressPercent = percent;
    if (percent < 100 && task.completionRewarded) {
      revokeTaskRewards(personalCompletionRewardSnapshot(task));
      task.completionRewarded = false;
      task.completionRewardSnapshot = null;
      task.goalCredit = false;
    }
    releasePayoutIfIdle(task);
    if (percent >= 100) {
      completeTask(taskId, source);
      return;
    }
  }
  if (window.GameAudio && percent !== currentProgress) {
    if (percent < currentProgress) GameAudio.play('cancel', { volume: 0.7 });
    else GameAudio.playTask(task.title);
  }
  save();
  renderTasks();
}

function renderTasks() {
  if (!S) return;
  resetExpiredTaskCycles();
  if (activeTaskCategory === 'cleaning') {
    window.cleaningTasks.render();
    return;
  }
  if (activeTaskCategory === 'pets') {
    window.petTasks.render();
    return;
  }
  if (!$('#tasklist')) return;
  const list = $('#tasklist');
  list.innerHTML = '';
  const folder = $('#folderfilter').value || '*';
  const status = $('#taskstatusfilter').value || '*';
  const energyFilter = $('#taskenergyfilter').value || '*';
  const now = Date.now();
  const tasks = S.tasks.filter((task) => {
    const done = taskIsDone(task, now);
    return (folder === '*' || task.folder === folder) &&
      (energyFilter === '*' || taskEnergyTag(task.energyLevel) === energyFilter) &&
      (status === '*' || (status === 'completed') === done);
  });
  tasks.sort((a, b) => comparePlanTasks('personal:' + a.id, taskIsDone(a, now), 'personal:' + b.id, taskIsDone(b, now)));
  if (!tasks.length) {
    const empty = document.createElement('div');
    empty.className = 'task-empty';
    empty.textContent = S.tasks.length
      ? 'No tasks match these filters. Try another folder, status or energy level.'
      : 'No tasks here yet. Add one small thing to get started.';
    list.appendChild(empty);
    return;
  }
  tasks.forEach((task) => {
    const done = taskIsDone(task, now);
    const card = document.createElement('article');
    card.dataset.taskId = task.id;
    card.className = 'task-card' + (done ? ' completed' : '');
    const heading = document.createElement('div');
    heading.className = 'task-row';
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = done;
    check.disabled = false;
    check.setAttribute('aria-label', 'Complete ' + task.title);
    check.onchange = () => {
      if (check.checked) completeTask(task.id, check);
      else setPersonalTaskProgress(task.id, 0, check);
    }; 
    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;
    heading.append(check, title);
    heading.appendChild(taskEnergyIndicator(task.energyLevel));
    if (isEnergyPlanned('personal:' + task.id)) {
      heading.appendChild(makeTodayPlanTag());
      card.classList.add('on-today-plan');
    }
    const delegate = makeTaskActionButton('Delegate task', '', () => delegateTask(task.id), true);
    delegate.disabled = done;
    heading.appendChild(delegate);
    card.appendChild(heading);

    const meta = document.createElement('div');
    meta.className = 'task-meta';
    const subtaskCount = Array.isArray(task.subtasks) ? task.subtasks.length : 0;
    const rewardText = done && task.delegated
      ? 'Delegated · no rewards' : 'Reward: ' + taskRewardSummary(task.energyLevel || 1, subtaskCount);
    meta.textContent = (task.folder || 'General') + ' · ' + rewardText +
      (task.repeatMs ? ' · ' + (task.repeatLabel || 'Recurring') : '');
    card.appendChild(meta);
    const energyLabel = document.createElement('label');
    energyLabel.className = 'task-goal-picker';
    energyLabel.append('Energy');
    const energySelect = document.createElement('select');
    energySelect.setAttribute('aria-label', 'Energy tag');
    [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']].forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      energySelect.appendChild(option);
    });
    energySelect.value = taskEnergyTag(task.energyLevel);
    energySelect.addEventListener('change', () => {
      task.energyLevel = taskEnergyTag(energySelect.value);
      save();
      renderTasks();
    });
    energyLabel.appendChild(energySelect);
    card.appendChild(energyLabel);
    card.appendChild(makeTaskProgressControl(task, taskProgressPercent(task, done), done,
      (value, slider) => setPersonalTaskProgress(task.id, value, slider), 'task-progress'));
    if (done && task.repeatMs && task.nextAt) {
      const remaining = Math.max(0, task.nextAt - now);
      const mins = Math.ceil(remaining / 60000);
      const dueText = mins < 60 ? mins + ' min' : mins < 1440 ? Math.ceil(mins / 60) + ' hr' : Math.ceil(mins / 1440) + ' days';
      const next = document.createElement('p');
      next.className = 'task-next';
      next.textContent = 'Next task in ' + dueText;
      card.appendChild(next);
    }

    if (task.subtasks && task.subtasks.length) {
      const steps = document.createElement('div');
      steps.className = 'subtasks';
      task.subtasks.forEach((subtask, index) => {
        const row = document.createElement('label');
        row.className = 'subtask-row';
        const subcheck = document.createElement('input');
        subcheck.type = 'checkbox';
        subcheck.checked = !!subtask.completed;
        subcheck.disabled = done || !!subtask.completed;
        subcheck.onchange = () => completeSubtask(task.id, subtask.id, subcheck);
        const text = document.createElement('span');
        text.textContent = subtask.title + (taskEnergyRank(task.energyLevel) === 2
          ? ' · +' + taskSubtaskCoinReward(task, index) + ' coins' : '');
        row.append(subcheck, text);
        steps.appendChild(row);
      });
      card.appendChild(steps);
    }

    const addStep = document.createElement('form');
    addStep.className = 'add-subtask';
    const stepInput = document.createElement('input');
    stepInput.type = 'text';
    stepInput.maxLength = 80;
    stepInput.placeholder = 'Add a subtask';
    stepInput.setAttribute('aria-label', 'New subtask');
    const subtasksLocked = (task.subtasks || []).some((step) => step.completed);
    stepInput.disabled = done || subtasksLocked;
    const stepButton = document.createElement('button');
    stepButton.type = 'submit';
    stepButton.textContent = '+ Step';
    stepButton.disabled = done || subtasksLocked;
    addStep.append(stepInput, stepButton);
    addStep.onsubmit = (e) => {
      e.preventDefault();
      const text = stepInput.value.trim();
      if (!text) return;
      if ((task.subtasks || []).some((step) => step.completed)) {
        toast('Finish adding subtasks before checking them off');
        return;
      }
      if (!Array.isArray(task.subtasks)) task.subtasks = [];
      task.subtasks.push({ id: 'step_' + Math.random().toString(36).slice(2), title: text, completed: false, rewarded: false, rewardSnapshot: null });
      save();
      renderTasks();
    };
    card.appendChild(addStep);
    card.appendChild(makePlanToggle('personal:' + task.id));
    list.appendChild(card);
  });
}

function refreshTaskTimers() {
  if (!S) return;
  if (currentScreen === 'tasks' && activeTaskCategory === 'friends') {
    window.friendTasks.refresh();
    return;
  }
  if (currentScreen === 'tasks' && activeTaskCategory === 'pets') {
    window.petTasks.refresh();
    return;
  }
  if (resetExpiredTaskCycles()) {
    if (currentScreen === 'tasks' && activeTaskCategory === 'personal') renderTasks();
    return;
  }
  const now = Date.now();
  document.querySelectorAll('.task-card[data-task-id]').forEach((card) => {
    const task = S.tasks.find((item) => item.id === card.dataset.taskId);
    if (!task || !task.repeatMs) return;
    const done = taskIsDone(task, now);
    card.classList.toggle('completed', done);
    const check = card.querySelector('.task-row input');
    check.checked = done;
    check.disabled = false;
    let next = card.querySelector('.task-next');
    if (done && task.nextAt) {
      if (!next) {
        next = document.createElement('p');
        next.className = 'task-next';
        card.insertBefore(next, card.querySelector('.subtasks, .add-subtask'));
      }
      const mins = Math.ceil(Math.max(0, task.nextAt - now) / 60000);
      const dueText = mins < 60 ? mins + ' min' : mins < 1440 ? Math.ceil(mins / 60) + ' hr' : Math.ceil(mins / 1440) + ' days';
      next.textContent = 'Next task in ' + dueText;
    } else if (next) {
      next.remove();
    }
    const steps = task.subtasks || [];
    card.querySelectorAll('.subtask-row input').forEach((input, index) => {
      input.checked = !!(steps[index] && steps[index].completed);
      input.disabled = done || !!(steps[index] && steps[index].completed);
    });
    const addStep = card.querySelector('.add-subtask');
    if (addStep) addStep.querySelectorAll('input, button').forEach((input) => { input.disabled = done; });
  });
}

function playCoinCollectSound(delayMs) {
  if (window.GameAudio) GameAudio.play('coins', { delay: delayMs || 0 });
}

function playShopPurchaseSound() {
  if (window.GameAudio) GameAudio.play('shop-coins');
}

function playMenuButtonSound() {
  if (window.GameAudio) GameAudio.play('click');
}

function playLevelUpSound() {
  if (window.GameAudio) GameAudio.play('levelup', { musical: true });
}

function animateTaskRewardCoins(source, coinAmount) {
  if (!source || !source.getBoundingClientRect) return;
  const wallet = document.querySelector('.walletbox');
  if (!wallet) return;
  const coinCount = Math.max(0, Math.floor(Number(coinAmount) || 0));
  if (!coinCount) return;

  const sourceRect = source.getBoundingClientRect();
  const walletRect = wallet.getBoundingClientRect();
  const startX = sourceRect.left + sourceRect.width / 2;
  const startY = sourceRect.top + sourceRect.height / 2;
  const targetX = walletRect.left + walletRect.width / 2;
  const targetY = walletRect.top + walletRect.height / 2;
  const flightDuration = 680;
  const totalStagger = Math.min(240, Math.max(0, coinCount - 1) * 8);
  const stagger = coinCount > 1 ? totalStagger / (coinCount - 1) : 0;
  playCoinCollectSound(flightDuration - 30);

  for (let index = 0; index < coinCount; index++) {
    const column = index % 7;
    const row = Math.floor(index / 7);
    const offsetX = (column - 3) * 5;
    const offsetY = (row % 2 ? 8 : -8) + (row % 3) * 3;
    const coin = document.createElement('span');
    const deltaX = targetX - startX - offsetX;
    const deltaY = targetY - startY - offsetY;
    coin.className = 'coin-flight';
    coin.textContent = '¢';
    coin.style.left = startX + offsetX + 'px';
    coin.style.top = startY + offsetY + 'px';
    coin.style.setProperty('--coin-dx', deltaX + 'px');
    coin.style.setProperty('--coin-dy', deltaY + 'px');
    coin.style.setProperty('--coin-mid-x', deltaX * 0.24 + 'px');
    coin.style.setProperty('--coin-mid-y', (deltaY * 0.24 - 24) + 'px');
    coin.style.setProperty('--coin-delay', index * stagger + 'ms');
    coin.style.fontSize = (coinCount > 20 ? 14 : 18) + 'px';
    coin.addEventListener('animationend', () => coin.remove(), { once: true });
    document.body.appendChild(coin);
    setTimeout(() => coin.remove(), flightDuration + index * stagger + 120);
  }
}

function makeTaskActionButton(label, symbol, onClick, personIcon) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cleaning-task-action';
  button.setAttribute('aria-label', label);
  button.title = label;
  if (personIcon) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const head = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    head.setAttribute('cx', '12'); head.setAttribute('cy', '7.5'); head.setAttribute('r', '3.2');
    const body = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    body.setAttribute('d', 'M4.5 21v-2.2c0-3.4 3.1-6 7.5-6s7.5 2.6 7.5 6V21');
    svg.append(head, body);
    button.appendChild(svg);
  } else {
    button.textContent = symbol;
  }
  button.addEventListener('click', onClick);
  return button;
}

function confirmTaskAction(message, confirmText, onConfirm) {
  const backdrop = document.createElement('div');
  backdrop.className = 'cleaning-confirm-backdrop';
  const dialog = document.createElement('section');
  dialog.className = 'cleaning-confirm-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  const text = document.createElement('p');
  text.textContent = message;
  const actions = document.createElement('div');
  actions.className = 'cleaning-confirm-actions';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = 'Cancel';
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.className = 'primary';
  confirm.textContent = confirmText;
  const close = () => {
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  };
  const onKeyDown = (event) => { if (event.key === 'Escape') close(); };
  cancel.addEventListener('click', close);
  confirm.addEventListener('click', () => { close(); onConfirm(); });
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });
  document.addEventListener('keydown', onKeyDown);
  actions.append(cancel, confirm);
  dialog.append(text, actions);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  cancel.focus();
}

function delegateTask(id) {
  const task = S && S.tasks.find((item) => item.id === id);
  if (!task || taskIsDone(task) || !canProgressTask(task.energyLevel || 1)) return;
  confirmTaskAction('Are you sure you wish to delegate task to someone else?', 'Confirm', () => {
    (task.subtasks || []).forEach((step) => {
      step.completed = true;
      if (!step.rewarded) {
        step.rewardSnapshot = { coins: 0, energy: 0, xp: 0, multiplierCoins: 0 };
        step.rewarded = true;
      }
    });
    task.completed = true;
    task.progressPercent = 100;
    task.nextAt = task.repeatMs ? nextRepeatAt(task.repeatMs) : 0;
    task.completionRewarded = true;
    task.completionRewardSnapshot = { coins: 0, energy: 0, xp: 0, multiplierCoins: 0 };
    task.delegated = true;
    save();
    updateUI();
    renderTasks();
    toast('Task delegated without rewards');
  });
}

function completeTask(id, checkbox, silent) {
  const task = S.tasks.find((item) => item.id === id);
  if (!task || taskIsDone(task)) return;
  const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
  if (subtasks.some((step) => !step.completed)) {
    if (checkbox) checkbox.checked = false;
    toast('Complete all subtasks to finish this task');
    return;
  }
  if (!canProgressTask(task.energyLevel || 1)) {
    if (checkbox) checkbox.checked = false;
    return;
  }
  task.completed = true;
  task.delegated = false;
  task.progressPercent = 100;
  if (task.repeatMs) task.nextAt = nextRepeatAt(task.repeatMs);
  const scale = lockPayoutScale(task);
  const reward = task.completionRewarded
    ? { coins: 0, energy: 0, xp: 0, multiplierCoins: 0, coinAwards: [] }
    : grantTaskReward(task.energyLevel || 1, subtasks.length ? 0 : undefined, true, scale);
  if (!task.completionRewarded) noteFullTaskCompletion(task, categoryForPersonalTask(task), reward);
  task.completionRewarded = true;
  task.completionRewardSnapshot = reward;
  recordTaskStreak();
  save();
  updateUI();
  animateTaskRewardCoins(checkbox, reward.coins);
  if (!silent && window.GameAudio) GameAudio.playTask(task.title);
  renderTasks();
}

function completeSubtask(taskId, subtaskId, checkbox) {
  const task = S.tasks.find((item) => item.id === taskId);
  const subtaskIndex = task && (task.subtasks || []).findIndex((item) => item.id === subtaskId);
  const step = task && subtaskIndex >= 0 ? task.subtasks[subtaskIndex] : null;
  if (!task || !step || taskIsDone(task) || step.completed) return;
  if (!canProgressTask(task.energyLevel || 1)) {
    if (checkbox) checkbox.checked = false;
    return;
  }
  step.completed = true;
  noteRealTaskTick();
  const subtasks = task.subtasks || [];
  task.progressPercent = Math.round(subtasks.filter((item) => item.completed).length / subtasks.length * 100);
  if (!step.rewarded) {
    const scale = lockPayoutScale(task);
    const coinShare = taskSubtaskCoinReward(task, subtaskIndex);
    step.rewardSnapshot = grantTaskReward(task.energyLevel || 1, coinShare, false, scale);
    step.rewarded = true;
    animateTaskRewardCoins(checkbox, step.rewardSnapshot.coins);
  }
  if (subtasks.every((item) => item.completed)) {
    task.progressPercent = 100;
    if (window.GameAudio) GameAudio.playTask(task.title);
    completeTask(taskId, checkbox, true);
    return;
  }
  recordTaskStreak();
  save();
  updateUI();
  renderTasks();
  if (window.GameAudio) GameAudio.playTask(task.title);
}

function initShop() {
  // The shop key opens the street rather than a shelf: the shops drawn on the
  // town map are the way into the shop now.
  $('#shoptab').onclick = () => openTownMap();
  document.querySelectorAll('.shop-category').forEach((button) => {
    button.onclick = () => {
      shopCategory = button.dataset.shopCategory;
      renderShop();
    };
  });
  document.querySelectorAll('.clothing-subcat').forEach((button) => {
    button.onclick = () => {
      clothingSubcategory = button.dataset.clothingSubcategory;
      renderShop();
    };
  });
  initVariantPicker();
}

/* ---------------- the town map and the shops on it ----------------
   The shop key opens the street rather than a shelf. Four paintings of the same
   town cover the parts of the day, and each has one shop lit up when the player
   picks it; the shop's sign comes up over the street with its Enter key, and the
   room inside is drawn over the map, a little smaller than the screen, with the
   day's twelve pieces on its shelf. Tapping the street outside the sign, or the
   map outside the room, steps back out of what is open.
   Every one of these pictures is drawn whole, so they are plain images rather
   than cut sprites, and the ones not on show are let go again. */

// Where each shop sits on the painting, in fractions of the 848 x 1264 street.
const TOWN_MAP_SPOTS = {
  pet: { left: 0.010, top: 0.020, width: 0.440, height: 0.300 },
  'formal-dress': { left: 0.550, top: 0.010, width: 0.440, height: 0.290 },
  'casual-boutique': { left: 0.010, top: 0.400, width: 0.420, height: 0.240 },
  'shoes-accessories': { left: 0.550, top: 0.380, width: 0.440, height: 0.250 },
  furniture: { left: 0.000, top: 0.640, width: 0.460, height: 0.340 },
  'hair-makeup': { left: 0.550, top: 0.640, width: 0.440, height: 0.340 },
};

// What each shop sells, besides the dresses, which are placed one by one below.
// A dress is not in both clothing shops: the art decides, and an unplaced dress
// stays off both shelves.
const TOWN_MAP_SHOP_KINDS = {
  'casual-boutique': ['tops', 'bottoms', 'outerwear'],
  'shoes-accessories': ['shoes', 'accessories', 'tights'],
  'formal-dress': [],
  'hair-makeup': ['hair', 'makeup'],
  furniture: ['furniture'],
  pet: ['pets'],
};

// Floor-length gowns and evening looks stay in the formal shop. Shorter day
// dresses, and the overalls that are filed as a dress, go to the casual boutique.
// Prices and level locks are the ones already on each piece.
const TOWN_SHOP_ASSIGNMENTS = {
  'cloth-cream-dress': 'formal-dress',
  'cloth-vintage-ruffle-dress': 'formal-dress',
  'cloth-hydrangea-ballgown': 'formal-dress',
  'cloth-peony-ballgown': 'formal-dress',
  'cloth-eighties-prom-dress': 'formal-dress',
  'cloth-nineties-slip-dress': 'formal-dress',
  'cloth-2010s-party-dress': 'formal-dress',
  'cloth-seventies-disco-outfit': 'formal-dress',
  'cloth-butterfly-garden-gown': 'formal-dress',
  'cloth-dragonfly-pond-gown': 'formal-dress',
  'cloth-iridescent-beetle-gown': 'formal-dress',
  'cloth-spiderweb-gown': 'formal-dress',
  'cloth-red-cape-costume': 'formal-dress',
  'cloth-sparkling-blue-ballgown': 'formal-dress',
  'cloth-mermaid-lagoon-gown': 'formal-dress',
  'cloth-golden-rose-ballgown': 'formal-dress',
  'cloth-renaissance-rose-gown': 'formal-dress',
  'cloth-polynesian-island-outfit': 'formal-dress',
  'cloth-chinese-silk-outfit': 'formal-dress',
  'cloth-japanese-kimono-outfit': 'formal-dress',
  'cloth-african-print-outfit': 'formal-dress',
  'cloth-sci-fi-space-outfit': 'formal-dress',
  'cloth-romantic-ruffle-dress': 'formal-dress',
  'cloth-historical-court-gown': 'formal-dress',
  'cloth-ombre-dress': 'formal-dress',
  'amethyst-dress': 'formal-dress',
  'cloth-purple-dress': 'casual-boutique',
  'cloth-y2k-party-dress': 'casual-boutique',
  'cloth-ladybug-picnic-dress': 'casual-boutique',
  'cloth-parisian-chic-outfit': 'casual-boutique',
  'cloth-detective-trench-outfit': 'casual-boutique',
  'card6-butterfly-dress': 'casual-boutique',
  'card4-pumpkin-gardener-dress': 'casual-boutique',
  'card1-mushroom-overalls': 'casual-boutique',
  'cloth-seventies-dress': 'casual-boutique',
  // The new formal gowns are kept in the formal dress shop.
  'cloth-emerald-dress': 'formal-dress',
  'cloth-water-outfit-dress': 'formal-dress',
  'cloth-beauty-dress': 'formal-dress',
  'cloth-ladybug-dress': 'formal-dress',
};

// The twelve boxes every interior draws, in fractions of the 738 x 1100 room.
// Each interior's neon guide marks the same twelve, so a piece always lands in
// the box that is painted for it.
const TOWN_MAP_SLOTS = [
  { left: 0.1003, top: 0.3991, width: 0.2209, height: 0.0973 },
  { left: 0.3916, top: 0.3991, width: 0.2195, height: 0.0973 },
  { left: 0.6816, top: 0.3991, width: 0.2195, height: 0.0973 },
  { left: 0.1003, top: 0.5436, width: 0.2209, height: 0.0973 },
  { left: 0.3916, top: 0.5436, width: 0.2195, height: 0.0973 },
  { left: 0.6802, top: 0.5436, width: 0.2209, height: 0.0973 },
  { left: 0.1003, top: 0.6882, width: 0.2209, height: 0.0982 },
  { left: 0.3916, top: 0.6882, width: 0.2195, height: 0.0982 },
  { left: 0.6816, top: 0.6882, width: 0.2209, height: 0.0982 },
  { left: 0.1003, top: 0.8327, width: 0.2209, height: 0.0982 },
  { left: 0.3916, top: 0.8327, width: 0.2195, height: 0.0982 },
  { left: 0.6816, top: 0.8327, width: 0.2195, height: 0.0982 },
];

const TOWN_MAP_SHELF_SLOTS = TOWN_MAP_SLOTS.length;
let townMapShopId = null;
let townMapInsideShopId = null;
let townMapItemId = null;
let townMapShelfSignature = '';
let petShopRoom = 'dogs';
const PET_SHOP_ROOM_ORDER = ['dogs', 'cats', 'supplies', 'aquarium'];
let petShopPetState = null;
let petShopPetTimer = 0;
let petSupplySlot = null;
let petDailyItemId = null;
let petSupplyPreviewImage = null;
let petShopCatMode = 'inactive';
let petShopCatGen = 0;
let petShopCatTimer = 0;
let petShopCatJumpTimer = 0;
let petShopCatCooldownUntil = 0;
let petShopCatFloorState = null;
let petShopCatPreloaded = false;

// Morning is the early part of the day, midday its middle, sunset the evening,
// and every hour after that is the town at night.
function townMapTime(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'midday';
  if (hour >= 17 && hour < 21) return 'sunset';
  return 'evening';
}

// The shelf is drawn once per wake-up day: the same pieces for the same shop
// for 24 hours, from one seed, and buying a piece does not reshuffle the rest.
function townMapDaySeed(shopId, date) {
  const dayKey = typeof wakeDayKey === 'function'
    ? wakeDayKey(date)
    : date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
  const text = shopId + ':' + dayKey;
  let seed = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    seed ^= text.charCodeAt(index);
    seed = Math.imul(seed, 16777619);
  }
  return seed >>> 0;
}

// The furniture shop does not mix the shelves: it offers the set for the
// player's level, pieces already owned included, so more of one can be bought.
// Older pieces fill any boxes the level's own set leaves empty.
function townMapFurnitureStock() {
  const level = Math.max(1, Number(S && S.playerLevel) || 1);
  // shopItemCanBeListed already hides the sets above the player's level.
  const furniture = SHOP_BASE_ITEMS.filter((item) => item && item.category === 'furniture' &&
    !['Rare', 'Unique'].includes(item.rarity) && shopItemCanBeListed(item));
  const atLevel = furniture.filter((item) => (Number(item.playerLevelUnlock) || 0) === level);
  const earlier = furniture.filter((item) => (Number(item.playerLevelUnlock) || 0) < level);
  return atLevel.concat(earlier);
}

// A card that sells several colours or sizes stays until every one of them is
// owned, so buying the first colour does not take the others off the shelf.
function townItemFullyOwned(item) {
  if (!S || !Array.isArray(S.inventory)) return false;
  if (Array.isArray(item.variants) && item.variants.length) {
    return item.variants.every(([variantId]) => S.inventory.includes(variantId));
  }
  return S.inventory.includes(item.id);
}

function itemMatchesTownShop(item, shopId) {
  const assigned = TOWN_SHOP_ASSIGNMENTS[item.id];
  if (assigned) return assigned === shopId;
  if (item.clothingSubcategory === 'dresses') return false;
  const kinds = TOWN_MAP_SHOP_KINDS[shopId] || [];
  return kinds.some((kind) => item.clothingSubcategory === kind || item.category === kind);
}

function townMapCandidates(shopId) {
  if (shopId === 'furniture') return townMapFurnitureStock();
  const seen = new Set();
  const items = [];
  SHOP_BASE_ITEMS.forEach((item) => {
    if (!item || seen.has(item.id)) return;
    if (!shopItemCanBeListed(item)) return;
    if (!itemMatchesTownShop(item, shopId)) return;
    seen.add(item.id);
    items.push(item);
  });
  return items;
}

function shuffleTownStock(items, shopId) {
  const list = items.slice();
  let state = townMapDaySeed(shopId, new Date());
  for (let index = list.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swapAt = state % (index + 1);
    const held = list[index];
    list[index] = list[swapAt];
    list[swapAt] = held;
  }
  return list;
}

function townMapStock(shopId) {
  const items = townMapCandidates(shopId);
  if (!items.length) return [];
  const pool = shuffleTownStock(items, shopId);
  // Every shelf box carries a piece for sale. When a shop has fewer different
  // pieces than boxes, the list wraps so no box is left blank.
  const stock = [];
  for (let index = 0; index < TOWN_MAP_SHELF_SLOTS; index++) {
    stock.push(pool[index % pool.length]);
  }
  return stock;
}

// Missing artwork is discovered while the sheet loads. Refresh a shop that is
// open so the piece that failed is replaced by the next one that has art.
function refreshTownMapStock() {
  if (!S) return;
  if (currentScreen === 'shop' && typeof renderShop === 'function') renderShop();
  if (currentScreen === 'decorate' && typeof renderDecorPanel === 'function') renderDecorPanel();
  if (currentScreen === 'townmap' && townMapInsideShopId) {
    townMapShelfSignature = '';
    renderTownRoom();
  }
}

function openTownMap() {
  townMapShopId = null;
  townMapInsideShopId = null;
  townMapItemId = null;
  townMapShelfSignature = '';
  showScreen('townmap');
  renderTownMap();
}

// Leaving the street drops the painting, the sign and the room, so a megabyte
// of art is not held while the player is somewhere else.
function resetTownMap() {
  formalSelectedSide = null;
  townMapShopId = null;
  townMapInsideShopId = null;
  townMapItemId = null;
  townMapShelfSignature = '';
  cashierStopAll();
  petShopCatReset();
  workerStopAll();
  ['#townmap-art', '#townmap-sign-art', '#townmap-room-art', '#townmap-room-front', '#townmap-room-counter'].forEach((selector) => {
    const image = $(selector);
    if (image) image.removeAttribute('src');
  });
  ['#townmap-pet-display', '#townmap-display-tank', '#townmap-pet-fence'].forEach((selector) => {
    const image = $(selector);
    if (image) { image.removeAttribute('src'); image.classList.add('hidden'); }
  });
  $('#townmap-pet-prev')?.classList.add('hidden');
  $('#townmap-pet-next')?.classList.add('hidden');
  stopPetShopPet();
  closePetSupplyPopup();
  document.querySelectorAll('.townmap-supply-spot').forEach((spot) => spot.classList.add('hidden'));
  const room = $('#townmap-room');
  if (room) room.style.removeProperty('--counter-top');
  const sign = $('#townmap-sign');
  if (sign) sign.classList.add('hidden');
  const roomBox = $('#townmap-room');
  if (roomBox) roomBox.classList.add('hidden');
  const details = $('#townmap-details');
  if (details) details.classList.add('hidden');
  const detailsArt = $('#townmap-details-art');
  if (detailsArt) detailsArt.removeAttribute('src');
  const shelf = $('#townmap-shelf');
  if (shelf) shelf.innerHTML = '';
}

function setTownSignPressed(pressed) {
  const art = $('#townmap-sign-art');
  if (!art || !townMapShopId) return;
  const src = pressed ? townMapFile.signPressed(townMapShopId) : townMapFile.sign(townMapShopId);
  if (src && art.getAttribute('src') !== src) art.src = src;
}

function renderTownMap() {
  const art = $('#townmap-art');
  if (!art) return;
  // The street changes with the day, and one shop is lit while its sign is up.
  const time = townMapTime(new Date());
  const street = townMapShopId ? townMapFile.lit(time, townMapShopId) : townMapFile.street(time);
  if (street && art.getAttribute('src') !== street) art.src = street;
  document.querySelectorAll('#townmap-spots .townmap-spot').forEach((spot) => {
    spot.classList.toggle('hidden', !!townMapShopId);
  });
  const sign = $('#townmap-sign');
  const showSign = !!townMapShopId && !townMapInsideShopId;
  if (sign) {
    sign.classList.toggle('hidden', !showSign);
    if (showSign) setTownSignPressed(false);
  }
  renderTownRoom();
}

function renderPetShopLayer(selector, src) {
  const image = $(selector);
  if (!image) return;
  if (!src) {
    image.classList.add('hidden');
    image.removeAttribute('src');
    return;
  }
  if (image.getAttribute('src') !== src) image.src = src;
  image.classList.remove('hidden');
}

// The pet shop swaps between its dog room, cat room and the empty display room
// that holds the spare tank. The fence overlays the two occupied rooms and stays
// in front of the pets; the arrows in the lower screen walk between the rooms.
function hidePetShopLayers() {
  stopPetShopPet();
  renderPetShopLayer('#townmap-display-tank', '');
  renderPetShopLayer('#townmap-pet-fence', '');
  const prev = $('#townmap-pet-prev');
  const next = $('#townmap-pet-next');
  if (prev) prev.classList.add('hidden');
  if (next) next.classList.add('hidden');
}

function renderPetShopRoom() {
  const pets = PET_SHOP_ROOM_PETS[petShopRoom];
  const showFence = petShopRoom === 'dogs' || petShopRoom === 'cats';
  const isSupplies = petShopRoom === 'supplies';
  renderPetShopLayer('#townmap-pet-fence', showFence ? PET_SHOP_FENCE_IMAGE : '');
  renderPetShopLayer('#townmap-display-tank', petShopRoom === 'aquarium' ? PET_SHOP_DISPLAY_TANK_IMAGE : '');
  const prev = $('#townmap-pet-prev');
  const next = $('#townmap-pet-next');
  if (prev) prev.classList.remove('hidden');
  if (next) next.classList.remove('hidden');
  document.querySelectorAll('.townmap-supply-spot').forEach((spot) => {
    spot.classList.toggle('hidden', !isSupplies);
  });
  if (isSupplies) renderPetSupplyHighlight();
  else closePetSupplyPopup();
  if (pets) startPetShopPet();
  else stopPetShopPet();
}

function stepPetShopRoom(direction) {
  if (townMapInsideShopId !== PET_SHOP_ID) return;
  const index = PET_SHOP_ROOM_ORDER.indexOf(petShopRoom);
  const next = (index + direction + PET_SHOP_ROOM_ORDER.length) % PET_SHOP_ROOM_ORDER.length;
  petShopRoom = PET_SHOP_ROOM_ORDER[next];
  if (window.GameAudio) GameAudio.play('click');
  closeTownDetails();
  closePetSupplyPopup();
  renderTownRoom();
}

// The supply room's display pieces highlight where they were tapped and open
// the day's pet supply deal. The deal is one piece from the shop's pet beds,
// cat trees and towers, and feeding stations, picked from the wake-up day so it
// turns over with the rest of the town's stock every 24 hours.
function petShopDailyItem() {
  if (typeof PET_SHOP_DAILY_POOL === 'undefined') return null;
  const pool = PET_SHOP_DAILY_POOL.map((id) => shopItemById(id)).filter(Boolean);
  if (!pool.length) return null;
  const seed = townMapDaySeed('pet-supplies-daily', new Date());
  return pool[seed % pool.length];
}

// The piece of the room painting that matches the daily item's kind.
function petShopDailyCropKey(item) {
  const id = item && item.id ? item.id : '';
  if (id.includes('bed')) return 'bed';
  if (id.includes('feeder')) return 'bowls';
  if (id.includes('tree') || id.includes('tower')) return 'tower';
  return 'toys';
}

function renderPetSupplyHighlight() {
  const highlight = $('#townmap-supply-highlight');
  if (!highlight) return;
  const active = townMapInsideShopId === PET_SHOP_ID && petShopRoom === 'supplies' && petSupplySlot;
  const src = active && typeof PET_SHOP_SUPPLY_HIGHLIGHTS !== 'undefined'
    ? PET_SHOP_SUPPLY_HIGHLIGHTS[petSupplySlot] : '';
  if (!src) {
    highlight.classList.add('hidden');
    highlight.removeAttribute('src');
    return;
  }
  if (highlight.getAttribute('src') !== src) highlight.src = src;
  highlight.classList.remove('hidden');
}

function drawPetSupplyPreview(canvas, item) {
  if (!canvas || !item) return;
  const key = petShopDailyCropKey(item);
  const crop = typeof PET_SHOP_SUPPLY_CROPS !== 'undefined' ? PET_SHOP_SUPPLY_CROPS[key] : null;
  const src = typeof PET_SHOP_INTERIORS !== 'undefined' ? PET_SHOP_INTERIORS.supplies : '';
  if (!crop || !src) return;
  const paint = (image) => {
    const context = canvas.getContext('2d');
    if (!context || !image || !image.naturalWidth) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = false;
    const sx = crop.x * image.naturalWidth;
    const sy = crop.y * image.naturalHeight;
    const sw = crop.w * image.naturalWidth;
    const sh = crop.h * image.naturalHeight;
    const pad = 0.04;
    const scale = Math.min(canvas.width * (1 - pad * 2) / sw, canvas.height * (1 - pad * 2) / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    context.drawImage(image, sx, sy, sw, sh,
      (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
  };
  if (!petSupplyPreviewImage) {
    petSupplyPreviewImage = new Image();
    petSupplyPreviewImage.onload = () => { if (petDailyItemId) renderPetDailyPopup(); };
    petSupplyPreviewImage.src = src;
    return;
  }
  if (petSupplyPreviewImage.complete) paint(petSupplyPreviewImage);
  else petSupplyPreviewImage.onload = () => { if (petDailyItemId) renderPetDailyPopup(); };
}

function renderPetDailyPopup() {
  const popup = $('#townmap-daily');
  if (!popup) return;
  const item = petDailyItemId ? shopItemById(petDailyItemId) : null;
  const active = townMapInsideShopId === PET_SHOP_ID && petShopRoom === 'supplies' && item;
  if (!active) {
    popup.classList.add('hidden');
    return;
  }
  popup.classList.remove('hidden');
  setTownKeyArt('#townmap-daily-art',
    typeof PET_SHOP_DAILY_POPUP !== 'undefined' ? PET_SHOP_DAILY_POPUP : '');
  const name = $('#townmap-daily-name');
  const desc = $('#townmap-daily-desc');
  const price = $('#townmap-daily-price');
  if (name) name.textContent = item.name;
  if (desc) desc.textContent = item.desc || '';
  if (price) price.textContent = String(item.price);
  const canvas = $('#townmap-daily-image');
  if (canvas) {
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.max(24, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(24, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    drawPetSupplyPreview(canvas, item);
  }
}

function openPetSupplySlot(slot) {
  if (townMapInsideShopId !== PET_SHOP_ID || petShopRoom !== 'supplies') return;
  const item = petShopDailyItem();
  if (!item) return;
  petSupplySlot = slot;
  petDailyItemId = item.id;
  closeTownDetails();
  renderPetSupplyHighlight();
  renderPetDailyPopup();
}

function closePetSupplyPopup() {
  petSupplySlot = null;
  petDailyItemId = null;
  const popup = $('#townmap-daily');
  if (popup) popup.classList.add('hidden');
  renderPetSupplyHighlight();
}

function buyPetDailyItem() {
  const item = petDailyItemId ? shopItemById(petDailyItemId) : null;
  if (!item) return;
  if (window.GameAudio) GameAudio.play('click');
  // Beds come in two sizes; the picker chooses which one is bought.
  if (Array.isArray(item.variants) && item.variants.length) {
    closePetSupplyPopup();
    openJeansColourPicker(item);
    return;
  }
  if (!purchaseShopItem(item.id)) return;
  closePetSupplyPopup();
  finishTownPurchase(item);
}

const PET_SHOP_PET_TICK_MS = 50;
const PET_SHOP_PET_FRAME_MS = 150;
// In per cent of the room's width a second, so a pet crosses the floor in a walk.
const PET_SHOP_PET_SPEED = 9;

function petShopPetFrameSrc(pet, clip, frame) {
  return pet.folder + pet.prefix + clip + '_' + String(frame + 1).padStart(2, '0') + '.png';
}

function petShopPetPreload(pet) {
  ['idle', 'walk', pet.playClip].forEach((clip) => {
    for (let frame = 1; frame <= 4; frame += 1) {
      const image = new Image();
      image.decoding = 'async';
      image.src = pet.folder + pet.prefix + clip + '_0' + frame + '.png';
    }
  });
}

function petShopPetChooseWalk(state, pet) {
  const margin = 7;
  const reach = Math.max(0, 100 - margin * 2 - pet.width);
  state.targetX = margin + Math.random() * reach;
  const topMin = Math.max(54, pet.top - 7);
  const topMax = Math.min(69, pet.top + 6);
  state.targetTop = topMin + Math.random() * Math.max(0, topMax - topMin);
  state.mode = 'walk';
  state.clip = 'walk';
  state.frame = 0;
  state.tickClock = 0;
}

function petShopPetApply(state, pet) {
  const img = $('#townmap-pet-display');
  if (!img) return;
  img.style.left = state.x.toFixed(3) + '%';
  img.style.top = state.top.toFixed(3) + '%';
  img.style.width = pet.width + '%';
  img.style.transform = state.dir < 0 ? 'scaleX(-1)' : 'none';
  const src = petShopPetFrameSrc(pet, state.clip, state.frame);
  if (state.src !== src) {
    state.src = src;
    img.src = src;
  }
}

function petShopPetTick(state, pet, elapsed) {
  if (petShopPetState !== state) return;
  const dt = Math.max(0, Number(elapsed) || PET_SHOP_PET_TICK_MS);
  if (state.mode === 'walk') {
    const dx = state.targetX - state.x;
    const dy = state.targetTop - state.top;
    const step = PET_SHOP_PET_SPEED * dt / 1000;
    if (Math.abs(dx) <= step && Math.abs(dy) <= step * 0.5) {
      state.x = state.targetX;
      state.top = state.targetTop;
      state.mode = Math.random() < 0.4 ? 'play' : 'idle';
      state.clip = state.mode === 'play' ? pet.playClip : 'idle';
      state.frame = 0;
      state.tickClock = 0;
      state.modeLeft = state.mode === 'play'
        ? 2200 + Math.random() * 1400
        : 900 + Math.random() * 1800;
    } else {
      if (Math.abs(dx) > 0.05) state.dir = dx < 0 ? -1 : 1;
      state.x += Math.sign(dx) * Math.min(Math.abs(dx), step);
      state.top += Math.sign(dy) * Math.min(Math.abs(dy), step * 0.5);
      state.clip = 'walk';
    }
  } else {
    state.modeLeft -= dt;
    if (state.modeLeft <= 0) petShopPetChooseWalk(state, pet);
  }
  state.tickClock += dt;
  if (state.tickClock >= PET_SHOP_PET_FRAME_MS) {
    state.tickClock %= PET_SHOP_PET_FRAME_MS;
    state.frame = (state.frame + 1) % 4;
  }
  petShopPetApply(state, pet);
  petShopPetTimer = setTimeout(() => {
    petShopPetTimer = 0;
    petShopPetTick(state, pet, PET_SHOP_PET_TICK_MS);
  }, PET_SHOP_PET_TICK_MS);
}

function stopPetShopPet() {
  if (petShopPetTimer) {
    clearTimeout(petShopPetTimer);
    petShopPetTimer = 0;
  }
  petShopPetState = null;
  const img = $('#townmap-pet-display');
  if (img) {
    img.classList.add('hidden');
    img.removeAttribute('src');
    img.style.transform = 'none';
  }
}

function startPetShopPet() {
  const pet = PET_SHOP_ROOM_PETS[petShopRoom];
  const img = $('#townmap-pet-display');
  if (!pet || !img) {
    stopPetShopPet();
    return;
  }
  // Redrawing the room for a shelf refresh does not restart the pet mid-step.
  if (petShopPetState && petShopPetState.room === petShopRoom && !img.classList.contains('hidden')) return;
  stopPetShopPet();
  petShopPetPreload(pet);
  const state = {
    room: petShopRoom,
    x: 18 + Math.random() * 30,
    top: pet.top,
    targetX: 50,
    targetTop: pet.top,
    dir: 1,
    mode: 'idle',
    clip: 'idle',
    frame: 0,
    src: '',
    tickClock: 0,
    modeLeft: 500,
  };
  petShopPetState = state;
  img.classList.remove('hidden');
  petShopPetChooseWalk(state, pet);
  petShopPetApply(state, pet);
  petShopPetTimer = setTimeout(() => {
    petShopPetTimer = 0;
    petShopPetTick(state, pet, PET_SHOP_PET_TICK_MS);
  }, PET_SHOP_PET_TICK_MS);
}

function renderTownRoom() {
  const room = $('#townmap-room');
  const art = $('#townmap-room-art');
  const frontArt = $('#townmap-room-front');
  const counterArt = $('#townmap-room-counter');
  if (!room || !art) return;
  if (!townMapInsideShopId) {
    room.classList.add('hidden');
    townMapShelfSignature = '';
    art.removeAttribute('src');
    if (frontArt) frontArt.removeAttribute('src');
    if (counterArt) counterArt.removeAttribute('src');
    room.style.removeProperty('--counter-top');
    cashierStopAll();
    petShopCatReset();
    workerStopAll();
    hidePetShopLayers();
    renderShoesShopDisplay(false);
    closePetSupplyPopup();
    document.querySelectorAll('.townmap-supply-spot').forEach((spot) => spot.classList.add('hidden'));
    closeTownDetails();
    return;
  }
  const isPetShop = townMapInsideShopId === PET_SHOP_ID;
  const isFormal = townMapInsideShopId === FORMAL_DRESS_SHOP_ID;
  const isShoesShop = townMapInsideShopId === CASHIER_THIRD_SHOP_ID;
  const src = isPetShop && PET_SHOP_INTERIORS[petShopRoom]
    ? PET_SHOP_INTERIORS[petShopRoom]
    : isFormal ? formalRoomSrc()
      : isShoesShop && typeof SHOES_SHOP_DISPLAY !== 'undefined' ? SHOES_SHOP_DISPLAY
        : townMapFile.interior(townMapInsideShopId);
  if (src && art.getAttribute('src') !== src) art.src = src;
  if (frontArt) {
    if (!src) frontArt.removeAttribute('src');
    else if (frontArt.getAttribute('src') !== src) frontArt.src = src;
  }
  if (counterArt) {
    // The shoes and formal dress shops' new rooms already paint their counters,
    // so the old cut-outs are not laid over them.
    const counterSrc = isShoesShop || isFormal ? '' : townMapFile.counter(townMapInsideShopId);
    if (!counterSrc) counterArt.removeAttribute('src');
    else if (counterArt.getAttribute('src') !== counterSrc) counterArt.src = counterSrc;
  }
  const counterTop = TOWN_COUNTER_TOP[townMapInsideShopId] || TOWN_COUNTER_TOP[CASHIER_SHOP_ID];
  room.style.setProperty('--counter-top', (counterTop * 100).toFixed(3) + '%');
  room.classList.remove('hidden');
  // The casual boutique, the shoes shop, the salon and the formal dress shop
  // are staffed.
  if (cashierIsStaffed(townMapInsideShopId)) cashierStart();
  else cashierStopAll();
  if (isPetShop) {
    petShopCatEnterRoom();
    renderPetShopRoom();
  } else {
    closePetSupplyPopup();
    petShopCatReset();
    hidePetShopLayers();
    document.querySelectorAll('.townmap-supply-spot').forEach((spot) => spot.classList.add('hidden'));
  }
  // The furniture shop has a second worker at the counter beside her.
  if (townMapInsideShopId === WORKER_SHOP_ID) workerStart();
  else workerStopAll();
  // The pet shop's pieces are sold from its supply room, so the painted grid
  // shelf is left empty and out of the way there.
  // The formal dress shop shows its two gowns on the mannequins, not the shelf.
  const shelf = $('#townmap-shelf');
  if (shelf) shelf.classList.toggle('hidden', isPetShop || isFormal || isShoesShop);
  if (isPetShop || isFormal || isShoesShop) {
    if (shelf) shelf.innerHTML = '';
    townMapShelfSignature = '';
  } else {
    fillTownShelf(townMapInsideShopId, townMapStock(townMapInsideShopId));
  }
  renderFormalMannequins(isFormal);
  renderShoesShopDisplay(isShoesShop);
  renderTownDetails();
}

// The formal dress shop's two gowns: one on each mannequin, a different pair each
// wake-up day. Tapping a mannequin lights up its side of the room and opens the
// gown's card.
let formalSelectedSide = null;

function formalDailyPair() {
  return shuffleTownStock(townMapCandidates(FORMAL_DRESS_SHOP_ID), 'formal-dress-pair').slice(0, 2);
}

function formalRoomSrc() {
  if (formalSelectedSide === 'left') return FORMAL_DRESS_ROOM.left;
  if (formalSelectedSide === 'right') return FORMAL_DRESS_ROOM.right;
  return FORMAL_DRESS_ROOM.base;
}

// The shoes and accessories shop's showcase. Three head pieces stand on the
// busts, three pairs of shoes sit on the step and three other pieces are in the
// glass boxes. Each row turns over with the wake-up day.
const SHOES_SHOP_ROWS = [
  { row: 'heads', slots: 'heads' },
  { row: 'feet', slots: 'shoes' },
  { row: 'glass', slots: 'boxes' },
];
const SHOES_SHOP_GLASS_KINDS = [
  ['bracelet', /bracelet|bangle/],
  ['watch', /watch/],
  ['bag', /bag|purse/],
  ['holdable', /glove|umbrella|fan|parasol|bouquet|wand|cane/],
];

function shoesShopKind(item) {
  const text = (item.id + ' ' + (item.name || '')).toLowerCase();
  const match = SHOES_SHOP_GLASS_KINDS.find(([, pattern]) => pattern.test(text));
  return match ? match[0] : 'other';
}

function shoesShopRowItems(row) {
  const seen = new Set();
  const pool = [];
  SHOP_BASE_ITEMS.forEach((item) => {
    if (!item || item.category !== 'clothing' || seen.has(item.id)) return;
    if (!shopItemCanBeListed(item)) return;
    const head = item.clothingSubcategory === 'accessories' && usesManniBustDisplay(item, item.id);
    const fits = row === 'heads' ? head
      : row === 'feet' ? item.clothingSubcategory === 'shoes'
        : item.clothingSubcategory === 'accessories' && !head;
    if (!fits) return;
    seen.add(item.id);
    pool.push(item);
  });
  return pool;
}

// Three pieces for a row. The glass boxes prefer one piece of each kind
// (bracelet, watch, bag, holdable) before repeating a kind.
function shoesShopDailyRow(row, count) {
  const shuffled = shuffleTownStock(shoesShopRowItems(row), 'shoes-shop-' + row);
  if (row !== 'glass') return shuffled.slice(0, count);
  const picked = [];
  const kinds = new Set();
  shuffled.forEach((item) => {
    const kind = shoesShopKind(item);
    if (picked.length >= count || kinds.has(kind)) return;
    kinds.add(kind);
    picked.push(item);
  });
  shuffled.forEach((item) => {
    if (picked.length < count && !picked.includes(item)) picked.push(item);
  });
  return picked;
}

function setShowcaseBox(el, box) {
  el.style.left = box.left + '%';
  el.style.top = box.top + '%';
  el.style.width = box.width + '%';
  el.style.height = box.height + '%';
}

// Head pieces are drawn on the full avatar frame, so they sit on the busts the
// way they sit on the avatar. Shoes and glass pieces use their thumbnail when
// there is one, otherwise their own art trimmed to the piece.
function drawShoesShopPiece(canvas) {
  const id = canvas.dataset.itemId;
  if (!id) return;
  if (canvas.dataset.mode === 'frame') {
    const g = canvas.getContext('2d');
    g.clearRect(0, 0, canvas.width, canvas.height);
    const art = ASSETS[id];
    if (art && art.width) {
      g.imageSmoothingEnabled = false;
      g.drawImage(art, 0, 0, canvas.width, canvas.height);
    }
    return;
  }
  drawStorageThumbnail(canvas, { catalogId: id, bare: true });
}

function repaintShoesShowcase() {
  document.querySelectorAll('#townmap-showcase canvas').forEach((canvas) => drawShoesShopPiece(canvas));
}

function renderShoesShopDisplay(show) {
  const showcase = $('#townmap-showcase');
  const glass = $('#townmap-shoes-glass');
  if (!showcase) return;
  showcase.innerHTML = '';
  if (!show) {
    showcase.classList.add('hidden');
    if (glass) {
      glass.classList.add('hidden');
      glass.removeAttribute('src');
    }
    return;
  }
  showcase.classList.remove('hidden');
  if (glass) {
    if (glass.getAttribute('src') !== SHOES_SHOP_GLASS_OVERLAY) glass.src = SHOES_SHOP_GLASS_OVERLAY;
    glass.classList.remove('hidden');
  }
  const ratio = Math.min(3, window.devicePixelRatio || 1);
  const roomWidth = showcase.clientWidth || 512;
  const roomHeight = showcase.clientHeight || 763;
  SHOES_SHOP_ROWS.forEach(({ row, slots }) => {
    const boxes = SHOES_SHOP_SLOTS[slots];
    const items = shoesShopDailyRow(row, boxes.length);
    // A row with fewer pieces than boxes repeats them, so no box is left empty.
    boxes.forEach((box, index) => {
      if (!items.length) return;
      const item = items[index % items.length];
      if (typeof requestAssets === 'function') requestAssets(assetKeysForCatalogId(item.id), true);
      const canvas = document.createElement('canvas');
      canvas.className = 'townmap-showcase-art';
      canvas.dataset.itemId = item.id;
      canvas.dataset.mode = row === 'heads' ? 'frame' : 'piece';
      canvas.width = Math.max(16, Math.round(roomWidth * box.width / 100 * ratio));
      canvas.height = Math.max(16, Math.round(roomHeight * box.height / 100 * ratio));
      setShowcaseBox(canvas, box);
      showcase.appendChild(canvas);
      drawShoesShopPiece(canvas);
      const hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'townmap-showcase-hit';
      hit.dataset.itemId = item.id;
      hit.setAttribute('aria-label', item.name);
      const tap = row === 'heads'
        ? { left: box.tapLeft, top: box.tapTop, width: box.tapWidth, height: box.tapHeight }
        : box;
      setShowcaseBox(hit, tap);
      showcase.appendChild(hit);
    });
  });
}

function renderFormalMannequins(show) {
  const pair = show ? formalDailyPair() : [];
  [['left', pair[0]], ['right', pair[1]]].forEach(([side, item]) => {
    const button = $('#townmap-mannequin-' + side);
    const canvas = $('#townmap-dress-' + side);
    if (button) button.classList.toggle('hidden', !item);
    if (canvas) canvas.classList.toggle('hidden', !item);
    if (!item) return;
    if (button) button.dataset.itemId = item.id;
    if (!canvas) return;
    canvas.dataset.itemId = item.id;
    if (typeof requestAssets === 'function') requestAssets(assetKeysForCatalogId(item.id), true);
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.max(24, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(24, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    // The gown is fitted by height and centred on the mannequin, so its picture
    // keeps its own proportions instead of being stretched into the square.
    const art = ASSETS[item.id];
    if (art && art.width) {
      const scale = Math.min(canvas.width / art.width, canvas.height / art.height);
      const drawW = art.width * scale;
      const drawH = art.height * scale;
      context.imageSmoothingEnabled = false;
      context.drawImage(art, (canvas.width - drawW) / 2, (canvas.height - drawH) / 2, drawW, drawH);
    }
  });
}

// The day's pieces sit in the twelve boxes the interior draws, each cut to the
// box it stands in.
function fillTownShelf(shopId, stock) {
  const shelf = $('#townmap-shelf');
  if (!shelf) return;
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogEntries(stock), true);
  }
  const signature = shopId + '|' + stock.map((item) => item.id).join(',');
  // The shelf is rebuilt only when what is on it changes, so opening a card
  // does not redraw twelve pictures.
  if (signature === townMapShelfSignature) return;
  townMapShelfSignature = signature;
  shelf.innerHTML = '';
  const ratio = Math.min(3, window.devicePixelRatio || 1);
  const roomWidth = shelf.clientWidth || 738;
  const roomHeight = shelf.clientHeight || 1100;
  stock.forEach((item, index) => {
    const slot = TOWN_MAP_SLOTS[index];
    if (!slot) return;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'townmap-item';
    tile.dataset.itemId = item.id;
    tile.setAttribute('aria-label', item.name);
    tile.style.left = (slot.left * 100).toFixed(2) + '%';
    tile.style.top = (slot.top * 100).toFixed(2) + '%';
    tile.style.width = (slot.width * 100).toFixed(2) + '%';
    tile.style.height = (slot.height * 100).toFixed(2) + '%';
    const canvas = document.createElement('canvas');
    // The box's own cream is behind the piece, so the canvas stays clear.
    canvas.width = Math.max(16, Math.round(roomWidth * slot.width * ratio));
    canvas.height = Math.max(16, Math.round(roomHeight * slot.height * ratio));
    drawStorageThumbnail(canvas, { catalogId: item.id, bare: true });
    tile.appendChild(canvas);
    shelf.appendChild(tile);
  });
}

// A piece's art can arrive after the shelf was drawn, so every box it fills is
// painted again with what has come in. The shelf itself is not rebuilt.
function repaintTownShelf() {
  repaintShoesShowcase();
  const shelf = $('#townmap-shelf');
  if (!shelf) return;
  shelf.querySelectorAll('.townmap-item').forEach((tile) => {
    const canvas = tile.querySelector('canvas');
    if (canvas && tile.dataset.itemId) {
      drawStorageThumbnail(canvas, { catalogId: tile.dataset.itemId, bare: true });
    }
  });
  if (townMapInsideShopId === FORMAL_DRESS_SHOP_ID) renderFormalMannequins(true);
  renderTownDetails();
}

// The piece a card is open for, and the card itself.
function townMapDetailsItem() {
  return townMapItemId ? shopItemById(townMapItemId) : null;
}

function setTownKeyArt(selector, src) {
  const image = $(selector);
  if (image && src && image.getAttribute('src') !== src) image.src = src;
}

function renderTownDetails() {
  const details = $('#townmap-details');
  if (!details) return;
  const item = townMapDetailsItem();
  if (!item) {
    details.classList.add('hidden');
    document.querySelectorAll('#townmap-shelf .townmap-item').forEach((tile) => tile.classList.remove('on'));
    return;
  }
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogId(item.id), true);
  }
  setTownKeyArt('#townmap-details-art', townMapFile.details);
  details.classList.remove('hidden');
  const canvas = $('#townmap-details-image');
  if (canvas) {
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.max(24, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(24, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const context = canvas.getContext('2d');
    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      drawStorageThumbnail(canvas, { catalogId: item.id, bare: true });
    }
  }
  const title = $('#townmap-item-title');
  const price = $('#townmap-item-price');
  const desc = $('#townmap-item-desc');
  if (title) title.textContent = item.name;
  // The pill carries the number only: the coin beside it is painted on the card.
  if (price) price.textContent = String(item.price);
  if (desc) desc.textContent = item.desc || '';
  setTownKeyArt('#townmap-buy-art', townMapFile.buyKey(false));
  setTownKeyArt('#townmap-close-art', townMapFile.closeKey(false));
  document.querySelectorAll('#townmap-shelf .townmap-item').forEach((tile) => {
    tile.classList.toggle('on', tile.dataset.itemId === item.id);
  });
}

function openTownDetails(itemId) {
  const item = shopItemById(itemId);
  if (!item) return;
  townMapItemId = itemId;
  renderTownDetails();
  // At the shoes counter she says the piece's line while the card opens.
  if (townMapInsideShopId === CASHIER_THIRD_SHOP_ID) cashierTalk(item.desc || '');
  // At the salon counter her line is said through her own chatting pictures.
  if (townMapInsideShopId === SALON_SHOP_ID) cashierTalk(item.desc || '');
  // At the formal dress counter her line is said through her own gestures.
  if (townMapInsideShopId === FORMAL_DRESS_SHOP_ID) cashierTalk(item.desc || '');
  // At the furniture counter it is the worker who says it, book and all.
  if (townMapInsideShopId === WORKER_SHOP_ID) workerTalk(item.desc || '');
}

function closeTownDetails() {
  townMapItemId = null;
  const wasSelected = !!formalSelectedSide;
  formalSelectedSide = null;
  const details = $('#townmap-details');
  if (details) details.classList.add('hidden');
  document.querySelectorAll('#townmap-shelf .townmap-item').forEach((tile) => tile.classList.remove('on'));
  // The furniture shop's worker stops talking once the card has gone.
  workerEndTalk();
  // The formal room drops its highlight once the gown's card has closed.
  if (wasSelected && townMapInsideShopId === FORMAL_DRESS_SHOP_ID) renderTownRoom();
}

function enterTownShop() {
  if (!townMapShopId) return;
  townMapInsideShopId = townMapShopId;
  townMapItemId = null;
  if (window.GameAudio) GameAudio.play('click');
  renderTownMap();
}

function leaveTownRoom() {
  townMapInsideShopId = null;
  closeTownDetails();
  renderTownMap();
}

// Adds one bought piece to the save. Placeable pieces get an extra copy in
// storage so the same piece can be bought and placed again and again; every
// other piece adds another copy to the wardrobe.
function addPurchasedItem(item) {
  if (!S || !item) return;
  if (isPlaceableFurniture(item)) {
    if (!S.inventory.includes(item.id)) S.inventory.push(item.id);
    if (!Array.isArray(S.storage)) S.storage = [];
    const copy = {
      id: item.id + '-copy-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1296).toString(36),
      catalogId: item.id,
      rotation: 0,
    };
    if (isWallMountedItem(item.id)) {
      copy.wallMounted = true;
      copy.w = 1;
      copy.h = 1;
    } else {
      const size = furnitureFootprint(item.id, 0);
      copy.w = size.w;
      copy.h = size.h;
    }
    S.storage.push(copy);
    return;
  }
  S.inventory.push(item.id);
}

function finishTownPurchase(item) {
  closeTownDetails();
  cashierScheduleBored();
  // She walks across, rings it up, comes back and holds the bag out. The shelf
  // keeps the same pieces for the rest of the wake-up day, so buying a piece
  // does not reshuffle the shop.
  if (townMapInsideShopId === WORKER_SHOP_ID) {
    // In the furniture shop the sale is the worker's: he crosses to the till and
    // holds the receipt out, so she keeps to her own side of the counter.
    workerCheckout(() => {
      renderTownRoom();
    });
    return;
  }
  if (cashierIsStaffed(townMapInsideShopId)) {
    // Her checkout takes the piece with it, so a big one is rung up twice.
    cashierCheckout(() => {
      renderTownRoom();
    }, item);
    return;
  }
  renderTownRoom();
}

function buyTownMapItem() {
  const item = townMapDetailsItem();
  if (!item) return;
  if (window.GameAudio) GameAudio.play('click');
  // Jeans, tees, pet beds and fish tanks are one card for several choices. The
  // picker is the same one the catalogue shop uses, so the other options can
  // be bought from the street.
  if (Array.isArray(item.variants) && item.variants.length) {
    openJeansColourPicker(item);
    return;
  }
  if (!purchaseShopItem(item.id)) return;
  finishTownPurchase(item);
}

function initTownMap() {
  const view = $('#townmap-view');
  const spots = $('#townmap-spots');
  if (!view || !spots) return;
  // Each shop's place on the painting is set here, so the spots live beside the
  // rest of the map's numbers rather than in the markup.
  document.querySelectorAll('#townmap-spots .townmap-spot').forEach((spot) => {
    const place = TOWN_MAP_SPOTS[spot.dataset.townShop];
    if (!place) return;
    spot.style.left = (place.left * 100).toFixed(2) + '%';
    spot.style.top = (place.top * 100).toFixed(2) + '%';
    spot.style.width = (place.width * 100).toFixed(2) + '%';
    spot.style.height = (place.height * 100).toFixed(2) + '%';
  });
  spots.addEventListener('click', (event) => {
    const spot = event.target.closest('.townmap-spot');
    if (!spot || !spot.dataset.townShop) return;
    event.stopPropagation();
    townMapShopId = spot.dataset.townShop;
    townMapInsideShopId = null;
    townMapItemId = null;
    if (window.GameAudio) GameAudio.play('click');
    renderTownMap();
  });
  const enter = $('#townmap-enter');
  if (enter) {
    // The pressed picture is laid over the sign's own key while it is held.
    enter.addEventListener('pointerdown', () => setTownSignPressed(true));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
      enter.addEventListener(type, () => setTownSignPressed(false));
    });
    enter.addEventListener('click', (event) => {
      event.stopPropagation();
      setTownSignPressed(false);
      enterTownShop();
    });
  }
  const shelf = $('#townmap-shelf');
  if (shelf) {
    shelf.addEventListener('click', (event) => {
      const tile = event.target.closest('.townmap-item');
      if (!tile || !tile.dataset.itemId) return;
      event.stopPropagation();
      if (window.GameAudio) GameAudio.play('click');
      // Picking a piece counts as her being busy, so the bored stretch restarts,
      // and so does the worker's quiet stretch with his book.
      cashierScheduleBored();
      if (workerIsHere()) workerScheduleAmbient();
      openTownDetails(tile.dataset.itemId);
    });
  }
  // Tapping the cat wakes it up, and the tap is the cat's own rather than the
  // room's, so it never steps back out onto the street.
  const cat = $('#townmap-cat');
  if (cat) {
    cat.addEventListener('click', (event) => {
      event.stopPropagation();
      // The card over the room closes on a tap off it, the cat included.
      if (townMapItemId) {
        closeTownDetails();
        return;
      }
      if (window.GameAudio) GameAudio.play('click');
      petCatNotice();
    });
  }
  // The arrows in the pet shop's lower screen step between its three rooms.
  [['#townmap-pet-prev', -1], ['#townmap-pet-next', 1]].forEach(([selector, direction]) => {
    const button = $(selector);
    if (!button) return;
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      stepPetShopRoom(direction);
    });
  });
  // Tapping a formal dress mannequin lights up its side of the room and opens
  // that gown's card.
  ['left', 'right'].forEach((side) => {
    const button = $('#townmap-mannequin-' + side);
    if (!button) return;
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const item = button.dataset.itemId ? shopItemById(button.dataset.itemId) : null;
      if (!item) return;
      if (window.GameAudio) GameAudio.play('click');
      formalSelectedSide = side;
      renderTownRoom();
      openTownDetails(item.id);
    });
  });
  // The supply room's tower, bed, bowls and toy box light up and open the
  // item of the day card.
  document.querySelectorAll('.townmap-supply-spot').forEach((spot) => {
    spot.addEventListener('click', (event) => {
      event.stopPropagation();
      if (townMapInsideShopId !== PET_SHOP_ID || petShopRoom !== 'supplies') return;
      if (window.GameAudio) GameAudio.play('click');
      openPetSupplySlot(spot.dataset.supply);
    });
  });
  // Each piece in the shoes and accessories showcase opens its own card.
  const showcase = $('#townmap-showcase');
  if (showcase) {
    showcase.addEventListener('click', (event) => {
      const hit = event.target.closest('.townmap-showcase-hit');
      if (!hit || !hit.dataset.itemId) return;
      event.stopPropagation();
      if (window.GameAudio) GameAudio.play('click');
      cashierScheduleBored();
      openTownDetails(hit.dataset.itemId);
    });
  }
  const dailyBuy = $('#townmap-daily-buy');
  if (dailyBuy) {
    dailyBuy.addEventListener('click', (event) => {
      event.stopPropagation();
      buyPetDailyItem();
    });
  }
  // Tapping the furniture shop's worker gets a bashful ruffle of his hair, and a
  // card over the room closes on the tap as it does anywhere off the card.
  const worker = $('#townmap-worker');
  if (worker) {
    worker.addEventListener('click', (event) => {
      event.stopPropagation();
      if (townMapItemId) {
        closeTownDetails();
        return;
      }
      if (window.GameAudio) GameAudio.play('click');
      // He shuts his book before he looks up.
      if (workerMode === 'reading') workerPutAwayBook(workerShy);
      else workerShy();
    });
  }
  const buy = $('#townmap-buy');
  if (buy) {
    const art = $('#townmap-buy-art');
    const press = (pressed) => { if (art) art.src = townMapFile.buyKey(pressed); };
    buy.addEventListener('pointerdown', () => press(true));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
      buy.addEventListener(type, () => press(false));
    });
    buy.addEventListener('click', (event) => {
      event.stopPropagation();
      press(false);
      buyTownMapItem();
    });
  }
  const close = $('#townmap-close');
  if (close) {
    const art = $('#townmap-close-art');
    const press = (pressed) => { if (art) art.src = townMapFile.closeKey(pressed); };
    close.addEventListener('pointerdown', () => press(true));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
      close.addEventListener(type, () => press(false));
    });
    close.addEventListener('click', (event) => {
      event.stopPropagation();
      press(false);
      closeTownDetails();
    });
  }
  // Tapping the street outside the sign steps back out of the sign. Inside a
  // shop, a card over the room closes on a tap off it or with its X, but the
  // shop itself stays open until the Back key is pressed.
  view.addEventListener('click', (event) => {
    if (event.target.closest('#townmap-sign, .townmap-spot')) return;
    if (townMapInsideShopId) {
      if (townMapItemId && !event.target.closest('#townmap-details')) closeTownDetails();
      if (petDailyItemId && !event.target.closest('#townmap-daily')) closePetSupplyPopup();
      return;
    }
    if (townMapShopId) {
      townMapShopId = null;
      renderTownMap();
    }
  });
}

/* ---------------- the shopkeepers behind the counter ----------------
   The casual boutique and the furniture shop are staffed. Each shopkeeper is
   drawn as portraits, so the counter cuts her at the chest and her hands work the
   till beside her. She breathes and blinks while the player browses, taps her
   fingers when she is left alone for a while, and talks only while a line is
   being typed out. A purchase is one fixed chain: across to the till, ring it up,
   back to lean, then the bag is held out. */

const CASHIER_SHOP_ID = 'casual-boutique';
// The shoes and accessories shop has the third shopkeeper. She is drawn in a set
// of her own, so she keeps her own frames, her own timing and her own chains.
const CASHIER_THIRD_SHOP_ID = 'shoes-accessories';
// Where they stand, in per cent of the room's width: middle of the counter
// while idle, and in front of the cash register at the till. Idle starts at the
// middle rather than off to the left.
const CASHIER_REST_LEFT = 50;
const CASHIER_TILL_LEFT = 52;
// One character of a description, which is also the beat her frames move on.
const CASHIER_TYPE_MS = 42;

function cashierIsStaffed(shopId) {
  return shopId === CASHIER_SHOP_ID || shopId === CASHIER_THIRD_SHOP_ID ||
    shopId === SALON_SHOP_ID || shopId === FORMAL_DRESS_SHOP_ID;
}

let cashierShopId = null;
let cashierGen = 0;
let cashierTimer = 0;
let cashierBoredTimer = 0;
let cashierTalkTimer = 0;
let cashierMode = 'idle';
let cashierTalkToggle = false;

function cashierRandom(min, max) {
  return min + Math.random() * (max - min);
}

// The clips and the picture files of the shopkeeper who is in the room now.
function cashierClipSet(shopId) {
  const third = typeof CASHIER_THIRD_CLIPS !== 'undefined' ? CASHIER_THIRD_CLIPS : null;
  if (shopId === CASHIER_THIRD_SHOP_ID && third) return third;
  const salon = typeof SALON_CLIPS !== 'undefined' ? SALON_CLIPS : null;
  if (shopId === SALON_SHOP_ID && salon) return salon;
  const formal = typeof FORMAL_DRESS_CLIPS !== 'undefined' ? FORMAL_DRESS_CLIPS : null;
  if (shopId === FORMAL_DRESS_SHOP_ID && formal) return formal;
  return typeof CASHIER_CLIPS !== 'undefined' ? CASHIER_CLIPS : null;
}

function cashierFrameSource(shopId, frame) {
  if (shopId === CASHIER_THIRD_SHOP_ID && typeof cashierThirdFrameUrl === 'function') {
    return cashierThirdFrameUrl(frame);
  }
  if (shopId === SALON_SHOP_ID && typeof salonFrameUrl === 'function') {
    return salonFrameUrl(frame);
  }
  if (shopId === FORMAL_DRESS_SHOP_ID && typeof formalDressFrameUrl === 'function') {
    return formalDressFrameUrl(frame);
  }
  return typeof cashierFrameUrl === 'function' ? cashierFrameUrl(frame) : '';
}

function cashierPicture(clipName, frameIndex, flip) {
  const art = $('#townmap-cashier-art');
  const box = $('#townmap-cashier');
  const clips = cashierClipSet(cashierShopId);
  const clip = clips ? clips[clipName] : null;
  if (!art || !clip || !clip.length) return;
  // The walk home is her own walking picture played the other way round.
  art.classList.toggle('mirrored', !!flip);
  const frame = clip[Math.max(0, Math.min(clip.length - 1, frameIndex))];
  const src = cashierFrameSource(cashierShopId, frame);
  if (src && art.getAttribute('src') !== src) art.src = src;
  if (box) placeTownFigure(box, cashierShopId, Number(box.dataset.targetLeft), frame, flip, art);
}

// Every frame of a clip is fetched before it plays, so a blink or a tap is never
// held up waiting on a picture.
function cashierPreload(clipNames) {
  const clips = cashierClipSet(cashierShopId);
  if (!clips) return;
  clipNames.forEach((clipName) => {
    (clips[clipName] || []).forEach((frame) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = cashierFrameSource(cashierShopId, frame);
    });
  });
}

function cashierMove(left) {
  const box = $('#townmap-cashier');
  if (!box) return;
  // `left` is still the box's old resting place; the box is now placed by the
  // anchor point in her picture, so its middle stays on that same place.
  box.dataset.targetLeft = String(left);
  const width = townFigureWidth(cashierShopId);
  box.style.left = (Number(left) + width / 2).toFixed(3) + '%';
}

// One chain of frames, each held for its own time; a step carrying `left` walks
// her there as the frame changes.
function cashierRun(steps, onDone) {
  const gen = cashierGen;
  let index = 0;
  const step = () => {
    if (gen !== cashierGen) return;
    if (index >= steps.length) {
      if (typeof onDone === 'function') onDone();
      return;
    }
    const entry = steps[index];
    index += 1;
    if (entry.left != null) cashierMove(entry.left);
    cashierPicture(entry.clip, entry.frame, entry.flip);
    cashierTimer = setTimeout(step, entry.ms);
  };
  step();
}

function cashierStopTimers() {
  cashierGen += 1;
  clearTimeout(cashierTimer);
  clearTimeout(cashierBoredTimer);
  clearTimeout(cashierTalkTimer);
  cashierTimer = 0;
  cashierBoredTimer = 0;
  cashierTalkTimer = 0;
}

function cashierStopTalking() {
  clearTimeout(cashierTalkTimer);
  cashierTalkTimer = 0;
}

function cashierStopAll() {
  cashierStopTimers();
  cashierShopId = null;
  cashierMode = 'idle';
  const box = $('#townmap-cashier');
  if (box) box.classList.add('hidden');
  const art = $('#townmap-cashier-art');
  if (art) art.removeAttribute('src');
}

function cashierStart() {
  const box = $('#townmap-cashier');
  const art = $('#townmap-cashier-art');
  if (!box || !art) return;
  const shopId = cashierIsStaffed(townMapInsideShopId) ? townMapInsideShopId : CASHIER_SHOP_ID;
  // Entering the room, or picking another piece, does not restart her loop.
  if (cashierShopId === shopId && !box.classList.contains('hidden')) return;
  cashierStopTimers();
  cashierShopId = shopId;
  cashierMode = 'idle';
  box.classList.remove('hidden');
  // The salon's counter sits higher in its painting and she is drawn on a smaller
  // canvas, so her own width and place come from her own set. Every shopkeeper's
  // box is positioned from the counter-edge anchor in her current picture.
  const salon = shopId === SALON_SHOP_ID;
  const formal = shopId === FORMAL_DRESS_SHOP_ID;
  box.style.bottom = '';
  box.style.width = '';
  art.classList.remove('mirrored');
  cashierMove(salon ? SALON_REST_LEFT : formal ? FORMAL_REST_LEFT : CASHIER_REST_LEFT);
  // Each shopkeeper's pictures are fetched in the set she is drawn in.
  if (shopId === CASHIER_THIRD_SHOP_ID) cashierPreload(['idle', 'talk']);
  else if (salon) cashierPreload(['idle', 'chatting', 'laptopOut']);
  else if (formal) cashierPreload(['idle', 'talk']);
  else cashierPreload(['idle', 'talkClasped', 'talkRelaxed']);
  // The salon's shopkeeper welcomes the player in; the others just go idle.
  if (salon) salonGreet();
  else if (formal) formalIdle();
  else cashierIdle();
  cashierScheduleBored();
}

function cashierIdle() {
  if (!cashierIsStaffed(cashierShopId)) return;
  if (cashierMode === 'checkout' || cashierMode === 'bored') return;
  // The shoes and accessories shopkeeper breathes and blinks on her own beat.
  if (cashierShopId === CASHIER_THIRD_SHOP_ID) {
    cashierThirdIdle();
    return;
  }
  // The salon's shopkeeper keeps her own long idle.
  if (cashierShopId === SALON_SHOP_ID) {
    salonIdle();
    return;
  }
  // The formal dress shop's shopkeeper keeps her own breathing idle.
  if (cashierShopId === FORMAL_DRESS_SHOP_ID) {
    formalIdle();
    return;
  }
  cashierMode = 'idle';
  const gen = cashierGen;
  const blink = () => {
    if (gen !== cashierGen || cashierMode !== 'idle') return;
    cashierRun([
      { clip: 'idle', frame: 0, ms: cashierRandom(1500, 3000) },
      { clip: 'idle', frame: 1, ms: cashierRandom(120, 180) },
      { clip: 'idle', frame: 2, ms: cashierRandom(120, 180) },
      { clip: 'idle', frame: 3, ms: cashierRandom(120, 180) },
    ], blink);
  };
  blink();
}

function cashierScheduleBored() {
  clearTimeout(cashierBoredTimer);
  // Only a staffed shop has anyone to be bored, and only while she is idle.
  if (!cashierIsStaffed(cashierShopId)) return;
  // The salon's shopkeeper takes her laptop out sooner than the others stretch.
  const wait = cashierShopId === SALON_SHOP_ID
    ? cashierRandom(12000, 15000) : cashierRandom(15000, 25000);
  cashierBoredTimer = setTimeout(() => {
    if (!cashierIsStaffed(cashierShopId) || cashierMode !== 'idle') return;
    cashierBored();
  }, wait);
}

function cashierBored() {
  if (cashierMode !== 'idle') return;
  // The shoes and accessories shopkeeper prices a purse instead of stretching.
  if (cashierShopId === CASHIER_THIRD_SHOP_ID) {
    cashierThirdPurse();
    return;
  }
  // The salon's shopkeeper takes her laptop out instead of stretching.
  if (cashierShopId === SALON_SHOP_ID) {
    salonLaptop();
    return;
  }
  // The formal dress shop's shopkeeper sews the gown on her stand instead.
  if (cashierShopId === FORMAL_DRESS_SHOP_ID) {
    formalSewing();
    return;
  }
  cashierStopTimers();
  cashierMode = 'bored';
  const clips = cashierClipSet(cashierShopId) || {};
  // A shopkeeper drawn without the tapping pictures only keeps breathing.
  if (!clips.bored) {
    cashierMode = 'idle';
    cashierIdle();
    cashierScheduleBored();
    return;
  }
  cashierPreload(['bored']);
  const steps = [];
  steps.push({ clip: 'bored', frame: 0, ms: 600 });
  const taps = (from, to) => {
    for (let index = from; index <= to; index += 1) {
      steps.push({ clip: 'bored', frame: index, ms: cashierRandom(180, 220) });
    }
  };
  steps.push({ clip: 'bored', frame: 1, ms: 200 });
  taps(2, 9);
  // The flat hand rests on the counter between bursts of tapping.
  steps.push({ clip: 'bored', frame: 2, ms: cashierRandom(500, 800) });
  taps(3, 9);
  steps.push({ clip: 'bored', frame: 13, ms: 500 });
  cashierRun(steps, () => {
    cashierMode = 'idle';
    cashierIdle();
    cashierScheduleBored();
  });
}

// A line is typed out and she talks while it lands: one group of poses per line,
// a beat held at a comma or a full stop, and a smile as it finishes.
function cashierTalk(text) {
  const desc = $('#townmap-item-desc');
  const full = String(text || '');
  if (!desc) return;
  // A line picked over the top of another stops the old one dead, so two lines
  // can never type into the same box.
  cashierStopTimers();
  // The shoes and accessories shopkeeper says the line through a chain of her
  // own gestures rather than in the blonde's two four-frame poses.
  if (cashierShopId === CASHIER_THIRD_SHOP_ID && cashierThirdTalk(full)) return;
  // The salon's shopkeeper says hers through the twelve chatting pictures.
  if (cashierShopId === SALON_SHOP_ID && salonTalk(full)) return;
  // The formal dress shop's shopkeeper says hers through her own gestures.
  if (cashierShopId === FORMAL_DRESS_SHOP_ID && formalTalk(full)) return;
  const clips = cashierClipSet(cashierShopId);
  cashierTalkToggle = !cashierTalkToggle;
  const clipName = cashierTalkToggle ? 'talkClasped' : 'talkRelaxed';
  const clip = clips ? clips[clipName] : null;
  const smile = clipName === 'talkClasped' ? 0 : 3;
  // A shopkeeper drawn without talking pictures still says her line; she only
  // rests on her own idle while it lands.
  if (!clip || !clip.length) {
    desc.textContent = full;
    cashierMode = 'idle';
    cashierIdle();
    cashierScheduleBored();
    return;
  }
  desc.textContent = '';
  if (!full) return;
  cashierPreload([clipName]);
  if (cashierMode === 'checkout') return;
  cashierMode = 'talking';
  const gen = cashierGen;
  let index = 0;
  let frameIndex = 0;
  let hold = 0;
  cashierPicture(clipName, 0);
  const tick = () => {
    if (gen !== cashierGen) return;
    if (index >= full.length) {
      // The line has finished, so she rests on the smile and is idle again.
      cashierPicture(clipName, smile);
      cashierMode = 'idle';
      cashierIdle();
      cashierScheduleBored();
      return;
    }
    const character = full[index];
    index += 1;
    desc.textContent = full.slice(0, index);
    if (character === ',' || character === '.' || character === '!' || character === '?') {
      hold = Math.round(cashierRandom(300, 500) / CASHIER_TYPE_MS);
      cashierPicture(clipName, smile);
    } else if (hold > 0) {
      hold -= 1;
    } else if (clip && clip.length) {
      frameIndex = (frameIndex + 1) % clip.length;
      cashierPicture(clipName, frameIndex);
    }
    cashierTalkTimer = setTimeout(tick, CASHIER_TYPE_MS);
  };
  tick();
}

// One purchase, start to finish: across, ring it up, back to lean, the bag.
function cashierCheckout(onDone, item) {
  cashierStopTimers();
  cashierMode = 'checkout';
  // The shoes and accessories shopkeeper rings the sale up in a chain of her own.
  if (cashierShopId === CASHIER_THIRD_SHOP_ID) {
    cashierThirdCheckout(onDone);
    return;
  }
  // The salon's shopkeeper rings hers up at her own till, with a bigger piece
  // rung up twice.
  if (cashierShopId === SALON_SHOP_ID) {
    salonCheckout(onDone, item);
    return;
  }
  // The formal dress shop's shopkeeper rings hers up at her own till and hands
  // the purchase over in her own bag.
  if (cashierShopId === FORMAL_DRESS_SHOP_ID) {
    formalCheckout(onDone);
    return;
  }
  const clips = cashierClipSet(cashierShopId) || {};
  // Her walk home is her own walking picture, turned round, when she is drawn
  // without a picture of herself walking back.
  const backClip = clips.walkLeft ? 'walkLeft' : 'walkRight';
  const backFlip = !clips.walkLeft;
  cashierPreload(['walkRight', 'typing', 'walkLeft', 'bag']);
  cashierMove(CASHIER_TILL_LEFT);
  const steps = [];
  (clips.walkRight || []).forEach((frame, index) => {
    steps.push({ clip: 'walkRight', frame: index, ms: cashierRandom(130, 160) });
  });
  for (let loop = 0; loop < 2; loop += 1) {
    (clips.typing || []).forEach((frame, index) => {
      steps.push({ clip: 'typing', frame: index, ms: cashierRandom(170, 200) });
    });
  }
  // The receipt comes out of the till before she turns back.
  steps.push({ clip: 'typing', frame: 0, ms: 350 });
  steps.push({ clip: backClip, frame: 0, ms: 150, left: CASHIER_REST_LEFT, flip: backFlip });
  steps.push({ clip: backClip, frame: 1, ms: 150, flip: backFlip });
  steps.push({ clip: backClip, frame: 2, ms: 250, flip: backFlip });
  steps.push({ clip: backClip, frame: 3, ms: cashierRandom(800, 1500), flip: backFlip });
  (clips.bag || []).forEach((frame, index) => {
    // The bag is held out until it is taken, or for a moment after.
    const ms = index === 0 ? 350 : index === 3 ? 1400 : cashierRandom(220, 280);
    steps.push({ clip: 'bag', frame: index, ms });
  });
  cashierRun(steps, () => {
    cashierMode = 'idle';
    if (typeof onDone === 'function') onDone();
    cashierIdle();
    cashierScheduleBored();
  });
}

/* ---------------- the shoes and accessories shopkeeper ----------------
   She is drawn in a set of her own, so her clips move at their own speeds: the
   breath, the half blink and the blink of her idle loop, the gestures of a line,
   the two steps of a walk, and the two things she does when she is left alone.
   Each chain below is the timing table her pictures were drawn to. */

// Her idle loop: two or three breaths, and then one blink.
function cashierThirdIdle() {
  if (cashierMode === 'checkout' || cashierMode === 'bored' || cashierMode === 'talking') return;
  cashierMode = 'idle';
  const gen = cashierGen;
  let breaths = 0;
  const blink = () => {
    if (gen !== cashierGen || cashierMode !== 'idle') return;
    cashierRun([
      { clip: 'idle', frame: 0, ms: 1000 },  // the pause before she blinks
      { clip: 'idle', frame: 2, ms: 80 },    // the eyes half closed
      { clip: 'idle', frame: 3, ms: 140 },   // the blink itself
      { clip: 'idle', frame: 2, ms: 80 },    // and half open again
    ], () => {
      if (gen !== cashierGen || cashierMode !== 'idle') return;
      breaths = 2 + Math.floor(Math.random() * 2);
      breath();
    });
  };
  const breath = () => {
    if (gen !== cashierGen || cashierMode !== 'idle') return;
    if (breaths <= 0) {
      blink();
      return;
    }
    breaths -= 1;
    cashierRun([
      { clip: 'idle', frame: 0, ms: 900 },   // resting
      { clip: 'idle', frame: 1, ms: 800 },   // the slow breath in
    ], () => {
      if (gen !== cashierGen || cashierMode !== 'idle') return;
      breath();
    });
  };
  breaths = 2 + Math.floor(Math.random() * 2);
  breath();
}

// She talks through the line as it lands: the clasped hands, the palm held out,
// a smile, both hands, and the neutral clasp as the pause between lines. A line
// longer than one pass of her gestures keeps her going round again.
function cashierThirdTalk(full) {
  const desc = $('#townmap-item-desc');
  const clips = cashierClipSet(cashierShopId) || {};
  const clip = clips.talk;
  if (!desc || !clip || !clip.length) return false;
  if (cashierMode === 'checkout') return true;
  cashierPreload(['talk']);
  cashierMode = 'talking';
  desc.textContent = '';
  const gen = cashierGen;
  const gestures = [
    { clip: 'talk', frame: 1, ms: 350 },  // the hands open, still clasped
    { clip: 'talk', frame: 2, ms: 550 },  // the palm held out
    { clip: 'talk', frame: 4, ms: 450 },  // a smile, a hand to the chest
    { clip: 'talk', frame: 3, ms: 550 },  // both hands raised
    { clip: 'talk', frame: 1, ms: 350 },  // back to the clasp
    { clip: 'talk', frame: 0, ms: 650 },  // the neutral pause
  ];
  let typed = 0;
  const type = () => {
    if (gen !== cashierGen) return;
    typed += 1;
    desc.textContent = full.slice(0, typed);
    if (typed >= full.length) return;
    cashierTalkTimer = setTimeout(type, CASHIER_TYPE_MS);
  };
  type();
  const chain = () => {
    if (gen !== cashierGen) return;
    if (typed < full.length) {
      cashierRun(gestures, chain);
      return;
    }
    cashierMode = 'idle';
    cashierIdle();
    cashierScheduleBored();
  };
  cashierRun(gestures, chain);
  return true;
}

// One sale at the shoes counter: across to the till, the total checked halfway
// through ringing it up, back for a breath, and then the gift box held out.
function cashierThirdCheckout(onDone) {
  cashierPreload(['walkRight', 'typing', 'walkLeft', 'gift', 'idle']);
  cashierMove(CASHIER_TILL_LEFT);
  const steps = [];
  // Six to eight steps across, her two walking pictures alternating.
  const across = 6 + Math.floor(Math.random() * 3);
  for (let step = 0; step < across; step += 1) {
    steps.push({ clip: 'walkRight', frame: step % 2, ms: 280 });
  }
  // She settles on the till, then rings it up, checking the total halfway.
  steps.push({ clip: 'typing', frame: 0, ms: 350 });
  const rings = 6 + Math.floor(Math.random() * 3);
  const checkAt = Math.floor(rings / 2);
  for (let ring = 0; ring < rings; ring += 1) {
    steps.push({ clip: 'typing', frame: ring % 2, ms: ring === checkAt ? 450 : 280 });
  }
  // Back to her own side of the counter, with a breath before the box comes out.
  const back = 6 + Math.floor(Math.random() * 3);
  for (let step = 0; step < back; step += 1) {
    steps.push({
      clip: 'walkLeft', frame: step % 2, ms: 280,
      left: step === 0 ? CASHIER_REST_LEFT : null,
    });
  }
  steps.push({ clip: 'idle', frame: 0, ms: cashierRandom(400, 600) });  // a breath
  steps.push({ clip: 'gift', frame: 0, ms: 450 });   // down for the box
  steps.push({ clip: 'gift', frame: 1, ms: 500 });   // the box lifted
  steps.push({ clip: 'gift', frame: 2, ms: 700 });   // held out
  // The piece leaves the shelf as she offers the box, so the shelf is told it
  // has gone while she is still holding it out.
  cashierRun(steps, () => {
    if (typeof onDone === 'function') onDone();
    cashierRun([
      { clip: 'gift', frame: 3, ms: 1100 },  // held out with a smile
      { clip: 'gift', frame: 2, ms: 350 },   // drawn back
      { clip: 'idle', frame: 0, ms: 600 },   // and back to her rest
    ], () => {
      cashierMode = 'idle';
      cashierIdle();
      cashierScheduleBored();
    });
  });
}

// Left alone for a while, she prices the purse she keeps under the counter:
// down for it, the tag on, a check of her work, and it goes back.
function cashierThirdPurse() {
  cashierStopTimers();
  cashierMode = 'bored';
  cashierPreload(['purse', 'idle']);
  cashierRun([
    { clip: 'purse', frame: 0, ms: 450 },  // down for the purse
    { clip: 'purse', frame: 1, ms: 650 },  // held and looked at
    { clip: 'purse', frame: 2, ms: 950 },  // the price tag goes on
    { clip: 'purse', frame: 3, ms: 850 },  // her work checked
    { clip: 'purse', frame: 4, ms: 550 },  // put back under the counter
    { clip: 'purse', frame: 0, ms: 350 },  // and down once more
    { clip: 'idle', frame: 0, ms: 600 },   // back to her rest
  ], () => {
    cashierMode = 'idle';
    cashierIdle();
    cashierScheduleBored();
  });
}

/* ---------------- the salon's shopkeeper ----------------
   She stands behind the hairdresser's counter, drawn on a smaller canvas cut at
   her waist, and her clips are a set of her own: a long idle while she admires
   her bracelets, a line said while the box prints it, the walk to and from the
   till, ringing the sale up, and the laptop she works at when the shop is quiet. */

// Where the salon's counter sits in its painting, and where she stands: her own
// place, her own box's bottom edge on that counter line, and its own width.
const SALON_SHOP_ID = 'hair-makeup';
const SALON_REST_LEFT = 50;
const SALON_TILL_LEFT = 72;
const SALON_BOTTOM = 76;
const SALON_WIDTH = 22;

// The formal dress shop's shopkeeper stands behind her counter like the rest:
// her own place on it, her own till at its right, and the box's bottom edge on
// the counter's line, which sits higher in that painting than in the others.
const FORMAL_DRESS_SHOP_ID = 'formal-dress';
const FORMAL_REST_LEFT = 50;
const FORMAL_TILL_LEFT = 72;
const FORMAL_BOTTOM = 75;

// Her long idle: one pass of the sixteen pictures, with her breath, her blinks
// and the bracelets she admires.
function salonIdle() {
  if (cashierMode === 'checkout' || cashierMode === 'laptop' || cashierMode === 'talking') return;
  cashierMode = 'idle';
  const clips = cashierClipSet(cashierShopId) || {};
  const frames = clips.idle || [];
  if (!frames.length) return;
  const gen = cashierGen;
  const page = frames.map((unused, index) => ({
    clip: 'idle',
    frame: index,
    ms: index === 0 ? cashierRandom(900, 1200)
      : index === frames.length - 1 ? cashierRandom(800, 1000)
        : 170,
  }));
  const loop = () => {
    if (gen !== cashierGen || cashierMode !== 'idle') return;
    cashierRun(page, loop);
  };
  loop();
}

// The chatting pictures, each held for its own beat: a pause at the start, a
// short hold on the frames in between, and the smile held at the end.
function salonChattingSteps() {
  const clips = cashierClipSet(cashierShopId) || {};
  const frames = clips.chatting || [];
  return frames.map((unused, index) => ({
    clip: 'chatting',
    frame: index,
    ms: index === frames.length - 1 ? 320 : index === 0 ? 180 : 140,
  }));
}

// A line is said while the box prints it: the chatting pictures run through
// while the text lands, and then she goes back to her own idle loop.
function salonTalk(full) {
  const desc = $('#townmap-item-desc');
  const line = String(full || '');
  const clips = cashierClipSet(cashierShopId) || {};
  if (!desc || !clips.chatting || !clips.chatting.length) return false;
  // She puts the laptop away before she says anything at all.
  if (cashierMode === 'laptop') {
    salonLaptopAway(() => salonTalk(line));
    return true;
  }
  if (cashierMode === 'checkout') return true;
  cashierStopTimers();
  cashierMode = 'talking';
  cashierPreload(['chatting']);
  desc.textContent = '';
  const gen = cashierGen;
  const gestures = salonChattingSteps();
  const lastFrame = Math.max(0, gestures.length - 1);
  let typed = 0;
  const type = () => {
    if (gen !== cashierGen) return;
    typed += 1;
    desc.textContent = line.slice(0, typed);
    if (typed >= line.length) return;
    cashierTalkTimer = setTimeout(type, CASHIER_TYPE_MS);
  };
  type();
  const chain = () => {
    if (gen !== cashierGen) return;
    if (typed < line.length) {
      cashierRun(gestures, chain);
      return;
    }
    // The line has landed, so she holds her smile before she idles again.
    cashierRun([{ clip: 'chatting', frame: lastFrame, ms: 400 }], () => {
      if (gen !== cashierGen) return;
      cashierMode = 'idle';
      salonIdle();
      cashierScheduleBored();
    });
  };
  cashierRun(gestures, chain);
  return true;
}

// The welcome line as the player walks in: one short pass, then her own loop.
function salonGreet() {
  cashierStopTimers();
  cashierMode = 'talking';
  cashierPreload(['chatting']);
  const gen = cashierGen;
  const steps = salonChattingSteps();
  cashierRun(steps, () => {
    if (gen !== cashierGen) return;
    cashierMode = 'idle';
    salonIdle();
    cashierScheduleBored();
  });
}

// Left alone for a while, she takes her laptop out and works at it until the
// player comes back.
function salonLaptop() {
  if (cashierMode !== 'idle') return;
  cashierStopTimers();
  cashierMode = 'laptop';
  cashierPreload(['laptopOut']);
  const gen = cashierGen;
  const clips = cashierClipSet(cashierShopId) || {};
  const frames = clips.laptopOut || [];
  const steps = frames.map((unused, index) => ({
    clip: 'laptopOut',
    frame: index,
    ms: index === frames.length - 1 ? 300 : 180,
  }));
  cashierRun(steps, () => {
    if (gen !== cashierGen) return;
    salonLaptopTyping();
  });
}

// Typing at the laptop: she works through the typing pictures and goes round
// them again while she is undisturbed.
function salonLaptopTyping() {
  if (cashierMode !== 'laptop') return;
  const gen = cashierGen;
  const clips = cashierClipSet(cashierShopId) || {};
  const frames = clips.typing || [];
  if (!frames.length) return;
  const loop = frames.map((unused, index) => ({
    clip: 'typing',
    frame: index,
    ms: index === frames.length - 1 ? 260 : 150,
  }));
  const type = () => {
    if (gen !== cashierGen || cashierMode !== 'laptop') return;
    cashierRun(loop, type);
  };
  type();
}

// The laptop is shut and slid away again with its own put-away pictures.
function salonLaptopAway(next) {
  cashierStopTimers();
  const gen = cashierGen;
  const clips = cashierClipSet(cashierShopId) || {};
  const frames = clips.laptopAway || [];
  const steps = frames.map((unused, index) => ({
    clip: 'laptopAway',
    frame: index,
    ms: 140,
  }));
  cashierRun(steps, () => {
    if (gen !== cashierGen) return;
    if (typeof next === 'function') next();
  });
}

// One sale: the laptop goes away, she crosses to the till, rings the sale up
// once (twice for a big piece), and comes back to say thank you.
function salonCheckout(onDone, item) {
  const run = () => {
    cashierStopTimers();
    cashierMode = 'checkout';
    const gen = cashierGen;
    cashierPreload(['walkToRegister', 'typing', 'walkFromRegister', 'chatting', 'idle']);
    const clips = cashierClipSet(cashierShopId) || {};
    const steps = [];
    // Across to the till with the new walk cycle carrying her steadily over.
    const walkTo = clips.walkToRegister || [];
    walkTo.forEach((unused, frame) => {
      const progress = (frame + 1) / Math.max(1, walkTo.length);
      steps.push({
        clip: 'walkToRegister', frame, ms: 110,
        left: SALON_REST_LEFT + (SALON_TILL_LEFT - SALON_REST_LEFT) * progress,
      });
    });
    // Ringing it up: one pass of the keys, or two for a big purchase.
    const passes = item && Number(item.price) >= 250 ? 2 : 1;
    for (let pass = 0; pass < passes; pass += 1) {
      (clips.typing || []).forEach((unused, index) => {
        steps.push({ clip: 'typing', frame: index, ms: index === 7 ? 380 : 140 });
      });
    }
    // Use the replacement walk-back frames as she travels to her counter spot.
    const walkFrom = clips.walkFromRegister || [];
    walkFrom.forEach((unused, frame) => {
      const progress = (frame + 1) / Math.max(1, walkFrom.length);
      steps.push({
        clip: 'walkFromRegister', frame, ms: 110,
        left: SALON_TILL_LEFT + (SALON_REST_LEFT - SALON_TILL_LEFT) * progress,
      });
    });
    steps.push(...salonChattingSteps());
    cashierRun(steps, () => {
      cashierMode = 'idle';
      if (typeof onDone === 'function') onDone();
      salonIdle();
      cashierScheduleBored();
    });
  };
  if (cashierMode === 'laptop') {
    salonLaptopAway(run);
    return;
  }
  run();
}

/* ---------------- the formal dress shop's shopkeeper ----------------
   She stands behind the boutique counter in a set of her own: a breathing idle
   with a blink and a glance, a line said through her own gestures, the till at
   the right of the counter, the bag the purchase leaves in, and the gown she
   sews when the shop is quiet. */

// Her idle loop: a breath or two, and then either a blink or a glance aside.
function formalIdle() {
  if (cashierMode === 'checkout' || cashierMode === 'sewing' || cashierMode === 'talking') return;
  cashierMode = 'idle';
  const gen = cashierGen;
  const breath = () => {
    if (gen !== cashierGen || cashierMode !== 'idle') return;
    cashierRun([
      { clip: 'idle', frame: 0, ms: cashierRandom(900, 1400) },  // resting
      { clip: 'idle', frame: 1, ms: 650 },   // the breath in
      { clip: 'idle', frame: 2, ms: 650 },   // and up again
    ], () => {
      if (gen !== cashierGen || cashierMode !== 'idle') return;
      // A blink half the time, a glance across the shop the rest.
      if (Math.random() < 0.5) {
        cashierRun([
          { clip: 'idle', frame: 3, ms: 90 },    // the eyes half closed
          { clip: 'idle', frame: 4, ms: 150 },   // the blink
          { clip: 'idle', frame: 3, ms: 90 },    // and half open again
        ], breath);
        return;
      }
      cashierRun([
        { clip: 'idle', frame: 5, ms: 500 },   // a glance aside
        { clip: 'idle', frame: 6, ms: 160 },   // the glance blinks
        { clip: 'idle', frame: 5, ms: 350 },   // back to the front
      ], breath);
    });
  };
  breath();
}

// A line is said through her own gestures while the box prints it, ending on
// the smile she holds as the line lands.
function formalTalk(full) {
  const desc = $('#townmap-item-desc');
  const clips = cashierClipSet(cashierShopId) || {};
  const clip = clips.talk;
  if (!desc || !clip || !clip.length) return false;
  if (cashierMode === 'checkout') return true;
  cashierStopTimers();
  cashierPreload(['talk']);
  cashierMode = 'talking';
  desc.textContent = '';
  const gen = cashierGen;
  const gestures = [
    { clip: 'talk', frame: 1, ms: 350 },  // the mouth opens
    { clip: 'talk', frame: 2, ms: 500 },  // the hands part
    { clip: 'talk', frame: 3, ms: 500 },  // the gesture mid
    { clip: 'talk', frame: 4, ms: 450 },  // a small gesture
    { clip: 'talk', frame: 5, ms: 450 },  // and its other hand
    { clip: 'talk', frame: 0, ms: 650 },  // the neutral pause
  ];
  let typed = 0;
  const type = () => {
    if (gen !== cashierGen) return;
    typed += 1;
    desc.textContent = full.slice(0, typed);
    if (typed >= full.length) return;
    cashierTalkTimer = setTimeout(type, CASHIER_TYPE_MS);
  };
  type();
  const chain = () => {
    if (gen !== cashierGen) return;
    if (typed < full.length) {
      cashierRun(gestures, chain);
      return;
    }
    cashierRun([{ clip: 'talk', frame: 6, ms: 450 }], () => {   // the smile it ends on
      if (gen !== cashierGen) return;
      cashierMode = 'idle';
      formalIdle();
      cashierScheduleBored();
    });
  };
  cashierRun(gestures, chain);
  return true;
}

// One sale: two strides across to the till, the total entered and checked
// halfway, back to her own side, and the bag held out until it is taken.
function formalCheckout(onDone) {
  cashierStopTimers();
  cashierMode = 'checkout';
  cashierPreload(['walkRight', 'typing', 'walkLeft', 'bag', 'idle']);
  const clips = cashierClipSet(cashierShopId) || {};
  cashierMove(FORMAL_TILL_LEFT);
  const steps = [];
  for (let stride = 0; stride < 2; stride += 1) {
    (clips.walkRight || []).forEach((unused, index) => {
      steps.push({ clip: 'walkRight', frame: index, ms: 160 });
    });
  }
  steps.push({ clip: 'typing', frame: 0, ms: 350 });
  for (let pass = 0; pass < 2; pass += 1) {
    (clips.typing || []).forEach((unused, index) => {
      steps.push({ clip: 'typing', frame: index, ms: index === 3 ? 450 : cashierRandom(160, 200) });
    });
  }
  for (let stride = 0; stride < 2; stride += 1) {
    (clips.walkLeft || []).forEach((unused, index) => {
      steps.push({
        clip: 'walkLeft', frame: index, ms: 160,
        left: stride === 0 && index === 0 ? FORMAL_REST_LEFT : null,
      });
    });
  }
  // The bag: down to it, the receipt tucked in, lifted — and held out, at which
  // the piece leaves the shelf while she is still offering it.
  const bagOut = [];
  const bagTail = [];
  (clips.bag || []).forEach((unused, index) => {
    const step = { clip: 'bag', frame: index, ms: index === 0 ? 350 : index === 5 ? 900 : cashierRandom(200, 260) };
    (index <= 5 ? bagOut : bagTail).push(step);
  });
  cashierRun(bagOut, () => {
    if (typeof onDone === 'function') onDone();
    cashierRun(bagTail, () => {
      cashierMode = 'idle';
      formalIdle();
      cashierScheduleBored();
    });
  });
}

// Left alone for a while, she sews the gown on her stand: the needle in, the
// thread pulled, the fabric smoothed, the work inspected, and it put back.
function formalSewing() {
  if (cashierMode !== 'idle') return;
  cashierStopTimers();
  cashierMode = 'sewing';
  cashierPreload(['sewing', 'idle']);
  cashierRun([
    { clip: 'sewing', frame: 0, ms: 450 },  // down for the dress
    { clip: 'sewing', frame: 1, ms: 500 },  // lifted
    { clip: 'sewing', frame: 2, ms: 700 },  // held
    { clip: 'sewing', frame: 3, ms: 500 },  // the needle in
    { clip: 'sewing', frame: 4, ms: 420 },  // the thread pulled
    { clip: 'sewing', frame: 5, ms: 450 },  // and pulled again
    { clip: 'sewing', frame: 6, ms: 500 },  // the next stitch
    { clip: 'sewing', frame: 7, ms: 500 },  // the fabric smoothed
    { clip: 'sewing', frame: 8, ms: 850 },  // the work inspected
    { clip: 'sewing', frame: 9, ms: 500 },  // put back
    { clip: 'idle', frame: 0, ms: 600 },    // back to her rest
  ], () => {
    cashierMode = 'idle';
    formalIdle();
    cashierScheduleBored();
  });
}

/* ---------------- the second worker at the furniture counter ----------------
   He stands at the counter beside the shopkeeper: she keeps to her side of it,
   and the till and the receipt are his. His pictures are drawn with the
   counter's edge at the line 496, so his box is set against that line and the
   counter in the painting hides everything under his elbows. He reads when the
   shop is quiet, fusses with his hair when he is left too long, steps across to
   the till for a sale, and holds the receipt out over the counter. */

const WORKER_SHOP_ID = 'furniture';
// Where he stands, in per cent of the room's width: middle of the counter while
// idle, and the till at the right of it.
const WORKER_REST_LEFT = 50;
const WORKER_TILL_LEFT = 62;

let workerGen = 0;
let workerTimer = 0;
let workerTalkTimer = 0;
let workerReadTimer = 0;
let workerShyTimer = 0;
let workerMode = 'idle';

function workerIsHere() {
  return townMapInsideShopId === WORKER_SHOP_ID;
}

function workerPicture(clipName, frameIndex) {
  const art = $('#townmap-worker-art');
  const box = $('#townmap-worker');
  const clips = typeof FURNITURE_WORKER_CLIPS !== 'undefined' ? FURNITURE_WORKER_CLIPS : null;
  const clip = clips ? clips[clipName] : null;
  if (!art || !clip || !clip.length) return;
  const frame = clip[Math.max(0, Math.min(clip.length - 1, frameIndex))];
  const src = typeof furnitureWorkerFrameUrl === 'function' ? furnitureWorkerFrameUrl(frame) : '';
  if (src && art.getAttribute('src') !== src) art.src = src;
  if (box) placeTownFigure(box, WORKER_SHOP_ID, Number(box.dataset.targetLeft), frame, false, art);
}

// Every frame of a clip is fetched before it plays, so a pause or a blink is
// never held up waiting on a picture.
function workerPreload(clipNames) {
  const clips = typeof FURNITURE_WORKER_CLIPS !== 'undefined' ? FURNITURE_WORKER_CLIPS : null;
  if (!clips || typeof furnitureWorkerFrameUrl !== 'function') return;
  clipNames.forEach((clipName) => {
    (clips[clipName] || []).forEach((frame) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = furnitureWorkerFrameUrl(frame);
    });
  });
}

// Along the counter, over the time a walk of that many frames takes.
function workerMove(left, ms) {
  const box = $('#townmap-worker');
  if (!box) return;
  box.dataset.targetLeft = String(left);
  const width = townFigureWidth(WORKER_SHOP_ID);
  box.style.left = (Number(left) + width / 2).toFixed(3) + '%';
  box.style.transitionDuration = Math.max(0, Math.round(Number(ms) || 0)) + 'ms';
}

// One chain of frames, each held for its own time; a step carrying `moveTo`
// slides him there over `moveMs` as the frames run.
function workerRun(steps, onDone) {
  const gen = workerGen;
  let index = 0;
  const step = () => {
    if (gen !== workerGen) return;
    if (index >= steps.length) {
      if (typeof onDone === 'function') onDone();
      return;
    }
    const entry = steps[index];
    index += 1;
    if (entry.moveTo != null) workerMove(entry.moveTo, entry.moveMs || entry.ms);
    workerPicture(entry.clip, entry.frame);
    workerTimer = setTimeout(step, entry.ms);
  };
  step();
}

function workerStopTimers() {
  workerGen += 1;
  clearTimeout(workerTimer);
  clearTimeout(workerTalkTimer);
  workerTimer = 0;
  workerTalkTimer = 0;
}

function workerClearAmbient() {
  clearTimeout(workerReadTimer);
  clearTimeout(workerShyTimer);
  workerReadTimer = 0;
  workerShyTimer = 0;
}

function workerStopAll() {
  workerStopTimers();
  workerClearAmbient();
  workerMode = 'idle';
  const box = $('#townmap-worker');
  if (box) box.classList.add('hidden');
  const art = $('#townmap-worker-art');
  if (art) art.removeAttribute('src');
}

function workerStart() {
  const box = $('#townmap-worker');
  const art = $('#townmap-worker-art');
  if (!box || !art) return;
  // Coming back into the room does not restart him.
  if (!box.classList.contains('hidden')) return;
  box.classList.remove('hidden');
  workerMove(WORKER_REST_LEFT, 0);
  workerPreload(['idle', 'reading', 'putAwayBook', 'talking']);
  // The player has just walked in, so he looks up from his book to say hello.
  workerGreet();
}

// His idle loop: the resting look, the breath and the blink, and the pause
// before it all starts again.
function workerIdle() {
  if (workerMode !== 'idle') return;
  const gen = workerGen;
  const breathe = () => {
    if (gen !== workerGen || workerMode !== 'idle') return;
    workerRun([
      { clip: 'idle', frame: 0, ms: cashierRandom(800, 1400) },  // resting
      { clip: 'idle', frame: 1, ms: 450 },   // the breath in
      { clip: 'idle', frame: 2, ms: 70 },    // the eyes half closed
      { clip: 'idle', frame: 3, ms: 110 },   // the blink itself
      { clip: 'idle', frame: 4, ms: 70 },    // and half open
      { clip: 'idle', frame: 5, ms: 600 },   // the breath out
      { clip: 'idle', frame: 6, ms: 500 },   // a soft breath in
      { clip: 'idle', frame: 7, ms: 700 },   // the pause before the next one
    ], breathe);
  };
  breathe();
}

// What he gets up to when the player leaves him be: the book after a quiet
// stretch, and the hair whenever it takes him.
function workerScheduleAmbient() {
  workerClearAmbient();
  if (!workerIsHere()) return;
  workerReadTimer = setTimeout(() => {
    if (!workerIsHere() || workerMode !== 'idle') return;
    workerRead();
  }, cashierRandom(8000, 12000));
  workerShyTimer = setTimeout(() => {
    if (!workerIsHere() || workerMode !== 'idle') return;
    workerShy();
  }, cashierRandom(10000, 18000));
}

// The book: one slow cozy pass after another while nothing interrupts him.
function workerRead() {
  workerClearAmbient();
  workerMode = 'reading';
  workerPreload(['reading']);
  const gen = workerGen;
  const page = [
    { clip: 'reading', frame: 0, ms: 1000 },  // settled into it
    { clip: 'reading', frame: 1, ms: 750 },
    { clip: 'reading', frame: 2, ms: 180 },   // a slow blink
    { clip: 'reading', frame: 3, ms: 800 },
    { clip: 'reading', frame: 4, ms: 850 },
    { clip: 'reading', frame: 5, ms: 550 },   // a cozy smile
    { clip: 'reading', frame: 6, ms: 850 },
    { clip: 'reading', frame: 7, ms: 750 },
    { clip: 'reading', frame: 8, ms: 220 },   // the page lifted
    { clip: 'reading', frame: 9, ms: 160 },   // and turned
    { clip: 'reading', frame: 10, ms: 650 },
    { clip: 'reading', frame: 11, ms: 500 },
  ];
  const read = () => {
    if (gen !== workerGen || workerMode !== 'reading') return;
    workerRun(page, read);
  };
  read();
}

// The book goes away: he looks up, shuts it and tucks it behind the counter,
// and then does whatever asked for him.
function workerPutAwayBook(next) {
  workerStopTimers();
  workerClearAmbient();
  workerMode = 'putAway';
  workerPreload(['putAwayBook']);
  const gen = workerGen;
  workerRun([
    { clip: 'putAwayBook', frame: 0, ms: 260 },  // caught looking up
    { clip: 'putAwayBook', frame: 1, ms: 130 },  // the book shut
    { clip: 'putAwayBook', frame: 2, ms: 120 },
    { clip: 'putAwayBook', frame: 3, ms: 130 },  // tucked under the counter
    { clip: 'putAwayBook', frame: 4, ms: 120 },
    { clip: 'putAwayBook', frame: 5, ms: 180 },
  ], () => {
    if (gen !== workerGen) return;
    workerMode = 'idle';
    if (typeof next === 'function') next();
  });
}

// A bashful ruffle of his hair, then back to his loop.
function workerShy() {
  workerStopTimers();
  workerClearAmbient();
  workerMode = 'shy';
  workerPreload(['shy']);
  const gen = workerGen;
  workerRun([
    { clip: 'shy', frame: 0, ms: 140 },
    { clip: 'shy', frame: 1, ms: 130 },
    { clip: 'shy', frame: 2, ms: 220 },  // blushing, hand in his hair
    { clip: 'shy', frame: 3, ms: 280 },  // holding the bashful smile
    { clip: 'shy', frame: 4, ms: 140 },
    { clip: 'shy', frame: 5, ms: 350 },
  ], () => {
    if (gen !== workerGen) return;
    workerMode = 'idle';
    workerIdle();
    workerScheduleAmbient();
  });
}

// The greeting he gives as the player walks in, and after putting his book away.
function workerGreeting() {
  workerStopTimers();
  workerMode = 'talking';
  workerPreload(['talking']);
  const gen = workerGen;
  workerRun([
    { clip: 'talking', frame: 0, ms: 140 },
    { clip: 'talking', frame: 1, ms: 140 },
    { clip: 'talking', frame: 2, ms: 140 },
    { clip: 'talking', frame: 3, ms: 220 },  // an amused smile
    { clip: 'talking', frame: 4, ms: 140 },
    { clip: 'talking', frame: 5, ms: 140 },
    { clip: 'talking', frame: 6, ms: 140 },
    { clip: 'talking', frame: 7, ms: 350 },  // the pause on his smile
  ], () => {
    if (gen !== workerGen) return;
    workerMode = 'idle';
    workerIdle();
    workerScheduleAmbient();
  });
}

function workerGreet() {
  workerStopTimers();
  workerClearAmbient();
  workerMode = 'greeting';
  const gen = workerGen;
  workerRun([
    { clip: 'reading', frame: 0, ms: cashierRandom(1000, 2000) },  // still reading
  ], () => {
    if (gen !== workerGen) return;
    workerPutAwayBook(workerGreeting);
  });
}

// A line is typed into the box and he talks while it lands, then rests on his
// smile and stays there until the box closes.
function workerTalk(full) {
  const desc = $('#townmap-item-desc');
  const line = String(full || '');
  if (!desc) return;
  // He shuts his book before he says anything at all.
  if (workerMode === 'reading') {
    workerPutAwayBook(() => workerTalk(line));
    return;
  }
  if (workerMode === 'checkout' || workerMode === 'putAway' || workerMode === 'greeting') return;
  workerStopTimers();
  workerClearAmbient();
  workerMode = 'talking';
  workerPreload(['talking']);
  const gen = workerGen;
  desc.textContent = '';
  if (!line) {
    workerMode = 'idle';
    workerIdle();
    workerScheduleAmbient();
    return;
  }
  let typed = 0;
  const type = () => {
    if (gen !== workerGen) return;
    typed += 1;
    desc.textContent = line.slice(0, typed);
    if (typed >= line.length) return;
    workerTalkTimer = setTimeout(type, CASHIER_TYPE_MS);
  };
  type();
  const gestures = [
    { clip: 'talking', frame: 0, ms: 140 },
    { clip: 'talking', frame: 1, ms: 140 },
    { clip: 'talking', frame: 2, ms: 140 },
    { clip: 'talking', frame: 3, ms: 220 },  // an amused smile
    { clip: 'talking', frame: 4, ms: 140 },
    { clip: 'talking', frame: 5, ms: 140 },
    { clip: 'talking', frame: 6, ms: 140 },
    { clip: 'talking', frame: 7, ms: 350 },
  ];
  const keep = () => {
    if (gen !== workerGen || workerMode !== 'talking') return;
    if (typed < line.length) {
      workerRun(gestures, keep);
      return;
    }
    // The line has landed, so he waits on his smile until the card closes.
    workerPicture('talking', 7);
  };
  keep();
}

// The card over the counter has closed, so he goes back to his own loop.
function workerEndTalk() {
  if (workerMode !== 'talking') return;
  workerStopTimers();
  workerMode = 'idle';
  workerIdle();
  workerScheduleAmbient();
}

// One sale: the book goes away, he crosses to the till, rings it up, comes back
// and holds the receipt out.
function workerCheckout(onDone) {
  // He puts his book away before he crosses to the till.
  if (workerMode === 'reading') {
    workerPutAwayBook(() => workerCheckout(onDone));
    return;
  }
  workerStopTimers();
  workerClearAmbient();
  workerMode = 'checkout';
  const gen = workerGen;
  workerPreload(['walkToRegister', 'typingRegister', 'walkFromRegister', 'handReceipt', 'idle']);
  const steps = [];
  // The turn to the till, then the steps across while his box slides.
  steps.push({ clip: 'walkToRegister', frame: 0, ms: 100 });
  // The counter is 738 wide in the art, so a step covers about a fifth of a room
  // a second: a longer walk is the same four stepping frames gone round again.
  const across = Math.abs(WORKER_TILL_LEFT - WORKER_REST_LEFT) / 100;
  const walkMs = Math.max(360, Math.round(across * 738 * 5));
  const passes = Math.max(1, Math.min(6, Math.round(walkMs / 480)));
  for (let pass = 0; pass < passes; pass += 1) {
    for (let frame = 1; frame <= 4; frame += 1) {
      steps.push({
        clip: 'walkToRegister', frame, ms: 120,
        moveTo: pass === 0 && frame === 1 ? WORKER_TILL_LEFT : null,
        moveMs: passes * 480,
      });
    }
  }
  steps.push({ clip: 'walkToRegister', frame: 5, ms: 120 });  // stopped at the till
  // Settling on the till, then two or three passes of the keys.
  steps.push({ clip: 'typingRegister', frame: 0, ms: 150 });
  const rings = 2 + Math.floor(Math.random() * 2);
  for (let pass = 0; pass < rings; pass += 1) {
    for (let frame = 1; frame <= 4; frame += 1) {
      steps.push({ clip: 'typingRegister', frame, ms: 115 });
    }
  }
  steps.push({ clip: 'typingRegister', frame: 5, ms: 400 });  // the total, with a smile
  // The steps back to his own side, and the receipt held out.
  const backPasses = passes;
  for (let pass = 0; pass < backPasses; pass += 1) {
    for (let frame = 0; frame <= 3; frame += 1) {
      steps.push({
        clip: 'walkFromRegister', frame, ms: 120,
        moveTo: pass === 0 && frame === 0 ? WORKER_REST_LEFT : null,
        moveMs: backPasses * 480,
      });
    }
  }
  steps.push({ clip: 'walkFromRegister', frame: 4, ms: 120 });  // stopped, turning forward
  steps.push({ clip: 'walkFromRegister', frame: 5, ms: 120 });
  steps.push({ clip: 'handReceipt', frame: 0, ms: 150 });
  steps.push({ clip: 'handReceipt', frame: 1, ms: 120 });
  // Held out until it is taken, or for a moment after.
  steps.push({ clip: 'handReceipt', frame: 2, ms: 800 });
  steps.push({ clip: 'handReceipt', frame: 3, ms: 280 });  // an empty hand and a smile
  steps.push({ clip: 'handReceipt', frame: 4, ms: 140 });
  steps.push({ clip: 'handReceipt', frame: 5, ms: 200 });
  steps.push({ clip: 'idle', frame: 0, ms: 600 });
  workerRun(steps, () => {
    if (gen !== workerGen) return;
    workerMode = 'idle';
    if (typeof onDone === 'function') onDone();
    workerIdle();
    workerScheduleAmbient();
  });
}

/* ---------------- the pet shop's cat ----------------
   A cat sleeps on the pet shop's counter above the till. Its four clips are
   drawn at six frames a second: it snoozes for two to four naps, stretches
   once, then settles again. Stepping into the shop or tapping it wakes it for a
   look before it drops back off. */

const PET_SHOP_ID = 'pet';

/* Each shopkeeper's picture is aligned by the line just below its lowest opaque
   row, and that line meets the counter's top edge in the interior painting. The
   edges below are measured in the 768 x 1145 interior pictures. A frame that dips
   past its usual cut line is drawn in front of the counter, over the front copy of
   the interior that hides everyone else's lower body. */
const TOWN_COUNTER_TOP = {
  [CASHIER_SHOP_ID]: 284 / 1145,
  [WORKER_SHOP_ID]: 309 / 1145,
  [SALON_SHOP_ID]: 284 / 1145,
  [CASHIER_THIRD_SHOP_ID]: 331 / 1145,
  [FORMAL_DRESS_SHOP_ID]: 276 / 1145,
  [PET_SHOP_ID]: 290 / 1145,
};
// The cat lies on the middle of the top surface, below its upper edge. Its box
// keeps the middle of the counter horizontally, as it always has.
const TOWN_CAT_SURFACE_TOP = 310 / 1145;
const TOWN_CAT_REST_LEFT = 30;

function townFigureDefaultLeft(shopId) {
  if (shopId === SALON_SHOP_ID) return SALON_REST_LEFT;
  if (shopId === FORMAL_DRESS_SHOP_ID) return FORMAL_REST_LEFT;
  if (shopId === WORKER_SHOP_ID) return WORKER_REST_LEFT;
  if (shopId === PET_SHOP_ID) return TOWN_CAT_REST_LEFT;
  return CASHIER_REST_LEFT;
}

function townFigureWidth(shopId) {
  return shopId === SALON_SHOP_ID || shopId === PET_SHOP_ID ? 22 : 29;
}

function townFigureFrameSize(shopId, frame) {
  if (shopId === SALON_SHOP_ID && frame === '01_idle_01') return { w: 300, h: 300 };
  return { w: 320, h: 320 };
}

// The anchor inside the frame: the bottom-middle point, or the point where the
// counter edge was placed when the pictures were drawn.
function townFigureAnchors(shopId, size) {
  const w = size.w, h = size.h;
  if (shopId === PET_SHOP_ID) {
    return w === 372 && h === 292
      ? { x: 176 / 372, y: 277 / 292 }
      : { x: 152 / 320, y: 272 / 320 };
  }
  if (shopId === WORKER_SHOP_ID) {
    return w >= 512 ? { x: 252.5 / 512, y: 496 / 512 } : { x: 158 / 320, y: 310 / 320 };
  }
  if (shopId === SALON_SHOP_ID) {
    // The primary 512 pack is anchored at (278, 496); the smaller alternate
    // packs sit flush at the canvas bottom, centred at 50%.
    return w >= 512 || h >= 512
      ? { x: 278 / 512, y: 496 / 512 }
      : { x: 0.5, y: 1 };
  }
  if (shopId === CASHIER_THIRD_SHOP_ID) {
    return w >= 512 ? { x: 285 / 512, y: 470 / 512 } : { x: 178 / 320, y: 294 / 320 };
  }
  if (shopId === FORMAL_DRESS_SHOP_ID) {
    return w >= 512 ? { x: 278.5 / 512, y: 508 / 512 } : { x: 174 / 320, y: 317 / 320 };
  }
  return w >= 512 ? { x: 284.5 / 512, y: 440 / 512 } : { x: 177.5 / 320, y: 275 / 320 };
}

function townFigureDrawsInFront(shopId, frame) {
  if (shopId === WORKER_SHOP_ID) return /^06_reading_book_/.test(frame);
  if (shopId === CASHIER_SHOP_ID) {
    if (/^1_bored_tapping_frame_/.test(frame)) return true;
    if (/^1b_bored_tapping_long_frame_/.test(frame)) return true;
    if (/^4_walking_left_to_lean_frame_[34]$/.test(frame)) return true;
    return frame === '3_walking_right_frame_3';
  }
  return false;
}

function placeTownFigure(box, shopId, left, frame, flip, art) {
  if (!box) return;
  const naturalW = art && art.naturalWidth;
  const naturalH = art && art.naturalHeight;
  const size = naturalW && naturalH ? { w: naturalW, h: naturalH } : townFigureFrameSize(shopId, frame);
  const anchor = townFigureAnchors(shopId, size);
  const width = townFigureWidth(shopId);
  const targetLeft = Number(left);
  const targetX = (Number.isFinite(targetLeft) ? targetLeft : townFigureDefaultLeft(shopId)) + width / 2;
  const anchorX = flip ? 1 - anchor.x : anchor.x;
  const top = shopId === PET_SHOP_ID
    ? TOWN_CAT_SURFACE_TOP
    : (TOWN_COUNTER_TOP[shopId] || TOWN_COUNTER_TOP[CASHIER_SHOP_ID]);
  box.style.left = targetX.toFixed(3) + '%';
  box.style.top = (top * 100).toFixed(3) + '%';
  box.style.bottom = 'auto';
  box.style.width = width + '%';
  box.style.aspectRatio = size.w + ' / ' + size.h;
  box.style.transform = 'translate(' + (-anchorX * 100).toFixed(3) + '%, ' +
    (-anchor.y * 100).toFixed(3) + '%)';
  box.classList.toggle('in-front', shopId === PET_SHOP_ID || townFigureDrawsInFront(shopId, frame));
}

// Six frames a second, so every frame of every clip is held for this beat.
const PET_CAT_FRAME_MS = 165;
// The cat's pauses: the breath it takes at the end of a nap, the look it holds
// on the last frame of sitting up, and the moment it rests after a wash.
const PET_CAT_NAP_PAUSE_MS = 900;
const PET_CAT_NOTICE_HOLD_MS = 1200;
const PET_CAT_WASH_PAUSE_MS = 450;

let petCatTimer = 0;
let petCatGen = 0;
let petCatMode = 'snoozing';
// How many naps it still has to take before it stretches.
let petCatNapsLeft = 0;

function petCatInPetShop() {
  return townMapInsideShopId === PET_SHOP_ID;
}

function petCatPicture(clipName, frameIndex) {
  const art = $('#townmap-cat-art');
  const box = $('#townmap-cat');
  const clips = typeof PET_SHOP_CAT_CLIPS !== 'undefined' ? PET_SHOP_CAT_CLIPS : null;
  const clip = clips ? clips[clipName] : null;
  if (!art || !clip || !clip.length) return;
  const frame = clip[Math.max(0, Math.min(clip.length - 1, frameIndex))];
  const src = typeof petShopCatFrameUrl === 'function' ? petShopCatFrameUrl(frame) : '';
  if (src && art.getAttribute('src') !== src) art.src = src;
  if (box) placeTownFigure(box, PET_SHOP_ID, TOWN_CAT_REST_LEFT, frame, false, art);
}

// Every frame of a clip is fetched before it plays, so no frame is shown late.
function petCatPreload(clipNames) {
  const clips = typeof PET_SHOP_CAT_CLIPS !== 'undefined' ? PET_SHOP_CAT_CLIPS : null;
  if (!clips || typeof petShopCatFrameUrl !== 'function') return;
  clipNames.forEach((clipName) => {
    (clips[clipName] || []).forEach((frame) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = petShopCatFrameUrl(frame);
    });
  });
}

// The frames of one clip, from `first` to `last` as its files number them, each
// held for the six-a-second beat. A last before the first plays it backwards,
// which is how the cat lowers itself nose first.
function petCatFrameSteps(clipName, first, last) {
  const clips = typeof PET_SHOP_CAT_CLIPS !== 'undefined' ? PET_SHOP_CAT_CLIPS : null;
  const frames = clips ? clips[clipName] : null;
  if (!frames || !frames.length) return [];
  const from = Math.max(1, Math.min(frames.length, Number(first) || 1));
  const to = Math.max(1, Math.min(frames.length, Number(last) || frames.length));
  const steps = [];
  const direction = to >= from ? 1 : -1;
  for (let number = from; number !== to + direction; number += direction) {
    steps.push({ clip: clipName, frame: number - 1, ms: PET_CAT_FRAME_MS });
  }
  return steps;
}

// One chain of frames, each held for its own time.
function petCatRun(steps, onDone) {
  const gen = petCatGen;
  let index = 0;
  const step = () => {
    if (gen !== petCatGen) return;
    if (index >= steps.length) {
      if (typeof onDone === 'function') onDone();
      return;
    }
    const entry = steps[index];
    index += 1;
    petCatPicture(entry.clip, entry.frame);
    petCatTimer = setTimeout(step, entry.ms);
  };
  step();
}

function petCatStopAll() {
  petCatGen += 1;
  clearTimeout(petCatTimer);
  petCatTimer = 0;
  petCatMode = 'snoozing';
  const box = $('#townmap-cat');
  if (box) box.classList.add('hidden');
  const art = $('#townmap-cat-art');
  if (art) art.removeAttribute('src');
}

// Two to four naps before the cat stretches.
function petCatNapCount() {
  return 2 + Math.floor(Math.random() * 3);
}

function petCatStart() {
  const box = $('#townmap-cat');
  if (!box || !$('#townmap-cat-art')) return;
  // Coming back into the room does not restart the cat.
  if (!box.classList.contains('hidden')) return;
  box.classList.remove('hidden');
  petCatPicture('snoozing', 0);
  petCatPreload(['snoozing', 'sittingUp']);
  // The player has just walked in, so the cat looks up before it sleeps again.
  petCatNotice();
}

function petCatNap() {
  if (!petCatInPetShop()) return;
  petCatMode = 'snoozing';
  const gen = petCatGen;
  petCatNapsLeft -= 1;
  const steps = petCatFrameSteps('snoozing');
  if (!steps.length) return;
  // The last frame is held: the cat breathes out at the end of a nap.
  steps[steps.length - 1].ms = PET_CAT_NAP_PAUSE_MS;
  petCatRun(steps, () => {
    if (gen !== petCatGen) return;
    if (petCatNapsLeft > 0) {
      petCatNap();
      return;
    }
    petCatStretch();
  });
}

// A roll on the counter, or one or two washes of its paws.
function petCatStretch() {
  if (!petCatInPetShop()) return;
  petCatMode = 'stretching';
  petCatNapsLeft = petCatNapCount();
  const gen = petCatGen;
  let steps = [];
  if (Math.random() < 0.5) {
    petCatPreload(['rolling']);
    steps = petCatFrameSteps('rolling');
  } else {
    petCatPreload(['lickingPaws']);
    const washes = Math.random() < 0.5 ? 1 : 2;
    for (let round = 0; round < washes; round += 1) {
      steps = steps.concat(petCatFrameSteps('lickingPaws'));
    }
    if (steps.length) steps[steps.length - 1].ms = PET_CAT_WASH_PAUSE_MS;
  }
  if (!steps.length) return;
  petCatRun(steps, () => {
    if (gen !== petCatGen) return;
    petCatNap();
  });
}

// A tap on the cat, or stepping into the shop, wakes it: it sits up, holds the
// look, then either washes a paw or settles back down nose first.
function petCatNotice() {
  if (!petCatInPetShop()) return;
  if (petShopCatMode !== 'counter') return;
  if (petCatMode === 'noticing') return;
  petCatGen += 1;
  clearTimeout(petCatTimer);
  petCatTimer = 0;
  petCatMode = 'noticing';
  petCatNapsLeft = petCatNapCount();
  const gen = petCatGen;
  petCatPreload(['sittingUp', 'lickingPaws']);
  const steps = petCatFrameSteps('sittingUp');
  if (!steps.length) return;
  steps[steps.length - 1].ms = PET_CAT_NOTICE_HOLD_MS;
  if (Math.random() < 0.5) {
    steps.push(...petCatFrameSteps('lickingPaws'));
    steps[steps.length - 1].ms = PET_CAT_WASH_PAUSE_MS;
  } else {
    // Down the way it came up, nose first, and back to lying on the counter.
    steps.push(...petCatFrameSteps('sittingUp', 22, 1));
  }
  petCatRun(steps, () => {
    if (gen !== petCatGen) return;
    petCatNap();
  });
}

/* ---------------- the pet shop cat's trips to the floor ----------------
   The ginger counter cat only jumps down while the supply shelves are showing.
   It plays its jump-down pictures in place, then walks onto the floor and stays
   there for a few activities before returning to the counter. Leaving the supply
   page hides it and asks it to return after its current activity. */

const PET_SHOP_CAT_FLOOR_GROUND = 76;
const PET_SHOP_CAT_FLOOR_LEFT = 22;
const PET_SHOP_CAT_FLOOR_RIGHT = 77;
const PET_SHOP_CAT_FLOOR_OFF_LEFT = -14;
const PET_SHOP_CAT_FLOOR_OFF_RIGHT = 114;

function petShopCatRandom(min, max) {
  return min + Math.random() * (max - min);
}

// Every floor beat gets the same little variation so the loop never ticks.
function petShopCatJitter(ms) {
  return ms * petShopCatRandom(0.85, 1.15);
}

function petShopCatPreloadExcursion() {
  if (petShopCatPreloaded) return;
  if (typeof petShopCatFrameUrl !== 'function') return;
  petShopCatPreloaded = true;
  const names = [];
  (typeof PET_SHOP_CAT_JUMP_DOWN_STEPS !== 'undefined' ? PET_SHOP_CAT_JUMP_DOWN_STEPS : [])
    .forEach((step) => names.push(step.name));
  (typeof PET_SHOP_CAT_JUMP_UP_STEPS !== 'undefined' ? PET_SHOP_CAT_JUMP_UP_STEPS : [])
    .forEach((step) => names.push(step.name));
  if (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined') {
    Object.keys(PET_SHOP_CAT_FLOOR_CLIPS).forEach((clip) => {
      (PET_SHOP_CAT_FLOOR_CLIPS[clip] || []).forEach((name) => names.push(name));
    });
  }
  names.forEach((name) => {
    const image = new Image();
    image.decoding = 'async';
    image.src = petShopCatFrameUrl(name);
  });
}

function petShopCatCounterFrame(name) {
  const art = $('#townmap-cat-art');
  const box = $('#townmap-cat');
  if (!art || !box) return;
  const src = typeof petShopCatFrameUrl === 'function' ? petShopCatFrameUrl(name) : '';
  if (src && art.getAttribute('src') !== src) art.src = src;
  placeTownFigure(box, PET_SHOP_ID, TOWN_CAT_REST_LEFT, name, false, art);
}

function petShopCatHideCounter() {
  const box = $('#townmap-cat');
  if (box) box.classList.add('hidden');
}

function petShopCatHideFloorCat() {
  const box = $('#townmap-floor-cat');
  if (box) box.classList.add('hidden');
}

function petShopCatCancelJumpTimer() {
  if (!petShopCatJumpTimer) return;
  clearTimeout(petShopCatJumpTimer);
  petShopCatJumpTimer = 0;
}

function petShopCatCancel() {
  petShopCatGen += 1;
  clearTimeout(petShopCatTimer);
  petShopCatTimer = 0;
  petShopCatCancelJumpTimer();
}

// Leaving the pet shop puts the cat back on its counter as it was found.
function petShopCatReset() {
  petShopCatCancel();
  petShopCatMode = 'inactive';
  petShopCatFloorState = null;
  petShopCatCooldownUntil = 0;
  petCatStopAll();
  petShopCatHideFloorCat();
}

function petShopCatScheduleJumpDown() {
  if (petShopCatJumpTimer) return;
  if (petShopCatMode !== 'counter') return;
  if (townMapInsideShopId !== PET_SHOP_ID || petShopRoom !== 'supplies') return;
  const now = performance.now();
  let wait = petShopCatRandom(2500, 6000);
  if (now < petShopCatCooldownUntil) {
    wait = Math.max(wait, petShopCatCooldownUntil - now + petShopCatRandom(0, 1500));
  }
  petShopCatJumpTimer = setTimeout(() => {
    petShopCatJumpTimer = 0;
    if (petShopCatMode !== 'counter') return;
    if (townMapInsideShopId !== PET_SHOP_ID || petShopRoom !== 'supplies') return;
    petShopCatBeginJumpDown();
  }, wait);
}

function petShopCatEnterRoom() {
  if (townMapInsideShopId !== PET_SHOP_ID) return;
  const onSuppliesPage = petShopRoom === 'supplies';
  if (petShopCatMode === 'inactive') {
    petShopCatMode = 'counter';
    petShopCatCooldownUntil = 0;
    petCatStart();
    if (onSuppliesPage) {
      petShopCatPreloadExcursion();
      petShopCatScheduleJumpDown();
    }
    return;
  }
  if (petShopCatMode === 'counter') {
    petCatStart();
    if (onSuppliesPage) {
      petShopCatPreloadExcursion();
      petShopCatScheduleJumpDown();
    } else petShopCatCancelJumpTimer();
    return;
  }
  if (!onSuppliesPage) {
    petShopCatCancelJumpTimer();
    if (petShopCatMode === 'floor' && petShopCatFloorState) {
      petShopCatFloorState.returnRequested = true;
    }
    if (petShopCatMode === 'floor' || petShopCatMode === 'waitingEntry' ||
        petShopCatMode === 'exitDelay' || petShopCatMode === 'jumpingDown' ||
        petShopCatMode === 'jumpingUp') {
      petShopCatHideCounter();
      petShopCatHideFloorCat();
    }
    return;
  }
  if (petShopCatMode === 'floor') {
    petShopCatPreloadExcursion();
    if (petShopCatFloorState) {
      petShopCatFloorPaintFrame(petShopCatFloorState.lastFrame, petShopCatFloorState);
    }
  } else if (petShopCatMode === 'exitDelay' && !petShopCatTimer) {
    petShopCatBeginJumpUp();
  } else if (petShopCatMode === 'waitingEntry') {
    petShopCatHideCounter();
    petShopCatHideFloorCat();
  } else if (petShopCatMode === 'jumpingDown' || petShopCatMode === 'jumpingUp') {
    const box = $('#townmap-cat');
    if (box) box.classList.remove('hidden');
  }
}

function petShopCatBeginJumpDown() {
  if (townMapInsideShopId !== PET_SHOP_ID || petShopRoom !== 'supplies') return;
  if (petShopCatMode !== 'counter') return;
  petShopCatCancel();
  petCatStopAll();
  petShopCatMode = 'jumpingDown';
  petShopCatHideFloorCat();
  petShopCatPreloadExcursion();
  const gen = petShopCatGen;
  const box = $('#townmap-cat');
  if (box) box.classList.remove('hidden');
  const steps = typeof PET_SHOP_CAT_JUMP_DOWN_STEPS !== 'undefined' ? PET_SHOP_CAT_JUMP_DOWN_STEPS : [];
  if (!steps.length) {
    petShopCatHideCounter();
    petShopCatMode = 'counter';
    return;
  }
  let index = 0;
  const step = () => {
    if (gen !== petShopCatGen) return;
    if (index >= steps.length) {
      // The tenth down picture is empty: the counter cat is gone.
      petShopCatHideCounter();
      petShopCatMode = 'waitingEntry';
      petShopCatTimer = setTimeout(() => {
        petShopCatTimer = 0;
        if (gen !== petShopCatGen) return;
        petShopCatEnterFloor();
      }, petShopCatRandom(500, 800));
      return;
    }
    const entry = steps[index++];
    petShopCatCounterFrame(entry.name);
    petShopCatTimer = setTimeout(step, entry.ms);
  };
  step();
}

function petShopCatEnterFloor() {
  petShopCatMode = 'floor';
  const gen = petShopCatGen;
  const fromLeft = Math.random() < 0.5;
  const walkFrames = (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined' && PET_SHOP_CAT_FLOOR_CLIPS.walk) ||
    ['cat_walk_01'];
  const state = {
    x: fromLeft ? PET_SHOP_CAT_FLOOR_OFF_LEFT : PET_SHOP_CAT_FLOOR_OFF_RIGHT,
    flipped: fromLeft,
    speedPct: petShopCatRandom(28, 38) / 512 * 100,
    targetX: 50,
    lastFrame: walkFrames[0],
    activitiesDone: 0,
    activityGoal: 3 + Math.floor(Math.random() * 3),
    visitEndsAt: 0,
    returnRequested: petShopRoom !== 'supplies',
  };
  petShopCatFloorState = state;
  petShopCatFloorPaintFrame(state.lastFrame, state);
  petShopCatFloorWalk(gen, state, petShopCatRandom(28, 72), () => {
    if (gen !== petShopCatGen) return;
    state.visitEndsAt = performance.now() + petShopCatRandom(25000, 55000);
    petShopCatTimer = setTimeout(() => {
      petShopCatTimer = 0;
      if (gen !== petShopCatGen) return;
      petShopCatFloorNextActivity(gen, state);
    }, petShopCatJitter(petShopCatRandom(400, 900)));
  });
}

function petShopCatFloorPaintFrame(frameName, state) {
  const box = $('#townmap-floor-cat');
  const art = $('#townmap-floor-cat-art');
  if (!box || !art || !state) return;
  state.lastFrame = frameName;
  const src = typeof petShopCatFrameUrl === 'function' ? petShopCatFrameUrl(frameName) : '';
  if (src && art.getAttribute('src') !== src) art.src = src;
  art.classList.toggle('mirrored', !!state.flipped);
  box.style.left = state.x.toFixed(3) + '%';
  box.style.top = PET_SHOP_CAT_FLOOR_GROUND.toFixed(3) + '%';
  box.style.width = townFigureWidth(PET_SHOP_ID) + '%';
  box.style.aspectRatio = '320 / 320';
  box.style.transform = 'translate(' + (-152 / 320 * 100).toFixed(3) + '%, ' +
    (-272 / 320 * 100).toFixed(3) + '%)';
  const visible = townMapInsideShopId === PET_SHOP_ID && petShopRoom === 'supplies' &&
    petShopCatMode === 'floor';
  box.classList.toggle('hidden', !visible);
}

function petShopCatFloorWalk(gen, state, targetX, onDone) {
  state.targetX = targetX;
  const frames = (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined' && PET_SHOP_CAT_FLOOR_CLIPS.walk) || [];
  if (!frames.length) {
    if (typeof onDone === 'function') onDone();
    return;
  }
  let index = 0;
  const step = () => {
    if (gen !== petShopCatGen) return;
    const ms = petShopCatJitter(petShopCatRandom(140, 175));
    const dx = state.targetX - state.x;
    if (Math.abs(dx) > 0.01) {
      const stepDist = state.speedPct * ms / 1000;
      const dir = dx >= 0 ? 1 : -1;
      state.x = Math.abs(dx) <= stepDist ? state.targetX : state.x + dir * stepDist;
      state.flipped = dir > 0;
    }
    petShopCatFloorPaintFrame(frames[index % frames.length], state);
    index += 1;
    if (Math.abs(state.targetX - state.x) <= 0.01) {
      if (typeof onDone === 'function') onDone();
      return;
    }
    petShopCatTimer = setTimeout(step, ms);
  };
  step();
}

function petShopCatFloorRunFrames(gen, state, steps, onDone) {
  let index = 0;
  const next = () => {
    if (gen !== petShopCatGen) return;
    if (index >= steps.length) {
      if (typeof onDone === 'function') onDone();
      return;
    }
    const step = steps[index++];
    petShopCatFloorPaintFrame(step.frame, state);
    petShopCatTimer = setTimeout(next, step.ms);
  };
  next();
}

function petShopCatFloorNextActivity(gen, state) {
  if (gen !== petShopCatGen) return;
  const now = performance.now();
  if (state.returnRequested || state.activitiesDone >= state.activityGoal ||
      (state.visitEndsAt && now >= state.visitEndsAt)) {
    petShopCatFloorExit(gen, state);
    return;
  }
  state.activitiesDone += 1;
  const roll = Math.random();
  if (roll < 0.35) petShopCatFloorWalkActivity(gen, state);
  else if (roll < 0.60) petShopCatFloorSit(gen, state);
  else if (roll < 0.80) petShopCatFloorLick(gen, state);
  else petShopCatFloorRoll(gen, state);
}

function petShopCatFloorWalkActivity(gen, state, onDone) {
  const durationSec = petShopCatRandom(1.8, 4.2);
  const reach = state.speedPct * durationSec;
  let dir = Math.random() < 0.5 ? -1 : 1;
  let target = state.x + dir * reach;
  if (target < PET_SHOP_CAT_FLOOR_LEFT || target > PET_SHOP_CAT_FLOOR_RIGHT ||
      Math.abs(target - state.x) < 6) {
    dir = -dir;
    target = state.x + dir * reach;
  }
  target = Math.max(PET_SHOP_CAT_FLOOR_LEFT, Math.min(PET_SHOP_CAT_FLOOR_RIGHT, target));
  const done = () => {
    if (gen !== petShopCatGen) return;
    if (typeof onDone === 'function') onDone();
    else petShopCatFloorNextActivity(gen, state);
  };
  if (Math.abs(target - state.x) < 3) {
    petShopCatTimer = setTimeout(() => {
      petShopCatTimer = 0;
      done();
    }, petShopCatJitter(petShopCatRandom(450, 900)));
    return;
  }
  petShopCatFloorWalk(gen, state, target, () => {
    if (gen !== petShopCatGen) return;
    const frames = (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined' && PET_SHOP_CAT_FLOOR_CLIPS.walk) || [];
    if (frames.length) petShopCatFloorPaintFrame(frames[0], state);
    // Pause briefly at the end of the walk.
    petShopCatTimer = setTimeout(() => {
      petShopCatTimer = 0;
      done();
    }, petShopCatJitter(petShopCatRandom(400, 900)));
  });
}

function petShopCatFloorSit(gen, state, onDone) {
  const frames = (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined' && PET_SHOP_CAT_FLOOR_CLIPS.sitSwish) || [];
  if (!frames.length) {
    if (typeof onDone === 'function') onDone();
    else petShopCatFloorNextActivity(gen, state);
    return;
  }
  // Rest on the first sitting picture before the tail starts to swish.
  petShopCatFloorPaintFrame(frames[0], state);
  petShopCatTimer = setTimeout(() => {
    petShopCatTimer = 0;
    if (gen !== petShopCatGen) return;
    const cycles = 1 + Math.floor(Math.random() * 3);
    const order = [0, 1, 2, 3, 2, 1, 0];
    const steps = [];
    for (let cycle = 0; cycle < cycles; cycle += 1) {
      order.forEach((idx) => {
        const frame = frames[idx];
        if (steps.length && steps[steps.length - 1].frame === frame) return;
        steps.push({ frame, ms: petShopCatJitter(petShopCatRandom(190, 240)) });
      });
    }
    petShopCatFloorRunFrames(gen, state, steps, () => {
      if (gen !== petShopCatGen) return;
      if (typeof onDone === 'function') onDone();
      else petShopCatFloorNextActivity(gen, state);
    });
  }, petShopCatJitter(petShopCatRandom(800, 1800)));
}

function petShopCatFloorLick(gen, state, onDone) {
  const frames = (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined' && PET_SHOP_CAT_FLOOR_CLIPS.lickPaws) || [];
  const steps = frames.map((frame) => ({ frame, ms: petShopCatJitter(210) }));
  petShopCatFloorRunFrames(gen, state, steps, () => {
    if (gen !== petShopCatGen) return;
    if (typeof onDone === 'function') onDone();
    else petShopCatFloorNextActivity(gen, state);
  });
}

function petShopCatFloorGetUp(gen, state, onDone) {
  const frames = (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined' && PET_SHOP_CAT_FLOOR_CLIPS.getUp) || [];
  const steps = frames.map((frame) => ({
    frame,
    ms: petShopCatJitter(petShopCatRandom(360, 480)),
  }));
  petShopCatFloorRunFrames(gen, state, steps, () => {
    if (gen !== petShopCatGen) return;
    if (typeof onDone === 'function') onDone();
  });
}

function petShopCatFloorRoll(gen, state) {
  const frames = (typeof PET_SHOP_CAT_FLOOR_CLIPS !== 'undefined' && PET_SHOP_CAT_FLOOR_CLIPS.bellyRoll) || [];
  const getUp = () => {
    if (gen !== petShopCatGen) return;
    petShopCatFloorGetUp(gen, state, () => {
      if (gen !== petShopCatGen) return;
      const next = () => {
        if (gen !== petShopCatGen) return;
        petShopCatFloorNextActivity(gen, state);
      };
      // Out of the roll it settles into sitting or walks away.
      if (Math.random() < 0.5) petShopCatFloorSit(gen, state, next);
      else petShopCatFloorWalkActivity(gen, state, next);
    });
  };
  if (!frames.length) {
    getUp();
    return;
  }
  const steps = [{ frame: frames[0], ms: petShopCatJitter(340) }];
  const cycles = 2 + Math.floor(Math.random() * 3);
  for (let cycle = 0; cycle < cycles; cycle += 1) {
    [1, 2, 3, 2].forEach((idx) => {
      steps.push({ frame: frames[idx], ms: petShopCatJitter(petShopCatRandom(220, 310)) });
    });
  }
  petShopCatFloorRunFrames(gen, state, steps, getUp);
}

function petShopCatFloorExit(gen, state) {
  if (gen !== petShopCatGen) return;
  state.flipped = false;
  petShopCatFloorWalk(gen, state, PET_SHOP_CAT_FLOOR_OFF_LEFT, () => {
    if (gen !== petShopCatGen) return;
    petShopCatHideFloorCat();
    petShopCatMode = 'exitDelay';
    petShopCatTimer = setTimeout(() => {
      petShopCatTimer = 0;
      if (gen !== petShopCatGen) return;
      petShopCatBeginJumpUp();
    }, petShopCatRandom(3500, 6500));
  });
}

function petShopCatResumeCounterIdle() {
  const box = $('#townmap-cat');
  if (!box || !$('#townmap-cat-art')) return;
  if (townMapInsideShopId !== PET_SHOP_ID) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  petCatGen += 1;
  clearTimeout(petCatTimer);
  petCatTimer = 0;
  petCatMode = 'snoozing';
  petCatNapsLeft = petCatNapCount();
  petCatPicture('snoozing', 0);
  petCatPreload(['snoozing', 'sittingUp']);
  petCatNap();
}

function petShopCatBeginJumpUp() {
  if (townMapInsideShopId !== PET_SHOP_ID) return;
  if (petShopRoom !== 'supplies') {
    petShopCatMode = 'exitDelay';
    petShopCatHideCounter();
    petShopCatHideFloorCat();
    return;
  }
  petShopCatCancel();
  const gen = petShopCatGen;
  petShopCatHideFloorCat();
  petShopCatMode = 'jumpingUp';
  petShopCatPreloadExcursion();
  const box = $('#townmap-cat');
  if (box) box.classList.remove('hidden');
  const steps = typeof PET_SHOP_CAT_JUMP_UP_STEPS !== 'undefined' ? PET_SHOP_CAT_JUMP_UP_STEPS : [];
  if (!steps.length) {
    petShopCatMode = 'counter';
    petShopCatResumeCounterIdle();
    return;
  }
  let index = 0;
  const step = () => {
    if (gen !== petShopCatGen) return;
    if (index >= steps.length) {
      petShopCatMode = 'counter';
      petShopCatCooldownUntil = performance.now() + petShopCatRandom(45000, 90000);
      petShopCatResumeCounterIdle();
      petShopCatScheduleJumpDown();
      return;
    }
    const entry = steps[index++];
    petShopCatCounterFrame(entry.name);
    petShopCatTimer = setTimeout(step, entry.ms);
  };
  step();
}

// A purchase while the cat is off the counter leaps it straight back up.
function petShopCatOnPurchase() {
  if (townMapInsideShopId !== PET_SHOP_ID) return;
  if (!['waitingEntry', 'floor', 'exitDelay'].includes(petShopCatMode)) return;
  petShopCatBeginJumpUp();
}

function shopItemHasImage(item) {
  if (!item) return false;
  // Wall and floor art is cut on demand rather than kept in ASSET_CROPS, so it is
  // checked against the file list instead.
  if (item.category === 'wall' || item.category === 'floor') return !!ROOM_SURFACE_SOURCES[item.id];
  if (item.category === 'backgrounds') return DRESS_UP_BACKGROUND_BY_ID.has(item.id);
  if (item.tintOf) return !!ASSET_CROPS[item.tintOf];
  const angles = FURNITURE_ANGLE_ART[item.id];
  return !!ASSET_CROPS[item.id] || !!(angles &&
    (ASSET_CROPS[angles.front] || ASSET_CROPS[angles.back]));
}

function shopItemHasMissingArtwork(item) {
  if (!item || typeof isAssetKeyFailed !== 'function' || typeof assetKeysForCatalogId !== 'function') return false;
  // Animation frames are extra for fish tanks; the shop needs only the picture
  // that is shown on the card.
  const keys = assetKeysForCatalogId(item.id).filter((key) => !/_frame_\d{2}$/.test(key));
  return keys.some((key) => isAssetKeyFailed(key));
}

function shopItemCanBeListed(item) {
  const requiredPlayerLevel = Number(item && item.playerLevelUnlock) || 0;
  const playerLevel = Math.max(1, Number(S && S.playerLevel) || 1);
  // A variant is reached through its lead card's picker, so it is never listed on
  // its own; Decorate still offers every one of them.
  return !!item && !item.shopHidden && !item.starterOnly && !item.variantOf &&
    (!requiredPlayerLevel || playerLevel >= requiredPlayerLevel || (S && S.unlockAllItems)) &&
    shopItemHasImage(item) && !shopItemHasMissingArtwork(item);
}

// An item only has a picture if its artwork actually arrived: a catalogue row
// whose file is gone leaves the wardrobe entry blank, so it is dropped.
function wardrobeItemHasArtwork(item) {
  if (!item) return false;
  if (item.category === 'backgrounds') return DRESS_UP_BACKGROUND_BY_ID.has(item.id);
  if (item.category === 'wall' || item.category === 'floor') return !!ROOM_SURFACE_SOURCES[item.id];
  if (item.tintOf) return !!(ASSETS[item.tintOf] && ASSETS[item.tintOf].width);
  const angles = FURNITURE_ANGLE_ART[item.id];
  if (angles && ((ASSETS[angles.front] && ASSETS[angles.front].width) ||
      (ASSETS[angles.back] && ASSETS[angles.back].width))) return true;
  if (ASSETS[item.id] && ASSETS[item.id].width) return true;
  const thumbnailId = item.thumbnailId;
  return !!(thumbnailId && ASSETS[thumbnailId] && ASSETS[thumbnailId].width);
}

function pruneInventoryWithoutArtwork() {
  if (!S || !Array.isArray(S.inventory)) return;
  const removed = new Set();
  S.inventory = S.inventory.filter((id) => {
    if (typeof CHARMS !== 'undefined' && CHARMS.some((charm) => charm.id === id)) return true;
    const item = shopItemById(id);
    if (!item) {
      removed.add(id);
      return false;
    }
    if (wardrobeItemHasArtwork(item)) return true;
    removed.add(id);
    return false;
  });
  if (!removed.size) return;
  const look = S.look && typeof S.look === 'object' ? S.look : {};
  ['hair', 'top', 'dress', 'outerwear', 'bottom', 'tights', 'shoes', 'makeup', 'effect'].forEach((slot) => {
    if (removed.has(look[slot])) look[slot] = '';
  });
  if (!look.hair) look.hair = DEFAULT_HAIR_ID;
  look.accessories = (Array.isArray(look.accessories) ? look.accessories : [])
    .filter((id) => !removed.has(id));
  S.look = look;
  if (removed.has(S.avatarBackgroundId)) S.avatarBackgroundId = '';
  if (removed.has(S.roomWallId)) S.roomWallId = ROOM_DEFAULT_WALL_ID;
  if (removed.has(S.roomFloorId)) S.roomFloorId = ROOM_DEFAULT_FLOOR_ID;
  ['tempUnlockGrantedItems', 'unlockAllGrantedItems', 'unlockNowGrantedItems', 'unlockablesGrantedItems']
    .forEach((key) => {
      if (Array.isArray(S[key])) S[key] = S[key].filter((id) => !removed.has(id));
    });
  S.wornCharms = (Array.isArray(S.wornCharms) ? S.wornCharms : [])
    .filter((id) => !removed.has(id));
  S.wishlist = (Array.isArray(S.wishlist) ? S.wishlist : [])
    .filter((entry) => entry && !removed.has(entry.id));
  save();
  if (typeof updateUI === 'function') updateUI();
  if (typeof renderAvatarBackground === 'function') renderAvatarBackground();
  if (typeof drawProfileAvatar === 'function') drawProfileAvatar();
  if (currentScreen === 'shop' && typeof renderShop === 'function') renderShop();
  if (currentScreen === 'dressup' && typeof renderDressItems === 'function') renderDressItems();
  if (currentScreen === 'decorate' && typeof renderDecorPanel === 'function') renderDecorPanel();
  if ((currentScreen === 'room' || currentScreen === 'decorate') && typeof drawRoom === 'function') drawRoom();
}

function currentRareStock(now) {
  const block = Math.floor(now / SHOP_ROTATION_MS);
  const itemsForSale = SHOP_RARE_ITEMS.filter(shopItemCanBeListed);
  const items = [];
  if (itemsForSale.length) {
    const start = (block * 6) % itemsForSale.length;
    for (let i = 0; i < Math.min(6, itemsForSale.length); i++) {
      items.push(itemsForSale[(start + i * 5) % itemsForSale.length]);
    }
  }
  return { block, items, endsAt: (block + 1) * SHOP_ROTATION_MS };
}

function pruneWishlist() {
  const before = S.wishlist.length;
  S.wishlist = S.wishlist.filter((entry) => entry && entry.id && entry.expiresAt > Date.now());
  if (S.wishlist.length !== before) save();
}

function shopItemById(id) {
  return SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS, ROOM_SURFACE_ITEMS, DRESS_UP_BACKGROUND_ITEMS).find((item) => item.id === id);
}

function formatShopTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return hours + ':' + String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

function shopItemCareerLockMessage(item) {
  if (S && S.unlockAllItems) return '';
  if (!Object.prototype.hasOwnProperty.call(item, 'careerUnlock')) return '';
  const unlock = item.careerUnlock;
  if (!unlock) return 'Career unlock level pending';
  const career = CAREERS.find((entry) => entry.id === unlock.careerId);
  const careerTitle = career ? career.name : 'Career';
  return S.career === unlock.careerId && S.careerLevel >= unlock.level
    ? '' : 'Unlocks at ' + careerTitle + ' Level ' + unlock.level;
}

function shopItemsForCategory(now) {
  if (shopCategory === 'rare') return currentRareStock(now).items;
  if (shopCategory === 'furniture') {
    const basics = SHOP_BASE_ITEMS.filter((item) => item.category === 'furniture' && shopItemCanBeListed(item));
    const furniture = S.rareFurnitureShopUnlocked
      ? basics.concat(SHOP_RARE_ITEMS.filter((item) => item.category === 'furniture' && shopItemCanBeListed(item)))
      : basics;
    // Walls and floors are also sold in the furniture tab, so a room can be
    // furnished and redecorated from one place.
    return furniture.concat(ROOM_SURFACE_ITEMS.filter(shopItemCanBeListed));
  }
  if (shopCategory === 'hobby' || shopCategory === 'pets') {
    return SHOP_BASE_ITEMS.filter((item) => item.category === shopCategory && shopItemCanBeListed(item));
  }
  if (shopCategory === 'walls-floors') {
    // A family stays on the shelf until every finish in it has been bought, so
    // the card can be tapped again for the colours still missing.
    return ROOM_SURFACE_ITEMS.filter((item) => {
      if (!shopItemCanBeListed(item)) return false;
      const variants = Array.isArray(item.variants) ? item.variants : null;
      if (variants) return !variants.every(([variantId]) => S.inventory.includes(variantId));
      return !S.inventory.includes(item.id);
    });
  }
  if (shopCategory === 'clothing') {
    return SHOP_BASE_ITEMS.concat(SHOP_RARE_ITEMS).filter((item) =>
      item.category === 'clothing' && item.clothingSubcategory === clothingSubcategory && shopItemCanBeListed(item));
  }
  if (shopCategory === 'hair-makeup') {
    return SHOP_BASE_ITEMS.filter((item) =>
      (item.category === 'hair' || item.category === 'makeup') && shopItemCanBeListed(item));
  }
  if (shopCategory === 'wishlist') {
    return S.wishlist.map((entry) => shopItemById(entry.id)).filter(shopItemCanBeListed);
  }
  return [];
}

function renderShop() {
  if (!S) return;
  pruneWishlist();
  const now = Date.now();
  const stock = currentRareStock(now);
  displayedShopRotation = stock.block;
  $('#shopcoins').textContent = S.unlimitedMoney ? '∞' : Math.floor(S.coins || 0);
  $('#wishlistcount').textContent = S.wishlist.length;
  document.querySelectorAll('.shop-category').forEach((button) => {
    button.classList.toggle('on', button.dataset.shopCategory === shopCategory);
  });
  $('#clothing-subcats').classList.toggle('hidden', shopCategory !== 'clothing');
  document.querySelectorAll('.clothing-subcat').forEach((button) => {
    button.classList.toggle('on', button.dataset.clothingSubcategory === clothingSubcategory);
  });

  const status = $('#shopstatus');
  if (shopCategory === 'rare') {
    status.textContent = 'Rare finds refresh in ' + formatShopTime(stock.endsAt - now) +
      ' · Heart up to 5 items to reserve them for 7 days.';
  } else if (shopCategory === 'wishlist') {
    status.textContent = 'Your saved rare finds stay available for 7 days after you heart them.';
  } else if (shopCategory === 'clothing') {
    const subcategoryName = clothingSubcategory.charAt(0).toUpperCase() + clothingSubcategory.slice(1);
    const stocked = SHOP_CLOTHING_ITEMS.some((item) => item.clothingSubcategory === clothingSubcategory);
    status.textContent = stocked
      ? 'New ' + clothingSubcategory + ' are in stock. Wear purchased pieces in Dress Up.'
      : subcategoryName + ' will be stocked when its replacement artwork is available.';
  } else if (shopCategory === 'pets') {
    status.textContent = 'Cats and dogs are 700 coins each; pet beds, feeding stations, and cat towers are available too.';
  } else if (shopCategory === 'walls-floors') {
    status.textContent = 'Buy walls and floors here, then apply them from Decorate.';
  } else if (shopCategory === 'hobby') {
    status.textContent = 'Practice with a placed hobby item to spend 4 energy and earn 25 skill XP.'
  } else if (shopCategory === 'furniture') {
    status.textContent = S.rareFurnitureShopUnlocked
      ? 'Everyday basics and rare furniture are in stock.' : 'Everyday basics stay in stock.';
  } else {
    status.textContent = 'Everyday basics stay in stock.';
  }

  const grid = $('#shopgrid');
  grid.innerHTML = '';
  const items = shopItemsForCategory(now).filter(shopItemCanBeListed);
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogEntries(items), true);
  }
  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'shop-empty';
    empty.textContent = shopCategory === 'wishlist'
      ? 'Your wishlist is empty. Heart a rare find to keep it here for seven days.'
      : shopCategory === 'clothing' ? 'New clothing items will appear here after their replacement artwork is added.'
        : shopCategory === 'walls-floors' ? 'You own every wall and floor. Change them in Decorate.'
          : 'Nothing in this section right now.';
    grid.appendChild(empty);
    return;
  }

  // Two pixels per point is crisp enough for the pixel art, and keeps the
  // shop's grid of canvas thumbnails well inside the phone's canvas memory.
  const artPixelRatio = Math.min(2, window.devicePixelRatio || 1);
  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'shop-card';
    const variants = Array.isArray(item.variants) ? item.variants : null;
    const isRoomSurface = item.category === 'wall' || item.category === 'floor';
    const artFrame = document.createElement('div');
    artFrame.className = 'shop-art-frame';
    const art = document.createElement('canvas');
    art.className = 'shop-art ' + item.category;
    art.width = Math.round(160 * artPixelRatio);
    art.height = Math.round(120 * artPixelRatio);
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', item.category + ' image');
    // Wall and floor art is cut on demand, so it comes through its own thumbnail
    // painter rather than the storage one.
    if (isRoomSurface) drawSurfaceThumb(art, item.id);
    else drawStorageThumbnail(art, { catalogId: item.id, verticalOffset: 4 * artPixelRatio });
    artFrame.appendChild(art);
    if (variants) {
      const variantSwatches = document.createElement('div');
      variantSwatches.className = 'shop-variants';
      variantSwatches.setAttribute('aria-hidden', 'true');
      variants.forEach(([variantId]) => {
        const swatch = document.createElement('canvas');
        swatch.width = 44;
        swatch.height = 44;
        if (isRoomSurface) drawSurfaceThumb(swatch, variantId);
        else drawStorageThumbnail(swatch, { catalogId: variantId });
        variantSwatches.appendChild(swatch);
      });
      artFrame.appendChild(variantSwatches);
    }
    if (lockedBackground) {
      const lockImage = document.createElement('img');
      lockImage.className = 'shop-lock-image';
      lockImage.src = 'assets/lock.svg';
      lockImage.alt = 'Locked background';
      lockImage.title = shopItemCareerLockMessage(item);
      lockImage.draggable = false;
      artFrame.appendChild(lockImage);
    }
    const isRare = SHOP_RARE_ITEMS.some((rare) => rare.id === item.id);
    const wish = S.wishlist.find((entry) => entry.id === item.id && entry.expiresAt > now);
    // A rare find can still be saved to the wishlist from its tile: the heart
    // sits on the thumbnail's corner, not under it, so the tile stays artwork.
    if (isRare) {
      const heart = document.createElement('button');
      heart.type = 'button';
      heart.className = 'shop-heart';
      heart.textContent = wish ? '♥' : '♡';
      heart.setAttribute('aria-label', wish ? 'Remove from wishlist' : 'Save in wishlist for seven days');
      heart.title = wish ? 'Saved · tap to remove' : 'Save for 7 days';
      heart.onclick = (event) => {
        event.stopPropagation();
        toggleWishlist(item.id);
      };
      artFrame.appendChild(heart);
    }
    const owned = S.inventory.includes(item.id);
    const ownedVariants = variants ? variants.filter(([variantId]) => S.inventory.includes(variantId)) : [];
    const allVariantsOwned = !!variants && ownedVariants.length >= variants.length;
    // A wall or floor sold as a family is bought through the picker rather than
    // applied, because which finish you get is the choice being made.
    const surfaceVariants = isRoomSurface && !!variants;
    const isEquipped = isRoomSurface && (item.category === 'wall'
      ? S.roomWallId === item.id : S.roomFloorId === item.id);
    const unlockedRareFurniture = shopCategory === 'furniture' && S.rareFurnitureShopUnlocked && item.category === 'furniture';
    const current = !isRare || unlockedRareFurniture || stock.items.some((stockItem) => stockItem.id === item.id);
    const reserved = !!wish;
    const available = current || reserved;
    const careerLockMessage = shopItemCareerLockMessage(item);
    const inactive = !!careerLockMessage || (surfaceVariants
      ? allVariantsOwned
      : isRoomSurface
        ? !available || (owned && isEquipped)
        : !available);
    // The tiles are identified by their artwork, so tapping the whole tile is
    // what buys, applies or picks a finish; the name and price are read aloud.
    const activate = () => {
      if (inactive) return;
      if (surfaceVariants) openJeansColourPicker(item);
      else if (isRoomSurface && owned) equipRoomSurface(item.id);
      else if (variants) openJeansColourPicker(item);
      else purchaseShopItem(item.id);
    };
    card.classList.toggle('inactive', inactive);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-disabled', String(inactive));
    const actionLabel = careerLockMessage ? careerLockMessage
      : surfaceVariants ? 'Choose a finish'
        : isRoomSurface ? (owned ? (isEquipped ? 'Applied' : 'Tap to apply') : 'Buy for ' + item.price + ' coins')
          : !available ? 'Offer ended'
            : variants ? 'Choose a ' + (item.variantsLabel || 'colour')
              : owned ? 'Buy another for ' + item.price + ' coins'
                : 'Buy for ' + item.price + ' coins';
    card.setAttribute('aria-label', item.name + ', ' + actionLabel);
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      activate();
    });
    card.appendChild(artFrame);
    grid.appendChild(card);
  });
}

function toggleWishlist(id) {
  const item = shopItemById(id);
  if (!S || !item || !SHOP_RARE_ITEMS.some((rare) => rare.id === id)) return;
  pruneWishlist();
  const existing = S.wishlist.find((entry) => entry.id === id);
  if (existing) {
    S.wishlist = S.wishlist.filter((entry) => entry.id !== id);
    save();
    renderShop();
    return;
  }
  if (S.inventory.includes(id)) { toast('You already own this item'); return; }
  if (S.wishlist.length >= 5) { toast('Your wishlist is full. Remove a favorite first.'); return; }
  S.wishlist.push({ id, expiresAt: Date.now() + SHOP_WISHLIST_MS });
  save();
  renderShop();
  toast('Saved to your wishlist for 7 days');
}

// The variant picker: one shop card can stand for a product sold in several
// colours or finishes, and this is where the player picks which one to buy. It
// started as the jeans colour picker and now serves clothing, pet beds, walls
// and floors. One option is shown at a time, centred on the console's own screen
// in its own box, with an arrow either side to flick through the rest and a
// Cancel/Buy pair under the picture.
const variantPicker = {
  item: null,
  options: [],
  index: 0,
};

function variantPickerIsOpen() {
  const panel = $('#variant-picker');
  return !!panel && !panel.classList.contains('hidden');
}

function openJeansColourPicker(item) {
  if (!S || !item || !Array.isArray(item.variants)) return;
  const options = item.variants
    .map(([variantId, label]) => ({ id: variantId, label, item: shopItemById(variantId) }));
  if (!options.length) { toast('No options available'); return; }
  variantPicker.item = item;
  variantPicker.options = options;
  variantPicker.index = 0;
  const title = $('#variant-picker-title');
  if (title) title.textContent = 'Choose a ' + (item.variantsLabel || 'colour');
  const panel = $('#variant-picker');
  if (!panel) return;
  panel.classList.remove('hidden');
  renderVariantPicker();
}

function renderVariantPicker() {
  const item = variantPicker.item;
  const option = variantPicker.options[variantPicker.index];
  if (!item || !option) return;
  const isSurface = item.category === 'wall' || item.category === 'floor';
  const art = $('#variant-picker-art');
  if (art) {
    const pixelRatio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.max(120, Math.round((art.clientWidth || 200) * pixelRatio));
    const height = Math.max(90, Math.round((art.clientHeight || 150) * pixelRatio));
    if (art.width !== width) art.width = width;
    if (art.height !== height) art.height = height;
    if (isSurface) drawSurfaceThumb(art, option.id);
    else drawStorageThumbnail(art, { catalogId: option.id, verticalOffset: 4 * pixelRatio });
    if (typeof requestAssets === 'function') {
      requestAssets(assetKeysForCatalogId(option.id), true);
    }
    art.setAttribute('aria-label', item.name + ', ' + option.label);
  }
  const name = $('#variant-picker-name');
  if (name) name.textContent = (option.item && option.item.name) || option.label;
  const blurb = $('#variant-picker-desc');
  if (blurb) {
    const description = option.item && option.item.description;
    blurb.textContent = description || '';
    blurb.classList.toggle('hidden', !description);
  }
  const price = $('#variant-picker-price');
  if (price) {
    price.textContent = option.item && option.item.price ? option.item.price + ' coins' : '';
  }
  // One option means the arrows have nothing to do, so they step out of the way.
  const many = variantPicker.options.length > 1;
  const prev = $('#variant-picker-prev');
  const next = $('#variant-picker-next');
  if (prev) prev.classList.toggle('hidden', !many);
  if (next) next.classList.toggle('hidden', !many);
  const buy = $('#variant-picker-buy');
  if (buy) {
    buy.disabled = false;
    buy.textContent = 'Buy';
  }
}

function stepVariantPicker(direction) {
  const count = variantPicker.options.length;
  if (count < 2) return;
  variantPicker.index = (variantPicker.index + direction + count) % count;
  if (window.GameAudio) GameAudio.play('click');
  renderVariantPicker();
}

function closeJeansColourPicker() {
  const panel = $('#variant-picker');
  if (panel) panel.classList.add('hidden');
  variantPicker.item = null;
  variantPicker.options = [];
  variantPicker.index = 0;
}

function buyVariantPickerOption() {
  const option = variantPicker.options[variantPicker.index];
  if (!option) return;
  const fromTown = currentScreen === 'townmap';
  closeJeansColourPicker();
  if (!purchaseShopItem(option.id)) return;
  if (fromTown) finishTownPurchase(option.item || shopItemById(option.id));
}

function initVariantPicker() {
  const prev = $('#variant-picker-prev');
  const next = $('#variant-picker-next');
  const cancel = $('#variant-picker-cancel');
  const buy = $('#variant-picker-buy');
  if (prev) prev.onclick = () => stepVariantPicker(-1);
  if (next) next.onclick = () => stepVariantPicker(1);
  if (cancel) cancel.onclick = () => {
    if (window.GameAudio) GameAudio.play('cancel');
    closeJeansColourPicker();
  };
  if (buy) buy.onclick = buyVariantPickerOption;
}

function purchaseShopItem(id) {
  if (!S) return false;
  const item = shopItemById(id);
  if (!item) return false;
  const requiredPlayerLevel = Number(item.playerLevelUnlock) || 0;
  if (requiredPlayerLevel && !S.unlockAllItems && Math.max(1, Number(S.playerLevel) || 1) < requiredPlayerLevel) {
    toast('Unlocks at Player Level ' + requiredPlayerLevel);
    return false;
  }
  const careerLockMessage = shopItemCareerLockMessage(item);
  if (careerLockMessage) { toast(careerLockMessage); return false; }
  const now = Date.now();
  const rare = SHOP_RARE_ITEMS.some((entry) => entry.id === id);
  const current = currentRareStock(now).items.some((entry) => entry.id === id);
  const unlockedRareFurniture = shopCategory === 'furniture' && S.rareFurnitureShopUnlocked && item.category === 'furniture';
  const reserved = S.wishlist.some((entry) => entry.id === id && entry.expiresAt > now);
  if (rare && !current && !reserved && !unlockedRareFurniture) { toast('This rare offer has ended'); renderShop(); return false; }
  if (!S.unlimitedMoney && S.coins < item.price) { toast('You need ' + (item.price - S.coins) + ' more coins'); return false; }
  if (!S.unlimitedMoney) S.coins -= item.price;
  addPurchasedItem(item);
  // A few pieces come as a set and hand over their companion styles as well,
  // so every version of the look shows up in the wardrobe afterwards.
  if (Array.isArray(item.grants)) {
    item.grants.forEach((grantId) => {
      if (typeof grantId === 'string' && grantId && !S.inventory.includes(grantId)) S.inventory.push(grantId);
    });
  }
  S.wishlist = S.wishlist.filter((entry) => entry.id !== item.id);
  playShopPurchaseSound();
  save();
  checkCollectionCardCompletions();
  updateUI();
  renderShop();
  toast('Added to your collection');
  if (typeof petShopCatOnPurchase === 'function') petShopCatOnPurchase();
  return true;
}

function equipRoomSurface(id) {
  if (!S) return;
  const item = shopItemById(id);
  if (!item || !['wall', 'floor'].includes(item.category) || !S.inventory.includes(id)) return;
  const previous = item.category === 'wall' ? S.roomWallId : S.roomFloorId;
  if (item.category === 'wall') S.roomWallId = id;
  else S.roomFloorId = id;
  // Only the applied pair is kept cut, so a covering that was swapped out is
  // released rather than held in memory for the rest of the session.
  if (previous && previous !== id) delete ASSETS[previous];
  loadRoomSurface(id);
  save();
  renderShop();
  if (currentScreen === 'decorate') renderDecorPanel();
  drawRoom();
  toast('Surface applied');
}

// Portrait scenes for outfit themes 6–50. The number is the owner's theme
// number, and for 24–49 it is also the number on the level 3 clothing file.
// Each picture is a nearest-neighbour half of the original 1536×2752 art
// (768×1376), so the pixels stay square. These files stay out of ASSET_FILES:
// dress-up asks for one image when that theme is on screen, and startup does
// not fetch the set. A theme with an empty item list has its scene ready, and
// no wearable piece in the catalogue belongs to it yet.
const OUTFIT_THEME_BACKGROUNDS = [
  { number: 6, name: 'Amethyst', file: 'assets/Dress Up Backgrounds/amethyst.png', itemIds: ['amethyst-dress', 'amethyst-hair'] },
  { number: 7, name: 'Ruby', file: 'assets/Dress Up Backgrounds/ruby.png', itemIds: [] },
  { number: 8, name: 'Emerald', file: 'assets/Dress Up Backgrounds/emerald.png', itemIds: [] },
  { number: 9, name: 'Opal', file: 'assets/Dress Up Backgrounds/opal.png', itemIds: [] },
  { number: 10, name: 'Sapphire', file: 'assets/Dress Up Backgrounds/sapphire.png', itemIds: [] },
  { number: 11, name: 'Strawberry Cow', file: 'assets/Dress Up Backgrounds/strawberry_cow.png', itemIds: [] },
  { number: 12, name: 'Capybara', file: 'assets/Dress Up Backgrounds/capybara.png', itemIds: [] },
  { number: 13, name: 'Axolotl', file: 'assets/Dress Up Backgrounds/axolotl.png', itemIds: [] },
  { number: 14, name: 'Golden Retriever', file: 'assets/Dress Up Backgrounds/golden_retriever.png', itemIds: [] },
  { number: 15, name: 'Calico Cat', file: 'assets/Dress Up Backgrounds/calico_cat.png', itemIds: [] },
  { number: 16, name: 'Water', file: 'assets/Dress Up Backgrounds/water.png', itemIds: [] },
  { number: 17, name: 'Earth', file: 'assets/Dress Up Backgrounds/earth.png', itemIds: [] },
  { number: 18, name: 'Ice', file: 'assets/Dress Up Backgrounds/ice.png', itemIds: [] },
  { number: 19, name: 'Fire', file: 'assets/Dress Up Backgrounds/fire.png', itemIds: [] },
  { number: 20, name: 'Air / Wind', file: 'assets/Dress Up Backgrounds/air_wind.png', itemIds: [] },
  { number: 21, name: 'Rose', file: 'assets/Dress Up Backgrounds/rose.png', itemIds: [] },
  { number: 22, name: 'Lavender', file: 'assets/Dress Up Backgrounds/lavender.png', itemIds: [] },
  { number: 23, name: 'Poppy', file: 'assets/Dress Up Backgrounds/poppy.png', itemIds: [] },
  { number: 24, name: 'Hydrangea', file: 'assets/Dress Up Backgrounds/hydrangea.png', itemIds: ['cloth-hydrangea-ballgown'] },
  { number: 25, name: 'Peony', file: 'assets/Dress Up Backgrounds/peony.png', itemIds: ['cloth-peony-ballgown'] },
  { number: 26, name: '80s', file: 'assets/Dress Up Backgrounds/80s.png', itemIds: ['cloth-eighties-prom-dress'] },
  { number: 27, name: '90s', file: 'assets/Dress Up Backgrounds/90s.png', itemIds: ['cloth-nineties-slip-dress'] },
  { number: 28, name: '2000s', file: 'assets/Dress Up Backgrounds/2000s.png', itemIds: ['cloth-y2k-party-dress'] },
  { number: 29, name: '2010s', file: 'assets/Dress Up Backgrounds/2010s.png', itemIds: ['cloth-2010s-party-dress'] },
  { number: 30, name: '70s', file: 'assets/Dress Up Backgrounds/70s.png', itemIds: ['cloth-seventies-disco-outfit'] },
  { number: 31, name: 'Butterfly', file: 'assets/Dress Up Backgrounds/butterfly.png', itemIds: [
    'cloth-butterfly-garden-gown',
    'card6-butterfly-bag', 'card6-butterfly-boots',
    'card6-butterfly-hair', 'card6-butterfly-earrings',
  ] },
  { number: 32, name: 'Dragonfly', file: 'assets/Dress Up Backgrounds/dragonfly.png', itemIds: ['cloth-dragonfly-pond-gown'] },
  { number: 33, name: 'Ladybug', file: 'assets/Dress Up Backgrounds/ladybug.png', itemIds: ['cloth-ladybug-picnic-dress'] },
  { number: 34, name: 'Iridescent Beetle', file: 'assets/Dress Up Backgrounds/iridescent_beetle.png', itemIds: ['cloth-iridescent-beetle-gown'] },
  { number: 35, name: 'Spider', file: 'assets/Dress Up Backgrounds/spider.png', itemIds: ['cloth-spiderweb-gown'] },
  { number: 36, name: 'Little Red Riding Hood', file: 'assets/Dress Up Backgrounds/little_red_riding_hood.png', itemIds: ['cloth-red-cape-costume'] },
  { number: 37, name: 'Cinderella', file: 'assets/Dress Up Backgrounds/cinderella.png', itemIds: ['cloth-sparkling-blue-ballgown'] },
  { number: 38, name: 'The Little Mermaid', file: 'assets/Dress Up Backgrounds/the_little_mermaid.png', itemIds: ['cloth-mermaid-lagoon-gown'] },
  { number: 39, name: 'Beauty and the Beast', file: 'assets/Dress Up Backgrounds/beauty_and_the_beast.png', itemIds: ['cloth-golden-rose-ballgown'] },
  { number: 40, name: 'Rapunzel', file: 'assets/Dress Up Backgrounds/rapunzel.png', itemIds: ['cloth-renaissance-rose-gown'] },
  { number: 41, name: 'Polynesian', file: 'assets/Dress Up Backgrounds/polynesian.png', itemIds: ['cloth-polynesian-island-outfit'] },
  { number: 42, name: 'French', file: 'assets/Dress Up Backgrounds/french.png', itemIds: ['cloth-parisian-chic-outfit'] },
  { number: 43, name: 'Chinese', file: 'assets/Dress Up Backgrounds/chinese.png', itemIds: ['cloth-chinese-silk-outfit'] },
  { number: 44, name: 'Japanese', file: 'assets/Dress Up Backgrounds/japanese.png', itemIds: ['cloth-japanese-kimono-outfit'] },
  { number: 45, name: 'African', file: 'assets/Dress Up Backgrounds/african.png', itemIds: ['cloth-african-print-outfit'] },
  { number: 46, name: 'Sci-fi', file: 'assets/Dress Up Backgrounds/sci_fi.png', itemIds: ['cloth-sci-fi-space-outfit'] },
  { number: 47, name: 'Romantic', file: 'assets/Dress Up Backgrounds/romantic.png', itemIds: ['cloth-romantic-ruffle-dress'] },
  { number: 48, name: 'Historical', file: 'assets/Dress Up Backgrounds/historical.png', itemIds: ['cloth-historical-court-gown'] },
  { number: 49, name: 'Detective', file: 'assets/Dress Up Backgrounds/detective.png', itemIds: ['cloth-detective-trench-outfit'] },
  { number: 50, name: 'YA Protagonist', file: 'assets/Dress Up Backgrounds/ya_protagonist.png', itemIds: [] },
];
const OUTFIT_THEME_BY_ITEM_ID = new Map();
OUTFIT_THEME_BACKGROUNDS.forEach((theme) => {
  theme.itemIds.forEach((itemId) => OUTFIT_THEME_BY_ITEM_ID.set(itemId, theme));
});
// TEMPORARY, for testing: every uploaded dress-up background is handed over
// so the Backgrounds category can try all of them. Turn the flag off to return
// them to being earned as before.
const DRESS_UP_BACKGROUND_TESTING = true;
const DRESS_UP_BACKGROUND_ITEMS = OUTFIT_THEME_BACKGROUNDS.map((theme) => ({
  id: 'dressup-background-' + theme.number,
  name: theme.name + ' Background',
  category: 'backgrounds',
  price: 0,
  rarity: 'Basic',
  icon: '▣',
  desc: 'A ' + theme.name + ' scene for your avatar.',
  backgroundFile: theme.file,
  shopHidden: true,
}));
const DRESS_UP_BACKGROUND_BY_ID = new Map(DRESS_UP_BACKGROUND_ITEMS.map((item) => [item.id, item]));
const backgroundArtRequests = new Map();
function loadBackgroundArt(id, onReady) {
  const item = DRESS_UP_BACKGROUND_BY_ID.get(id);
  if (!item) {
    if (typeof onReady === 'function') onReady(null);
    return null;
  }
  if (ASSETS[id] && ASSETS[id].width) {
    if (typeof onReady === 'function') onReady(ASSETS[id]);
    return ASSETS[id];
  }
  let waiters = backgroundArtRequests.get(id);
  if (!waiters) {
    waiters = [];
    backgroundArtRequests.set(id, waiters);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      ASSETS[id] = image;
      backgroundArtRequests.delete(id);
      waiters.forEach((fn) => fn(image));
      if (typeof drawMoodPortrait === 'function') drawMoodPortrait();
    };
    image.onerror = () => {
      backgroundArtRequests.delete(id);
      waiters.forEach((fn) => fn(null));
    };
    image.src = item.backgroundFile;
  }
  if (typeof onReady === 'function') waiters.push(onReady);
  return null;
}
// The outfit is what chooses the scene: the dress or the clothes worn as an
// outfit. Hair, shoes, makeup and accessories never do — a butterfly clip, bag
// or pair of earrings is a detail, not the butterfly theme, so wearing one must
// not put the garden behind the character.
const OUTFIT_THEME_SLOT_ORDER = ['dress', 'top', 'outerwear', 'bottom', 'tights'];

function outfitThemeForLook(look) {
  if (!look) return null;
  for (let index = 0; index < OUTFIT_THEME_SLOT_ORDER.length; index += 1) {
    const theme = OUTFIT_THEME_BY_ITEM_ID.get(look[OUTFIT_THEME_SLOT_ORDER[index]]);
    if (theme) return theme;
  }
  return null;
}

// Collection cards use their own look. An empty card is not the player's
// current outfit, so it does not borrow a theme from whatever is being worn.
function outfitThemeForCard(card) {
  if (!card || !card.look || typeof card.look !== 'object') return null;
  return outfitThemeForLook(card.look);
}

function showOutfitThemeBackground(img, theme) {
  if (!img) return;
  if (!theme) {
    img.hidden = true;
    return;
  }
  if (img.getAttribute('src') !== theme.file) img.src = theme.file;
  img.hidden = false;
}

// The chosen background fills the avatar's frame behind the figure (and an
// outfit theme still does the same when no background is selected).
function renderDressupOutfitBackground() {
  const screen = $('#dressupscreen');
  const img = $('#dressup-outfit-background');
  if (!img) return;
  const visible = screen && !screen.classList.contains('hidden');
  if (!visible) {
    showOutfitThemeBackground(img, null);
    return;
  }
  const backgroundId = dressPreviewBackgroundId !== null
    ? dressPreviewBackgroundId : (S && S.avatarBackgroundId);
  const selected = backgroundId ? DRESS_UP_BACKGROUND_BY_ID.get(backgroundId) : null;
  if (selected) {
    showOutfitThemeBackground(img, { file: selected.backgroundFile });
    return;
  }
  showOutfitThemeBackground(img, outfitThemeForLook(currentAvatarLook()));
}

// The purchased career backgrounds are retired, so every frame keeps its plain
// look; the function stays because the outfit theme still paints behind the
// figure and the mood portrait is redrawn with the frame.
function renderAvatarBackground() {
  document.querySelectorAll('.profile-avatar-frame, .dressup-avatar-frame').forEach((frame) => {
    frame.classList.remove('has-avatar-background');
    frame.style.removeProperty('background-image');
  });
  const backgroundId = S && (dressPreviewBackgroundId !== null ? dressPreviewBackgroundId : S.avatarBackgroundId);
  if (backgroundId) loadBackgroundArt(backgroundId);
  renderDressupOutfitBackground();
  if (S) drawMoodPortrait();
}

function tickShop() {
  if (!S || currentScreen !== 'shop') return;
  if (shopCategory === 'wishlist') {
    const before = S.wishlist.length;
    pruneWishlist();
    if (S.wishlist.length !== before) renderShop();
    return;
  }
  const block = Math.floor(Date.now() / SHOP_ROTATION_MS);
  if (shopCategory === 'rare' && block !== displayedShopRotation) {
    renderShop();
    return;
  }
  if (shopCategory === 'rare') {
    const endsAt = (block + 1) * SHOP_ROTATION_MS;
    $('#shopstatus').textContent = 'Rare finds refresh in ' + formatShopTime(endsAt - Date.now()) +
      ' · Heart up to 5 items to reserve them for 7 days.';
  }
}

function comparePlanTasks(keyA, doneA, keyB, doneB) {
  const rank = (key, done) => {
    const planned = typeof isEnergyPlanned === 'function' && isEnergyPlanned(key);
    if (planned && !done) return 0;
    if (!done) return 1;
    if (planned) return 2;
    return 3;
  };
  return rank(keyA, doneA) - rank(keyB, doneB);
}

function makeTodayPlanTag() {
  const tag = document.createElement('span');
  tag.className = 'today-plan-tag';
  tag.textContent = "today's plan";
  return tag;
}

function makePlanToggle(key) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'plan-toggle';
  const planned = typeof isEnergyPlanned === 'function' && isEnergyPlanned(key);
  button.textContent = planned ? 'Remove from plan' : 'Add to plan';
  button.setAttribute('aria-pressed', planned ? 'true' : 'false');
  button.addEventListener('click', () => {
    if (!S || !S.energyCheckIn || !S.energyCheckIn.level) {
      toast('Choose this morning\'s energy first.');
      maybeShowEnergyCheckIn();
      return;
    }
    toggleEnergyPlan(key);
    save();
    refreshOpenTaskList();
  });
  return button;
}

function refreshEnergySurfaces() {
  applyEnergyLook();
  refreshTasksIntro();
}

function refreshOpenTaskList() {
  refreshEnergySurfaces();
  if (!S || typeof currentScreen === 'undefined' || currentScreen !== 'tasks') return;
  if (activeTaskCategory === 'cleaning' && window.cleaningTasks) window.cleaningTasks.render();
  else if (activeTaskCategory === 'pets' && window.petTasks) window.petTasks.render();
  else if (activeTaskCategory === 'friends' && window.friendTasks) window.friendTasks.render();
  else renderTasks();
}

function applyEnergyLook() {
  const stack = document.querySelector('.avatar-portrait-stack');
  if (!stack) return;
  const level = S && S.energyCheckIn && S.energyCheckIn.level;
  const look = level === 'low' || level === 'high' ? level : 'medium';
  stack.dataset.energyLook = look;
  stack.classList.remove('energy-look-low', 'energy-look-medium', 'energy-look-high', 'energy-look-okay', 'energy-look-full');
  stack.classList.add('energy-look-' + look);
}

function refreshTasksIntro() {
  const intro = document.getElementById('tasks-intro');
  if (!intro) return;
  intro.textContent = isLowEnergyDay()
    ? LIFE_BALANCE.lowDayWelcome
    : 'Small steps add up to a lovely life.';
}

function showEnergyCheckIn() {
  const existing = document.getElementById('energy-checkin-backdrop');
  if (existing) existing.remove();
  const backdrop = document.createElement('div');
  backdrop.id = 'energy-checkin-backdrop';
  backdrop.className = 'energy-checkin-backdrop';
  const card = document.createElement('section');
  card.className = 'energy-checkin-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'energy-checkin-title');
  const title = document.createElement('h2');
  title.id = 'energy-checkin-title';
  title.textContent = 'Good morning!';
  const copy = document.createElement('p');
  copy.textContent = 'How is your energy today?\nEveryday is a fresh start and remember, a quieter day is still a good day!';
  const choices = document.createElement('div');
  choices.className = 'energy-checkin-choices';
  const options = [
    ['low', 'Running on empty', 'energy-checkin-icon-low', 'assets/mood-jars/low_energy_mug.png'],
    ['medium', 'Warmed Up', 'energy-checkin-icon-medium', 'assets/mood-jars/normal_energy_mug.png'],
    ['high', 'Double Shot', 'energy-checkin-icon-high', 'assets/mood-jars/high_energy_mug.png'],
  ];
  options.forEach(([level, label, slot, path]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'energy-checkin-choice';
    button.dataset.energy = level;
    // The mug is an image element rather than a painted background, so it is
    // loaded the same way every other picture in the game is.
    const icon = document.createElement('img');
    icon.className = 'energy-slot-icon energy-slot-icon-' + level;
    icon.src = path;
    icon.alt = '';
    icon.draggable = false;
    icon.dataset.assetSlot = slot;
    icon.dataset.assetPath = path;
    icon.setAttribute('aria-hidden', 'true');
    const name = document.createElement('strong');
    name.textContent = label;
    button.append(icon, name);
    button.addEventListener('click', () => chooseMorningEnergy(level));
    choices.appendChild(button);
  });
  card.append(title, copy, choices);
  backdrop.appendChild(card);
  document.body.appendChild(backdrop);
  const first = choices.querySelector('button');
  if (first) first.focus();
}

function chooseMorningEnergy(level) {
  if (!ENERGY_CHECK_LEVELS.includes(level)) return;
  if (window.GameAudio) GameAudio.play('click');
  const day = ensureEnergyCheckIn();
  day.level = level;
  day.plan = suggestEnergyPlan(level);
  if (window.lifeGoals && typeof lifeGoals.syncStarJarSurprise === 'function') lifeGoals.syncStarJarSurprise();
  if (level === 'low') {
    markLowEnergyDay();
    toast(LIFE_BALANCE.lowDayWelcome);
  } else {
    toast('Today\'s plan is ready. Do what you feel up to.');
  }
  const backdrop = document.getElementById('energy-checkin-backdrop');
  if (backdrop) backdrop.remove();
  save();
  updateUI();
  refreshOpenTaskList();
  if (currentScreen === 'profile') renderStreakProfile();
}

function maybeShowEnergyCheckIn() {
  if (!S || S.onboardingComplete === false) return false;
  if (document.getElementById('welcome-back-backdrop')) return true;
  ensureEnergyCheckIn();
  if (S.energyCheckIn.level) return false;
  if (document.getElementById('energy-checkin-backdrop')) return true;
  showEnergyCheckIn();
  return true;
}

window.lifeGoals.decoratePlanCard = function decoratePlanCard(card, key) {
  if (!card || !key) return;
  if (isEnergyPlanned(key)) {
    const heading = card.querySelector('.cleaning-task-heading, .friend-task-description, .task-row');
    if (heading && !heading.querySelector('.today-plan-tag')) heading.appendChild(makeTodayPlanTag());
    card.classList.add('on-today-plan');
  }
  if (!card.querySelector('.plan-toggle')) card.appendChild(makePlanToggle(key));
};
window.lifeGoals.comparePlanTasks = comparePlanTasks;
window.lifeGoals.refreshEnergySurfaces = refreshEnergySurfaces;

function updateUI() {
  $('#energyfill').style.width = (S.unlimitedEnergy ? 100 : Math.max(0, (S.energy / ENERGY_MAX) * 100)) + '%';
  $('#energyval').textContent = S.unlimitedEnergy ? '∞ / ' + ENERGY_MAX : Math.round(S.energy) + ' / ' + ENERGY_MAX;
  $('#ujob').textContent = careerName() + '\nLevel ' + Math.max(1, Math.floor(Number(S.careerLevel) || 1));
  $('#coinval').textContent = S.unlimitedMoney ? '∞' : Math.floor(S.coins || 0);
  $('#shopcoins').textContent = S.unlimitedMoney ? '∞' : Math.floor(S.coins || 0);
  const playerXP = Math.max(0, Number(S.playerXP) || 0);
  const playerLevel = Math.max(1, Math.floor(Number(S.playerLevel) || 1));
  const xpRequirement = playerXPRequirement(playerLevel);
  $('#playerxplabel').textContent = 'Lv ' + playerLevel + ' · ' + Math.floor(playerXP) + '/' + xpRequirement + ' XP';
  $('#playerxpfill').style.width = Math.min(100, playerXP / xpRequirement * 100) + '%';
  $('#playerxpbar').setAttribute('aria-valuenow', String(Math.floor(playerXP)));
  $('#playerxpbar').setAttribute('aria-valuemax', String(xpRequirement));
  $('#wishlistcount').textContent = S.wishlist.length;
  renderAvatarBackground();
  $('#app').classList.toggle('is-working', !!S.work);
  if (S.work) {
    currentScreen = 'tasks';
    renderWorkView(Date.now());
  } else {
    $('#workview').classList.add('hidden');
  }
  showScreen(currentScreen);
  // The worn charms are put on the chain first: the rest of this refresh must
  // never be able to leave the chain bare while the Charms tab says they are worn.
  renderChainCharms();
  NEEDS.forEach(([key, label]) => {
    const row = document.querySelector('.need[data-need="' + key + '"]');
    if (!row || !S.needs) return;
    const value = Math.max(0, Math.min(100, Number(S.needs[key]) || 0));
    const img = row.querySelector('.njar');
    if (img) {
      const src = moodJarSrc(key, value);
      if (img.getAttribute('src') !== src) img.src = src;
      img.alt = label;
    }
    row.classList.toggle('full', value >= 100);
  });
  drawMoodPortrait();
  renderMultiplierCoinBadge();
  renderMultiplierCoinPanel();
  applyEnergyLook();
  refreshTasksIntro();
  renderStarJar();
}

// The header portrait draws the avatar on a small canvas and then crops her
// head out of it. A hairstyle sitting above the character's own box (the
// ponytails are) needs room of its own, or the top of the style is cut away
// before the crop is even taken, so the portrait draw carries real headroom.
function drawMoodPortrait() {
  const canvas = $('#moodportrait');
  if (!canvas || !S) return;
  const insets = { top: 0.17, bottom: 0.03 };
  const mood = combinedMoodPercent();
  const moodFaceExpression = mood >= 75 ? 'happy' : 'neutral';
  const look = currentAvatarLook();
  const tone = skinToneOption(look);
  const eyeColor = eyeColorOption(look);
  const faceId = avatarFaceAssetId(look, moodFaceExpression);
  const face = faceId ? ASSETS[faceId] : null;
  // The frame the player chose in Collection › Style: the plain wooden frame
  // unless it has been swapped for another.
  const wornFrame = equippedFrame();
  const frame = ASSETS[wornFrame.art];
  const avatarArt = avatarCharacterArt(look);
  const avatarBackground = S.avatarBackgroundId ? ASSETS[S.avatarBackgroundId] : null;
  const lookKey = ['hair', 'top', 'dress', 'bottom', 'shoes', 'makeup', 'effect']
    .map((slot) => look[slot] ? look[slot] + ':' + !!ASSETS[look[slot]] : '')
    .concat((Array.isArray(look.accessories) ? look.accessories : []).map((id) => id + ':' + !!ASSETS[id]))
    .join('|');
  const renderKey = (faceId || 'base-face') + ':' + (face ? 'ready' : 'pending') + ':' + (frame ? 'ready' : 'pending') +
    ':' + wornFrame.id + ':' + eyeColor.id + ':' + tone.assetKey + ':' + !!ASSETS[tone.assetKey] + ':' + (avatarArt ? 'avatar-ready' : 'avatar-pending') +
    ':' + (S.avatarBackgroundId || '') + ':' + (avatarBackground ? 'background-ready' : 'background-pending') +
    ':' + JSON.stringify(look) + ':' + lookKey;
  if (canvas.dataset.renderKey === renderKey) return;
  const portrait = canvas.getContext('2d');
  if (!portrait) return;
  canvas.dataset.renderKey = renderKey;
  const profileCanvas = document.createElement('canvas');
  profileCanvas.width = 220;
  profileCanvas.height = 280;
  drawAvatarPreview(profileCanvas, face ? moodFaceExpression : 'neutral', {
    topFraction: insets.top,
    bottomFraction: insets.bottom,
  });
  portrait.imageSmoothingEnabled = false;
  portrait.clearRect(0, 0, canvas.width, canvas.height);
  if (avatarBackground) {
    const backgroundScale = Math.max(canvas.width / avatarBackground.width, canvas.height / avatarBackground.height);
    const backgroundW = avatarBackground.width * backgroundScale;
    const backgroundH = avatarBackground.height * backgroundScale;
    portrait.drawImage(avatarBackground,
      (canvas.width - backgroundW) / 2, (canvas.height - backgroundH) / 2, backgroundW, backgroundH);
  }
  // Mirror the head exactly as the Dress Up avatar draws it: work out where the
  // avatar frame landed in the preview, then take the head area of that frame
  // and fit it into the portrait without stretching (or revealing anything
  // behind the art).
  const previewW = profileCanvas.width;
  const previewH = profileCanvas.height;
  const previewMeta = avatarArt && avatarArt._cropMeta
    ? avatarArt._cropMeta : { mx: 0, my: 0, mw: 1, mh: 1 };
  let faceBox = { x: previewW * 0.2, y: previewH * 0.02, w: previewW * 0.6, h: previewH * 0.34 };
  if (avatarArt) {
    // The insets drawAvatarPreview used, so the crop is worked out from where
    // the character really landed in the preview.
    const topInset = Math.round(previewH * insets.top);
    const bottomInset = Math.round(previewH * insets.bottom);
    const availableHeight = previewH - topInset - bottomInset;
    const previewScale = Math.min(
      (previewW - 24) / (avatarArt.width * previewMeta.mw),
      availableHeight / (avatarArt.height * previewMeta.mh),
    );
    const previewFrameW = avatarArt.width * previewScale;
    const previewFrameH = avatarArt.height * previewScale;
    const contentW = previewFrameW * previewMeta.mw;
    const contentH = previewFrameH * previewMeta.mh;
    const frameX = (previewW - contentW) / 2;
    const frameY = topInset + (availableHeight - contentH) / 2;
    const clothingFrame = clothingCanvasFrame(frameX, frameY, contentW, contentH, look);
    const headTop = clothingFrame.y + clothingFrame.h * 0.005;
    const headHeight = clothingFrame.h * 0.4;
    // The portrait is a face crop, so the crop's height sets the face size: the
    // total stays the same, but less of it is spent above the head and the rest
    // goes below the chin, which lifts her a little inside the frame without
    // moving or resizing the frame itself.
    const headroom = headHeight * 0.005;
    const belowChin = headHeight * 0.035;
    faceBox = {
      x: clothingFrame.x + clothingFrame.w * 0.15,
      y: headTop - headroom,
      w: clothingFrame.w * 0.7,
      h: headHeight + headroom + belowChin,
    };
  }
  // The ornate frame is painted over the portrait, a little larger than it, so
  // its border covers a band along the top edge. Leave a small margin so the
  // headroom above the hair stays clear of it.
  const topPad = Math.round(canvas.height * 0.04);
  const bottomPad = Math.round(canvas.height * 0.01);
  const fit = Math.min(canvas.width / faceBox.w, (canvas.height - topPad - bottomPad) / faceBox.h);
  const drawW = faceBox.w * fit;
  const drawH = faceBox.h * fit;
  portrait.save();
  portrait.translate(canvas.width, 0);
  portrait.scale(-1, 1);
  portrait.drawImage(profileCanvas, faceBox.x, faceBox.y, faceBox.w, faceBox.h,
    (canvas.width - drawW) / 2, topPad, drawW, drawH);
  portrait.restore();
  if (frame) {
    // The frame art fills only about 88% of its own sheet, so it is drawn a
    // little larger than the portrait: at this size the painted frame reaches
    // past the portrait's edges and covers the box showing behind it, rather
    // than leaving a strip of it around the frame.
    const frameSize = canvas.width * 1.16;
    const frameOffset = (canvas.width - frameSize) / 2;
    portrait.drawImage(frame, frameOffset, frameOffset, frameSize, frameSize);
  }
  canvas.setAttribute('aria-label', mood <= 0 ? 'Daily goals: not yet' : 'Daily goals ' + mood + ' percent');
}

/* ---------------- time ---------------- */
// Bars do not drain while the game is open or closed. Energy only regenerates.

function applyOffline() {
  considerWelcomeBack();
  regenerateEnergy();
  ensureGoalDay();
  noteGoalMorning();
  save();
}

setInterval(() => {
  if (!S) return;
  regenerateEnergy();
  ensureGoalDay();
  noteGoalMorning();
  if (S.unlimitedEnergy) S.energy = ENERGY_MAX;
  processWork();
  updateUI();
  refreshTaskTimers();
  tickShop();
  saveAcc++;
  if (saveAcc >= 5) { saveAcc = 0; save(); }
}, 1000);

let saveAcc = 0;
let currentScreen = 'room';
let roomTransition = null;
let selectedDecorId = null;
let decorCategory = DECOR_CATEGORIES[0][0];
let decorSortMode = 'newest';
let decorDrag = null;
let suppressDecorClick = false;
let shopCategory = 'rare';
let clothingSubcategory = 'tops';
let displayedShopRotation = -1;

/* ---------------- isometric room ---------------- */

const cv = $('#roomcv');
const ctx = cv.getContext('2d');
// The wall decorations hang on their own canvas, one layer under the furniture.
const wcv = $('#roomwallcv');
const wctx = wcv ? wcv.getContext('2d') : null;
// The box every room layer shares: the outline, floor and wall pictures and the
// two canvases are all pinned inside it.
const roomStage = $('#roomstage');
ctx.imageSmoothingEnabled = false;
let raf = null;
let lastFrame = 0;
let geo = null; // {W,H,tw,th,WH,oy,u,charU}
let HIT = [];



const wander = { x: 4.5, y: 4.5, tx: 4.5, ty: 4.5, waiting: 0, path: [] }; // character wander state
let footstepClock = 0;
const roomPetAnimations = new Map();
let pendingRoomPopupId = null;
const ROOM_THOUGHTS = {
  comfort: ['Ah, so comfy!', 'This is so cozy!', 'Just what I needed!', 'I could relax here all day!'],
  hunger: ['Yum!', 'That hit the spot!', 'A tasty treat!', 'I was hungry!'],
  cooking: ['That smells delicious!', 'Cooking is so satisfying!', 'Fresh and tasty!', 'I can’t wait to eat!'],
  fun: ['That was fun!', 'I needed that!', 'What a lovely time!', 'I feel happier already!'],
  social: ['That was nice!', 'I love spending time together!', 'Feeling connected!'],
  music: ['I love making music!', 'What a lovely tune!', 'I should play another song!', 'Music makes me happy!'],
  hygiene: ['Feeling fresh!', 'Much better now!', 'A little refresh feels great!'],
};
let avatarThoughtText = '';
let avatarThoughtUntil = 0;
let avatarThoughtTimer = null;
const lastAvatarThought = {};

// How much larger than the opening the room is drawn while decorating. It fills
// the opening's height and then some, which leaves it wider than the screen: a
// finger on the room drags it along the rest.
const ROOM_ZOOM = 1.08;

// How far a pinch can pull the room in: 1 is how the room is drawn while
// decorating, and the top is where the picture stops being legible rather than
// useful. It used to reach 3, which zoomed in further than the room is drawn
// for, so the pinch now stops at 2.1 — about 70% of that.
const ROOM_ZOOM_MAX = 2.1;
// How far a pinch can pull the room back out. It starts at the room's own size
// and is worked out from the opening while decorating, so the room can be
// pinched out to exactly what the room screen shows, whole in the opening.
let roomZoomMin = 1;
// The room's own pinch zoom. The room is still drawn at the size that fits the
// opening; the picture on screen is stretched by this, and a point on screen is
// divided by it to land back on the room.
let roomZoom = 1;
// The fingers resting on the room, so a second one can start a pinch.
const roomPointers = new Map();
let roomPinch = null;
// The size the room view was last centred at. The console measures the room
// again on every nudge — a repaint, a toast, the clock in the header — and
// re-centring on those would pull the picture back out from under a finger that
// had scrolled it, so only a real new size puts it back in the middle.
let roomViewKey = '';

function resizeRoom() {
  const wrap = $('#roomwrap');
  if (!wrap || wrap.clientWidth <= 8 || wrap.clientHeight <= 8) return;
  // Fit the opening on both axes and keep the room frame's aspect ratio.
  // The bitmap is never stretched: a short screen scales it down uniformly.
  const maxW = wrap.clientWidth;
  const maxH = wrap.clientHeight;
  // The thinner room outline is the frame everything shares. The floor and wall
  // sheets are square on the same frame, so the outline's own aspect rules.
  const outline = ASSETS.roomOutline;
  const aspect = outline && outline.width && outline.height
    ? outline.width / outline.height : 1;
  let W;
  let H;
  if (decorTabsActive()) {
    H = Math.max(1, Math.round(maxH * ROOM_ZOOM));
    W = Math.max(1, Math.round(H * aspect));
    // The room screen shows the whole picture in the opening, so decorating
    // can be pinched out to that same size and no further.
    roomZoomMin = Math.min(1, maxW / W, maxH / H);
  } else {
    H = Math.max(1, Math.round(maxH));
    W = Math.max(1, Math.round(H * aspect));
    if (W > maxW) {
      W = Math.max(1, Math.round(maxW));
      H = Math.max(1, Math.round(W / aspect));
    }
    roomZoomMin = 1;
  }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const renderScale = dpr;
  // The grid fractions are fractions of the shared frame itself, so nothing is
  // remapped any more: the canvases sit 1:1 over the outline picture.
  const cal = {
    tx: ROOM_CAL.tx, ty: ROOM_CAL.ty,
    htw: ROOM_CAL.htw, hth: ROOM_CAL.hth,
  };
  geo = {
    W, H,
    tw: 2 * cal.htw * W, th: 2 * cal.hth * H,
    WH: 0, oy: 0,
    u: 2 * cal.htw * W / 16,
    charU: 2 * cal.htw * W / 24,
    roomSig: outline ? outline.width : 0,
    cal,
    door: { ...ROOM_CAL.door },
  };
  // A narrower opening than the room was pinched out in keeps the room in view:
  // the pinch is pulled back in to the size the room is shown at now.
  if (roomZoom < roomZoomMin) roomZoom = roomZoomMin;
  // Writing a canvas's size throws its picture away, and writing the wrap's size
  // wakes the observer watching it, so only a real change is written. Without
  // this the room is cleared and repainted whenever anything nudges it, which
  // shows as a flicker.
  // A pinch stretches the picture already drawn rather than drawing a bigger one,
  // so the bitmap stays the size that fits the opening and only the box grows.
  // The stage is the box that grows: the two canvases keep filling it, and the
  // picture layers inside it stretch with it, so they stay in step.
  const stage = roomStage;
  const cssW = Math.round(W * roomZoom) + 'px';
  const cssH = Math.round(H * roomZoom) + 'px';
  if (stage && (stage.style.width !== cssW || stage.style.height !== cssH)) {
    stage.style.width = cssW;
    stage.style.height = cssH;
  }
  const bitmapW = Math.max(1, Math.round(W * renderScale));
  const bitmapH = Math.max(1, Math.round(H * renderScale));
  if (cv.width !== bitmapW || cv.height !== bitmapH) {
    cv.width = bitmapW;
    cv.height = bitmapH;
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  if (wcv && (wcv.width !== bitmapW || wcv.height !== bitmapH)) {
    wcv.width = bitmapW;
    wcv.height = bitmapH;
    wctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    wctx.imageSmoothingEnabled = false;
  }
  // The floor covering is stretched by a hair so its corners reach the thin
  // outline: the left corner pulls out to the border, the right corner and the
  // bottom vertex meet it, and the top corner slides a few pixels up behind the
  // wall faces, where it is hidden. The affine was measured off the outline and
  // the floor sheets; FLOOR_CORNERS above is the same stretch written out, so
  // the grid keeps landing on the floor as it is now drawn.
  const floorImg = $('#roomfloor');
  if (floorImg) {
    const floorTransform = 'matrix(1.0293, -0.0025947, 0.008961, 1.028782, ' +
      (-0.019769 * W).toFixed(3) + 'px, ' + (-0.01754 * H).toFixed(3) + 'px)';
    if (floorImg.style.transform !== floorTransform) {
      floorImg.style.transformOrigin = '0 0';
      floorImg.style.transform = floorTransform;
    }
  }
  // Only a new size brings the room back to the middle. A pinch holds the point
  // under the fingers still, and a finger that has scrolled the room keeps it
  // where it left it, however often the layout is measured again.
  const viewKey = Math.round(W) + 'x' + Math.round(H) + '@' + roomZoom.toFixed(3);
  if (!roomPinch && viewKey !== roomViewKey) {
    roomViewKey = viewKey;
    centreRoomView();
  }
}

// The room starts centred, in both directions: dragging it does the rest.
function centreRoomView() {
  const view = $('#roomview');
  if (!view) return;
  const roomX = view.scrollWidth - view.clientWidth;
  const roomY = view.scrollHeight - view.clientHeight;
  view.scrollLeft = roomX > 2 ? Math.round(roomX / 2) : 0;
  view.scrollTop = roomY > 2 ? Math.round(roomY / 2) : 0;
}

// Leaving the room lets the pinch go, so the room opens whole next time, and
// asks for the view to be centred again when it is next measured.
function resetRoomZoom() {
  roomPointers.clear();
  roomPinch = null;
  roomViewKey = '';
  if (roomZoom === 1) return;
  roomZoom = 1;
  resizeRoom();
}

window.addEventListener('resize', resizeRoom);
if (typeof ResizeObserver !== 'undefined') {
  const roomWrapObserver = new ResizeObserver(() => {
    resizeRoom();
    if (geo) drawRoom();
  });
  roomWrapObserver.observe($('#roomwrap'));
}

function xAt(gx, gy) {
  if (geo.cal) return gridToScreen(gx, gy, false).x;
  return Math.round(geo.W / 2 + (gx - gy) * geo.tw / 2);
}
function yAt(gx, gy) {
  if (geo.cal) return gridToScreen(gx, gy, false).y;
  return Math.round(geo.oy + (gx + gy) * geo.th / 2);
}

/* ---------------- the floor's four corners, and the grid over them ----------------
   The floor is one quad. A grid point is found by interpolating across it from the
   back corner: u takes it across towards the right corner, v down towards the left
   one, and the front corner catches the two of them at once (bilinear). Every point
   is rounded, so a sprite lands on the whole pixel it belongs to rather than on half
   of one. */

function gridToScreen(col, row, snap = true) {
  const u = col / GRID_COLS, v = row / GRID_ROWS;
  const corners = FLOOR_CORNERS;
  const width = geo ? geo.W : 1, height = geo ? geo.H : 1;
  const x = (1 - u) * (1 - v) * corners.top.x + u * (1 - v) * corners.right.x +
    (1 - u) * v * corners.left.x + u * v * corners.bottom.x;
  const y = (1 - u) * (1 - v) * corners.top.y + u * (1 - v) * corners.right.y +
    (1 - u) * v * corners.left.y + u * v * corners.bottom.y;
  return snap
    ? { x: Math.round(x * width), y: Math.round(y * height) }
    : { x: x * width, y: y * height };
}

// The same interpolation read backwards: which point of the floor a pixel is on.
// The pixel is first placed by the parallelogram the corners nearly make, and is
// then settled against the true mapping twice, so a tap is never off by a tile.
function floorPoint(px, py) {
  const corners = FLOOR_CORNERS;
  const width = geo ? geo.W : 1, height = geo ? geo.H : 1;
  const x = px / width, y = py / height;
  // The step from the back corner to the right one, and down to the left one.
  const acrossX = corners.right.x - corners.top.x;
  const acrossY = corners.right.y - corners.top.y;
  const downX = corners.left.x - corners.top.x;
  const downY = corners.left.y - corners.top.y;
  const det = acrossX * downY - downX * acrossY;
  let u = 0, v = 0;
  if (Math.abs(det) > 1e-9) {
    const ex = x - corners.top.x, ey = y - corners.top.y;
    u = (ex * downY - downX * ey) / det;
    v = (acrossX * ey - ex * acrossY) / det;
  }
  for (let pass = 0; pass < 2; pass += 1) {
    const at = gridToScreen(u * GRID_COLS, v * GRID_ROWS, false);
    const stepU = Math.max(0.001, 1 / (GRID_COLS * 64));
    const stepV = Math.max(0.001, 1 / (GRID_ROWS * 64));
    const alongU = gridToScreen((u + stepU) * GRID_COLS, v * GRID_ROWS, false);
    const alongV = gridToScreen(u * GRID_COLS, (v + stepV) * GRID_ROWS, false);
    const ux = (alongU.x - at.x) / (stepU * width), uy = (alongU.y - at.y) / (stepU * height);
    const vx = (alongV.x - at.x) / (stepV * width), vy = (alongV.y - at.y) / (stepV * height);
    const ex = x - at.x / width, ey = y - at.y / height;
    const jacobian = ux * vy - vx * uy;
    if (Math.abs(jacobian) < 1e-9) break;
    u = Math.max(0, Math.min(1, u + (ex * vy - vx * ey) / jacobian));
    v = Math.max(0, Math.min(1, v + (ux * ey - ex * uy) / jacobian));
  }
  return { col: u * GRID_COLS, row: v * GRID_ROWS };
}

// A tap or a drag snaps to the nearest whole cell, and a piece's own tile
// footprint is kept inside the room so nothing clips past the walls.
function screenToGrid(px, py, footprint) {
  const point = floorPoint(px, py);
  const spanW = Math.max(1, Math.round(footprint && footprint.w ? footprint.w : 1));
  const spanH = Math.max(1, Math.round(footprint && footprint.h ? footprint.h : 1));
  return {
    col: Math.max(0, Math.min(GRID_COLS - spanW, Math.round(point.col))),
    row: Math.max(0, Math.min(GRID_ROWS - spanH, Math.round(point.row))),
  };
}

// The floor's four corners in pixels, for the floor layer's clip and the grid.
function floorCornerPoints() {
  return [
    gridToScreen(0, 0),
    gridToScreen(GRID_COLS, 0),
    gridToScreen(GRID_COLS, GRID_ROWS),
    gridToScreen(0, GRID_ROWS),
  ];
}

// The eight-by-eight tile lines are not drawn any more: the rooms use the drawn
// coverings as <img> layers and the canvases only carry furniture.

function isWalkableRug(item) {
  const catalogId = item.catalogId || item.id;
  return catalogId === 'furn-rug' || catalogId.startsWith('basic-rug-') ||
    catalogId.startsWith('rare-rug-') || catalogId.startsWith('rarefind-rug-');
}

function roomItemDepth(item) {
  const catalogId = item.catalogId || item.id;
  if (isWalkableRug(item)) return -200;
  if (isWallMountedItem(item)) return -100;
  const isSofa = catalogId.startsWith('basic-sofa-') || catalogId.startsWith('rare-sofa-') ||
    catalogId.startsWith('rarefind-sofa-') || catalogId === 'angle-sofa' || catalogId.startsWith('angle-sofa-');
  const petBedDepth = isPetBed(item) ? 1.5 : 0;
  // Shelves stand in front of a bed placed beside them, even when their
  // footprints give the same depth and would otherwise tie.
  const shelfBoost = /bookcase|bookshelf/.test(catalogId) ? 0.01 : 0;
  return item.gx + item.gy + item.w + item.h + petBedDepth - (isSofa ? 0.25 : 0) + shelfBoost;
}

function furnitureWalkPadding(item) {
  const catalogId = item.catalogId || item.id;
  if (catalogId.startsWith('basic-sofa-') || catalogId.startsWith('rare-sofa-') || catalogId.startsWith('rarefind-sofa-') ||
      catalogId === 'angle-sofa' || catalogId.startsWith('angle-sofa-')) return 0.65;
  if (catalogId === 'angle-armchair' || catalogId.startsWith('basic-chair-') || catalogId.startsWith('rare-armchair-') ||
      catalogId.startsWith('rarefind-armchair-') || catalogId.startsWith('basic-desk-') || catalogId.startsWith('basic-dresser-') ||
      catalogId.startsWith('rarefind-dresser-') || catalogId.startsWith('basic-fridge-') || catalogId.startsWith('basic-oven-') ||
      catalogId.startsWith('rare-fridge-') || catalogId.startsWith('rare-oven-') || catalogId.startsWith('angle-fridge-') ||
      catalogId === 'fridge' || catalogId === 'stove') return 0.55;
  return 0;
}

function occupied(gx, gy, ignoreId, ignoreId2) {
  const centerX = gx + 0.5, centerY = gy + 0.5;
  return getRoomItems().some((it) => {
    if (it.id === ignoreId || it.id === ignoreId2 || isWallMountedItem(it) || isWalkableRug(it)) return false;
    const footprint = furnitureFloorFootprint(it);
    const padding = furnitureWalkPadding(it);
    return centerX >= footprint.gx - padding && centerX < footprint.gx + footprint.w + padding &&
      centerY >= footprint.gy - padding && centerY < footprint.gy + footprint.h + padding;
  });
}

function petAnimalId(item) {
  return item && (item.catalogId || item.id);
}

const PET_BED_RENDER_SCALE = 0.72;
// Small (1x1) beds are drawn a touch larger so a curled-up cat or small dog
// fills one; the large (2x1) beds keep the base scale.
const PET_BED_SMALL_RENDER_SCALE = 0.84;

function petBedRenderScale(bed) {
  const w = Number(bed && bed.w) || 1;
  const h = Number(bed && bed.h) || 1;
  return w * h > 1 ? PET_BED_RENDER_SCALE : PET_BED_SMALL_RENDER_SCALE;
}

function isPetBed(item) {
  const id = petAnimalId(item);
  return !!id && (id.startsWith('pet-decor-bed-') || id.startsWith('pet-bed') || id === 'rare-pet-bed');
}

function petSleepBed(item) {
  const state = item && roomPetAnimations.get(item.id);
  return state && state.sleepBedId
    ? getRoomItems().find((other) => other.id === state.sleepBedId && isPetBed(other)) || null
    : null;
}

function createPetState(item, now) {
  return {
    pose: 'idle',
    frame: 0,
    nextFrameAt: now + 850,
    nextActionAt: now + 450 + Math.random() * 700,
    x: item.gx + 0.5,
    y: item.gy + 0.5,
    facing: 1,
    path: [],
    target: null,
    targetBedId: null,
    sleepBedId: null,
    sleepUntil: 0,
    heartUntil: 0,
  };
}

function petGridCellAllowed(gx, gy) {
  return gx >= PET_EDGE_MARGIN && gy >= PET_EDGE_MARGIN &&
    gx < GRID - PET_EDGE_MARGIN && gy < GRID - PET_EDGE_MARGIN;
}

function findPetWalkPath(item, state, targetGX, targetGY, ignoreFurnitureId, allowOuterCells) {
  // A nap walk may leave the pet's own roaming margin so a bed tucked against
  // a wall is still reachable; ordinary roaming stays inside the margin.
  const allowed = allowOuterCells
    ? (gx, gy) => gx >= 0 && gy >= 0 && gx < GRID && gy < GRID
    : petGridCellAllowed;
  if (!allowed(targetGX, targetGY) || occupied(targetGX, targetGY, item.id, ignoreFurnitureId)) return null;
  const startX = Math.floor(state.x), startY = Math.floor(state.y);
  const startKey = startX + ',' + startY;
  const targetKey = targetGX + ',' + targetGY;
  const previous = new Map([[startKey, null]]);
  const queue = [{ gx: startX, gy: startY }];
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < queue.length) {
    const current = queue[head++];
    const currentKey = current.gx + ',' + current.gy;
    if (currentKey === targetKey) break;
    directions.forEach(([dx, dy]) => {
      const gx = current.gx + dx, gy = current.gy + dy;
      const key = gx + ',' + gy;
      if (!allowed(gx, gy) || previous.has(key) || occupied(gx, gy, item.id, ignoreFurnitureId)) return;
      previous.set(key, currentKey);
      queue.push({ gx, gy });
    });
  }
  if (!previous.has(targetKey)) return null;
  const path = [];
  let key = targetKey;
  while (key !== startKey) {
    const [gx, gy] = key.split(',').map(Number);
    path.unshift({ x: gx + 0.5, y: gy + 0.5 });
    key = previous.get(key);
    if (key === null || key === undefined) return null;
  }
  return path;
}

function finishPetWalk(item, state, now) {
  const bed = state.targetBedId
    ? getRoomItems().find((other) => other.id === state.targetBedId && isPetBed(other))
    : null;
  state.path = [];
  state.target = null;
  state.targetBedId = null;
  item.gx = Math.floor(state.x);
  item.gy = Math.floor(state.y);
  state.frame = 0;
  if (bed) {
    state.pose = 'sleep';
    state.sleepBedId = bed.id;
    state.sleepUntil = now + 8000 + Math.random() * 5000;
    state.nextFrameAt = now + 850;
  } else {
    state.pose = 'idle';
    state.sleepBedId = null;
    state.nextActionAt = now + 900 + Math.random() * 1400;
    state.nextFrameAt = now + 850;
  }
}

function startPetWalk(item, state, gx, gy, bedId) {
  // A pet that woke up on a bed outside its roaming margin needs the wider map
  // to find its way back in.
  const escaping = !petGridCellAllowed(Math.floor(state.x), Math.floor(state.y));
  const path = findPetWalkPath(item, state, gx, gy, bedId || null, !!bedId || escaping);
  if (!path) return false;
  state.path = path;
  state.target = { gx, gy };
  state.targetBedId = bedId || null;
  state.sleepBedId = null;
  state.pose = 'walk';
  state.frame = 0;
  state.nextFrameAt = performance.now() + 180;
  if (!path.length) finishPetWalk(item, state, performance.now());
  return true;
}

function startPetNap(item, state) {
  const freeBeds = getRoomItems().filter((bed) => {
    if (!isPetBed(bed)) return false;
    // A bed against a wall is still usable: the pet naps on the bed's own tile
    // or on a free tile beside it, which the loop below checks.
    return !Array.from(roomPetAnimations.entries()).some(([petId, other]) => petId !== item.id &&
      (other.sleepBedId === bed.id || other.targetBedId === bed.id));
  });
  // The golden retriever is the one big pet: it sleeps in a large bed and
  // nowhere else. Cats and small dogs curl up in a small bed, and only use a
  // large one when no small bed is free.
  const bigPet = (Number(item.w) || 1) * (Number(item.h) || 1) > 1;
  const bigBeds = freeBeds.filter((bed) => (Number(bed.w) || 1) * (Number(bed.h) || 1) > 1);
  const smallBeds = freeBeds.filter((bed) => (Number(bed.w) || 1) * (Number(bed.h) || 1) <= 1);
  const beds = bigPet ? bigBeds : (smallBeds.length ? smallBeds : bigBeds);
  if (!beds.length) return false;
  const options = [];
  beds.forEach((bed) => {
    for (let gx = bed.gx - 1; gx <= bed.gx + bed.w; gx++) {
      for (let gy = bed.gy - 1; gy <= bed.gy + bed.h; gy++) {
        if (occupied(gx, gy, item.id, bed.id)) continue;
        // The bed's own tile counts as a spot too, so a bed with no free floor
        // beside it still gets used.
        const path = findPetWalkPath(item, state, gx, gy, bed.id, true);
        if (path) options.push({ bed, gx, gy, path });
      }
    }
  });
  if (!options.length) return false;
  options.sort((a, b) => a.path.length - b.path.length);
  const shortest = options[0].path.length;
  const nearby = options.filter((option) => option.path.length <= shortest + 1);
  const target = nearby[Math.floor(Math.random() * nearby.length)];
  return startPetWalk(item, state, target.gx, target.gy, target.bed.id);
}

function startPetRoam(item, state) {
  const options = [];
  for (let gx = PET_EDGE_MARGIN; gx < GRID - PET_EDGE_MARGIN; gx++) {
    for (let gy = PET_EDGE_MARGIN; gy < GRID - PET_EDGE_MARGIN; gy++) {
      if ((gx === Math.floor(state.x) && gy === Math.floor(state.y)) || occupied(gx, gy, item.id)) continue;
      options.push([gx, gy]);
    }
  }
  while (options.length) {
    const [gx, gy] = options.splice(Math.floor(Math.random() * options.length), 1)[0];
    if (startPetWalk(item, state, gx, gy, null)) return true;
  }
  return false;
}

function advancePetFrame(state, now) {
  if (now < state.nextFrameAt) return;
  state.frame = (state.frame + 1) % 4;
  state.nextFrameAt = now + (state.pose === 'walk' ? 180 : state.pose === 'sleep' ? 850 : 900);
}

function updateRoomPets(dt) {
  if (!S || S.work || !['room', 'decorate'].includes(currentScreen) || decorDrag) return;
  const now = performance.now();
  const pets = getRoomItems().filter((item) => PET_ANIMAL_IDS.includes(petAnimalId(item)));
  const livePetIds = new Set(pets.map((item) => item.id));
  Array.from(roomPetAnimations.keys()).forEach((id) => { if (!livePetIds.has(id)) roomPetAnimations.delete(id); });
  pets.forEach((item) => {
    let state = roomPetAnimations.get(item.id);
    if (!state) {
      state = createPetState(item, now);
      roomPetAnimations.set(item.id, state);
    }
    if (state.pose === 'sleep') {
      if (!petSleepBed(item) || now >= state.sleepUntil) {
        state.pose = 'idle';
        state.sleepBedId = null;
        state.frame = 0;
        state.nextActionAt = now + 600;
        state.nextFrameAt = now + 850;
      } else {
        advancePetFrame(state, now);
        return;
      }
    }
    if (state.pose === 'walk' && state.path.length) {
      const next = state.path[0];
      const nextGX = Math.floor(next.x), nextGY = Math.floor(next.y);
      if (occupied(nextGX, nextGY, item.id, state.targetBedId)) {
        state.pose = 'idle';
        state.path = [];
        state.target = null;
        state.targetBedId = null;
        state.nextActionAt = now + 500;
        return;
      }
      const dx = next.x - state.x, dy = next.y - state.y;
      const screenDX = dx - dy;
      if (screenDX !== 0) state.facing = screenDX < 0 ? -1 : 1;
      const distance = Math.hypot(dx, dy);
      const step = 1.65 * dt;
      if (distance <= step) {
        state.x = next.x;
        state.y = next.y;
        state.path.shift();
      } else {
        const nextX = state.x + dx / distance * step;
        const nextY = state.y + dy / distance * step;
        const gx = Math.floor(nextX), gy = Math.floor(nextY);
        if ((gx !== Math.floor(state.x) || gy !== Math.floor(state.y)) && occupied(gx, gy, item.id, state.targetBedId)) {
          state.pose = 'idle';
          state.path = [];
          state.target = null;
          state.targetBedId = null;
          state.nextActionAt = now + 500;
          return;
        }
        state.x = nextX;
        state.y = nextY;
      }
      item.gx = Math.floor(state.x);
      item.gy = Math.floor(state.y);
      if (!state.path.length) finishPetWalk(item, state, now);
      advancePetFrame(state, now);
      return;
    }
    if (state.pose === 'walk') {
      finishPetWalk(item, state, now);
      if (state.pose === 'sleep') return;
    }
    if (now >= state.nextActionAt) {
      if (Math.random() < 0.62 && startPetNap(item, state)) return;
      if (!startPetRoam(item, state)) state.nextActionAt = now + 900;
    }
    advancePetFrame(state, now);
  });
}

// The three base layers of the room are <img> elements, not canvas painting: the
// floor, the walls and the thinner outline each sit in the same box with
// object-fit: contain, so as pictures of one frame they line up 1:1 and nothing
// is cropped or offset differently from the outline. Only the sources are set
// here, and only when they change, so a repaint never reloads a picture.
function roomSurfaceImagePath(id) {
  const file = ROOM_SURFACE_SOURCES[id];
  return file ? 'assets/Walls and Floors/' + file : '';
}

function syncRoomSurfaceImages() {
  const floorImg = $('#roomfloor');
  const wallImg = $('#roomwalls');
  if (!floorImg || !wallImg) return;
  const wallId = S && ROOM_WALL_IDS.includes(S.roomWallId) ? S.roomWallId : ROOM_DEFAULT_WALL_ID;
  const floorId = S && ROOM_FLOOR_IDS.includes(S.roomFloorId) ? S.roomFloorId : ROOM_DEFAULT_FLOOR_ID;
  // Ask for the applied pair as cut pictures too: the shop and the card prize
  // reveal draw from those, and the room repaints once each one is cut.
  loadRoomSurface(floorId);
  loadRoomSurface(wallId);
  const floorPath = roomSurfaceImagePath(floorId);
  const wallPath = roomSurfaceImagePath(wallId);
  if (floorImg.getAttribute('src') !== floorPath) floorImg.src = floorPath;
  if (wallImg.getAttribute('src') !== wallPath) wallImg.src = wallPath;
}

function drawRoom() {
  if (!geo || !geo.door) return;
  const { W, H, tw, th, oy, u, charU } = geo;
  HIT = [];
  // Resizing a canvas clears it. Set this on every frame so sprites
  // stay nearest-neighbour after a resize.
  ctx.imageSmoothingEnabled = false;
  if (wctx) wctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);
  if (wctx) wctx.clearRect(0, 0, W, H);

  syncRoomSurfaceImages();
  HIT.push({
    x: geo.door.x * W, y: geo.door.y * H,
    w: geo.door.w * W, h: geo.door.h * H,
    depth: 1, id: 'door',
  });

  if (currentScreen === 'decorate') {
    drawDecorGrid();
    // The cells a drag is over are tinted green or red on top of the grid, so a
    // piece dragged to a border can be seen locking flush against it.
    drawDragFootprint();
  }

  // Render the furniture over the floor grid so selected spaces stay aligned
  // with the object footprint instead of drawing across the furniture art.
  const roomItems = getRoomItems();
  const list = roomItems.map((it) => {
    const bed = petSleepBed(it);
    const itemDepth = roomItemDepth(it);
    return {
      wall: isWallMountedItem(it),
      item: it,
      depth: bed ? Math.max(itemDepth, roomItemDepth(bed)) + 0.25 : itemDepth,
      fn: () => drawItem(it),
    };
  });
  list.sort((a, b) => a.depth - b.depth);
  // Wall decorations hang on their own canvas layer, under the furniture, so the
  // furniture canvas only paints the pieces standing on the floor, each sorted
  // back to front so a piece in front hides one behind it.
  list.forEach((l) => {
    if (l.wall && wctx) drawWallMountedItem(l.item, l.depth, wctx);
    else l.fn();
  });
}

function diamond(x, y, hw, hh) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + hw, y + hh);
  ctx.lineTo(x, y + hh * 2);
  ctx.lineTo(x - hw, y + hh);
  ctx.closePath();
}

function drawWallMountedItem(it, depth, c) {
  const size = wallItemFootprint(it);
  const side = it.wallSide === 'left' ? 'left' : 'right';
  const catalogId = it.catalogId || it.id;
  const catalogItem = shopItemById(catalogId);
  // The cells the piece hangs over and the middle of them: its width is the one
  // the wall grid gives those cells, its picture keeps its own proportions, and
  // it is centred over them.
  const left = wallGridToScreen(side, it.wallCol, it.wallRow).x;
  const right = wallGridToScreen(side, it.wallCol + size.w, it.wallRow).x;
  const middle = wallGridToScreen(side, it.wallCol + size.w / 2, it.wallRow + size.h / 2);
  const art = catalogItem && catalogItem.batch
    ? furnitureAngleArt(catalogId, it.rotation || 0, ASSETS[catalogId])
    : ASSETS[catalogId];
  const crop = (art && furnitureSpriteMetrics(art)) || {
    cropX: 0, cropY: 0, cropW: art ? art.width : 1, cropH: art ? art.height : 1, anchorX: 0.5,
  };
  const targetW = Math.max(1, Math.round(right - left));
  const targetH = Math.max(1, Math.round(targetW * crop.cropH / crop.cropW));
  const drawX = Math.round(middle.x - targetW / 2);
  const drawY = Math.round(middle.y - targetH / 2);
  c.save();
  c.imageSmoothingEnabled = false;
  if (art) {
    if (isWallClockItem(it) && (it.rotation || 0) % 2) {
      c.translate(drawX + targetW, drawY);
      c.scale(-1, 1);
      c.drawImage(art, crop.cropX, crop.cropY, crop.cropW, crop.cropH, 0, 0, targetW, targetH);
    } else {
      c.drawImage(art, crop.cropX, crop.cropY, crop.cropW, crop.cropH, drawX, drawY, targetW, targetH);
    }
  } else {
    c.fillStyle = '#f7d7e7';
    c.fillRect(drawX, drawY, targetW, targetH);
    c.fillStyle = '#6a5a7a';
    c.font = Math.max(9, geo.tw * 0.2) + 'px monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(catalogItem ? catalogItem.icon : '◷', middle.x, middle.y);
  }
  c.restore();
  HIT.push({ x: drawX, y: drawY, w: targetW, h: targetH, depth, id: it.id });
}

function clipFloorFurnitureToRoom(ctx) {
  // The room's own silhouette: the whole band above the walls down the outer
  // edges, then the floor round to the left corner. The walls' tops alone would
  // be too low a ceiling, so a tall piece (a wardrobe, a canopy bed) would lose
  // its top where it rises past them.
  const leftTop = wallGridToScreen('left', 0, 0);
  const rightTop = wallGridToScreen('right', WALL_COLS, 0);
  const points = [
    { x: leftTop.x, y: 0 },
    { x: rightTop.x, y: 0 },
    rightTop,
    { x: xAt(GRID, 0), y: yAt(GRID, 0) },
    { x: xAt(GRID, GRID), y: yAt(GRID, GRID) },
    { x: xAt(0, GRID), y: yAt(0, GRID) },
    leftTop,
  ];
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  ctx.clip();
}

function petFrameAssetId(catalogId, pose, frame) {
  return pose === 'idle' && frame === 0 ? catalogId : catalogId + '-' + pose + '-' + frame;
}

function petBedVisualCenter(bed) {
  const catalogId = bed.catalogId || bed.id;
  const art = ASSETS[catalogId];
  const x = xAt(bed.gx + bed.w / 2 - 0.5, bed.gy + bed.h / 2 - 0.5);
  const floorY = yAt(bed.gx + bed.w - 1, bed.gy + bed.h - 1) + geo.th;
  if (!art) return { x, y: floorY - geo.tw * 0.45 };
  const footprintW = (bed.w + bed.h) * geo.tw * 0.4875;
  const maxW = footprintW * 1.25;
  const maxH = Math.max(1.68, (bed.w + bed.h) * 0.62) * geo.tw;
  const scale = Math.min(maxW / art.width, maxH / art.height) * petBedRenderScale(bed);
  return { x, y: floorY - art.height * scale / 2 };
}

function drawAnimatedPet(item, depth, ax, ayB, center) {
  const catalogId = item.catalogId || item.id;
  let state = roomPetAnimations.get(item.id);
  if (!state) {
    state = createPetState(item, performance.now());
    roomPetAnimations.set(item.id, state);
  }
  const art = ASSETS[petFrameAssetId(catalogId, state.pose, state.frame)] || ASSETS[catalogId];
  if (!art) return false;
  const meta = art._cropMeta || { mx: 0, my: 0, mw: 1, mh: 1 };
  // A 1x1 floor square is 0.975 * tw wide on screen, so cats are drawn just
  // inside that and never spill into neighbouring squares; dogs stay bigger.
  const petScale = catalogId === 'pet-dog' ? 1.55 : catalogId.startsWith('pet-cat') ? 0.95 : 1.4;
  const scale = geo.tw * petScale / art.width;
  const frameW = art.width * scale, frameH = art.height * scale;
  const frameX = center
    ? center.x - frameW * (meta.mx + meta.mw / 2)
    : ax - frameW * (meta.mx + meta.mw / 2);
  const frameY = center
    ? center.y - frameH * (meta.my + meta.mh / 2)
    : ayB - frameH * (meta.my + meta.mh);
  const petX = frameX + frameW * meta.mx, petY = frameY + frameH * meta.my;
  const petW = frameW * meta.mw, petH = frameH * meta.mh;
  ctx.save();
  clipFloorFurnitureToRoom(ctx);
  ctx.fillStyle = 'rgba(110, 80, 120, 0.16)';
  ctx.beginPath();
  const shadowRadiusX = Number.isFinite(petW) ? Math.abs(petW) * 0.38 : 0;
  const shadowRadiusY = Number.isFinite(geo.th) ? Math.abs(geo.th) * 0.18 : 0;
  ctx.ellipse(center ? center.x : ax, center ? center.y + petH * 0.42 : ayB - 2,
    shadowRadiusX, shadowRadiusY, 0, 0, Math.PI * 2);
  ctx.fill();
  // Asleep: squash the pet down into the cushion so it reads as curled up in
  // the bed instead of standing on top of it.
  if (state.pose === 'sleep') {
    const curlX = petX + petW / 2;
    const curlY = petY + petH;
    ctx.translate(curlX, curlY);
    ctx.scale(0.92, 0.6);
    ctx.translate(-curlX, -curlY);
  }
  if (state.facing < 0) {
    ctx.translate(ax, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(art, frameX - ax, frameY, frameW, frameH);
  } else {
    ctx.drawImage(art, frameX, frameY, frameW, frameH);
  }
  const now = performance.now();
  if (state.heartUntil > now) {
    const duration = 950;
    const progress = 1 - (state.heartUntil - now) / duration;
    const heartSize = Math.max(8, geo.tw * 0.22);
    const heartX = center ? center.x : ax;
    const heartY = petY - heartSize * 0.65 - progress * geo.tw * 0.22;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.translate(heartX, heartY);
    ctx.scale(heartSize, heartSize);
    ctx.beginPath();
    ctx.moveTo(0, 0.45);
    ctx.bezierCurveTo(-0.1, 0.35, -0.5, 0.05, -0.5, -0.2);
    ctx.bezierCurveTo(-0.5, -0.55, -0.1, -0.55, 0, -0.28);
    ctx.bezierCurveTo(0.1, -0.55, 0.5, -0.55, 0.5, -0.2);
    ctx.bezierCurveTo(0.5, 0.05, 0.1, 0.35, 0, 0.45);
    ctx.closePath();
    ctx.fillStyle = '#f27baa';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  HIT.push({ x: petX, y: petY, w: petW, h: petH, depth, id: item.id });
  return true;
}

function furnitureAngleArt(catalogId, rotation, fallbackArt) {
  const angles = FURNITURE_ANGLE_ART[catalogId];
  if (!angles) return fallbackArt;
  const angleId = rotation >= 2 ? angles.back : angles.front;
  return angleId && ASSETS[angleId] ? ASSETS[angleId] : fallbackArt;
}

function drawItem(it) {
  const rotation = (it.rotation || 0) % 4;
  const depth = roomItemDepth(it);
  if (isWallMountedItem(it)) {
    drawWallMountedItem(it, depth);
    return;
  }
  const { u, th } = geo;
  const floorFootprint = furnitureFloorFootprint(it);
  let ax = xAt(floorFootprint.gx + floorFootprint.w / 2 - 0.5, floorFootprint.gy + floorFootprint.h / 2 - 0.5);
  let ayB = yAt(floorFootprint.gx + floorFootprint.w, floorFootprint.gy + floorFootprint.h);
  if (it.sprite === 'decor' && PET_ANIMAL_IDS.includes(it.catalogId || it.id)) {
    const state = roomPetAnimations.get(it.id);
    const bed = petSleepBed(it);
    let center = null;
    if (bed && state && state.pose === 'sleep') {
      center = petBedVisualCenter(bed);
      ax = center.x;
      ayB = center.y;
    } else if (state) {
      const gx = state.x - 0.5, gy = state.y - 0.5;
      ax = xAt(gx, gy);
      ayB = yAt(gx, gy) + th;
    }
    if (drawAnimatedPet(it, depth, ax, ayB, center)) return;
  }
  if (it.sprite === 'decor') {
    const catalogId = it.catalogId || it.id;
    if (isFishTankId(catalogId)) {
      const tankFrame = fishTankFrameArt(catalogId, performance.now());
      if (tankFrame) {
        drawTiledFloorPiece(ctx, it, tankFrame, depth, rotation);
        return;
      }
    }
    const catalogItem = shopItemById(it.catalogId);
    const isCatTower = ['pet-decor-tower-blue', 'pet-decor-tower-green'].includes(catalogId);
    const catalogArt = !isWalkableRug(it) && catalogItem &&
      (catalogItem.category === 'hobby' || catalogItem.category === 'furniture' || catalogItem.category === 'pets')
      ? (isCatTower
        ? ASSETS[it.catalogId || it.id]
        : furnitureAngleArt(it.catalogId || it.id, rotation, ASSETS[it.catalogId]))
      : null;
    if (catalogArt) {
      // The piece is drawn across the cells it stands on, anchored by its own
      // bottom-front corner, with its padding trimmed away first.
      drawTiledFloorPiece(ctx, it, catalogArt, depth, rotation);
      return;
    }
    if (isWalkableRug(it)) {
      const rugArt = ASSETS[it.catalogId];
      const points = [
        { x: xAt(it.gx, it.gy), y: yAt(it.gx, it.gy) },
        { x: xAt(it.gx + it.w, it.gy), y: yAt(it.gx + it.w, it.gy) },
        { x: xAt(it.gx + it.w, it.gy + it.h), y: yAt(it.gx + it.w, it.gy + it.h) },
        { x: xAt(it.gx, it.gy + it.h), y: yAt(it.gx, it.gy + it.h) },
      ];
      const xs = points.map((point) => point.x), ys = points.map((point) => point.y);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
      ctx.closePath();
      if (rugArt) {
        ctx.clip();
        const centerX = xs.reduce((sum, value) => sum + value, 0) / points.length;
        const centerY = ys.reduce((sum, value) => sum + value, 0) / points.length;
        const drawW = (it.w + it.h) * geo.tw * 0.4875;
        const drawH = drawW * rugArt.height / rugArt.width;
        ctx.drawImage(rugArt, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
      } else {
        ctx.fillStyle = '#f5bfd5';
        ctx.fill();
        ctx.strokeStyle = '#c77ba0';
        ctx.lineWidth = 2;
        ctx.stroke();
        const edgeX = rotation % 2 ? it.gx + it.w : it.gx;
        ctx.strokeStyle = '#fff6fb';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(xAt(edgeX, it.gy), yAt(edgeX, it.gy));
        ctx.lineTo(xAt(edgeX, it.gy + it.h), yAt(edgeX, it.gy + it.h));
        ctx.stroke();
      }
      ctx.restore();
      HIT.push({
        x: Math.min(...xs), y: Math.min(...ys),
        w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
        depth, id: it.id,
      });
      return;
    } else {
      const itemW = Math.min((it.w + it.h) * geo.tw * 0.34, Math.max(geo.tw * 0.7, it.w * geo.tw * 0.92));
      const itemH = geo.tw * (it.catalogId === 'rare-sofa' || it.catalogId === 'rare-loveseat' ? 0.82 : 0.68);
      const color = catalogItem && catalogItem.category === 'pets' ? '#b9dfc9' :
        catalogItem && catalogItem.rarity === 'Unique' ? '#d4c1ed' : '#f2bfd3';
      ctx.save();
      ctx.translate(ax, ayB - itemH / 2);
      ctx.fillStyle = 'rgba(110, 80, 120, 0.16)';
      ctx.fillRect(-itemW / 2 + 2, -itemH / 2 + 3, itemW, itemH);
      ctx.fillStyle = color;
      ctx.fillRect(-itemW / 2, -itemH / 2, itemW, itemH);
      ctx.strokeStyle = '#8d718e';
      ctx.lineWidth = 2;
      ctx.strokeRect(-itemW / 2, -itemH / 2, itemW, itemH);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      const accentW = Math.max(3, itemW * 0.16);
      const accentX = rotation % 2 ? itemW / 2 - accentW - 3 : -itemW / 2 + 3;
      ctx.fillRect(accentX, -itemH / 2 + 3, accentW, itemH - 6);
      ctx.fillStyle = '#8d718e';
      ctx.font = Math.max(10, geo.tw * 0.22) + 'px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catalogItem ? catalogItem.icon : '✦', 0, 0);
      ctx.restore();
    }
    const itemW = Math.max(geo.tw * 0.8, (it.w + it.h) * geo.tw * 0.34);
    const itemH = geo.tw * 0.9;
    HIT.push({ x: ax - itemW / 2, y: ayB - itemH, w: itemW, h: itemH, depth, id: it.id });
    return;
  }

  const dim = SPRDIM[it.sprite];
  const art = furnitureAngleArt(it.catalogId || it.id, rotation, ASSETS[it.sprite]);
  if (art) {
    drawTiledFloorPiece(ctx, it, art, depth, rotation);
    return;
  }

  const sw = dim[0] * u, sh = dim[1] * u;
  const bx = ax - sw / 2, by = ayB - sh;
  ctx.save();
  if (rotation % 2) {
    ctx.translate(ax, ayB - sh / 2);
    ctx.scale(-1, 1);
    SPRITES[it.sprite](makeR(ctx, u, -sw / 2, -sh / 2));
  } else {
    SPRITES[it.sprite](makeR(ctx, u, bx, by));
  }
  ctx.restore();
  HIT.push({ x: bx, y: by, w: sw, h: sh, depth, id: it.id });
}

function drawCharacter() {
  const { tw, th, charU } = geo;
  const ax = xAt(wander.x, wander.y);
  const ayB = yAt(wander.x, wander.y) + th;
  // soft shadow
  ctx.fillStyle = 'rgba(150, 110, 150, 0.15)';
  ctx.beginPath();
  ctx.ellipse(ax, ayB - 2, tw * 0.22, th * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  // imported art, if available
  const avatarLook = S && S.look ? S.look : {};
  const art = avatarCharacterArt(avatarLook);
  if (art) {
    const meta = art._cropMeta || { mx: 0, my: 0, mw: 1, mh: 1 };
    const h = 2.25 * tw; // visible avatar height, matching the door scale
    const scale = h / (art.height * meta.mh);
    const frameW = art.width * scale, frameH = art.height * scale;
    const w = frameW * meta.mw;
    const x = ax - w / 2, y = ayB - h;
    const frameX = x - meta.mx * frameW, frameY = y - meta.my * frameH;
    drawAvatarBackdropLayers(ctx, x, y, w, h, avatarLook);
    ctx.drawImage(art, frameX, frameY, frameW, frameH);
    if (S) drawPreviewAppearance(ctx, x, y, w, h, S.look || {});
    return;
  }

  drawAvatar(ctx, ax, ayB, charU, profileAvatarLook(S && S.look ? S.look : { top: 'tank', bottom: 'panties' }));
}

function showAvatarThought(category) {
  const options = ROOM_THOUGHTS[category] || ROOM_THOUGHTS.fun;
  const previous = lastAvatarThought[category];
  const choices = options.filter((text) => text !== previous);
  const pool = choices.length ? choices : options;
  avatarThoughtText = pool[Math.floor(Math.random() * pool.length)];
  lastAvatarThought[category] = avatarThoughtText;
  avatarThoughtUntil = performance.now() + 2800;
  const bubble = $('#avatar-thought');
  if (bubble) {
    bubble.textContent = avatarThoughtText;
    bubble.classList.remove('hidden');
  }
  if (avatarThoughtTimer) clearTimeout(avatarThoughtTimer);
  avatarThoughtTimer = setTimeout(() => {
    if (performance.now() < avatarThoughtUntil) return;
    const thought = $('#avatar-thought');
    if (thought) thought.classList.add('hidden');
    avatarThoughtText = '';
  }, 2850);
  wander.path = [];
  wander.waiting = 0;
}

function drawThoughtBubble() {
  if (!avatarThoughtText || performance.now() >= avatarThoughtUntil || !geo) return;
  const { W, tw, th, charU } = geo;
  const ax = xAt(wander.x, wander.y);
  const ayB = yAt(wander.x, wander.y) + th;
  const avatarHeight = avatarCharacterArt(S && S.look) ? 2.25 * tw : charU * 32;
  ctx.save();
  const fontSize = Math.max(10, Math.min(14, tw * 0.25));
  ctx.font = '700 ' + fontSize + 'px PixeloidSans, sans-serif';
  const boxW = Math.min(W - 12, ctx.measureText(avatarThoughtText).width + 18);
  const boxH = fontSize + 12;
  const boxX = Math.max(6, Math.min(W - boxW - 6, ax - boxW / 2));
  const boxY = Math.max(6, ayB - avatarHeight - boxH - 14);
  const radius = 8;
  ctx.beginPath();
  ctx.moveTo(boxX + radius, boxY);
  ctx.lineTo(boxX + boxW - radius, boxY);
  ctx.quadraticCurveTo(boxX + boxW, boxY, boxX + boxW, boxY + radius);
  ctx.lineTo(boxX + boxW, boxY + boxH - radius);
  ctx.quadraticCurveTo(boxX + boxW, boxY + boxH, boxX + boxW - radius, boxY + boxH);
  ctx.lineTo(boxX + radius, boxY + boxH);
  ctx.quadraticCurveTo(boxX, boxY + boxH, boxX, boxY + boxH - radius);
  ctx.lineTo(boxX, boxY + radius);
  ctx.quadraticCurveTo(boxX, boxY, boxX + radius, boxY);
  ctx.closePath();
  ctx.fillStyle = 'rgba(245, 239, 235, 0.97)';
  ctx.strokeStyle = '#B49CCA';
  ctx.lineWidth = 1.5;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2B1B3D';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(avatarThoughtText, boxX + boxW / 2, boxY + boxH / 2, boxW - 12);
  ctx.beginPath();
  ctx.arc(Math.max(boxX + 8, Math.min(boxX + boxW - 8, ax - 5)), boxY + boxH + 4, 2.5, 0, Math.PI * 2);
  ctx.arc(Math.max(boxX + 8, Math.min(boxX + boxW - 8, ax - 2)), boxY + boxH + 10, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(245, 239, 235, 0.97)';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/* ---------------- wandering ---------------- */

function findWalkPath(targetGX, targetGY) {
  if (targetGX < 0 || targetGY < 0 || targetGX >= GRID || targetGY >= GRID || occupied(targetGX, targetGY)) return null;
  const startX = Math.max(0, Math.min(GRID - 1, Math.floor(wander.x)));
  const startY = Math.max(0, Math.min(GRID - 1, Math.floor(wander.y)));
  const startKey = startX + ',' + startY;
  const targetKey = targetGX + ',' + targetGY;
  const previous = new Map([[startKey, null]]);
  const queue = [{ gx: startX, gy: startY }];
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;

  while (head < queue.length) {
    const current = queue[head++];
    const currentKey = current.gx + ',' + current.gy;
    if (currentKey === targetKey) break;
    directions.forEach(([dx, dy]) => {
      const gx = current.gx + dx, gy = current.gy + dy;
      const key = gx + ',' + gy;
      if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID || previous.has(key) || occupied(gx, gy)) return;
      previous.set(key, currentKey);
      queue.push({ gx, gy });
    });
  }
  if (!previous.has(targetKey)) return null;
  const path = [];
  let key = targetKey;
  while (key !== startKey) {
    const [gx, gy] = key.split(',').map(Number);
    path.unshift({ x: gx + 0.5, y: gy + 0.5 });
    key = previous.get(key);
    if (key === null || key === undefined) return null;
  }
  return path;
}

function setWalkTarget(gx, gy) {
  const path = findWalkPath(gx, gy);
  if (!path) return false;
  wander.path = path;
  wander.tx = gx + 0.5;
  wander.ty = gy + 0.5;
  wander.waiting = path.length ? 0 : performance.now() + 1000;
  return true;
}

function pickTarget() {
  const options = [];
  const currentGX = Math.floor(wander.x), currentGY = Math.floor(wander.y);
  for (let gx = 0; gx < GRID; gx++) {
    for (let gy = 0; gy < GRID; gy++) {
      if (!occupied(gx, gy) && (gx !== currentGX || gy !== currentGY)) options.push([gx, gy]);
    }
  }
  while (options.length) {
    const index = Math.floor(Math.random() * options.length);
    const [gx, gy] = options.splice(index, 1)[0];
    if (setWalkTarget(gx, gy)) return;
  }
  wander.path = [];
  wander.waiting = performance.now() + 1000;
}

function updateChar(dt) {
  const now = performance.now();
  if (avatarThoughtUntil > now) return;
  if (avatarThoughtText) avatarThoughtText = '';
  if (!$('#popupback').classList.contains('hidden')) return;
  if (wander.waiting) {
    if (now >= wander.waiting) {
      wander.waiting = 0;
      if (pendingRoomPopupId) {
        const id = pendingRoomPopupId;
        pendingRoomPopupId = null;
        openPopup(id);
      } else pickTarget();
    }
    return;
  }
  if (!wander.path || !wander.path.length) {
    if (pendingRoomPopupId) {
      const id = pendingRoomPopupId;
      pendingRoomPopupId = null;
      openPopup(id);
    } else pickTarget();
    return;
  }
  const next = wander.path[0];
  if (occupied(Math.floor(next.x), Math.floor(next.y))) {
    wander.path = [];
    const id = pendingRoomPopupId;
    pendingRoomPopupId = null;
    if (id) requestRoomInteraction(id);
    else pickTarget();
    return;
  }
  const dx = next.x - wander.x;
  const dy = next.y - wander.y;
  const distance = Math.hypot(dx, dy);
  const step = 3.2 * dt;
  if (distance <= step) {
    wander.x = next.x;
    wander.y = next.y;
    wander.path.shift();
    if (!wander.path.length) {
      if (pendingRoomPopupId) {
        const id = pendingRoomPopupId;
        pendingRoomPopupId = null;
        wander.waiting = 0;
        openPopup(id);
      } else wander.waiting = now + 1500 + Math.random() * 3000;
    }
  } else {
    const nextX = wander.x + dx / distance * step;
    const nextY = wander.y + dy / distance * step;
    if (occupied(Math.floor(nextX), Math.floor(nextY))) {
      wander.path = [];
      const id = pendingRoomPopupId;
      pendingRoomPopupId = null;
      if (id) requestRoomInteraction(id);
      else pickTarget();
      return;
    }
    wander.x = nextX;
    wander.y = nextY;
    footstepClock += dt;
    if (footstepClock >= 0.42) {
      footstepClock = 0;
      if (!document.hidden && (currentScreen === 'room' || currentScreen === 'decorate') && window.GameAudio) {
        GameAudio.play('footstep', { volume: 0.42, pitchVariance: 0.09 });
      }
    }
  }
}

function walkNear(item) {
  if (isWallMountedItem(item)) return false;
  const footprint = furnitureFloorFootprint(item);
  const firstGX = Math.floor(footprint.gx), lastGX = Math.ceil(footprint.gx + footprint.w) - 1;
  const firstGY = Math.floor(footprint.gy), lastGY = Math.ceil(footprint.gy + footprint.h) - 1;
  for (let radius = 1; radius <= 3; radius++) {
    const ring = [];
    for (let gx = firstGX - radius; gx <= lastGX + radius; gx++) {
      for (let gy = firstGY - radius; gy <= lastGY + radius; gy++) {
        const overlapsItem = gx + 1 > footprint.gx && gx < footprint.gx + footprint.w &&
          gy + 1 > footprint.gy && gy < footprint.gy + footprint.h;
        if (!overlapsItem && gx >= 0 && gy >= 0 && gx < GRID && gy < GRID && !occupied(gx, gy)) ring.push([gx, gy]);
      }
    }
    while (ring.length) {
      const index = Math.floor(Math.random() * ring.length);
      const [gx, gy] = ring.splice(index, 1)[0];
      if (setWalkTarget(gx, gy)) return wander.path.length > 0;
    }
  }
  return false;
}

/* ---------------- render loop ---------------- */

function animateRoomTransition(now) {
  if (!roomTransition) return false;
  const progress = Math.min(1, Math.max(0, (now - roomTransition.startedAt) / roomTransition.duration));
  if (roomTransition.phase === 'out') {
    const eased = progress * progress;
    // The whole layered box slides, so the outline, floor and walls travel with
    // the canvases.
    roomStage.style.transform = 'translateY(' + eased * 100 * roomTransition.direction + '%)';
    roomStage.style.opacity = String(1 - progress);
    if (progress >= 1) {
      const index = roomTransition.index;
      applyRoomSwitch(index);
      roomTransition.phase = 'in';
      roomTransition.startedAt = now;
      roomStage.style.transform = 'translateY(' + (-100 * roomTransition.direction) + '%)';
      roomStage.style.opacity = '0';
      drawRoom();
    }
    return true;
  }
  drawRoom();
  const eased = 1 - Math.pow(1 - progress, 3);
  roomStage.style.transform = 'translateY(' + ((eased - 1) * 100 * roomTransition.direction) + '%)';
  roomStage.style.opacity = String(eased);
  if (progress >= 1) {
    roomTransition = null;
    roomStage.style.transform = '';
    roomStage.style.opacity = '';
  }
  return true;
}

function loop(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.1);
  lastFrame = now;
  updateRoomPets(dt);
  updateChar(dt);
  if (geo) {
    if (ASSETS.roomOutline && geo.roomSig !== ASSETS.roomOutline.width) resizeRoom();
    if (!animateRoomTransition(now)) drawRoom();
  }
  raf = requestAnimationFrame(loop);
}

/* ---------------- interactions ---------------- */

function canvasPointFromEvent(e) {
  const rect = cv.getBoundingClientRect();
  // A pinch stretches the picture, so a point on screen is divided back down into
  // the room's own units, which is what everything is drawn and hit in.
  return { x: (e.clientX - rect.left) / roomZoom, y: (e.clientY - rect.top) / roomZoom };
}

// A finger held on the room and dragged slides it about: sideways along the rail
// while decorating, and both ways once a pinch has grown it past the opening. A
// drag that starts on a piece of furniture moves that piece instead.
let roomPan = null;

function beginRoomPan(e) {
  const view = $('#roomview');
  if (!view) return;
  roomPan = {
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    startLeft: view.scrollLeft,
    startTop: view.scrollTop,
    moved: false,
  };
  if (typeof cv.setPointerCapture === 'function') {
    try { cv.setPointerCapture(e.pointerId); } catch (error) {}
  }
  e.preventDefault();
}

function moveRoomPan(e) {
  if (!roomPan || e.pointerId !== roomPan.pointerId) return;
  const view = $('#roomview');
  if (!view) return;
  const dx = e.clientX - roomPan.startX;
  const dy = e.clientY - roomPan.startY;
  if (Math.hypot(dx, dy) > 4) roomPan.moved = true;
  view.scrollLeft = roomPan.startLeft - dx;
  view.scrollTop = roomPan.startTop - dy;
}

function endRoomPan(e) {
  if (!roomPan || (e && e.pointerId !== roomPan.pointerId)) return;
  const pointerId = roomPan.pointerId;
  const moved = roomPan.moved;
  roomPan = null;
  if (typeof cv.hasPointerCapture === 'function' && cv.hasPointerCapture(pointerId)) {
    cv.releasePointerCapture(pointerId);
  }
  // Sliding the room is not a tap on whatever the finger happened to stop over.
  if (moved) {
    suppressDecorClick = true;
    setTimeout(() => { suppressDecorClick = false; }, 0);
  }
}

/* A pinch pulls the room closer, or lets it go, while holding the point between
   the fingers still. The first finger of a pinch may already have started a drag,
   so the second one takes the room back off it and leaves the piece where it was. */
function roomGestureAvailable() {
  return currentScreen === 'room' || currentScreen === 'decorate';
}

function roomPinchMiddle() {
  const points = Array.from(roomPointers.values());
  if (points.length < 2) return null;
  return {
    distance: Math.max(1, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)),
    x: (points[0].x + points[1].x) / 2,
    y: (points[0].y + points[1].y) / 2,
  };
}

function beginRoomPinch() {
  const view = $('#roomview');
  const middle = roomPinchMiddle();
  if (!view || !middle) return;
  // Where the fingers are, as a share of the whole picture, so that point can be
  // put back under them once the picture is a new size.
  const box = view.getBoundingClientRect();
  roomPinch = {
    distance: middle.distance,
    zoom: roomZoom,
    shareX: (view.scrollLeft + middle.x - box.left) / Math.max(1, view.scrollWidth),
    shareY: (view.scrollTop + middle.y - box.top) / Math.max(1, view.scrollHeight),
  };
}

function applyRoomPinch() {
  const view = $('#roomview');
  const middle = roomPinchMiddle();
  if (!view || !roomPinch || !middle) return;
  const zoom = Math.min(ROOM_ZOOM_MAX, Math.max(roomZoomMin,
    roomPinch.zoom * middle.distance / roomPinch.distance));
  if (Math.abs(zoom - roomZoom) < 0.003) return;
  roomZoom = zoom;
  resizeRoom();
  // Put the corner the fingers hold back under them at the new size.
  const box = view.getBoundingClientRect();
  view.scrollLeft = roomPinch.shareX * view.scrollWidth - (middle.x - box.left);
  view.scrollTop = roomPinch.shareY * view.scrollHeight - (middle.y - box.top);
  drawRoom();
}

function endRoomPinch() {
  roomPinch = null;
  // Letting go of a pinch is not a tap on a piece of furniture either.
  suppressDecorClick = true;
  setTimeout(() => { suppressDecorClick = false; }, 0);
}

// The listeners sit on the box in front of the canvas's own, so the second finger
// of a pinch is taken before the canvas reads it as another drag.
function roomPointersDown(e) {
  if (!roomGestureAvailable() || e.pointerType === 'mouse') return;
  roomPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (roomPointers.size !== 2) return;
  if (roomPan) endRoomPan({ pointerId: roomPan.pointerId });
  if (decorDrag) finishDecorDrag({ pointerId: decorDrag.pointerId });
  const view = $('#roomview');
  if (view && view.setPointerCapture) {
    roomPointers.forEach((point, id) => {
      try { view.setPointerCapture(id); } catch (error) {}
    });
  }
  beginRoomPinch();
  e.preventDefault();
  e.stopPropagation();
}

function roomPointersMove(e) {
  if (!roomPointers.has(e.pointerId)) return;
  roomPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!roomPinch) return;
  applyRoomPinch();
  e.preventDefault();
  e.stopPropagation();
}

function roomPointersUp(e) {
  if (!roomPointers.has(e.pointerId)) return;
  roomPointers.delete(e.pointerId);
  if (!roomPinch) return;
  if (roomPointers.size >= 2) {
    applyRoomPinch();
    return;
  }
  endRoomPinch();
  e.preventDefault();
  e.stopPropagation();
}

const roomViewEl = $('#roomview');
if (roomViewEl) {
  roomViewEl.addEventListener('pointerdown', roomPointersDown, true);
  roomViewEl.addEventListener('pointermove', roomPointersMove, true);
  roomViewEl.addEventListener('pointerup', roomPointersUp, true);
  roomViewEl.addEventListener('pointercancel', roomPointersUp, true);
}

function beginDecorDrag(e) {
  if (!S || S.work || currentScreen !== 'decorate') return;
  const point = canvasPointFromEvent(e);
  const itemIds = new Set(getRoomItems().map((item) => item.id));
  const hit = HIT.slice().sort((a, b) => b.depth - a.depth).find((entry) =>
    itemIds.has(entry.id) && point.x >= entry.x && point.x <= entry.x + entry.w &&
    point.y >= entry.y && point.y <= entry.y + entry.h);
  if (!hit) {
    beginRoomPan(e);
    return;
  }
  const item = getRoomItems().find((entry) => entry.id === hit.id);
  if (!item) return;
  selectedDecorId = item.id;
  const wall = isWallMountedItem(item);
  // The grab is read as the cell under the finger, clamped onto the grid, so a
  // tall piece picked up by its top still keeps its own corner in the drag.
  const grab = wall
    ? (wallCellAt(point.x, point.y) || wallCellFromPoint(point.x, point.y, item.wallSide === 'left' ? 'left' : 'right'))
    : screenToGrid(point.x, point.y, { w: 1, h: 1 });
  decorDrag = {
    pointerId: e.pointerId,
    itemId: item.id,
    wall,
    offsetX: wall ? grab.col - item.wallCol : grab.col - item.gx,
    offsetY: wall ? grab.row - item.wallRow : grab.row - item.gy,
    startX: point.x,
    startY: point.y,
    moved: false,
    changed: false,
    cell: null,
  };
  if (typeof cv.setPointerCapture === 'function') cv.setPointerCapture(e.pointerId);
  renderDecorPanel();
  drawRoom();
  e.preventDefault();
}

function moveDecorDrag(e) {
  if (roomPan) {
    moveRoomPan(e);
    return;
  }
  if (!decorDrag || e.pointerId !== decorDrag.pointerId || !S || S.work || currentScreen !== 'decorate') return;
  const point = canvasPointFromEvent(e);
  if (Math.hypot(point.x - decorDrag.startX, point.y - decorDrag.startY) > 4) decorDrag.moved = true;
  if (!decorDrag.moved) return;
  const item = getRoomItems().find((entry) => entry.id === decorDrag.itemId);
  if (!item) return;
  if (decorDrag.wall) {
    const size = wallItemFootprint(item);
    const hitCell = wallCellAt(point.x, point.y);
    const side = hitCell ? hitCell.side : (item.wallSide === 'left' ? 'left' : 'right');
    const raw = hitCell && hitCell.side === side
      ? hitCell
      : wallCellFromPoint(point.x, point.y, side);
    // Clamped onto the wall's own cells, so the piece keeps its size and its
    // length and stops flush against the wall's border (and off the door).
    const col = clampWallColumn(side,
      Math.max(0, Math.min(WALL_COLS - size.w, raw.col - decorDrag.offsetX)), size.w);
    const row = Math.max(0, Math.min(WALL_ROWS - size.h, raw.row - decorDrag.offsetY));
    const target = { side, col, row };
    const catalogItem = shopItemById(item.catalogId || item.id);
    const valid = !!catalogItem && !wallCellOccupied(target, item.id, item);
    decorDrag.cell = { side, col, row, w: size.w, h: size.h, wall: true, valid };
    if (valid && (item.wallSide !== side || item.wallCol !== col || item.wallRow !== row)) {
      item.wallSide = side;
      item.wallCol = col;
      item.wallRow = row;
      decorDrag.changed = true;
    }
    drawRoom();
    return;
  }
  const footprint = furnitureFloorFootprint(item);
  const raw = screenToGrid(point.x, point.y, { w: 1, h: 1 });
  // Clamped to the grid at the piece's full footprint: dragged past a border it
  // locks flush against it rather than shrinking or sticking out.
  const cell = clampFloorCell(raw.col - decorDrag.offsetX, raw.row - decorDrag.offsetY,
    footprint.w, footprint.h);
  const valid = canPlaceFurniture(item, cell.col, cell.row, item.id);
  decorDrag.cell = { col: cell.col, row: cell.row, w: footprint.w, h: footprint.h, valid };
  if (valid && (item.gx !== cell.col || item.gy !== cell.row)) {
    item.gx = cell.col;
    item.gy = cell.row;
    decorDrag.changed = true;
  }
  drawRoom();
}

function finishDecorDrag(e) {
  if (roomPan) {
    endRoomPan(e);
    return;
  }
  if (!decorDrag || (e && e.pointerId !== decorDrag.pointerId)) return;
  const drag = decorDrag;
  decorDrag = null;
  if (typeof cv.hasPointerCapture === 'function' && cv.hasPointerCapture(drag.pointerId)) {
    cv.releasePointerCapture(drag.pointerId);
  }
  if (!drag.moved) return;
  suppressDecorClick = true;
  setTimeout(() => { suppressDecorClick = false; }, 0);
  if (!drag.changed) return;
  const item = getRoomItems().find((entry) => entry.id === drag.itemId);
  save();
  renderDecorPanel();
  drawRoom();
  toast('Item moved');
}

cv.addEventListener('pointerdown', beginDecorDrag);
// The main room fits its opening, so there is nothing to slide until a pinch has
// grown it; its own press only starts that slide.
cv.addEventListener('pointerdown', (e) => {
  if (currentScreen === 'room') beginRoomPan(e);
});
cv.addEventListener('pointermove', moveDecorDrag);
cv.addEventListener('pointerup', finishDecorDrag);
cv.addEventListener('pointercancel', finishDecorDrag);

function showPetHeart(item) {
  if (!item || !PET_ANIMAL_IDS.includes(petAnimalId(item))) return;
  const now = performance.now();
  let state = roomPetAnimations.get(item.id);
  if (!state) {
    state = createPetState(item, now);
    roomPetAnimations.set(item.id, state);
  }
  state.heartUntil = now + 950;
}

cv.addEventListener('click', (e) => {
  if (suppressDecorClick) { suppressDecorClick = false; return; }
  if (!S || S.work) return;
  const point = canvasPointFromEvent(e);
  const px = point.x, py = point.y;
  if (currentScreen === 'decorate') {
    const itemIds = new Set(getRoomItems().map((item) => item.id));
    const tappedItem = HIT.slice().sort((a, b) => b.depth - a.depth).find((hit) =>
      itemIds.has(hit.id) && px >= hit.x && px <= hit.x + hit.w && py >= hit.y && py <= hit.y + hit.h);
    if (tappedItem) {
      const item = getRoomItems().find((entry) => entry.id === tappedItem.id);
      showPetHeart(item);
      selectedDecorId = tappedItem.id;
      if (window.GameAudio) GameAudio.play('furniture-select');
      renderDecorPanel();
      return;
    }
    const wallCell = wallCellAt(px, py);
    const selectedItem = selectedCatalogItem();
    if (wallCell) {
      if (isWallMountedItem(selectedItem)) placeSelectedWallItem(wallCell);
      else toast('Select a wall clock or other wall item to use this space');
      return;
    }
    const cell = floorCellAt(px, py);
    if (cell) {
      if (isWallMountedItem(selectedItem)) toast('Wall-mounted items can only be placed on the wall grid');
      else placeSelectedFurniture(cell.gx, cell.gy);
      return;
    }
    if (selectedDecorId) {
      selectedDecorId = null;
      renderDecorPanel();
    }
    return;
  }
  const hits = HIT.slice().sort((a, b) => b.depth - a.depth);
  for (const h of hits) {
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) {
      const item = getRoomItems().find((entry) => entry.id === h.id);
      showPetHeart(item);
      requestRoomInteraction(h.id);
      return;
    }
  }
});

const ROOM_MUSIC_SKILL_IDS = ['singing', 'musicality'];

function careerObjectPracticeActions(catalogId, searchText) {
  const career = S && S.career;
  const practice = (label, skillId, skillName) => [{
    label, cost: 4, skillId, skillName, xp: 25,
  }];
  const isBookshelf = /bookcase|bookshelf|book.?shelf/.test(searchText);
  const isComputer = /computer|laptop/.test(searchText);
  const isTelevision = /\btv\b|television/.test(searchText);
  const isMirror = /mirror/.test(searchText);
  const isCamera = /camera|camcorder/.test(searchText);
  const isGreenScreen = /green.?screen|greenscreen/.test(searchText);
  const isDrawingSurface = /drafting.?table|draft.?table|sketchbook/.test(searchText);

  if (isBookshelf) {
    if (career === 'chef') return practice('Study Cooking', 'cooking', 'Cooking');
    if (career === 'author') return practice('Study Classic Books', 'writing', 'Writing');
    if (career === 'actress') return practice('Memorize Scripts', 'charisma', 'Charisma');
    if (career === 'vet') return practice('Study', 'knowledge', 'Knowledge');
  }
  if (isComputer) {
    if (career === 'fashion') return practice('Watch Sewing Videos', 'sewing', 'Sewing');
    if (career === 'chef') return practice('Look up Recipes', 'cooking', 'Cooking');
    if (career === 'artist') return practice('Watch Painting Tutorial', 'painting', 'Painting');
    if (career === 'author') return practice('Practice Writing', 'writing', 'Writing');
    if (career === 'musician') return practice('Watch How-to-play Videos', 'musicality', 'Musicality');
    if (career === 'vet') return practice('Research Topics', 'knowledge', 'Knowledge');
  }
  if (isTelevision) {
    if (career === 'chef') return practice('Watch Cooking Shows', 'cooking', 'Cooking');
    if (career === 'vet') return practice('Watch Documentary', 'knowledge', 'Knowledge');
  }
  if (isMirror) {
    if (['fitness', 'personal-trainer', 'gymnast'].includes(career)) return practice('Check Form', 'fitness', 'Fitness');
    if (career === 'dancer') return practice('Practice Dance Routine', 'dancing', 'Dancing');
    if (career === 'actress') return practice('Practice Soliloquy', 'charisma', 'Charisma');
  }
  if (isCamera) {
    if (career === 'actress') return practice('Film Audition', 'charisma', 'Charisma');
    if (career === 'dancer') return practice('Make Dance Video', 'dancing', 'Dancing');
    if (career === 'popstar') return practice('Film Singing Cover', 'singing', 'Singing');
  }
  if (isGreenScreen) {
    if (career === 'actress') return practice('Film Audition', 'charisma', 'Charisma');
    if (career === 'dancer') return practice('Make Dance Video', 'dancing', 'Dancing');
    if (career === 'popstar') return practice('Film Music Video', 'singing', 'Singing');
    if (career === 'musician') return practice('Film Music Video', 'musicality', 'Musicality');
  }
  if (career === 'dancer' && /boombox|boom box|stereo/.test(searchText)) {
    return practice('Freestyle Dance', 'dancing', 'Dancing');
  }
  if (career === 'musician' && /sheet.?music|music.?stand/.test(searchText)) {
    return practice('Practice Sight Reading', 'musicality', 'Musicality');
  }
  if (career === 'musician' && /piano|guitar|drum/.test(searchText)) {
    return practice('Practice Playing', 'musicality', 'Musicality');
  }
  if (career === 'fashion' && /mannequin/.test(searchText)) {
    return practice('Fit a Design on the Mannequin', 'sewing', 'Sewing');
  }
  if (career === 'fashion' && /sewing.?machine|hobby-sewing/.test(searchText)) {
    return practice('Sew a Garment', 'sewing', 'Sewing');
  }
  if (['artist', 'fashion'].includes(career) && isDrawingSurface) {
    return practice('Practice Drawing', 'sketching', 'Drawing');
  }
  if (career === 'author' && !/sewing/.test(searchText) && /journal|desk/.test(searchText)) {
    return practice('Practice Writing', 'writing', 'Writing');
  }
  return null;
}


function requestRoomInteraction(id) {
  if (!S || S.work) return;
  const item = getRoomItems().find((entry) => entry.id === id);
  if (item && !roomItemInteraction(item)) return;
  pendingRoomPopupId = null;
  openPopup(id);
}


function closePopup() {
  $('#popupback').classList.add('hidden');
  $('#popup').classList.remove('floor-purchase-confirm');
  $('#popupback').classList.remove('floor-purchase-back');
}

// Worn starter furniture (bed, bookcase, oven, fridge) can be restored to its
// clean version for 50 coins per piece; the worn piece is then gone everywhere.
function restoreRoomItem(id) {
  if (!S) return;
  const roomLists = [getRoomItems()].concat(Array.isArray(S.rooms)
    ? S.rooms.map((room) => room && Array.isArray(room.roomItems) ? room.roomItems : []) : []);
  const item = roomLists.flat().find((entry) => entry.id === id) ||
    (Array.isArray(S.storage) ? S.storage : []).find((entry) => entry.id === id);
  if (!item) return;
  const catalogId = item.catalogId || item.id;
  const restoredId = RESTORABLE_FURNITURE[catalogId];
  if (!restoredId) return;
  if ((S.coins || 0) < RESTORE_COST) {
    toast('You need ' + RESTORE_COST + ' coins to restore this.');
    return;
  }
  S.coins -= RESTORE_COST;
  // The restored piece replaces the worn one everywhere: every copy standing in
  // a room or in storage becomes the clean piece, and only the clean version
  // stays in the inventory.
  const replaceWorn = (entry) => {
    if ((entry.catalogId || entry.id) === catalogId) entry.catalogId = restoredId;
  };
  roomLists.forEach((list) => list.forEach(replaceWorn));
  if (Array.isArray(S.storage)) S.storage.forEach(replaceWorn);
  S.inventory = (Array.isArray(S.inventory) ? S.inventory : []).filter((entry) => entry !== catalogId);
  if (!S.inventory.includes(restoredId)) S.inventory.push(restoredId);
  if (typeof requestAssets === 'function') {
    requestAssets(assetKeysForCatalogId(restoredId), true);
  }
  closePopup();
  updateUI();
  if (currentScreen === 'decorate' && typeof renderDecorPanel === 'function') renderDecorPanel();
  if (typeof drawRoom === 'function') drawRoom();
  save();
  toast('Restored! It looks as good as new.');
}
$('#popupback').addEventListener('click', (e) => { if (e.target === $('#popupback')) closePopup(); });


function processWork(silent) {
  if (!S) return;
  if (S.pendingWorkPayout) { showWorkPayout(); return; }
  if (!S.work) return;
  if (Date.now() >= S.work.endsAt) {
    completeWork(false);
    if (silent) return;
  } else {
    renderWorkView(Date.now());
  }
}

$('#leavework').addEventListener('click', () => {
  if (!S || !S.work) return;
  completeWork(true);
  updateUI();
});


/* ---------------- toasts ---------------- */

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  $('#toasts').appendChild(t);
  if (window.GameAudio) GameAudio.playToast(msg);
  setTimeout(() => t.remove(), 2600);
}

/* ---------------- boot ---------------- */

const scrollHintUpdaters = [];

function updateScrollHint(nav, track, thumb) {
  if (!nav || !track || !thumb) return;
  const maxScroll = nav.scrollWidth - nav.clientWidth;
  track.classList.toggle('hidden', maxScroll <= 2);
  if (maxScroll <= 2) return;
  const thumbWidth = Math.max(24, nav.clientWidth / nav.scrollWidth * 100);
  const progress = Math.min(1, Math.max(0, nav.scrollLeft / maxScroll));
  thumb.style.width = thumbWidth + '%';
  thumb.style.animation = 'none';
  thumb.style.left = (progress * (100 - thumbWidth)) + '%';
}

function initScrollHint(nav, track, thumb) {
  if (!nav || !track || !thumb) return null;
  const update = () => updateScrollHint(nav, track, thumb);
  scrollHintUpdaters.push(update);
  nav.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  return update;
}

function refreshScrollHints() {
  scrollHintUpdaters.forEach((update) => setTimeout(update, 0));
}

function initScreenNavScroll() {
  initScrollHint($('#screen-nav'), $('#screen-nav-scroll'), $('#screen-nav-scroll-thumb'));
  const shopUpdate = initScrollHint($('#shopcats'), $('#shopcats-scroll'), $('#shopcats-scroll-thumb'));
  if (shopUpdate) {
    const shopTab = $('#shoptab');
    if (shopTab) shopTab.addEventListener('click', () => setTimeout(shopUpdate, 0));
    const shopNav = $('#shopcats');
    if (shopNav) shopNav.addEventListener('click', () => setTimeout(shopUpdate, 0));
  }
}

/* ---------------- interface background themes ----------------
   Wallpaper themes live in assets/wallpapers.js (WALLPAPER_THEMES). Adding one
   is a tile in assets/themes/ plus one entry there. This list is the
   ones that can be painted: Plain, then every theme whose tile is real.
   Placeholder entries stay out until their art is filled in.

   speed is the file's tile height divided by the seconds one repeat
   should take (Hearts: one displayed tile every 25 seconds).
   columnsPerTile 1 and columnsAcross 4 aim for a quarter of the screen
   width. The tile is then snapped to an integer scale of its file so
   nearest-neighbour stays even, and the tile's own aspect ratio is kept.
   Choose where it shows by editing THEME_SCREENS. Known screen ids:
     menu      log in / sign up
     room      main room (pattern sits around the scene art and panels)
     decorate  the same room scene while the decorate panel is open
     profile   profile
     dressup, collection, streaks, tasks, shop
   Tasks, shop, collection, dress up, and streak headings are given a solid
   plate while a theme is visible, so those ids can be added without the
   pattern running behind their text. The room scene, character, furniture,
   and panels stay above the pattern.
*/
const DEFAULT_THEME_ID = 'hearts';

function wallpaperInterfaceEntry(theme) {
  const tileHeight = theme.tileHeight;
  return {
    id: theme.id,
    name: theme.name,
    image: theme.image,
    tileWidth: theme.tileWidth,
    tileHeight: tileHeight,
    columnsPerTile: theme.columnsPerTile > 0 ? theme.columnsPerTile : 1,
    columnsAcross: theme.columnsAcross > 0 ? theme.columnsAcross : 4,
    speed: theme.speed > 0 ? theme.speed : tileHeight / 25,
  };
}

const WALLPAPER_THEME_SOURCES = (typeof WALLPAPER_THEMES !== 'undefined' && WALLPAPER_THEMES.length)
  ? WALLPAPER_THEMES
  : [{
      id: 'hearts',
      name: 'Hearts',
      rarity: 'starter',
      alwaysUnlocked: true,
      image: 'assets/themes/hearts.png',
      tileWidth: 376,
      tileHeight: 342,
      columnsPerTile: 1,
      columnsAcross: 4,
      speed: 342 / 25,
    }];
const INTERFACE_THEMES = [
  { id: 'plain', name: 'Plain', image: '', tileWidth: 0, tileHeight: 0, speed: 0 },
].concat(WALLPAPER_THEME_SOURCES.filter((theme) =>
  typeof wallpaperThemeReady === 'function'
    ? wallpaperThemeReady(theme)
    : !!(theme && theme.image && !theme.placeholder)
).map(wallpaperInterfaceEntry));
const THEME_SCREENS = ['menu', 'profile', 'room', 'decorate', 'dressup', 'collection', 'streaks', 'tasks', 'shop', 'townmap', 'diary'];
let interfaceThemeSession = null;
let interfaceThemeVisualKey = '';

function defaultThemeMotion() {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function normalizeThemeSettings(settings) {
  if (typeof normalizeUnlockedWallpapers === 'function') normalizeUnlockedWallpapers();
  const known = INTERFACE_THEMES.some((theme) => theme.id === settings.themeId);
  const allowed = known && (settings.themeId === 'plain' || wallpaperUnlocked(settings.themeId));
  settings.themeId = allowed ? settings.themeId : DEFAULT_THEME_ID;
  if (typeof settings.movingBackground !== 'boolean') settings.movingBackground = defaultThemeMotion();
  return settings;
}

function normalizeUnlockedWallpapers() {
  if (!S || typeof WALLPAPER_THEMES === 'undefined') return [];
  const known = new Set(WALLPAPER_THEMES.map((theme) => theme.id));
  const next = [];
  const push = (id) => {
    if (!known.has(id) || next.indexOf(id) !== -1) return;
    next.push(id);
  };
  WALLPAPER_THEMES.forEach((theme) => {
    if (theme.alwaysUnlocked) push(theme.id);
  });
  const stored = Array.isArray(S.unlockedWallpapers) ? S.unlockedWallpapers : [];
  stored.forEach(push);
  S.unlockedWallpapers = next;
  return next;
}

function wallpaperUnlocked(id) {
  const theme = typeof wallpaperThemeById === 'function' ? wallpaperThemeById(id) : null;
  if (theme && theme.alwaysUnlocked) return true;
  // While the themes are being tried out every finished tile is treated as
  // found, so the Style tab offers them all (see WALLPAPERS_ALL_UNLOCKED).
  if (typeof WALLPAPERS_ALL_UNLOCKED !== 'undefined' && WALLPAPERS_ALL_UNLOCKED) {
    return !!(theme && typeof wallpaperThemeReady === 'function' && wallpaperThemeReady(theme));
  }
  return !!(S && Array.isArray(S.unlockedWallpapers) && S.unlockedWallpapers.indexOf(id) !== -1);
}

function lockedWallpaperCandidates(includePlaceholders) {
  if (typeof WALLPAPER_THEMES === 'undefined') return [];
  return WALLPAPER_THEMES.filter((theme) => {
    if (!theme || theme.alwaysUnlocked || wallpaperUnlocked(theme.id)) return false;
    if (typeof wallpaperThemeReady === 'function' && wallpaperThemeReady(theme)) return true;
    return !!(includePlaceholders && theme.placeholder);
  });
}

// One quiet roll. A miss returns null and changes nothing.
function offerWallpaperUnlock(event, options) {
  if (!S || typeof WALLPAPER_UNLOCKS === 'undefined' || typeof pickLockedWallpaper !== 'function') return null;
  normalizeUnlockedWallpapers();
  const force = !!(options && options.force);
  const chance = Number(WALLPAPER_UNLOCKS.events && WALLPAPER_UNLOCKS.events[event]);
  if (!force && (!(chance > 0) || Math.random() >= chance)) return null;
  const theme = pickLockedWallpaper(lockedWallpaperCandidates(!!(options && options.includePlaceholders)));
  if (!theme) return null;
  return grantWallpaperUnlock(theme, { immediate: force });
}

function grantWallpaperUnlock(theme, options) {
  if (!S || !theme) return null;
  normalizeUnlockedWallpapers();
  if (S.unlockedWallpapers.indexOf(theme.id) === -1) {
    S.unlockedWallpapers.push(theme.id);
    save();
  }
  queueWallpaperReveal(theme, { immediate: !!(options && options.immediate) });
  syncInterfaceThemeControls();
  if (typeof collectionTab !== 'undefined' && collectionTab === 'style' && typeof renderWallpaperGrid === 'function') {
    renderWallpaperGrid();
  }
  return theme;
}

// Opens the reveal for a theme the player does not have yet. Used to
// preview the moment before any painted tile besides Hearts exists.
function forceWallpaperUnlock(id) {
  if (!S) return null;
  normalizeUnlockedWallpapers();
  let theme = id && typeof wallpaperThemeById === 'function' ? wallpaperThemeById(id) : null;
  if (!theme) {
    const waiting = lockedWallpaperCandidates(true);
    theme = waiting[0] || (typeof WALLPAPER_THEMES !== 'undefined'
      ? WALLPAPER_THEMES.find((entry) => entry.placeholder) : null);
  }
  if (!theme) return null;
  return grantWallpaperUnlock(theme, { immediate: true });
}

let wallpaperRevealQueue = [];
let wallpaperRevealTimer = 0;
let wallpaperRevealOpen = false;

function wallpaperRevealBlocked() {
  if (document.querySelector('.level-up-notification')) return true;
  const prize = document.getElementById('cardprize-backdrop');
  if (prize && !prize.classList.contains('hidden')) return true;
  const viewer = document.getElementById('cardviewer-backdrop');
  if (viewer && !viewer.classList.contains('hidden')) return true;
  return false;
}

function queueWallpaperReveal(theme, options) {
  if (!theme) return;
  wallpaperRevealQueue.push({ theme: theme, immediate: !!(options && options.immediate) });
  scheduleWallpaperReveal();
}

function scheduleWallpaperReveal() {
  if (wallpaperRevealTimer || wallpaperRevealOpen) return;
  const step = () => {
    wallpaperRevealTimer = 0;
    if (!wallpaperRevealQueue.length || wallpaperRevealOpen) return;
    const next = wallpaperRevealQueue[0];
    if (!next.immediate && wallpaperRevealBlocked()) {
      wallpaperRevealTimer = setTimeout(step, 250);
      return;
    }
    wallpaperRevealQueue.shift();
    showWallpaperReveal(next.theme);
  };
  wallpaperRevealTimer = setTimeout(step, 30);
}

function wallpaperRevealHost() {
  return document.getElementById('console-screen') || document.body;
}

function dismissWallpaperReveal() {
  const root = document.getElementById('wallpaper-reveal');
  if (root) root.classList.add('hidden');
  wallpaperRevealOpen = false;
  scheduleWallpaperReveal();
}

function showWallpaperReveal(theme) {
  const host = wallpaperRevealHost();
  if (!host || !theme) return;
  let root = document.getElementById('wallpaper-reveal');
  if (!root) {
    root = document.createElement('div');
    root.id = 'wallpaper-reveal';
    root.className = 'wallpaper-reveal hidden';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'wallpaper-reveal-title');
    host.appendChild(root);
    root.addEventListener('click', (event) => {
      if (event.target === root) dismissWallpaperReveal();
    });
  } else if (root.parentElement !== host) {
    host.appendChild(root);
  }
  root.textContent = '';
  const card = document.createElement('div');
  card.className = 'wallpaper-reveal-card';
  const kicker = document.createElement('p');
  kicker.className = 'wallpaper-reveal-kicker';
  kicker.textContent = 'A new wallpaper';
  const swatch = document.createElement('div');
  swatch.className = 'wallpaper-reveal-swatch';
  const ready = typeof wallpaperThemeReady === 'function' && wallpaperThemeReady(theme);
  if (ready) {
    swatch.style.aspectRatio = theme.tileWidth + ' / ' + theme.tileHeight;
    const image = document.createElement('img');
    image.alt = '';
    image.draggable = false;
    image.src = theme.image;
    swatch.appendChild(image);
  } else {
    swatch.classList.add('is-placeholder');
    swatch.textContent = '???';
  }
  const title = document.createElement('h2');
  title.id = 'wallpaper-reveal-title';
  title.textContent = theme.placeholder ? 'Placeholder' : theme.name;
  const rarity = document.createElement('p');
  rarity.className = 'wallpaper-reveal-rarity';
  const rarityName = typeof wallpaperRarityLabel === 'function'
    ? wallpaperRarityLabel(theme.rarity) : (theme.rarity || '');
  rarity.textContent = rarityName;
  const message = document.createElement('p');
  message.className = 'wallpaper-reveal-message';
  message.textContent = theme.placeholder
    ? 'This slot is yours. Its tile is still being painted, so Hearts stays on the screen until the art arrives.'
    : theme.name + ' can drift up the screen, or sit still. It is yours to keep.';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'wallpaper-reveal-ok';
  button.textContent = 'Lovely';
  button.addEventListener('click', dismissWallpaperReveal);
  card.append(kicker, swatch, title, rarity, message, button);
  root.appendChild(card);
  root.classList.remove('hidden');
  wallpaperRevealOpen = true;
  button.focus({ preventScroll: true });
}

window.DreamWallpapers = {
  themes: typeof WALLPAPER_THEMES !== 'undefined' ? WALLPAPER_THEMES : [],
  unlocks: typeof WALLPAPER_UNLOCKS !== 'undefined' ? WALLPAPER_UNLOCKS : null,
  offer: offerWallpaperUnlock,
  forceUnlock: forceWallpaperUnlock,
  unlocked: () => (S && Array.isArray(S.unlockedWallpapers) ? S.unlockedWallpapers.slice() : []),
};

function interfaceThemeById(id) {
  return INTERFACE_THEMES.find((theme) => theme.id === id) || INTERFACE_THEMES[0];
}

function interfaceThemeChoice() {
  if (typeof S !== 'undefined' && S) {
    if (!S.settings || typeof S.settings !== 'object' || Array.isArray(S.settings)) S.settings = {};
    const settings = normalizeThemeSettings(S.settings);
    return { themeId: settings.themeId, movingBackground: settings.movingBackground };
  }
  if (interfaceThemeSession) return interfaceThemeSession;
  return { themeId: DEFAULT_THEME_ID, movingBackground: defaultThemeMotion() };
}

function interfaceThemeScreen() {
  const auth = document.getElementById('auth');
  const app = document.getElementById('app');
  if (auth && app && !auth.classList.contains('hidden') && app.classList.contains('hidden')) return 'menu';
  return typeof currentScreen === 'string' ? currentScreen : 'room';
}

function rememberInterfaceTheme() {
  interfaceThemeSession = interfaceThemeChoice();
}

function themeDisplaySize(theme) {
  const fileW = theme.tileWidth;
  const fileH = theme.tileHeight;
  if (!(theme.columnsAcross > 0) || !(theme.columnsPerTile > 0) || !(fileW > 0) || !(fileH > 0)) {
    return { width: fileW, height: fileH };
  }
  const screenW = Math.max(1, document.documentElement.clientWidth || window.innerWidth || fileW);
  const desired = screenW * theme.columnsPerTile / theme.columnsAcross;
  // Nearest-neighbour looks uneven unless every source pixel maps to the same
  // number of CSS pixels, or the same number of source pixels collapse into
  // one. Pick the integer multiple or divisor of the file that lands closest
  // to the intended size (about a quarter of the screen). Both axes share
  // that factor, so the tile is not squashed. Hearts only divides evenly by
  // 2, so on a phone it is drawn at half its file size rather than smoothed.
  const gcd = (a, b) => {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) {
      const next = a % b;
      a = b;
      b = next;
    }
    return a || 1;
  };
  if (desired >= fileW) {
    const scale = Math.max(1, Math.round(desired / fileW));
    return { width: fileW * scale, height: fileH * scale };
  }
  const step = gcd(fileW, fileH);
  let bestN = 1;
  let bestDiff = Math.abs(fileW - desired);
  for (let n = 1; n <= step; n += 1) {
    if (step % n !== 0) continue;
    const width = fileW / n;
    const diff = Math.abs(width - desired);
    if (diff < bestDiff || (diff === bestDiff && n < bestN)) {
      bestDiff = diff;
      bestN = n;
    }
  }
  return { width: fileW / bestN, height: fileH / bestN };
}

function applyInterfaceTheme() {
  const sheet = document.getElementById('theme-sheet');
  if (!sheet) return;
  const screen = interfaceThemeScreen();
  const choice = interfaceThemeChoice();
  const theme = interfaceThemeById(choice.themeId);
  const show = !!(theme.image && THEME_SCREENS.indexOf(screen) !== -1);
  document.body.classList.toggle('theme-on', show);
  document.body.dataset.themeScreen = screen;
  if (!show) {
    sheet.style.animationPlayState = 'paused';
    return;
  }
  const display = themeDisplaySize(theme);
  const visualKey = theme.id + '|' + display.width + 'x' + display.height + '|' + theme.speed;
  if (visualKey !== interfaceThemeVisualKey) {
    interfaceThemeVisualKey = visualKey;
    const steps = Math.max(1, display.height);
    const seconds = theme.speed > 0 ? Math.round((theme.tileHeight / theme.speed) * 1000) / 1000 : 25;
    // The end position is a whole number of pixels, and steps() holds each
    // pixel, so the repeat cannot shimmer between pixels.
    let keyframes = document.getElementById('theme-scroll-style');
    if (!keyframes) {
      keyframes = document.createElement('style');
      keyframes.id = 'theme-scroll-style';
      document.head.appendChild(keyframes);
    }
    keyframes.textContent = '@keyframes theme-scroll{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-' + steps + 'px,0)}}';
    sheet.style.setProperty('--theme-image', 'url("' + theme.image.replace(/"/g, '%22') + '")');
    sheet.style.setProperty('--theme-tile-w', display.width + 'px');
    sheet.style.setProperty('--theme-tile-h', display.height + 'px');
    sheet.style.animation = 'theme-scroll ' + seconds + 's steps(' + steps + ') infinite';
  }
  const moving = !!choice.movingBackground && !document.hidden;
  sheet.style.animationPlayState = moving ? 'running' : 'paused';
}

function syncInterfaceThemeControls() {
  const picker = document.getElementById('settings-theme-picker');
  if (picker) refreshInterfaceThemeChoices(picker);
  const choice = interfaceThemeChoice();
  document.querySelectorAll('.settings-theme-choice').forEach((button) => {
    const selected = button.dataset.themeId === choice.themeId;
    button.setAttribute('aria-checked', selected ? 'true' : 'false');
    button.classList.toggle('on', selected);
  });
  const moving = !!choice.movingBackground;
  const movingButton = document.getElementById('wallpaper-motion-moving');
  const stillButton = document.getElementById('wallpaper-motion-still');
  if (movingButton) {
    movingButton.setAttribute('aria-checked', moving ? 'true' : 'false');
    movingButton.classList.toggle('on', moving);
  }
  if (stillButton) {
    stillButton.setAttribute('aria-checked', moving ? 'false' : 'true');
    stillButton.classList.toggle('on', !moving);
  }
}

function setWallpaperMotion(moving) {
  if (!S) return;
  getGameSettings().movingBackground = !!moving;
  syncInterfaceThemeControls();
  applyInterfaceTheme();
  save();
}

function syncShellColourControls() {
  const id = (typeof getGameSettings === 'function' && getGameSettings().shellColour) || DEFAULT_SHELL_COLOUR;
  document.querySelectorAll('.settings-shell-choice').forEach((button) => {
    const selected = button.dataset.shell === id;
    button.setAttribute('aria-checked', selected ? 'true' : 'false');
    button.classList.toggle('on', selected);
  });
}

function rememberShellColour(id) {
  if (!SHELL_COLOURS.some((entry) => entry.id === id)) return;
  getGameSettings().shellColour = id;
  try { localStorage.setItem(SHELL_COLOUR_STORAGE_KEY, id); } catch (error) {}
  syncShellColourControls();
  if (window.DreamConsole && typeof DreamConsole.setShellColour === 'function') {
    DreamConsole.setShellColour(id);
  }
  save();
}

function buildShellColourPicker(picker) {
  if (!picker || picker.childElementCount) return;
  SHELL_COLOURS.forEach((entry) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'settings-shell-choice';
    button.dataset.shell = entry.id;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', 'false');
    button.setAttribute('aria-label', entry.name);
    const swatch = document.createElement('img');
    swatch.className = 'settings-shell-swatch';
    swatch.alt = '';
    swatch.draggable = false;
    swatch.src = 'assets/console/shells/' + entry.id + '/swatch.png';
    // The shell painting is smooth artwork. Nearest-neighbour is for the pixel tiles.
    swatch.style.imageRendering = 'auto';
    button.appendChild(swatch);
    picker.appendChild(button);
  });
  picker.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('.settings-shell-choice') : null;
    if (!button || !S) return;
    rememberShellColour(button.dataset.shell);
  });
}

function selectableInterfaceThemes() {
  return INTERFACE_THEMES.filter((theme) => theme.id === 'plain' || wallpaperUnlocked(theme.id));
}

function refreshInterfaceThemeChoices(picker) {
  if (!picker) return;
  const themes = selectableInterfaceThemes();
  const signature = themes.map((theme) => theme.id).join('|');
  if (picker.dataset.signature === signature && picker.childElementCount) return;
  picker.dataset.signature = signature;
  picker.textContent = '';
  themes.forEach((theme) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'settings-theme-choice';
    button.dataset.themeId = theme.id;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', 'false');
    button.setAttribute('aria-label', theme.name);
    if (theme.image) {
      const swatch = document.createElement('span');
      swatch.className = 'settings-theme-swatch';
      const url = 'url("' + String(theme.image).replace(/"/g, '%22') + '")';
      // The page clears every background-image, so the preview has to opt back in.
      swatch.style.setProperty('background-image', url, 'important');
      swatch.style.setProperty('background-repeat', 'no-repeat', 'important');
      swatch.style.setProperty('background-position', 'center', 'important');
      swatch.style.setProperty('background-size', 'contain', 'important');
      swatch.style.aspectRatio = (theme.tileWidth || 1) + ' / ' + (theme.tileHeight || 1);
      button.appendChild(swatch);
    }
    picker.appendChild(button);
  });
}

function buildInterfaceThemePicker(picker) {
  if (!picker) return;
  if (!picker.dataset.wired) {
    picker.dataset.wired = '1';
    picker.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('.settings-theme-choice') : null;
      if (!button || !S) return;
      const themeId = button.dataset.themeId;
      if (!themeId || (themeId !== 'plain' && !wallpaperUnlocked(themeId))) return;
      getGameSettings().themeId = themeId;
      syncInterfaceThemeControls();
      applyInterfaceTheme();
      save();
      if (collectionTab === 'style') renderWallpaperGrid();
    });
  }
  refreshInterfaceThemeChoices(picker);
}

// Everything the first call of the game touches has to be declared before that
// call: starting the preview session boots the game (and draws the profile and
// the flower pot) straight away, and a top-level `const` that has not been
// reached yet throws when it is read.
const HEART_VIDEO_CROP = { x: 130, y: 0, width: 572, height: 480 };
let lastFocusTickKey = '';

// The star jar is a flower pot now. The pot is one picture; every flower is
// drawn as eight growth stages, each on its own small canvas. `anchor` is the
// bottom centre of that flower's stem and `scale` how many stage-box units one
// art pixel takes (the box is 773 x 1559 of the pot's art), so every stage of
// every flower is planted on the same spot in the soil. The scale is the smaller
// of two fits: no bloom is drawn wider than 79% of the box, and none stands more
// than 845 of its units above the soil.
const FLOWER_POT_ART = 'assets/star-jar/Flower Pot.png';
// Where the soil sits in the stage box, in percent of its width and height:
// the middle of the dirt in the pot picture, worked out from the art.
const FLOWER_PLANT = { x: 50.07, y: 56.45 };
const FLOWER_STAGE_COUNT = 8;
const FLOWERS = [
  { id: 'flower-anemone', name: 'Anemone', file: 'Anemone', artW: 156, anchor: { x: 78, y: 249 }, scale: 0.004167 },
  { id: 'flower-bellflower', name: 'Bellflower', file: 'Bellflower', artW: 110, anchor: { x: 55, y: 249 }, scale: 0.005909 },
  { id: 'flower-cherry-blossom', name: 'Cherry Blossom', file: 'Cherry Blossom', artW: 178, anchor: { x: 89, y: 249 }, scale: 0.003652 },
  { id: 'flower-clematis', name: 'Clematis', file: 'Clematis', artW: 199, anchor: { x: 99.5, y: 249 }, scale: 0.003266 },
  { id: 'flower-daffodil', name: 'Daffodil', file: 'Daffodil', artW: 151, anchor: { x: 75.5, y: 249 }, scale: 0.004305 },
  { id: 'flower-daisy', name: 'Daisy', file: 'Daisy', artW: 120, anchor: { x: 60, y: 249 }, scale: 0.005417 },
  { id: 'flower-dreamweaver-bell', name: 'Dreamweaver Bell', file: 'Dreamweaver Bell', artW: 108, anchor: { x: 54, y: 249 }, scale: 0.006019 },
  { id: 'flower-edelweiss', name: 'Edelweiss', file: 'Edelweiss', artW: 188, anchor: { x: 94, y: 249 }, scale: 0.003457 },
  { id: 'flower-freesia', name: 'Freesia', file: 'Freesia', artW: 146, anchor: { x: 73, y: 249 }, scale: 0.004452 },
  { id: 'flower-hellebore', name: 'Hellebore', file: 'Hellebore', artW: 171, anchor: { x: 85.5, y: 249 }, scale: 0.003801 },
  { id: 'flower-hydrangea', name: 'Hydrangea', file: 'Hydrangea', artW: 167, anchor: { x: 83.5, y: 249 }, scale: 0.003892 },
  { id: 'flower-lavender', name: 'Lavender', file: 'Lavender', artW: 143, anchor: { x: 71.5, y: 249 }, scale: 0.004545 },
  { id: 'flower-lotus', name: 'Lotus', file: 'Lotus', artW: 184, anchor: { x: 92, y: 249 }, scale: 0.003533 },
  { id: 'flower-marigold', name: 'Marigold', file: 'Marigold', artW: 149, anchor: { x: 74.5, y: 249 }, scale: 0.004362 },
  { id: 'flower-phoenix-ember-crown', name: 'Phoenix Ember Crown', file: 'Phoenix Ember Crown', artW: 112, anchor: { x: 56, y: 249 }, scale: 0.005804 },
  { id: 'flower-poppy', name: 'Poppy', file: 'Poppy', artW: 125, anchor: { x: 62.5, y: 249 }, scale: 0.005200 },
  { id: 'flower-protea', name: 'Protea', file: 'Protea', artW: 165, anchor: { x: 82.5, y: 249 }, scale: 0.003939 },
  { id: 'flower-zinnia', name: 'Zinnia', file: 'Zinnia', artW: 182, anchor: { x: 91, y: 249 }, scale: 0.003571 },
];
// The stage box is twice as tall as it is wide, so a width-unit offset becomes
// this much of the box height.
const FLOWER_BOX_H = 1559 / 773;
const flowerStageArt = (flower, stage) =>
  'assets/Flowers/' + flower.file + ' ' + (Math.max(0, Math.min(FLOWER_STAGE_COUNT - 1, stage)) + 1) + '.png';

// The flower for a given day: a plain lucky dip from every bloom painted so far.
// It can perfectly well be one that has already been grown, so filling the
// Flowers tab is a long game rather than a fortnight of new blooms. The pick is
// kept on the jar, which is why it cannot change while it grows.
function flowerForDay() {
  return FLOWERS[Math.floor(Math.random() * FLOWERS.length)] || FLOWERS[0];
}

function flowerById(id) {
  return FLOWERS.find((flower) => flower.id === id) || null;
}

function flowerGrown(flower) {
  return !!(flower && S && Array.isArray(S.flowersGrown) && S.flowersGrown.includes(flower.id));
}
// A full bloom is pruned with the shears: eight frames of front blades and eight
// of back, painted either side of the stem so the blades close on it. In every
// frame the tip is the leftmost drawn column, so the frame is placed once (see
// style.css) and the tip travels to the middle of the pot's soil by the last
// frames. What the prune pays is the flower's own gift, on top of the pot's
// coins.
const SCISSORS_FRAMES = 8;
const SCISSORS_FRAME_MS = 120;
const FLOWER_REWARD_XP = 20;
const FLOWER_REWARD_ENERGY = 3;
const scissorsImages = new Map();
var flowerPruneTimers = [];
var flowerPruning = false;
var flowerRewardOpen = false;
var starJarBurstFrame = 0;
var starJarBurstGen = 0;

const STAR_BURST_COLORS = ['#3dbe6e', '#b07ae0', '#f48bb8', '#5aa8ee', '#ffffff'];
const STAR_BURST_MS = 1500;

/* ---------------- settings ---------------- */

const DEFAULT_SHELL_COLOUR = 'lilac';
const SHELL_COLOURS = [
  { id: 'lilac', name: 'Lilac' },
  { id: 'soft-ice', name: 'Soft Ice' },
  { id: 'dusty-rose', name: 'Dusty Rose' },
  { id: 'mint-cream', name: 'Mint Cream' },
  { id: 'buttercream', name: 'Buttercream' },
];
const SHELL_COLOUR_STORAGE_KEY = 'dreamlife.shellColour';

const DEFAULT_GAME_SETTINGS = {
  soundEffects: 70,
  soundEnabled: true,
  music: 30,
  musicEnabled: true,
  haptics: true,
  themeId: DEFAULT_THEME_ID,
  movingBackground: true,
  shellColour: DEFAULT_SHELL_COLOUR,
};
let settingsAudioBus = null;
let settingsAudioBusContext = null;

applyInterfaceTheme();
window.addEventListener('resize', applyInterfaceTheme);
initAuth();
initTasks();
initShop();
initTownMap();
initDecorate();
initProfile();
initDressCategoryTabs();
initDecorCategoryTabs();
initConsoleRoundKeys();
initWorkPayout();
initMultiplierCoinOffer();
initMultiplierCoinPrompt();
initScreenNavScroll();
document.addEventListener('click', (event) => {
  const target = event.target;
  const button = target instanceof Element
    ? target.closest('.authtabs button, .screen-tab, .shop-category, .clothing-subcat, .dress-category, .task-category-tab, .decor-tab, #addtask, #onboarding-save-avatar')
    : null;
  if (button) playMenuButtonSound(button);
});
// The level five pieces turn with the room the same way the rest do; a piece
// with a single picture uses it for both views. This runs once every table it
// reads has been declared, just before the game starts.
LEVEL_FIVE_FURNITURE.forEach(([id, , , , , angle]) => {
  FURNITURE_ANGLE_ART[id] = angle
    ? { front: id + '-front', back: id + '-back' }
    : { front: id, back: id };
});

document.addEventListener('assets-settled', () => {
  pruneInventoryWithoutArtwork();
});
loadAssets();
if (SKIP_LOGIN_FOR_NOW) {
  // Sign-in is skipped for now, so nothing here may leave the player on the
  // login screen: a saved game that cannot be resumed is dropped and a clean
  // one started in its place.
  try {
    startPreviewSession();
  } catch (error) {
    console.error('Could not resume the saved game', error);
    try { localStorage.removeItem(PREVIEW_STORAGE_KEY); } catch (e) {}
    S = null;
    try {
      startPreviewSession();
    } catch (again) {
      console.error('Could not start a new game', again);
    }
  }
} else localStorage.removeItem(PREVIEW_STORAGE_KEY);
applyInterfaceTheme();
window.addEventListener('beforeunload', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
  else if (S) { processWork(); updateUI(); }
  applyInterfaceTheme();
});


/* Updated energy, task reward, skill, interaction, and work rules. */
// The multiplier runs from one wake-up to the next, the same day boundary the
// goals and the star jar use: a coin spent in the evening keeps doubling the
// coins earned after midnight, right up to the next wake-up.
function earningsMultiplierActive() {
  return !!(S && S.earningsMultiplierDay === wakeDayKey());
}

function ensureDailyCoinLedger() {
  const today = wakeDayKey();
  if (!S.dailyCoinEarnings || S.dailyCoinEarnings.day !== today) {
    S.dailyCoinEarnings = { day: today, baseCoins: 0 };
  } else {
    S.dailyCoinEarnings.baseCoins = Math.max(0, Number(S.dailyCoinEarnings.baseCoins) || 0);
  }
  return S.dailyCoinEarnings;
}

function awardDailyCoins(baseAmount, addToBalance = true) {
  const ledger = ensureDailyCoinLedger();
  const baseCoins = Math.max(0, Number(baseAmount) || 0);
  const multiplied = earningsMultiplierActive();
  const coins = baseCoins * (multiplied ? 2 : 1);
  ledger.baseCoins += baseCoins;
  if (addToBalance && coins) S.coins = (Number(S.coins) || 0) + coins;
  return { coins, baseCoins, day: ledger.day, multiplied };
}

function drawKeyedMultiplierCoin(source, canvas) {
  if (!source || !canvas) return;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  const sourceWidth = source.videoWidth || source.naturalWidth || source.width;
  const sourceHeight = source.videoHeight || source.naturalHeight || source.height;
  if (!sourceWidth || !sourceHeight) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = false;
  const scale = Math.min(canvas.width / sourceWidth, canvas.height / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  context.drawImage(source, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  // The still is a transparent PNG. The looping video is still a green screen.
  if (!source.videoWidth && typeof sourceImageHasRealAlpha === 'function' &&
      sourceImageHasRealAlpha(source) && typeof gentleChromaEdgePass === 'function') {
    gentleChromaEdgePass(data, canvas.width, canvas.height);
  } else {
    for (let index = 0; index < data.length; index += 4) {
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const greenExcess = Math.min(green - red, green - blue);
      if (greenExcess > 24 && green > 65) data[index + 3] = 0;
      else if (greenExcess > 8 && green > 65) data[index + 3] = Math.round(data[index + 3] * (1 - (greenExcess - 8) / 16));
    }
  }
  context.putImageData(pixels, 0, 0);
}

// The breathing video is pixel-art heart on a bright green background
// (rgb ~0,174,83) with an InShot watermark in the bottom-right corner.
// Each frame is cropped to just the heart's region (the watermark sits
// right of x=710 and never overlaps the heart, which stops at x~698)
// and the green is keyed out, so the modal shows only the heart on the
// card background.

function drawVideoFrame(source, canvas) {
  if (!source || !canvas) return;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  const sourceWidth = source.videoWidth || source.naturalWidth || source.width;
  const sourceHeight = source.videoHeight || source.naturalHeight || source.height;
  if (!sourceWidth || !sourceHeight) return;
  const cropWidth = Math.min(HEART_VIDEO_CROP.width, sourceWidth);
  const cropHeight = Math.min(HEART_VIDEO_CROP.height, sourceHeight);
  const cropX = Math.min(HEART_VIDEO_CROP.x, Math.max(0, sourceWidth - cropWidth));
  const cropY = Math.min(HEART_VIDEO_CROP.y, Math.max(0, sourceHeight - cropHeight));
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = false;
  const scale = Math.min(canvas.width / cropWidth, canvas.height / cropHeight);
  const width = cropWidth * scale;
  const height = cropHeight * scale;
  context.drawImage(source, cropX, cropY, cropWidth, cropHeight, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  // Key the green screen: fully clear strong green, fade green edge pixels.
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let index = 0; index < data.length; index += 4) {
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const greenExcess = Math.min(green - red, green - blue);
    if (greenExcess > 24 && green > 65) data[index + 3] = 0;
    else if (greenExcess > 8 && green > 65) data[index + 3] = Math.round(data[index + 3] * (1 - (greenExcess - 8) / 16));
  }
  context.putImageData(pixels, 0, 0);
}

function renderMultiplierCoinBadge() {
  const badge = $('#multiplier-coin-badge');
  if (!badge || !S) return;
  const active = earningsMultiplierActive();
  badge.classList.toggle('hidden', !active);
  if (active && multiplierCoinStillImage && multiplierCoinStillImage.complete) {
    drawKeyedMultiplierCoin(multiplierCoinStillImage, badge);
  }
}

function paintMultiplierCoinAnimation() {
  const backdrop = $('#multiplier-coin-offer-backdrop');
  const canvas = $('#multiplier-coin-offer-animation');
  const video = $('#multiplier-coin-offer-video');
  if (!backdrop || backdrop.classList.contains('hidden') || !canvas) {
    multiplierCoinAnimationFrame = 0;
    return;
  }
  if (video && video.readyState >= 2) drawKeyedMultiplierCoin(video, canvas);
  else if (multiplierCoinStillImage && multiplierCoinStillImage.complete) drawKeyedMultiplierCoin(multiplierCoinStillImage, canvas);
  multiplierCoinAnimationFrame = requestAnimationFrame(paintMultiplierCoinAnimation);
}

function showMultiplierCoinOffer() {
  const backdrop = $('#multiplier-coin-offer-backdrop');
  const useButton = $('#multiplier-coin-offer-use');
  const video = $('#multiplier-coin-offer-video');
  if (!S || !backdrop || !(Number(S.pendingMultiplierCoinOffers) > 0)) return;
  const wasHidden = backdrop.classList.contains('hidden');
  useButton.disabled = earningsMultiplierActive();
  backdrop.classList.remove('hidden');
  if (wasHidden && window.GameAudio) GameAudio.play('multiplier', { musical: true });
  if (video && video.paused) video.play().catch(() => {});
  if (!multiplierCoinAnimationFrame) paintMultiplierCoinAnimation();
}

function unusedMultiplierCoins() {
  if (!S) return 0;
  const stashed = Math.max(
    Math.floor(Number(S.multiplierCoins) || 0),
    Math.floor(Number(S.stashedMultiplierCoins) || 0));
  const pending = Math.max(0, Math.floor(Number(S.pendingMultiplierCoinOffers) || 0));
  return stashed + pending;
}

function multiplierStashCap() {
  const cap = Number(LIFE_BALANCE.multiplierStashCap);
  return Number.isFinite(cap) && cap >= 0 ? Math.floor(cap) : null;
}

// New coins stop once the unused pile (stored, plus one still on offer)
// reaches the cap. A save that already holds more keeps every coin.
function queueMultiplierCoinOffer(count) {
  const offers = Math.max(0, Math.floor(Number(count) || 0));
  if (!S || !offers) return 0;
  const cap = multiplierStashCap();
  let room = offers;
  if (cap != null) {
    const unused = unusedMultiplierCoins();
    if (unused >= cap) return 0;
    room = Math.min(offers, cap - unused);
  }
  if (!room) return 0;
  S.pendingMultiplierCoinOffers = Math.max(0, Number(S.pendingMultiplierCoinOffers) || 0) + room;
  showMultiplierCoinOffer();
  return room;
}

function activateMultiplierCoin(fromOffer = false) {
  if (!S) return false;
  if (earningsMultiplierActive()) {
    toast('A multiplier coin is already doubling your coins until your next wake-up.');
    return false;
  }
  if (!fromOffer) {
    if (!(Number(S.multiplierCoins) > 0)) {
      toast('You do not have a multiplier coin to use.');
      return false;
    }
    S.multiplierCoins = Math.max(0, Math.floor(Number(S.multiplierCoins) || 0) - 1);
    S.stashedMultiplierCoins = Math.max(0, (Number(S.stashedMultiplierCoins) || 0) - 1);
  }
  const ledger = ensureDailyCoinLedger();
  S.earningsMultiplierDay = ledger.day;
  const retroactiveBonus = Math.max(0, Number(ledger.baseCoins) || 0);
  S.coins = (Number(S.coins) || 0) + retroactiveBonus;
  if (window.GameAudio) GameAudio.play('multiplier', { musical: true });
  save();
  updateUI();
  renderProfile();
  toast('All coin earnings today and through your next wake-up are doubled.');
  return true;
}

function closeMultiplierCoinOffer() {
  const backdrop = $('#multiplier-coin-offer-backdrop');
  const video = $('#multiplier-coin-offer-video');
  if (backdrop) backdrop.classList.add('hidden');
  if (video) video.pause();
  if (multiplierCoinAnimationFrame) cancelAnimationFrame(multiplierCoinAnimationFrame);
  multiplierCoinAnimationFrame = 0;
}

function initMultiplierCoinOffer() {
  const video = $('#multiplier-coin-offer-video');
  const useButton = $('#multiplier-coin-offer-use');
  const stashButton = $('#multiplier-coin-offer-stash');
  if (!video || !useButton || !stashButton) return;
  multiplierCoinStillImage = new Image();
  multiplierCoinStillImage.onload = renderMultiplierCoinBadge;
  multiplierCoinStillImage.src = './assets/2X multiplier Still image.png';
  useButton.addEventListener('click', () => {
    if (!S || !(Number(S.pendingMultiplierCoinOffers) > 0) || earningsMultiplierActive()) return;
    S.pendingMultiplierCoinOffers = Math.max(0, S.pendingMultiplierCoinOffers - 1);
    closeMultiplierCoinOffer();
    activateMultiplierCoin(true);
  });
  stashButton.addEventListener('click', () => {
    if (!S || !(Number(S.pendingMultiplierCoinOffers) > 0)) return;
    const cap = multiplierStashCap();
    const stashed = Math.max(
      Math.floor(Number(S.multiplierCoins) || 0),
      Math.floor(Number(S.stashedMultiplierCoins) || 0));
    if (cap != null && stashed >= cap) {
      toast('Three multiplier coins are already stored. Use one before stashing another.');
      return;
    }
    S.pendingMultiplierCoinOffers = Math.max(0, S.pendingMultiplierCoinOffers - 1);
    S.multiplierCoins = (Number(S.multiplierCoins) || 0) + 1;
    S.stashedMultiplierCoins = (Number(S.stashedMultiplierCoins) || 0) + 1;
    closeMultiplierCoinOffer();
    save();
    updateUI();
    renderProfile();
    toast('Multiplier coin stashed in your Profile.');
  });
}

// Tapping the coin slot in the console's right rail asks about spending a coin.
// The box lives on the console's own screen, above the keys, so it reads as part
// of the toy rather than as a page of its own.
function storedMultiplierCoinCount() {
  if (!S) return 0;
  return Math.max(
    Math.floor(Number(S.multiplierCoins) || 0),
    Math.floor(Number(S.stashedMultiplierCoins) || 0));
}

function openMultiplierCoinPrompt() {
  const prompt = $('#multiplier-coin-prompt');
  const copy = $('#multiplier-coin-prompt-copy');
  const noButton = $('#multiplier-coin-prompt-no');
  const yesButton = $('#multiplier-coin-prompt-yes');
  const okButton = $('#multiplier-coin-prompt-ok');
  if (!prompt || !copy || !noButton || !yesButton || !okButton || !S) return;
  // The coin is already running into the slot; a tap then has nothing to ask.
  if (multiplierCoinPlayTimer) return;
  const coins = storedMultiplierCoinCount();
  const alreadyDoubling = earningsMultiplierActive();
  const actions = prompt.querySelector('.multiplier-coin-prompt-actions');
  // The offer only makes sense with a coin in hand and the day still undoubled;
  // the other two cases say why there is nothing to ask.
  const ask = coins > 0 && !alreadyDoubling;
  if (alreadyDoubling) {
    copy.textContent = 'A multiplier coin is already doubling every coin you earn, up to your next wake-up.';
    okButton.textContent = 'Got it';
  } else if (!coins) {
    copy.textContent = 'Sorry you don\'t have any multiplier coins yet! Keep playing to earn some.';
    okButton.textContent = 'I will!';
  } else {
    copy.textContent = 'You have ' + coins + (coins === 1 ? ' Multiplier Coin' : ' Multiplier Coins')
      + ', would you like to use one for today to double your earnings?';
  }
  if (actions) actions.classList.toggle('hidden', !ask);
  noButton.classList.toggle('hidden', !ask);
  yesButton.classList.toggle('hidden', !ask);
  okButton.classList.toggle('hidden', ask);
  preloadMultiplierCoinFrames();
  prompt.classList.remove('hidden');
}

function closeMultiplierCoinPrompt() {
  const prompt = $('#multiplier-coin-prompt');
  if (prompt) prompt.classList.add('hidden');
}

function multiplierCoinFrameSrc(index) {
  return MULTIPLIER_COIN_FRAME_DIR + String(index).padStart(2, '0') + '.png';
}

// The coin is painted on white, in one small part of each 559 x 1001 picture. The
// white is flooded out from the window's edge, the one bright pixel rim the flood
// stops at is faded, and what is left is a coin with nothing around it. Each
// finished frame is kept, so the run itself never stops to work one out.
function keyCoinFrame(image) {
  try {
    const win = MULTIPLIER_COIN_WINDOW;
    const canvas = document.createElement('canvas');
    canvas.width = win.w;
    canvas.height = win.h;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    if (!g) return '';
    g.imageSmoothingEnabled = false;
    g.drawImage(image, -win.x, -win.y);
    const frame = g.getImageData(0, 0, win.w, win.h);
    const px = frame.data;
    const clear = new Uint8Array(win.w * win.h);
    const stack = [];
    for (let x = 0; x < win.w; x += 1) { stack.push(x, (win.h - 1) * win.w + x); }
    for (let y = 0; y < win.h; y += 1) { stack.push(y * win.w, y * win.w + win.w - 1); }
    while (stack.length) {
      const p = stack.pop();
      if (clear[p]) continue;
      const i = p * 4;
      if (px[i] < 246 || px[i + 1] < 246 || px[i + 2] < 246) continue;
      clear[p] = 1;
      px[i + 3] = 0;
      const x = p % win.w;
      if (x > 0) stack.push(p - 1);
      if (x < win.w - 1) stack.push(p + 1);
      if (p >= win.w) stack.push(p - win.w);
      if (p < win.w * (win.h - 1)) stack.push(p + win.w);
    }
    for (let p = 0; p < win.w * win.h; p += 1) {
      if (clear[p]) continue;
      const x = p % win.w;
      const edge = (x > 0 && clear[p - 1]) || (x < win.w - 1 && clear[p + 1]) ||
        (p >= win.w && clear[p - win.w]) || (p < win.w * (win.h - 1) && clear[p + win.w]);
      if (!edge) continue;
      const i = p * 4;
      const light = Math.min(px[i], px[i + 1], px[i + 2]);
      if (light > 226) px[i + 3] = Math.round(px[i + 3] * (255 - light) / 29);
    }
    g.putImageData(frame, 0, 0);
    return canvas.toDataURL('image/png');
  } catch (error) {
    return '';
  }
}

// The frames are keyed while the box is being read, so the run starts on a coin
// that is already drawn rather than on sixteen white pictures.
function preloadMultiplierCoinFrames() {
  if (multiplierCoinFramesStarted) return;
  multiplierCoinFramesStarted = true;
  for (let index = 1; index <= MULTIPLIER_COIN_FRAME_COUNT; index += 1) {
    const image = new Image();
    image.onload = () => { MULTIPLIER_COIN_FRAMES[index - 1] = keyCoinFrame(image); };
    image.src = multiplierCoinFrameSrc(index);
  }
}

// A frame that is not keyed yet falls back to the last one that was, so the run
// never goes blank while the rest are still being worked out.
function multiplierCoinFrameUrl(index) {
  const ready = MULTIPLIER_COIN_FRAMES[index - 1];
  if (ready) return ready;
  for (let back = index - 1; back >= 1; back -= 1) {
    const earlier = MULTIPLIER_COIN_FRAMES[back - 1];
    if (earlier) return earlier;
  }
  return '';
}

function clearMultiplierCoinPlay() {
  const overlay = $('#multiplier-coin-play');
  if (multiplierCoinPlayTimer) window.clearInterval(multiplierCoinPlayTimer);
  multiplierCoinPlayTimer = 0;
  if (overlay) overlay.classList.add('hidden');
}

// Runs the coin into the slot, then hands back so the coin can be spent once the
// picture is done rather than the moment Yes is tapped.
function playMultiplierCoinAnimation(onDone) {
  const overlay = $('#multiplier-coin-play');
  const frame = $('#multiplier-coin-play-frame');
  if (!overlay || !frame) {
    if (typeof onDone === 'function') onDone();
    return;
  }
  clearMultiplierCoinPlay();
  multiplierCoinPlayDone = typeof onDone === 'function' ? onDone : null;
  overlay.classList.remove('hidden');
  let index = 1;
  let shown = '';
  const show = () => {
    const url = multiplierCoinFrameUrl(index);
    if (!url || url === shown) return;
    shown = url;
    frame.src = url;
  };
  show();
  multiplierCoinPlayTimer = window.setInterval(() => {
    index += 1;
    if (index > MULTIPLIER_COIN_FRAME_COUNT) {
      stopMultiplierCoinPlay();
      return;
    }
    show();
  }, MULTIPLIER_COIN_FRAME_MS);
}

function stopMultiplierCoinPlay() {
  clearMultiplierCoinPlay();
  const done = multiplierCoinPlayDone;
  multiplierCoinPlayDone = null;
  if (typeof done === 'function') done();
}

function initMultiplierCoinPrompt() {
  const noButton = $('#multiplier-coin-prompt-no');
  const yesButton = $('#multiplier-coin-prompt-yes');
  const okButton = $('#multiplier-coin-prompt-ok');
  if (!noButton || !yesButton || !okButton) return;
  noButton.addEventListener('click', closeMultiplierCoinPrompt);
  okButton.addEventListener('click', closeMultiplierCoinPrompt);
  yesButton.addEventListener('click', () => {
    const hasCoin = !!S && storedMultiplierCoinCount() > 0;
    closeMultiplierCoinPrompt();
    if (!hasCoin) return;
    playMultiplierCoinAnimation(() => { activateMultiplierCoin(false); });
  });
  // The console's coin slot is built in console.js, which loads after this file.
  window.openMultiplierCoinPrompt = openMultiplierCoinPrompt;
  window.closeMultiplierCoinPrompt = closeMultiplierCoinPrompt;
}

function combinedMoodValue() {
  if (!S || !S.needs) return 0;
  const total = NEEDS.reduce((sum, [key]) => {
    const value = Number(S.needs[key]);
    return sum + (Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0);
  }, 0);
  return NEEDS.length ? total / NEEDS.length : 0;
}

function careerPromotionMoodChance() {
  // Daily goals are not a mood, and an empty morning must not block a promotion.
  return 1;
}

function canProgressTask() {
  return true;
}

function taskRewardAmounts(energyLevel) {
  const level = taskEnergyRank(energyLevel);
  const row = LIFE_BALANCE.rewards[level] || LIFE_BALANCE.rewards[1];
  return [row.coins, row.energy, row.xp, row.multiplierChance];
}

function taskRewardSummary(energyLevel, subtaskCount) {
  const reward = taskRewardAmounts(energyLevel);
  const parts = [];
  if (reward[0]) parts.push('+' + reward[0] + ' coins' + (subtaskCount ? ' split across ' + subtaskCount + ' subtasks' : ''));
  if (reward[1]) parts.push('+' + reward[1] + ' energy');
  if (reward[2]) parts.push('+' + reward[2] + ' XP');
  if (reward[3]) parts.push(Math.round(reward[3] * 100) + '% chance of a multiplier coin');
  return parts.join(' · ');
}

function taskSubtaskCoinReward(task, subtaskIndex) {
  const subtaskCount = Array.isArray(task.subtasks) ? task.subtasks.length : 0;
  if (!subtaskCount) return 0;
  const scale = Number.isFinite(Number(task.payoutScale)) ? Number(task.payoutScale) : 1;
  const totalCoins = roundBalance(taskRewardAmounts(task.energyLevel || 1)[0] * scale);
  if (!totalCoins) return 0;
  const baseCoins = Math.floor(totalCoins / subtaskCount);
  return baseCoins + (subtaskIndex < totalCoins % subtaskCount ? 1 : 0);
}

function copyRewardSnapshot(snapshot) {
  return {
    coins: Math.max(0, Number(snapshot.coins) || 0),
    energy: Math.max(0, Number(snapshot.energy) || 0),
    xp: Math.max(0, Number(snapshot.xp) || 0),
    multiplierCoins: Math.max(0, Number(snapshot.multiplierCoins) || 0),
    coinAwards: Array.isArray(snapshot.coinAwards) ? snapshot.coinAwards : [],
    goalCounted: !!snapshot.goalCounted,
    goalCategory: snapshot.goalCategory || '',
    goalDay: snapshot.goalDay || '',
    barFilled: Math.max(0, Number(snapshot.barFilled) || 0),
    lowDayComfort: Math.max(0, Number(snapshot.lowDayComfort) || 0),
    comboTasks: !!snapshot.comboTasks,
    comboVariety: !!snapshot.comboVariety,
    surprise: !!snapshot.surprise,
  };
}

function personalSubtaskRewardSnapshot(task, step, index) {
  const snapshot = step.rewardSnapshot;
  if (snapshot && typeof snapshot === 'object') return copyRewardSnapshot(snapshot);
  return step.rewarded
    ? { coins: taskSubtaskCoinReward(task, index), energy: 0, xp: 0, multiplierCoins: 0, coinAwards: [] }
    : { coins: 0, energy: 0, xp: 0, multiplierCoins: 0, coinAwards: [] };
}

function personalCompletionRewardSnapshot(task) {
  const snapshot = task.completionRewardSnapshot;
  if (snapshot && typeof snapshot === 'object') return copyRewardSnapshot(snapshot);
  const reward = taskRewardAmounts(task.energyLevel || 1);
  const scale = Number.isFinite(Number(task.payoutScale)) ? Number(task.payoutScale) : 1;
  return {
    coins: Array.isArray(task.subtasks) && task.subtasks.length ? 0 : roundBalance(reward[0] * scale),
    energy: roundBalance(reward[1] * scale),
    xp: roundBalance(reward[2] * scale),
    multiplierCoins: 0,
    coinAwards: [],
  };
}

function addRewardAmounts(total, reward) {
  total.coins = (Number(total.coins) || 0) + (Number(reward.coins) || 0);
  total.energy = (Number(total.energy) || 0) + (Number(reward.energy) || 0);
  total.xp = (Number(total.xp) || 0) + (Number(reward.xp) || 0);
  total.multiplierCoins = (Number(total.multiplierCoins) || 0) + (Number(reward.multiplierCoins) || 0);
  total.coinAwards = (Array.isArray(total.coinAwards) ? total.coinAwards : [])
    .concat(Array.isArray(reward.coinAwards) ? reward.coinAwards : []);
  if (reward && reward.goalCounted) {
    total.goalCounted = true;
    total.goalCategory = reward.goalCategory || total.goalCategory || '';
    total.goalDay = reward.goalDay || total.goalDay || '';
    total.barFilled = (Number(total.barFilled) || 0) + (Number(reward.barFilled) || 0);
    total.lowDayComfort = (Number(total.lowDayComfort) || 0) + (Number(reward.lowDayComfort) || 0);
    total.comboTasks = !!(total.comboTasks || reward.comboTasks);
    total.comboVariety = !!(total.comboVariety || reward.comboVariety);
    total.surprise = !!(total.surprise || reward.surprise);
  }
}

function grantTaskReward(energyLevel, coinAmount, includeProgress = true, scale = 1) {
  const reward = taskRewardAmounts(energyLevel);
  const payout = scale > 0 ? scale : 0;
  const baseCoins = Number.isFinite(coinAmount) ? Math.max(0, coinAmount) : roundBalance(reward[0] * payout);
  const coinAward = baseCoins ? awardDailyCoins(baseCoins) : { coins: 0, baseCoins: 0 };
  const coinsEarned = coinAward.coins;
  let energyGained = 0;
  let xpEarned = 0;
  let multiplierCoinsEarned = 0;
  if (includeProgress && payout > 0) {
    const energyShare = roundBalance(reward[1] * payout);
    if (S.unlimitedEnergy) S.energy = ENERGY_MAX;
    else {
      energyGained = Math.min(energyShare, Math.max(0, ENERGY_MAX - (Number(S.energy) || 0)));
      S.energy = Math.min(ENERGY_MAX, (Number(S.energy) || 0) + energyGained);
    }
    xpEarned = roundBalance(reward[2] * payout);
    if (xpEarned) grantPlayerXP(xpEarned);
    if (reward[3] && Math.random() < reward[3]) {
      multiplierCoinsEarned = queueMultiplierCoinOffer(1);
    }
  }
  const messages = [];
  if (coinsEarned) messages.push('+' + coinsEarned + ' coins');
  if (energyGained) messages.push('+' + energyGained + ' energy');
  if (xpEarned) messages.push('+' + xpEarned + ' XP');
  if (messages.length) toast(messages.join(' · '));
  return {
    coins: coinsEarned,
    baseCoins: coinAward.baseCoins,
    coinAwards: baseCoins > 0 ? [coinAward] : [],
    energy: energyGained,
    xp: xpEarned,
    multiplierCoins: multiplierCoinsEarned,
  };
}

function revokeTaskRewards(reward) {
  if (!S || !reward) return;
  revokeGoalCompletion(reward);
  const coins = Math.max(0, Number(reward.coins) || 0);
  const energy = Math.max(0, Number(reward.energy) || 0);
  const xp = Math.max(0, Number(reward.xp) || 0);
  const multiplierCoins = Math.max(0, Number(reward.multiplierCoins) || 0);
  const today = wakeDayKey();
  const ledger = ensureDailyCoinLedger();
  const coinAwards = Array.isArray(reward.coinAwards) ? reward.coinAwards : [];
  let todayBaseCoinsToRemove = 0;
  let retroactiveBonusToRemove = 0;
  coinAwards.forEach((award) => {
    if (!award) return;
    const baseCoins = Math.max(0, Number(award.baseCoins) || 0);
    if (award.day === today) todayBaseCoinsToRemove += baseCoins;
    if (S.earningsMultiplierDay === award.day && !award.multiplied) retroactiveBonusToRemove += baseCoins;
  });
  S.coins = Math.max(0, (Number(S.coins) || 0) - coins - retroactiveBonusToRemove);
  ledger.baseCoins = Math.max(0, ledger.baseCoins - todayBaseCoinsToRemove);
  S.energy = Math.max(0, (Number(S.energy) || 0) - energy);
  const pendingOffersToRemove = Math.min(multiplierCoins, Number(S.pendingMultiplierCoinOffers) || 0);
  S.pendingMultiplierCoinOffers = Math.max(0, (Number(S.pendingMultiplierCoinOffers) || 0) - pendingOffersToRemove);
  const stashedOffersToRemove = Math.min(multiplierCoins - pendingOffersToRemove, Number(S.stashedMultiplierCoins) || 0);
  S.stashedMultiplierCoins = Math.max(0, (Number(S.stashedMultiplierCoins) || 0) - stashedOffersToRemove);
  S.multiplierCoins = Math.max(0, (Number(S.multiplierCoins) || 0) - stashedOffersToRemove);
  if (!S.pendingMultiplierCoinOffers) closeMultiplierCoinOffer();
  if (xp) revokePlayerXP(xp);
  updateUI();
  if (coins || energy || xp || multiplierCoins) toast('Task rewards removed');
}

function grantCleaningRewardFraction(energyLevel, stepsAwarded, stepCount, source, scale = 1) {
  if (!S || !Number.isFinite(stepCount) || stepCount < 1 || !Number.isFinite(stepsAwarded) || stepsAwarded <= 0) {
    return { coins: 0, baseCoins: 0, coinAwards: [], energy: 0, xp: 0, multiplierCoins: 0 };
  }
  const reward = taskRewardAmounts(energyLevel);
  const payout = scale > 0 ? scale : 0;
  const fraction = Math.min(1, stepsAwarded / stepCount) * payout;
  const baseCoins = roundBalance(reward[0] * fraction);
  const coinAward = baseCoins ? awardDailyCoins(baseCoins) : { coins: 0, baseCoins: 0 };
  const coinsEarned = coinAward.coins;
  const energyShare = roundBalance(reward[1] * fraction);
  const xpEarned = roundBalance(reward[2] * fraction);
  const energyGained = S.unlimitedEnergy ? 0 : Math.min(energyShare, Math.max(0, ENERGY_MAX - (Number(S.energy) || 0)));
  if (S.unlimitedEnergy) S.energy = ENERGY_MAX;
  else S.energy = Math.min(ENERGY_MAX, (Number(S.energy) || 0) + energyGained);
  if (xpEarned) grantPlayerXP(xpEarned);
  recordTaskStreak();
  noteRealTaskTick();
  animateTaskRewardCoins(source, coinsEarned);
  updateUI();
  const format = (value) => Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  const messages = [];
  if (coinsEarned) messages.push('+' + format(coinsEarned) + ' coins');
  if (energyGained) messages.push('+' + format(energyGained) + ' energy');
  if (xpEarned) messages.push('+' + format(xpEarned) + ' XP');
  if (energyGained && window.GameAudio) GameAudio.play('energy', { volume: 0.62, delay: 70 });
  if (messages.length) toast(messages.join(' · '));
  return {
    coins: coinsEarned,
    baseCoins: coinAward.baseCoins,
    coinAwards: baseCoins > 0 ? [coinAward] : [],
    energy: energyGained,
    xp: xpEarned,
    multiplierCoins: 0,
  };
}

function grantCleaningCompletionReward(energyLevel, scale = 1) {
  const chance = taskRewardAmounts(energyLevel)[3] || 0;
  const multiplierCoins = scale > 0 && chance && Math.random() < chance ? queueMultiplierCoinOffer(1) : 0;
  updateUI();
  return { coins: 0, baseCoins: 0, coinAwards: [], energy: 0, xp: 0, multiplierCoins };
}

function revokeCleaningStepRewards(energyLevel, stepCount, steps) {
  if (!Number.isFinite(stepCount) || stepCount < 1 || !Array.isArray(steps)) return;
  const reward = taskRewardAmounts(energyLevel);
  const total = steps.reduce((sum, step) => {
    const snapshot = step.rewardSnapshot && typeof step.rewardSnapshot === 'object' ? step.rewardSnapshot : null;
    sum.coins += snapshot && Number.isFinite(snapshot.coins) ? snapshot.coins : reward[0] / stepCount;
    sum.energy += snapshot && Number.isFinite(snapshot.energy) ? snapshot.energy : reward[1] / stepCount;
    sum.xp += snapshot && Number.isFinite(snapshot.xp) ? snapshot.xp : reward[2] / stepCount;
    sum.multiplierCoins += snapshot && Number.isFinite(snapshot.multiplierCoins) ? snapshot.multiplierCoins : 0;
    if (snapshot && Array.isArray(snapshot.coinAwards)) sum.coinAwards.push(...snapshot.coinAwards);
    return sum;
  }, { coins: 0, energy: 0, xp: 0, multiplierCoins: 0, coinAwards: [] });
  revokeTaskRewards(total);
}

function grantSkillXP(skillId, amount) {
  if (!S || !skillId || !Number.isFinite(amount) || amount <= 0) return 0;
  const currentXP = Math.max(0, Number(S.skills[skillId]) || 0);
  const previousLevel = careerSkillLevel(skillId);
  const earnedXP = amount;
  S.skills[skillId] = currentXP + earnedXP;
  const levelsGained = Math.max(0, careerSkillLevel(skillId) - previousLevel);
  if (levelsGained) grantPlayerXP(levelsGained * 20);
  return earnedXP;
}

function careerSkillLevel(skillId) {
  return Math.max(1, Math.min(5, Math.floor(Math.max(0, Number(S.skills[skillId]) || 0) / 100) + 1));
}

function renderSkillBars() {
  const box = $('#skilllist');
  box.innerHTML = '';
  const earned = PROFILE_SKILLS.map(([id, name]) => ({ id, name, xp: Math.min(400, Math.max(0, Number(S.skills[id]) || 0)) }))
    .filter((skill) => skill.xp > 0);
  if (!earned.length) return;
  earned.forEach((skill) => {
    const level = Math.max(1, Math.min(5, Math.floor(skill.xp / 100) + 1));
    const maxed = skill.xp >= 400;
    const progress = maxed ? 100 : skill.xp % 100;
    const row = document.createElement('div');
    row.className = 'skill-row';
    const title = document.createElement('div');
    title.className = 'skill-title';
    title.textContent = skill.name + ' · Level ' + level;
    const value = document.createElement('span');
    value.textContent = maxed ? 'MAX' : progress + ' / 100 XP';
    title.appendChild(value);
    const bar = document.createElement('div');
    bar.className = 'skill-bar';
    const fill = document.createElement('div');
    fill.className = 'skill-fill';
    fill.style.width = progress + '%';
    bar.appendChild(fill);
    row.append(title, bar);
    box.appendChild(row);
  });
}

function doHobbyAction(item, id) {
  const energyCost = 4;
  if (!S || (!S.unlimitedEnergy && S.energy < energyCost)) { toast('Not enough energy!'); return; }
  if (!S.unlimitedEnergy) S.energy = Math.max(0, S.energy - energyCost);
  const previousSkillLevel = careerSkillLevel(item.skillId);
  const earnedXP = grantSkillXP(item.skillId, 25);
  const playerXPEarned = Math.max(0, careerSkillLevel(item.skillId) - previousSkillLevel) * 20;
  if (window.GameAudio) {
    const pet = PET_ANIMAL_IDS.includes(item.id) ? 'pet' : '';
    GameAudio.playAction([item.name, item.id, item.skillId, item.skillName, pet].join(' '));
  }
  showAvatarThought('fun');
  closePopup();
  updateUI();
  save();
  toast('+' + earnedXP + ' ' + item.skillName + ' skill XP' +
    (playerXPEarned ? ' and +' + playerXPEarned + ' player XP' : ''));
}

function grantStandardRealTask(task, source) {
  const subject = task && typeof task === 'object' ? task : { energyLevel: 1, goalCategory: 'social' };
  subject.energyLevel = taskEnergyTag(subject.energyLevel || subject.energy || 'low');
  subject.goalCategory = resolvedGoalCategory(subject, 'friends');
  const scale = lockPayoutScale(subject);
  const reward = grantTaskReward(subject.energyLevel, undefined, true, scale);
  noteFullTaskCompletion(subject, subject.goalCategory, reward);
  recordTaskStreak();
  if (source && reward.coins) animateTaskRewardCoins(source, reward.coins);
  return reward;
}

function doAction(action, id) {
  if (!S || !action) return;
  if (action.need && action.jarFull) {
    closePopup();
    const needName = (NEEDS.find((need) => need[0] === action.need) || [action.need, action.need])[1];
    toast(needName + ' is already full for today.');
    return;
  }
  if (!S.unlimitedEnergy && action.cost && S.energy < action.cost) { toast('Not enough energy!'); return; }
  if (!S.unlimitedEnergy && action.cost) S.energy = Math.max(0, S.energy - action.cost);
  const changes = [];
  if (action.need && typeof fillGoalBar === 'function') {
    const filled = fillGoalBar(action.need, 1);
    const needName = (NEEDS.find((need) => need[0] === action.need) || [action.need, action.need])[1];
    if (filled) {
      const now = typeof moodJarValue === 'function' ? moodJarValue(S.needs[action.need]) : 0;
      changes.push(needName + (now >= 100 ? ' is full' : ' is halfway there'));
    }
  }
  if (action.skillId) {
    const skillXP = Number.isFinite(action.xp) ? Math.max(0, action.xp) : LIFE_BALANCE.hobbySkillXp;
    const previousSkillLevel = careerSkillLevel(action.skillId);
    const earnedXP = grantSkillXP(action.skillId, skillXP);
    const playerXPEarned = Math.max(0, careerSkillLevel(action.skillId) - previousSkillLevel) * 20;
    if (earnedXP) changes.push('+' + earnedXP + ' ' + (action.skillName || action.skillId) + ' skill XP' +
      (playerXPEarned ? ' and +' + playerXPEarned + ' player XP' : ''));
  }
  if (window.GameAudio) {
    const roomItem = getRoomItems().find((entry) => entry.id === id);
    const catalogId = roomItem ? (roomItem.catalogId || roomItem.id) : '';
    const pet = PET_ANIMAL_IDS.includes(catalogId) ? 'pet' : '';
    GameAudio.playAction([action.label, action.skillId, action.skillName, action.need, catalogId, pet].filter(Boolean).join(' '));
  }
  showAvatarThought(action.need || (action.skillId === 'cooking' ? 'cooking' : 'fun'));
  closePopup();
  updateUI();
  save();
  toast(changes.length ? changes.join(' and ') + '!' : 'A cosy moment.');
}

function roomItemInteraction(item) {
  const interaction = baseRoomItemInteraction(item);
  if (!interaction) return null;
  const catalogId = item.catalogId || item.id;
  if (RESTORABLE_FURNITURE[catalogId]) {
    interaction.actions = (interaction.actions || []).concat([{
      label: 'Restore',
      restore: true,
      coins: RESTORE_COST,
      note: 'You need ' + RESTORE_COST + ' coins to restore this.',
    }]);
  }
  return interaction;
}

// First matching rule wins. Mood rules are checked before skill rules, and a
// decorative piece (no match, or an explicit decor match) gets no menu.
const MOOD_PIECE_RULES = [
  [/jacuzzi/, 'Have a soak', 'hygiene'],
  [/sauna/, 'Sit in the steam', 'hygiene'],
  [/pedicure/, 'Soak your feet', 'hygiene'],
  [/makeup/, 'Do your makeup', 'hygiene'],
  [/perfume/, 'Spritz some perfume', 'hygiene'],
  [/towel/, 'Take a warm towel', 'hygiene'],
  [/bath-bomb|bath bomb/, 'Pick a bath bomb', 'hygiene'],
  [/sink|basin/, 'Wash up', 'hygiene'],
  [/cloud-pod|cloud pod|\bbed\b/, 'Take a nap', 'comfort'],
  [/lounger/, 'Stretch out', 'comfort'],
  [/\btea\b|kettle/, 'Brew tea', 'comfort'],
  [/chocolate/, 'Dip a treat', 'fun'],
  [/fountain/, 'Listen to the water', 'comfort'],
  [/arcade|claw/, 'Play a game', 'fun'],
  [/bookcase|bookshelf/, 'Read for fun', 'fun'],
  [/reading/, 'Curl up and read', 'fun'],
  [/swing/, 'Have a swing', 'fun'],
  [/fridge/, 'Grab a treat', 'fun'],
  [/patisserie/, 'Pick a pastry', 'fun'],
  [/tv-cabinet|media cabinet/, 'Watch a show', 'fun'],
  [/boba/, 'Order a boba', 'fun'],
  [/gelato/, 'Have a scoop', 'fun'],
  [/popcorn/, 'Grab some popcorn', 'fun'],
  [/jellyfish/, 'Watch them drift', 'fun'],
  [/shoe/, 'Pick a pair', 'fun'],
  [/trunk/, 'Peek inside', 'fun'],
  [/dining-chair|dining chair/, 'Pull up a chair', 'social'],
  [/sofa|couch|loveseat|armchair/, 'Sit a while', 'social'],
  [/\bchair\b/, 'Pull up a chair', 'social'],
  [/coffee/, 'Set down a cup', 'social'],
  [/dining/, 'Share a meal', 'social'],
  [/\btable\b/, 'Share the table', 'social'],
];
const SKILL_PIECE_RULES = [
  [/oven|stove|baking|hearth/, 'Cook a meal', 'cooking', 'Cooking'],
  [/counter/, 'Prep a snack', 'cooking', 'Cooking'],
  [/sewing/, 'Stitch a seam', 'sewing', 'Sewing'],
  [/mannequin/, 'Pin a new look', 'sewing', 'Sewing'],
  [/piano|harp/, 'Play a tune', 'musicality', 'Musicality'],
  [/runway|podium/, 'Strike a pose', 'charisma', 'Charisma'],
];
const HOBBY_LABEL_RULES = [
  [/treadmill/, 'Go for a jog'],
  [/yoga/, 'Stretch it out'],
  [/dumbbell/, 'Lift a little'],
  [/mirror/, 'Check your form'],
  [/easel/, 'Paint a while'],
  [/drafting/, 'Sketch a little'],
  [/sewing/, 'Stitch a seam'],
  [/computer/, 'Write a while'],
  [/bookcase/, 'Write a page'],
  [/microphone/, 'Sing a line'],
  [/green-screen|green screen/, 'Film a take'],
  [/camera/, 'Record a clip'],
  [/boombox/, 'Dance it out'],
  [/ballet|barre/, 'Practice a step'],
  [/drum/, 'Tap a rhythm'],
  [/guitar-electric|electric guitar/, 'Play a riff'],
  [/guitar/, 'Strum a tune'],
  [/piano/, 'Play a tune'],
  [/sheet-music|music stand/, 'Read the music'],
  [/mannequin/, 'Pin a new look'],
  [/television|\btv\b/, 'Watch a cooking show'],
];
const DECOR_PIECE_PATTERN = /clock|plant|window|lamp|sconce|tapestry|banner|pinboard|\bframe\b|cloud-shelf|cloud shelf|plate-rack|plate rack|jewelry|china-hutch|china hutch|terrarium|\brug\b/;

function firstPieceRule(rules, text) {
  for (let index = 0; index < rules.length; index++) {
    if (rules[index][0].test(text)) return rules[index];
  }
  return null;
}

function moodUseAction(label, need) {
  const full = !!(S && typeof moodJarValue === 'function' && moodJarValue(S.needs && S.needs[need]) >= 100);
  const cost = full ? 0 : (typeof needUseEnergyCost === 'function' ? needUseEnergyCost() : 3);
  return { label, need, cost, jarFull: full };
}

function skillUseAction(label, skillId, skillName) {
  return {
    label,
    cost: LIFE_BALANCE.hobbyEnergyCost,
    skillId,
    skillName,
    xp: LIFE_BALANCE.hobbySkillXp,
  };
}

function hobbyActionLabel(catalogId, catalogItem) {
  const text = (catalogId + ' ' + (catalogItem && catalogItem.name || '')).toLowerCase();
  const rule = firstPieceRule(HOBBY_LABEL_RULES, text);
  if (rule) return rule[1];
  const skillName = catalogItem && catalogItem.skillName;
  return skillName ? 'Practice ' + skillName.toLowerCase() : 'Practice a while';
}

function priceRoomAction(action) {
  if (!action || action.restore || action.screen) return action;
  if (action.need) return moodUseAction(action.label, action.need);
  if (action.skillId) return skillUseAction(action.label, action.skillId, action.skillName);
  return action;
}

function baseRoomItemInteraction(item) {
  const catalogId = item.catalogId || item.id;
  const catalogItem = shopItemById(catalogId);
  const itemName = catalogItem ? catalogItem.name : furnitureName(item);
  const searchText = (catalogId + ' ' + itemName).toLowerCase();
  const describe = (desc, actions) => ({ name: itemName, desc, hobby: null, actions });
  if (catalogItem && catalogItem.interaction) {
    const spec = catalogItem.interaction;
    if (spec.kind === 'decor') return null;
    if (spec.kind === 'dressup') {
      return describe('Use this furniture to change your outfit.', [{ label: 'Change Outfit', cost: 0, screen: 'dressup' }]);
    }
    if (spec.kind === 'mood') {
      const needName = (NEEDS.find((need) => need[0] === spec.need) || [, spec.need])[1];
      return describe(
        (catalogItem.desc ? catalogItem.desc + ' ' : '') + 'The first use fills ' + needName + ' halfway, and the second fills it.',
        [moodUseAction(spec.label, spec.need)],
      );
    }
    if (spec.kind === 'skill') {
      return describe(catalogItem.desc || 'Practice here a while.', [
        skillUseAction(spec.label, spec.skillId, spec.skillName),
      ]);
    }
  }
  if (/dresser|wardrobe|closet/.test(searchText)) {
    return describe('Use this furniture to change your outfit.', [{ label: 'Change Outfit', cost: 0, screen: 'dressup' }]);
  }
  if ((catalogItem && catalogItem.category === 'pets') || String(catalogId).startsWith('pet-')) {
    let action;
    if (PET_ANIMAL_IDS.includes(catalogId)) action = moodUseAction('Spend time together', 'social');
    else if (/fish tank|aquarium/.test(searchText)) action = moodUseAction('Watch the fish', 'fun');
    else if (/feeder|bowl/.test(searchText)) action = moodUseAction('Fill the bowls', 'social');
    else if (/tree|tower|scratch/.test(searchText)) action = moodUseAction('Play together', 'social');
    else action = moodUseAction('Sit with your pet', 'social');
    return describe(catalogItem ? catalogItem.desc : 'A little time with your pet.', [action]);
  }
  if (catalogItem && catalogItem.category === 'hobby') {
    const careerActions = careerObjectPracticeActions(catalogId, searchText);
    if (careerActions && careerActions.length) {
      return describe(catalogItem.desc, careerActions.map(priceRoomAction));
    }
    return describe(catalogItem.desc, [skillUseAction(
      hobbyActionLabel(catalogId, catalogItem),
      catalogItem.skillId,
      catalogItem.skillName,
    )]);
  }
  if (isWalkableRug(item)) return null;
  // A bookshelf is for reading for fun and for studying writing, so it offers
  // both; a worn one still offers its Restore beside them.
  if (/bookcase|bookshelf|book.?shelf/.test(searchText)) {
    return describe(
      (catalogItem ? catalogItem.desc + ' ' : '') + 'Reading is just for fun; studying writing techniques adds Writing XP.',
      [
        moodUseAction('Read for fun', 'fun'),
        skillUseAction('Study writing techniques', 'writing', 'Writing'),
      ],
    );
  }
  const moodRule = firstPieceRule(MOOD_PIECE_RULES, searchText);
  if (moodRule) {
    const needName = (NEEDS.find((need) => need[0] === moodRule[2]) || [, moodRule[2]])[1];
    return describe(
      (catalogItem ? catalogItem.desc + ' ' : '') + 'The first use fills ' + needName + ' halfway, and the second fills it.',
      [moodUseAction(moodRule[1], moodRule[2])],
    );
  }
  const skillRule = firstPieceRule(SKILL_PIECE_RULES, searchText);
  if (skillRule) {
    return describe(catalogItem ? catalogItem.desc : 'Practice here a while.', [
      skillUseAction(skillRule[1], skillRule[2], skillRule[3]),
    ]);
  }
  if (bedGridSize(item)) {
    return describe(catalogItem ? catalogItem.desc : 'A soft place to rest.', [moodUseAction('Take a nap', 'comfort')]);
  }
  if (DECOR_PIECE_PATTERN.test(searchText) || (isWallMountedItem(item) && catalogId !== 'hobby-full-length-mirror')) return null;
  return null;
}

function openPopup(id) {
  $('#popup').classList.remove('floor-purchase-confirm');
  $('#popupback').classList.remove('floor-purchase-back');
  const roomItem = getRoomItems().find((item) => item.id === id);
  const interaction = roomItem ? roomItemInteraction(roomItem) : OBJ[id] ? {
    ...OBJ[id],
    hobby: null,
    actions: (OBJ[id].actions || []).map(priceRoomAction),
  } : null;
  if (!interaction || (S && S.work)) return;
  const hobby = interaction.hobby;
  const pop = $('#popup');
  pop.innerHTML = '<div class="pactions"></div>';
  const row = pop.querySelector('.pactions');
  if (id === 'door') {
    const form = document.createElement('form');
    form.className = 'work-shift-form';
    const minutesLabel = document.createElement('label');
    minutesLabel.textContent = 'Focus length (minutes)';
    const minutesInput = document.createElement('input');
    minutesInput.type = 'number';
    minutesInput.min = String(LIFE_BALANCE.shiftMinMinutes);
    minutesInput.max = String(LIFE_BALANCE.shiftMaxMinutes);
    minutesInput.step = '1';
    minutesInput.value = String(LIFE_BALANCE.shiftMinMinutes);
    minutesInput.required = true;
    minutesLabel.appendChild(minutesInput);
    const alarmLabel = document.createElement('label');
    alarmLabel.className = 'work-alarm-toggle';
    const alarmInput = document.createElement('input');
    alarmInput.type = 'checkbox';
    alarmInput.checked = !!S.workAlarmEnabled;
    const alarmText = document.createElement('span');
    alarmText.textContent = 'Play an alarm when the countdown ends';
    alarmLabel.append(alarmInput, alarmText);
    const soundLabel = document.createElement('label');
    soundLabel.textContent = 'Alarm sound';
    const soundSelect = document.createElement('select');
    [['gentle', 'Gentle chime'], ['bright', 'Bright chime'], ['melody', 'Soft melody']].forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      soundSelect.appendChild(option);
    });
    soundSelect.value = S.workAlarmSound || 'gentle';
    soundLabel.appendChild(soundSelect);
    const estimate = document.createElement('p');
    estimate.className = 'profile-muted';
    const updateEstimate = () => {
      const minutes = Math.max(0, Math.floor(Number(minutesInput.value) || 0));
      const base = Math.round(minutes * LIFE_BALANCE.shiftCoinsPerMinute);
      const boosted = Math.round(base * LIFE_BALANCE.shiftTaskBonus);
      const mult = earningsMultiplierActive() ? 2 : 1;
      estimate.textContent = '0.5 coins and 0.5 XP per minute · about ' + Math.round(base * mult) +
        ' coins, or ' + Math.round(boosted * mult) + ' if you tick a real task. Daily focus cap is ' +
        LIFE_BALANCE.shiftDailyCoinCap + ' coins.';
    };
    minutesInput.addEventListener('input', updateEstimate);
    updateEstimate();
    const start = document.createElement('button');
    start.type = 'submit';
    start.className = 'pact';
    start.textContent = 'Start focus';
    form.append(minutesLabel, alarmLabel, soundLabel, estimate, start);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      startWork(Number(minutesInput.value), alarmInput.checked, soundSelect.value);
    });
    row.appendChild(form);
  }
  interaction.actions.forEach((action) => {
    const button = document.createElement('button');
    button.className = 'pact';
    const costLabel = action.restore
      ? '-' + action.coins + ' coins'
      : action.jarFull
        ? 'Full'
        : action.cost
          ? '-' + action.cost + ' energy'
          : '';
    button.innerHTML = '<span>' + action.label + '</span>' +
      (costLabel ? '<span class="pcost">' + costLabel + '</span>' : '<span class="pcost">&nbsp;</span>');
    button.onclick = () => {
      if (action.restore) { restoreRoomItem(roomItem ? roomItem.id : id); return; }
      if (action.disabled) { toast(action.note); return; }
      if (action.screen === 'dressup') {
        closePopup();
        $('#dressuptab').click();
        return;
      }
      if (hobby) doHobbyAction(hobby, id);
      else doAction(action, id);
    };
    row.appendChild(button);
  });
  $('#popupback').classList.remove('hidden');
}

function startWork(durationMinutes, alarmEnabled, alarmSound) {
  if (!S || S.work) return;
  const minutes = Math.floor(Number(durationMinutes));
  if (!Number.isFinite(minutes) || minutes < LIFE_BALANCE.shiftMinMinutes || minutes > LIFE_BALANCE.shiftMaxMinutes) {
    toast('Choose a focus from ' + LIFE_BALANCE.shiftMinMinutes + ' to ' + LIFE_BALANCE.shiftMaxMinutes + ' minutes.');
    return;
  }
  const sound = ['gentle', 'bright', 'melody'].includes(alarmSound) ? alarmSound : 'gentle';
  const enabled = !!alarmEnabled;
  if (window.GameAudio) {
    GameAudio.unlock();
    GameAudio.play('confirm');
  }
  const startedAt = Date.now();
  S.workAlarmEnabled = enabled;
  S.workAlarmSound = sound;
  S.work = {
    startedAt,
    endsAt: startedAt + minutes * 60 * 1000,
    durationMinutes: minutes,
    alarmEnabled: enabled,
    alarmSound: sound,
    realTaskDuringShift: false,
  };
  closePopup();
  updateUI();
  renderWorkView(startedAt);
  save();
  toast('Focus started. Tick a real task while it runs for a bonus.');
}

function renderWorkView(now) {
  const work = S && S.work;
  if (!work) return;
  $('#workview').classList.remove('hidden');
  $('#worktitle').textContent = 'Focus timer';
  $('#workdetail').textContent = 'Step away and do something real. Come back when the timer ends. Ticking a real task during the focus adds 50% coins.';
  const remaining = Math.max(0, work.endsAt - now);
  const seconds = Math.ceil(remaining / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  $('#workcountdown').textContent = hours
    ? hours + ':' + String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0')
    : String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  const durationMs = Math.max(1, work.durationMinutes * 60000);
  const elapsed = Math.max(0, Math.min(durationMs, now - work.startedAt));
  $('#workprogressfill').style.width = Math.min(100, elapsed / durationMs * 100) + '%';
  const minutesSoFar = Math.floor(elapsed / 60000);
  let baseSoFar = Math.round(minutesSoFar * LIFE_BALANCE.shiftCoinsPerMinute);
  if (work.realTaskDuringShift) baseSoFar = Math.round(baseSoFar * LIFE_BALANCE.shiftTaskBonus);
  const boost = earningsMultiplierActive() ? 2 : 1;
  $('#workearningsdetail').textContent = 'About ' + Math.round(baseSoFar * boost) + ' coins so far · 0.5 coins and 0.5 XP per minute' +
    (work.realTaskDuringShift ? ' · real-task bonus on' : ' · tick a real task for +50%') +
    (boost === 2 ? ' · 2× coins today' : '') + (work.alarmEnabled ? ' · alarm on' : '');
  const second = Math.ceil(remaining / 1000);
  const fullSeconds = Math.round(work.durationMinutes * 60);
  const tickKey = work.startedAt + ':' + second;
  if (tickKey !== lastFocusTickKey) {
    lastFocusTickKey = tickKey;
    if (work.alarmEnabled && second > 0 && second < fullSeconds - 1 &&
        (second <= 10 || second % 60 === 0) && window.GameAudio) {
      GameAudio.play('tick', { volume: 0.18, pitchVariance: 0.015, volumeVariance: 0.02 });
    }
  }
}

function completeWork(leaveEarly) {
  if (!S || !S.work) return 0;
  const work = S.work;
  const elapsedMinutes = Math.min(work.durationMinutes, Math.max(0, (Date.now() - work.startedAt) / 60000));
  const wholeMinutes = Math.floor(elapsedMinutes);
  let base = Math.round(wholeMinutes * LIFE_BALANCE.shiftCoinsPerMinute);
  if (work.realTaskDuringShift) base = Math.round(base * LIFE_BALANCE.shiftTaskBonus);
  const ledger = ensureRewardLedger();
  const room = Math.max(0, LIFE_BALANCE.shiftDailyCoinCap - ledger.shiftCoins);
  const paidBase = Math.min(base, room);
  ledger.shiftCoins += paidBase;
  const coinAward = paidBase ? awardDailyCoins(paidBase, false) : { coins: 0, baseCoins: 0 };
  const earned = coinAward.coins;
  const endedByTimer = Date.now() >= work.endsAt;
  const leftEarly = !!leaveEarly && !endedByTimer;
  advanceCareer(wholeMinutes);
  const xpEarned = Math.round(wholeMinutes * LIFE_BALANCE.shiftXpPerMinute);
  if (xpEarned) grantPlayerXP(xpEarned);
  S.work = null;
  S.pendingWorkPayout = {
    coins: earned,
    baseCoins: coinAward.baseCoins,
    coinAwards: coinAward.baseCoins > 0 ? [coinAward] : [],
    xp: xpEarned,
    // The day the shift was worked, so a slip still waiting to be collected
    // carries its own date rather than the day it is opened.
    at: Date.now(),
  };
  currentScreen = 'room';
  save();
  if (window.GameAudio) {
    if (leftEarly) GameAudio.play('cancel', { volume: 0.55 });
    else {
      const finishId = !work.alarmEnabled ? 'focus-finish'
        : work.alarmSound === 'bright' ? 'surprise'
        : work.alarmSound === 'melody' ? 'focus-finish' : 'wakeup';
      GameAudio.play(finishId, { musical: true, volume: work.alarmEnabled ? 1 : 0.42 });
    }
  }
  showWorkPayout();
  return earned;
}

// The paycheck art is cut out already, so the slip is painted onto a canvas at
// the element's real size, with the date, the player's name and the coins
// written into its printed boxes.
const PAYCHECK_ART = { width: 1258, height: 576 };
const PAYCHECK_INK = '#2f2438';

function drawWorkPaycheck() {
  const canvas = $('#work-paycheck-image');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width || 420));
  const height = Math.max(1, Math.round(rect.height || 196));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);
  const art = typeof ASSETS !== 'undefined' ? ASSETS.paycheck : null;
  if (!art || !art.width || !art.height) return;
  // The sheet keeps its own margins, so the slip itself is taken from the crop
  // meta and fitted into the frame.
  const meta = art._cropMeta;
  const sourceX = meta ? Math.round(meta.mx * art.width) : 0;
  const sourceY = meta ? Math.round(meta.my * art.height) : 0;
  const sourceW = meta ? Math.max(1, Math.round(meta.mw * art.width)) : art.width;
  const sourceH = meta ? Math.max(1, Math.round(meta.mh * art.height)) : art.height;
  const scale = Math.min(width / sourceW, height / sourceH);
  const drawWidth = sourceW * scale;
  const drawHeight = sourceH * scale;
  const drawX = (width - drawWidth) / 2;
  const drawY = (height - drawHeight) / 2;
  context.imageSmoothingEnabled = false;
  context.drawImage(art, sourceX, sourceY, sourceW, sourceH, drawX, drawY, drawWidth, drawHeight);

  // The slip's three printed boxes, in the art's own 1258 x 576 pixels, and
  // what goes in each. Each box is mapped through the same fit as the art, so
  // the words sit inside the printed lines at whatever size the dialog draws.
  const payout = typeof S !== 'undefined' && S ? S.pendingWorkPayout : null;
  const coins = payout ? Math.max(0, Math.floor(Number(payout.coins) || 0)) : 0;
  const when = payout && Number(payout.at) ? new Date(Number(payout.at)) : new Date();
  const day = String(when.getDate()).padStart(2, '0');
  const month = String(when.getMonth() + 1).padStart(2, '0');
  const name = (typeof S !== 'undefined' && S && S.name) ? S.name : 'Guest';
  const boxes = [
    { x: 968, y: 130, w: 176, h: 35, align: 'center', text: day + '/' + month + '/' + when.getFullYear() },
    { x: 251, y: 232, w: 550, h: 44, align: 'left', text: name },
    { x: 929, y: 229, w: 208, h: 61, align: 'center', text: coins > 0 ? String(coins) : '' },
  ];
  const metaX = meta && Number.isFinite(meta.mx) ? meta.mx : 0;
  const metaY = meta && Number.isFinite(meta.my) ? meta.my : 0;
  const metaW = meta && meta.mw ? meta.mw : 1;
  const metaH = meta && meta.mh ? meta.mh : 1;
  // One art pixel in canvas points: the fitted rectangle is the crop's content
  // box, so both axes share the same factor.
  const unitX = drawWidth / (metaW * PAYCHECK_ART.width);
  const unitY = drawHeight / (metaH * PAYCHECK_ART.height);
  context.fillStyle = PAYCHECK_INK;
  context.textBaseline = 'middle';
  boxes.forEach((box) => {
    if (!box.text) return;
    const left = drawX + (((box.x / PAYCHECK_ART.width) - metaX) / metaW) * drawWidth;
    const top = drawY + (((box.y / PAYCHECK_ART.height) - metaY) / metaH) * drawHeight;
    const boxWidth = box.w * unitX;
    const boxHeight = box.h * unitY;
    // The slip is printed in a pixel font, so the size is a whole number of
    // points, and a long name is shrunk to fit its line rather than clipped.
    let size = Math.max(6, Math.floor(boxHeight * 0.66));
    const room = Math.max(1, boxWidth - size * 0.5);
    context.font = size + 'px PixeloidSans, sans-serif';
    const measured = context.measureText(box.text).width;
    if (measured > room) {
      size = Math.max(5, Math.floor(size * (room / measured)));
      context.font = size + 'px PixeloidSans, sans-serif';
    }
    context.textAlign = box.align === 'left' ? 'left' : 'center';
    const textX = box.align === 'left' ? left + size * 0.3 : left + boxWidth / 2;
    context.fillText(box.text, textX, top + boxHeight / 2);
  });
}

function showWorkPayout() {
  const payout = S && S.pendingWorkPayout;
  const backdrop = $('#work-payout-backdrop');
  if (!payout || !backdrop || !backdrop.classList.contains('hidden')) return;
  const coins = Math.max(0, Math.floor(Number(payout.coins) || 0));
  const xp = Math.max(0, Math.floor(Number(payout.xp) || 0));
  const paycheck = $('#work-paycheck');
  const button = $('#work-payout-button');
  const previousAmount = paycheck.querySelector('.work-paycheck-amount');
  $('#work-payout-title').textContent = coins > 0
    ? 'Congrats! You earned ' + coins + ' coins' + (xp ? ' and ' + xp + ' Player XP' : '') + '!'
    : xp ? 'You earned ' + xp + ' Player XP!' : 'Work finished — no coins earned.';
  paycheck.classList.remove('is-pressed', 'collected');
  if (previousAmount) previousAmount.remove();
  // Leaving work before the first full minute pays nothing, so no coin slip is
  // handed over; the dialog only reports whatever XP was earned.
  paycheck.classList.toggle('hidden', coins <= 0);
  paycheck.setAttribute('aria-label', 'Paycheck');
  button.disabled = false;
  button.textContent = 'Collect';
  button.dataset.phase = 'collect';
  backdrop.classList.remove('hidden');
  if (coins > 0) drawWorkPaycheck();
}

function initWorkPayout() {
  const backdrop = $('#work-payout-backdrop');
  const paycheck = $('#work-paycheck');
  const button = $('#work-payout-button');
  if (!backdrop || !paycheck || !button) return;
  const releasePaycheck = () => paycheck.classList.remove('is-pressed');
  button.addEventListener('pointerdown', () => {
    if (button.dataset.phase === 'collect') paycheck.classList.add('is-pressed');
  });
  button.addEventListener('pointerup', releasePaycheck);
  button.addEventListener('pointercancel', releasePaycheck);
  button.addEventListener('pointerleave', releasePaycheck);
  button.addEventListener('click', () => {
    if (button.dataset.phase === 'done') {
      backdrop.classList.add('hidden');
      button.dataset.phase = 'collect';
      updateUI();
      return;
    }
    const payout = S && S.pendingWorkPayout;
    if (!payout) return;
    let coins = Math.max(0, Math.floor(Number(payout.coins) || 0));
    if ((!Array.isArray(payout.coinAwards) || !payout.coinAwards.length) && Number(payout.baseCoins) > 0) {
      coins = awardDailyCoins(Number(payout.baseCoins), false).coins;
    }
    S.coins = (Number(S.coins) || 0) + coins;
    S.pendingWorkPayout = null;
    save();
    updateUI();
    paycheck.classList.remove('is-pressed');
    paycheck.classList.add('collected');
    paycheck.setAttribute('aria-label', coins + ' coins earned');
    if (coins > 0) {
      const amount = document.createElement('span');
      amount.className = 'work-paycheck-amount';
      amount.textContent = '+' + coins + ' coins';
      paycheck.appendChild(amount);
    }
    button.textContent = 'Done';
    button.dataset.phase = 'done';
    button.disabled = true;
    setTimeout(() => { button.disabled = false; }, coins ? 950 : 300);
    animateTaskRewardCoins(paycheck, Math.min(coins, 48));
  });
  // Keep the slip sharp if the dialog is on screen while the phone is turned.
  window.addEventListener('resize', () => {
    if (!backdrop.classList.contains('hidden') && !paycheck.classList.contains('hidden')) drawWorkPaycheck();
  });
  drawWorkPaycheck();
  // The slip is printed in the game's own pixel font, which may still be on its
  // way the first time the dialog opens: it is painted again once fonts are ready.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!backdrop.classList.contains('hidden') && !paycheck.classList.contains('hidden')) drawWorkPaycheck();
    });
  }
}

function playWorkAlarm(soundId) {
  if (!window.GameAudio) return;
  const id = soundId === 'bright' ? 'surprise' : soundId === 'melody' ? 'focus-finish' : 'wakeup';
  GameAudio.play(id, { musical: true });
}

function renderMultiplierCoinPanel() {
  const balance = $('#multipliercoinbalance');
  const button = $('#redeemmultiplier');
  const status = $('#multiplier-coin-status');
  if (!balance || !button || !status || !S) return;
  balance.textContent = String(Math.max(0, Math.floor(Number(S.multiplierCoins) || 0)));
  const usedToday = earningsMultiplierActive();
  button.disabled = usedToday || !(Number(S.multiplierCoins) > 0);
  button.textContent = usedToday ? 'Used today · 2× active' : 'Use coin';
  const stashed = Math.max(0, Math.floor(Number(S.multiplierCoins) || 0));
  const cap = multiplierStashCap();
  const atCap = cap != null && stashed >= cap;
  // The panel only explains itself when there is a coin to spend or one already
  // working; how often they drop is not shown.
  status.textContent = usedToday
    ? 'All coin earnings today, including future earnings up to your next wake-up, are doubled.'
    : stashed > 0
      ? 'Use one stored coin to double all coin earnings already earned today and all future earnings up to your next wake-up.'
        + (atCap ? ' Another coin waits until fewer than ' + cap + ' are stored.' : '')
      : '';
  if (Number(S.pendingMultiplierCoinOffers) > 0) showMultiplierCoinOffer();
}

function redeemMultiplierCoin() {
  activateMultiplierCoin(false);
}

function renderProfile() {
  if (!S) return;
  const nameField = $('#profile-name');
  if (nameField) nameField.textContent = S.name;
  const careerField = $('#profile-career');
  if (careerField) careerField.textContent = careerName();
  const unlimitedBadge = $('#unlimitedbadge');
  if (unlimitedBadge) unlimitedBadge.classList.toggle('hidden', !S.unlimitedMoney);
  const wakeInput = $('#waketime');
  if (wakeInput) {
    const minutes = wakeMinutes();
    wakeInput.value = String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
  }
  renderActiveGiftCodes();
  drawProfileAvatar();
  renderDressItems();
  renderSkillBars();
  renderCareerProfile();
  renderStreakProfile();
  renderMultiplierCoinPanel();
  renderStarJar();
}

function starJarReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function stopStarJarBurst() {
  starJarBurstGen += 1;
  if (starJarBurstFrame) cancelAnimationFrame(starJarBurstFrame);
  starJarBurstFrame = 0;
  const canvas = document.getElementById('star-jar-burst');
  if (canvas) canvas.remove();
}

// A short pixel burst from the flower head. Only the profile claim starts it,
// and the canvas is taken down as soon as the sparkles fade.
function playStarJarBurst() {
  if (typeof currentScreen === 'undefined' || currentScreen !== 'profile') return;
  const target = $('#star-jar-flower-img') || $('#star-jar-flower') || $('#star-jar-image');
  if (!target) return;
  stopStarJarBurst();
  const generation = starJarBurstGen;
  const reduced = starJarReducedMotion();
  const rect = target.getBoundingClientRect();
  const originX = rect.left + rect.width * 0.5;
  // The bloom sits in the top part of the plant art, above the stem.
  const originY = rect.top + rect.height * 0.22;
  const canvas = document.createElement('canvas');
  canvas.id = 'star-jar-burst';
  canvas.className = 'star-jar-burst';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }
  const count = reduced ? 18 : 72;
  const particles = [];
  for (let i = 0; i < count; i++) {
    const spread = reduced ? Math.PI * 0.5 : Math.PI * 1.05;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread;
    const speed = (reduced ? 36 : 200) + Math.random() * (reduced ? 50 : 320);
    const mood = STAR_BURST_COLORS[i % 4];
    particles.push({
      x: originX + (Math.random() - 0.5) * (reduced ? 4 : 8),
      y: originY + (Math.random() - 0.5) * 3,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2 + Math.floor(Math.random() * 3),
      color: Math.random() < 0.14 ? '#ffffff' : mood,
      twinkle: 5 + Math.random() * 9,
      phase: Math.random() * Math.PI * 2,
      drift: (Math.random() - 0.5) * (reduced ? 6 : 16),
    });
  }
  const gravity = reduced ? 80 : 420;
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  };
  fit();
  const started = performance.now();
  let last = started;
  const tick = (now) => {
    if (generation !== starJarBurstGen) return;
    if (currentScreen !== 'profile' || !canvas.isConnected) {
      stopStarJarBurst();
      return;
    }
    const elapsed = now - started;
    const life = Math.min(1, elapsed / STAR_BURST_MS);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const fade = life < 0.6 ? 1 : Math.max(0, 1 - (life - 0.6) / 0.4);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((spark) => {
      spark.vy += gravity * dt;
      spark.vx += spark.drift * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(elapsed * 0.001 * spark.twinkle + spark.phase));
      ctx.globalAlpha = fade * twinkle;
      ctx.fillStyle = spark.color;
      ctx.fillRect(Math.round(spark.x), Math.round(spark.y), spark.size, spark.size);
    });
    ctx.globalAlpha = 1;
    if (life < 1) starJarBurstFrame = requestAnimationFrame(tick);
    else stopStarJarBurst();
  };
  starJarBurstFrame = requestAnimationFrame(tick);
}

function starJarView() {
  if (!S || !window.lifeGoals || typeof lifeGoals.ensureStarJar !== 'function') return null;
  const jar = lifeGoals.ensureStarJar();
  if (!jar) return null;
  const needed = lifeGoals.starJarNeeded();
  const level = lifeGoals.starJarImageLevel(jar.fills, needed);
  return {
    jar,
    needed,
    level,
    full: jar.fills >= needed,
    claimed: !!jar.claimed,
    ready: jar.fills >= needed && !jar.claimed,
  };
}

// The flower growing in the pot today, and the stage it has reached. The day's
// flower is remembered on the jar so it cannot change while it grows.
function starJarFlower(view) {
  if (!view || !view.jar) return FLOWERS[0];
  let flower = flowerById(view.jar.flower);
  if (!flower) {
    flower = flowerForDay();
    view.jar.flower = flower.id;
    // Kept on the save straight away, so the pick cannot change during the day.
    save();
  }
  return flower;
}

// The stage art is pinned by its stem base to the middle of the pot's soil, so
// the plant stands in the dirt rather than on it, whichever stage is showing.
function placeStarJarFlower(image, flower) {
  const scale = flower.scale;
  const left = FLOWER_PLANT.x - flower.anchor.x * scale * 100;
  const top = FLOWER_PLANT.y - (flower.anchor.y * scale / FLOWER_BOX_H) * 100;
  const leftText = left.toFixed(3) + '%';
  const topText = top.toFixed(3) + '%';
  if (image.style.left !== leftText) image.style.left = leftText;
  if (image.style.top !== topText) image.style.top = topText;
}

function renderStarJar() {
  const view = starJarView();
  // A bloom that is ready lights the console's flower button, in the shell's own
  // colour, rather than marking the Profile key.
  if (window.DreamConsole && typeof window.DreamConsole.setFlowerReady === 'function') {
    window.DreamConsole.setFlowerReady(!!(view && view.ready));
  }
  const pot = $('#star-jar-image');
  const flowerWrap = $('#star-jar-flower');
  const flowerImg = $('#star-jar-flower-img');
  const note = $('#star-jar-note');
  const button = $('#star-jar-button');
  if (!view || !pot || !flowerWrap || !flowerImg) return;
  if (pot.getAttribute('src') !== FLOWER_POT_ART) pot.src = FLOWER_POT_ART;
  const flower = starJarFlower(view);
  const level = Math.max(-1, Math.min(FLOWER_STAGE_COUNT - 1, Number(view.level)));
  // A level of -1 is the empty pot: the soil shows and no plant has come up yet.
  flowerWrap.classList.toggle('is-empty', level < 0);
  if (level >= 0) {
    // The image's own width as a share of the stage box, so its planted size is
    // the art's size at this flower's scale.
    const widthText = (flower.scale * flower.artW * 100).toFixed(3) + '%';
    if (flowerImg.style.width !== widthText) flowerImg.style.width = widthText;
    placeStarJarFlower(flowerImg, flower);
    const src = flowerStageArt(flower, level);
    if (flowerImg.getAttribute('src') !== src) flowerImg.src = src;
    // Only a flower in full bloom is one for the collection; a sprout in the pot
    // is still a surprise.
    if (level >= FLOWER_STAGE_COUNT - 1) noteFlowerGrown(flower);
  }
  if (button) {
    button.classList.toggle('is-ready', view.ready);
    button.setAttribute('aria-label', view.ready
      ? 'Daily flower pot, in full bloom. Tap to open it.'
      : 'Daily flower pot');
  }
  if (note) {
    if (view.claimed) note.textContent = 'Congrats! Your ' + flower.name.toLowerCase() + ' bloomed today!';
    else if (view.full) note.textContent = 'It\'s in full bloom. Give it a little tap.';
    else if (view.jar.fills > 0) note.textContent = 'Growing, gently. There\'s no rush.';
    else note.textContent = 'It grows as your mood jars do.';
  }
}

// A full flower, once tapped, leaves its little panel and fills the console's
// screen, so the bloom has the whole display to play in. The panel is pinned
// over the screen's own rectangle rather than the whole phone, because the
// plastic shell around it is the console, not the display.
function beginStarJarPop() {
  const panel = $('#star-jar-panel');
  const stage = $('#star-jar-button');
  const screen = $('#console-screen');
  if (!panel || !stage || !screen) return;
  const rect = screen.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return;
  // The stage is a crop of the pot picture's frame, so that shape is what has to
  // fit inside the screen, with a little air on every side.
  const room = 0.94;
  const width = Math.max(80, Math.min(
    rect.width * room,
    rect.height * room * (773 / 1559),
  ));
  panel.style.setProperty('--jar-pop-top', Math.round(rect.top) + 'px');
  panel.style.setProperty('--jar-pop-left', Math.round(rect.left) + 'px');
  panel.style.setProperty('--jar-pop-width', Math.round(rect.width) + 'px');
  panel.style.setProperty('--jar-pop-height', Math.round(rect.height) + 'px');
  stage.style.setProperty('--level-w', Math.round(width) + 'px');
  panel.classList.add('is-popping');
}

function endStarJarPop() {
  const panel = $('#star-jar-panel');
  const stage = $('#star-jar-button');
  if (panel) {
    panel.classList.remove('is-popping');
    ['--jar-pop-top', '--jar-pop-left', '--jar-pop-width', '--jar-pop-height']
      .forEach((name) => panel.style.removeProperty(name));
  }
  if (!stage) return;
  stage.style.removeProperty('--level-w');
}

function scissorsArt(side, frame) {
  const index = Math.max(0, Math.min(SCISSORS_FRAMES - 1, frame));
  return 'assets/Flowers/Pruning scissors/Scissors ' + side + ' ' + (index + 1) + '.png';
}

// Both sides of the shears are warmed up before the cut, so the first tap does
// not open on a blank frame.
function preloadScissors() {
  ['Front', 'Back'].forEach((side) => {
    for (let frame = 0; frame < SCISSORS_FRAMES; frame++) {
      const src = scissorsArt(side, frame);
      if (scissorsImages.has(src)) continue;
      const image = new Image();
      image.decoding = 'async';
      image.src = src;
      scissorsImages.set(src, image);
    }
  });
}

function setScissorsFrame(frame) {
  const front = $('#star-jar-scissors-front');
  const back = $('#star-jar-scissors-back');
  if (front) {
    const src = scissorsArt('Front', frame);
    front.hidden = false;
    if (front.getAttribute('src') !== src) front.src = src;
  }
  if (back) {
    const src = scissorsArt('Back', frame);
    back.hidden = false;
    if (back.getAttribute('src') !== src) back.src = src;
  }
}

function hideScissors() {
  const front = $('#star-jar-scissors-front');
  const back = $('#star-jar-scissors-back');
  if (front) front.hidden = true;
  if (back) back.hidden = true;
}

function clearFlowerPruneTimers() {
  flowerPruneTimers.forEach((timer) => clearTimeout(timer));
  flowerPruneTimers = [];
}

// A full bloom is pruned rather than popped: the shears close on the stem a
// frame at a time, the stem gives way, and the plant lifts clear of the soil and
// holds there a moment before the reward card arrives.
function playFlowerPrune(onDone) {
  const stage = $('#star-jar-button');
  const flowerWrap = $('#star-jar-flower');
  if (!stage || !flowerWrap) {
    if (onDone) onDone();
    return;
  }
  clearFlowerPruneTimers();
  flowerPruning = true;
  preloadScissors();
  hideScissors();
  flowerWrap.classList.remove('is-lifting');
  stage.classList.remove('is-snipping');
  let frame = 0;
  const step = () => {
    if (frame >= SCISSORS_FRAMES) {
      hideScissors();
      // The blades have met: the stem shivers where it was cut and the plant
      // lifts out of the pot.
      if (window.GameAudio) GameAudio.play('chop', { volume: 0.8 });
      stage.classList.add('is-snipping');
      flowerWrap.classList.add('is-lifting');
      playStarJarBurst();
      flowerPruneTimers.push(setTimeout(() => {
        flowerPruneTimers = [];
        flowerPruning = false;
        flowerWrap.classList.remove('is-lifting');
        stage.classList.remove('is-snipping');
        if (onDone) onDone();
      }, 950));
      return;
    }
    setScissorsFrame(frame);
    frame += 1;
    flowerPruneTimers.push(setTimeout(step, SCISSORS_FRAME_MS));
  };
  step();
}

function flowerRewardRow(amount, label) {
  const row = document.createElement('li');
  const strong = document.createElement('strong');
  strong.textContent = amount;
  const text = document.createElement('span');
  text.textContent = label;
  row.append(strong, text);
  return row;
}

// The card that ends the prune: the bloom that was grown, what it paid, and one
// button that puts it away and gives the pot back its panel.
function showFlowerReward(flower, rewards) {
  const backdrop = $('#flower-reward-backdrop');
  if (!backdrop || !flower) return;
  const title = $('#flower-reward-title');
  if (title) title.textContent = 'Congrats you grew a ' + flower.name + '!';
  const art = $('#flower-reward-art');
  if (art) drawFlowerTile(art, flower, true);
  const list = $('#flower-reward-bonuses');
  if (list) {
    list.innerHTML = '';
    list.append(flowerRewardRow('+' + rewards.coins + ' coins', 'added to your purse'));
    list.append(flowerRewardRow('+' + rewards.xp + ' XP', 'player experience'));
    if (rewards.energy > 0) list.append(flowerRewardRow('+' + rewards.energy + ' energy', 'to spend today'));
  }
  backdrop.classList.remove('hidden');
  flowerRewardOpen = true;
  const button = $('#flower-reward-add');
  if (button) button.focus();
}

function closeFlowerReward() {
  const backdrop = $('#flower-reward-backdrop');
  if (backdrop) backdrop.classList.add('hidden');
  if (!flowerRewardOpen) return;
  flowerRewardOpen = false;
  endStarJarPop();
  renderStarJar();
  save();
}

function openStarJar() {
  const view = starJarView();
  if (!view || flowerPruning) return;
  if (view.claimed) {
    toast('Already opened for today.');
    return;
  }
  if (!view.full) {
    toast('It\'s still growing. Take your time.');
    return;
  }
  const flower = starJarFlower(view);
  // The pot leaves its panel for the whole of the console's screen, so the
  // shears have room to work.
  beginStarJarPop();
  playFlowerPrune(() => {
    const coins = lifeGoals.claimStarJarReward();
    if (coins == null) {
      endStarJarPop();
      renderStarJar();
      return;
    }
    grantPlayerXP(FLOWER_REWARD_XP);
    const energyBefore = Math.max(0, Number(S.energy) || 0);
    S.energy = Math.min(ENERGY_MAX, energyBefore + FLOWER_REWARD_ENERGY);
    const energyGained = Math.round(S.energy - energyBefore);
    noteFlowerGrown(flower, { quiet: true });
    save();
    renderStarJar();
    updateUI();
    if (window.GameAudio) GameAudio.play('plan', { musical: true, delay: 120 });
    showFlowerReward(flower, { coins, xp: FLOWER_REWARD_XP, energy: energyGained });
  });
}

function applyBalanceCatalog() {
  SHOP_BASE_ITEMS.filter((item) => item.category === 'hobby').forEach((item) => {
    item.energyCost = LIFE_BALANCE.hobbyEnergyCost;
    item.xp = LIFE_BALANCE.hobbySkillXp;
  });
  Object.values(OBJ).forEach((interaction) => {
    (interaction.actions || []).forEach((action) => {
      delete action.amt;
      if (action.skillId) {
        action.cost = LIFE_BALANCE.hobbyEnergyCost;
        action.xp = LIFE_BALANCE.hobbySkillXp;
      }
    });
  });
}

$('#redeemmultiplier').addEventListener('click', redeemMultiplierCoin);
applyBalanceCatalog();

function clampSettingsVolume(value, fallback) {
  const volume = Number(value);
  return Number.isFinite(volume) ? Math.max(0, Math.min(100, Math.round(volume))) : fallback;
}

function getGameSettings() {
  if (!S) {
    return {
      ...DEFAULT_GAME_SETTINGS,
      themeId: DEFAULT_THEME_ID,
      movingBackground: defaultThemeMotion(),
    };
  }
  const settings = S.settings && typeof S.settings === 'object' && !Array.isArray(S.settings) ? S.settings : {};
  settings.soundEffects = clampSettingsVolume(settings.soundEffects, DEFAULT_GAME_SETTINGS.soundEffects);
  settings.soundEnabled = typeof settings.soundEnabled === 'boolean' ? settings.soundEnabled : DEFAULT_GAME_SETTINGS.soundEnabled;
  settings.music = clampSettingsVolume(settings.music, DEFAULT_GAME_SETTINGS.music);
  settings.musicEnabled = typeof settings.musicEnabled === 'boolean' ? settings.musicEnabled : DEFAULT_GAME_SETTINGS.musicEnabled;
  delete settings.musicPlaybackVersion;
  settings.haptics = typeof settings.haptics === 'boolean' ? settings.haptics : DEFAULT_GAME_SETTINGS.haptics;
  normalizeThemeSettings(settings);
  normalizeShellColour(settings);
  S.settings = settings;
  return settings;
}

function normalizeShellColour(settings) {
  const known = SHELL_COLOURS.some((entry) => entry.id === settings.shellColour);
  if (!known) {
    let stored = '';
    try { stored = localStorage.getItem(SHELL_COLOUR_STORAGE_KEY) || ''; } catch (error) {}
    settings.shellColour = SHELL_COLOURS.some((entry) => entry.id === stored) ? stored : DEFAULT_SHELL_COLOUR;
  }
  return settings.shellColour;
}

function soundEffectsOutput(context) {
  if (!settingsAudioBus || settingsAudioBusContext !== context) {
    settingsAudioBusContext = context;
    settingsAudioBus = context.createGain();
    settingsAudioBus.connect(context.destination);
  }
  settingsAudioBus.gain.setTargetAtTime(getGameSettings().soundEffects / 100, context.currentTime, 0.025);
  return settingsAudioBus;
}

function refreshSoundEffectsVolume() {
  if (!settingsAudioBusContext || settingsAudioBusContext.state === 'closed') return;
  if (!settingsAudioBus) {
    soundEffectsOutput(settingsAudioBusContext);
    return;
  }
  settingsAudioBus.gain.setTargetAtTime(getGameSettings().soundEffects / 100,
    settingsAudioBusContext.currentTime, 0.025);
}

function unlockAudioPlayback() {
  if (window.GameAudio) GameAudio.unlock();
}

function initSettings() {
  const energyBox = document.querySelector('.energybox');
  if (!energyBox || document.getElementById('settings-backdrop')) return;

  const settingsButton = document.createElement('button');
  settingsButton.id = 'settings-button';
  settingsButton.className = 'settings-button';
  settingsButton.type = 'button';
  settingsButton.setAttribute('aria-label', 'Settings');
  settingsButton.setAttribute('aria-haspopup', 'dialog');
  settingsButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 2.5h5l.5 2.2 1.3 .6 2.1-1.2 2.2 2.2-1.2 2.1 .6 1.3 2.2 .5v3.6l-2.2 .5-.6 1.3 1.2 2.1-2.2 2.2-2.1-1.2-1.3 .6-.5 2.2h-5L9 19.3l-1.3-.6-2.1 1.2-2.2-2.2 1.2-2.1-.6-1.3-2.2-.5v-3.6l2.2-.5 .6-1.3-1.2-2.1 2.2-2.2 2.1 1.2L9 4.7z"></path><circle cx="12" cy="12" r="3.2"></circle></svg>';
  energyBox.insertBefore(settingsButton, energyBox.firstChild);

  const backdrop = document.createElement('div');
  backdrop.id = 'settings-backdrop';
  backdrop.className = 'hidden';
  backdrop.innerHTML = '<section id="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">' +
    '<div class="settings-header"><h2 id="settings-title">Settings</h2><button id="settings-close" type="button" aria-label="Close settings">X</button></div>' +
    '<div class="settings-controls">' +
      '<label class="settings-toggle" for="settings-sfx-enabled"><span>Sound effects</span><input id="settings-sfx-enabled" type="checkbox" checked></label>' +
      '<label class="settings-slider" for="settings-sfx"><span><span>Sound effects volume</span><output id="settings-sfx-value" for="settings-sfx">70%</output></span><input id="settings-sfx" type="range" min="0" max="100" step="1" value="70"></label>' +
      '<label class="settings-toggle" for="settings-music-enabled"><span>Music</span><input id="settings-music-enabled" type="checkbox" checked></label>' +
      '<label class="settings-slider" for="settings-music"><span><span>Music volume</span><output id="settings-music-value" for="settings-music">30%</output></span><input id="settings-music" type="range" min="0" max="100" step="1" value="30"></label>' +
      '<button id="settings-test-sound" class="settings-test-sound" type="button">Test sound</button>' +
      '<p id="settings-test-sound-status" class="settings-test-sound-status" role="status" aria-live="polite"></p>' +
      '<label class="settings-haptics" for="settings-haptics"><span>Haptic Feedback</span><input id="settings-haptics" type="checkbox" checked></label>' +
      // Edit Body lives here rather than on the Profile screen, which no longer
      // shows a character box of its own.
      '<button id="settings-edit-body" class="settings-edit-body" type="button">Edit Body</button>' +
      '<p id="settings-edit-body-status" class="settings-edit-body-status" role="status" aria-live="polite"></p>' +
      // Daily goals moved here from Profile.
      '<div class="settings-wake">' +
        '<label for="waketime">Wake-up time</label>' +
        '<input id="waketime" type="time" value="06:00">' +
        '<p class="settings-note">Your mood jars reset at your wake-up time. They only fill up, when you use the furniture.</p>' +
      '</div>' +
    '</div>' +
    '<div class="settings-redeem">' +
      '<label for="settings-gift-code">Redeem a code</label>' +
      '<div class="settings-redeem-row">' +
        '<input id="settings-gift-code" maxlength="40" autocomplete="off" autocapitalize="none" placeholder="Gift code">' +
        '<button id="settings-gift-redeem" class="primary" type="button" onclick="if (!this.dataset.wired && window.redeemGameCode) window.redeemGameCode()">Redeem</button>' +
      '</div>' +
      '<p id="settings-gift-message" class="settings-gift-message" role="status" aria-live="polite"></p>' +
      '<div id="active-gift-codes" class="active-gift-codes hidden" aria-live="polite"></div>' +
    '</div>' +
    '<details class="settings-credits"><summary>Audio credits</summary><div id="settings-credits-body" class="settings-credits-body"></div></details>' +
    '<button id="settings-report-bug" class="settings-report-button" type="button">Report Bug</button>' +
    '<form id="settings-bug-report-form" class="settings-bug-report-form hidden" action="https://formspree.io/f/mzeeyeqw" method="POST">' +
      '<label for="settings-bug-report-message">Please let us know what&#39;s wrong</label>' +
      '<input type="hidden" name="_subject" value="My Dream Life bug report">' +
      '<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" class="settings-bug-report-gotcha">' +
      '<textarea id="settings-bug-report-message" name="message" rows="4" maxlength="2000" placeholder="Please let us know what&#39;s wrong" required></textarea>' +
      '<p id="settings-bug-report-status" class="settings-bug-report-status" role="status" aria-live="polite"></p>' +
      '<div class="settings-bug-report-actions"><button id="settings-bug-report-submit" class="primary" type="submit">Submit</button><button id="settings-bug-report-cancel" type="button">Cancel</button></div>' +
    '</form>' +
    '<button id="settings-logout" type="button">Log Out</button>' +
  '</section>';
  document.body.appendChild(backdrop);

  // The backdrop follows the visible viewport, so when iOS raises its keyboard
  // for the gift-code or wake-up field the panel stays above it instead of
  // hiding behind it.
  function fitBackdropToViewport() {
    const viewport = window.visualViewport;
    if (!viewport || backdrop.classList.contains('hidden')) {
      backdrop.style.removeProperty('top');
      backdrop.style.removeProperty('height');
      return;
    }
    backdrop.style.top = Math.round(viewport.offsetTop) + 'px';
    backdrop.style.height = Math.round(viewport.height) + 'px';
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitBackdropToViewport);
    window.visualViewport.addEventListener('scroll', fitBackdropToViewport);
  }

  // Settings can also be opened from the console's middle key, so the panel is
  // wired up here, before the rest of it is built: a failure in one of the
  // optional sections below must never leave the settings button dead.
  const openSettings = () => {
    if (!S) return;
    // A missing element in the controls must not stop the panel appearing.
    try { syncControls(); } catch (error) {}
    backdrop.classList.remove('hidden');
    fitBackdropToViewport();
    const closeButton = $('#settings-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  };
  const closeSettings = () => {
    try { saveSetting(); } catch (error) {}
    backdrop.classList.add('hidden');
    fitBackdropToViewport();
    const gear = document.getElementById('console-gear');
    const target = gear || settingsButton;
    if (target) target.focus({ preventScroll: true });
  };
  window.openGameSettings = openSettings;
  settingsButton.addEventListener('click', () => {
    playMenuButtonSound(settingsButton);
    openSettings();
  });
  const settingsCloseButton = $('#settings-close');
  if (settingsCloseButton) {
    settingsCloseButton.addEventListener('click', () => {
      playMenuButtonSound(settingsCloseButton);
      closeSettings();
    });
  }
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeSettings();
  });

  // Redeem is wired with the rest of the core panel, before the optional
  // sections below are built, so a problem in one of them can never leave the
  // button dead. The button also carries an inline call in its markup, so the
  // code applies even if no listener reaches it.
  const giftCodeInput = $('#settings-gift-code');
  const giftCodeButton = $('#settings-gift-redeem');
  const giftCodeMessage = $('#settings-gift-message');
  function redeemFromSettings() {
    if (!giftCodeInput) return;
    let result;
    try {
      result = applyGiftCode(giftCodeInput.value);
    } catch (error) {
      result = {
        ok: false,
        message: 'The code could not be applied: ' + ((error && error.message) || error),
      };
    }
    if (giftCodeMessage) giftCodeMessage.textContent = result.message;
    if (result.ok) {
      giftCodeInput.value = '';
      if (window.GameAudio) GameAudio.play('confirm');
    } else if (window.GameAudio) {
      GameAudio.play('error');
    }
  }
  window.redeemGameCode = redeemFromSettings;
  if (giftCodeButton) {
    giftCodeButton.dataset.wired = '1';
    giftCodeButton.addEventListener('click', redeemFromSettings);
  }
  if (giftCodeInput) {
    giftCodeInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      redeemFromSettings();
    });
  }

  const sfxInput = $('#settings-sfx');
  const sfxToggle = $('#settings-sfx-enabled');
  const musicInput = $('#settings-music');
  const musicToggle = $('#settings-music-enabled');
  const hapticsInput = $('#settings-haptics');
  buildShellColourPicker($('#collection-shell-picker'));
  const creditsBody = $('#settings-credits-body');
  if (creditsBody && window.GameAudio) creditsBody.innerHTML = GameAudio.creditsHtml();
  if (window.GameAudio && S) GameAudio.applySettings(getGameSettings());
  const bugReportForm = $('#settings-bug-report-form');
  const bugReportMessage = $('#settings-bug-report-message');
  const bugReportStatus = $('#settings-bug-report-status');
  const bugReportSubmit = $('#settings-bug-report-submit');
  const syncControls = () => {
    const settings = getGameSettings();
    sfxToggle.checked = settings.soundEnabled !== false;
    sfxInput.value = String(settings.soundEffects);
    musicToggle.checked = settings.musicEnabled !== false;
    musicInput.value = String(settings.music);
    hapticsInput.checked = settings.haptics;
    syncInterfaceThemeControls();
    syncShellColourControls();
    $('#settings-sfx-value').textContent = settings.soundEffects + '%';
    $('#settings-music-value').textContent = settings.music + '%';
    // The wake-up time and the codes that are switched on are read from the save
    // each time the panel opens, so they always match what the game is doing.
    const wakeInput = $('#waketime');
    if (wakeInput && S) {
      const minutes = wakeMinutes();
      wakeInput.value = String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
    }
    renderActiveGiftCodes();
  };
  const saveSetting = () => { if (S) save(); };
  const updateVolume = (key, input, output) => {
    const settings = getGameSettings();
    settings[key] = clampSettingsVolume(input.value, 0);
    output.textContent = settings[key] + '%';
    if (window.GameAudio && key === 'soundEffects') GameAudio.setSoundVolume(settings[key]);
    if (window.GameAudio && key === 'music') GameAudio.setMusicVolume(settings[key]);
  };
  const testSoundButton = $('#settings-test-sound');
  if (testSoundButton) {
    testSoundButton.addEventListener('click', () => {
      const output = $('#settings-test-sound-status');
      const say = (text) => { if (output) output.textContent = text; };
      if (!window.GameAudio) { say('The audio module did not load.'); return; }
      if (typeof GameAudio.testSound !== 'function') { say('This build has no sound test.'); return; }
      say('Playing…');
      GameAudio.testSound().then(say).catch((error) => say('Sound test failed: ' + error));
    });
  }
  // The sheet opens above Settings, so the player comes back here after pressing
  // Change and the confirmation lands on the line under the button.
  const editBodyButton = $('#settings-edit-body');
  if (editBodyButton) {
    editBodyButton.addEventListener('click', () => {
      const status = $('#settings-edit-body-status');
      if (status) status.textContent = '';
      openEditBody();
    });
  }
  // The wake-up time decides when the daily mood jars reset, and it is set here
  // rather than on the Profile screen.
  const wakeInput = $('#waketime');
  if (wakeInput) {
    wakeInput.addEventListener('change', () => {
      if (!S) return;
      const parts = String(wakeInput.value || '06:00').split(':').map(Number);
      const minutes = (parts[0] || 0) * 60 + (parts[1] || 0);
      S.wakeMinutes = Math.max(0, Math.min(23 * 60 + 59, minutes));
      ensureGoalDay();
      noteGoalMorning();
      save();
      updateUI();
      if (window.GameAudio) GameAudio.play('confirm');
      toast('Wake-up time saved. Daily goals reset then.');
    });
  }
  $('#settings-report-bug').addEventListener('click', () => {
    bugReportForm.classList.remove('hidden');
    bugReportStatus.textContent = '';
    bugReportMessage.focus({ preventScroll: true });
  });
  $('#settings-bug-report-cancel').addEventListener('click', () => {
    bugReportForm.reset();
    bugReportStatus.textContent = '';
    bugReportForm.classList.add('hidden');
  });
  bugReportForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = bugReportMessage.value.trim();
    if (!message) {
      bugReportStatus.textContent = 'Please enter a message before submitting.';
      bugReportMessage.focus({ preventScroll: true });
      return;
    }
    bugReportMessage.value = message;
    bugReportSubmit.disabled = true;
    bugReportForm.setAttribute('aria-busy', 'true');
    bugReportStatus.textContent = 'Sending your report...';
    try {
      const response = await fetch(bugReportForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(bugReportForm),
      });
      let payload = null;
      try { payload = await response.json(); } catch (parseError) { payload = null; }
      if (!response.ok) {
        const detail = payload && Array.isArray(payload.errors) && payload.errors.length
          ? payload.errors.map((item) => item.message).filter(Boolean).join(' ')
          : '';
        throw new Error(detail || ('Formspree returned HTTP ' + response.status));
      }
      bugReportForm.reset();
      bugReportStatus.textContent = 'Thanks — your bug report has been sent.';
    } catch (error) {
      bugReportStatus.textContent = error && error.message && error.message !== 'Failed to fetch'
        ? 'Could not send your report: ' + error.message
        : 'Could not send your report. Check your connection and try again.';
    } finally {
      bugReportForm.removeAttribute('aria-busy');
      bugReportSubmit.disabled = false;
    }
  });
  sfxInput.addEventListener('input', () => updateVolume('soundEffects', sfxInput, $('#settings-sfx-value')));
  sfxInput.addEventListener('change', () => { saveSetting(); if (window.GameAudio) GameAudio.play('click', { volume: 0.45 }); });
  musicInput.addEventListener('input', () => updateVolume('music', musicInput, $('#settings-music-value')));
  musicInput.addEventListener('change', saveSetting);
  sfxToggle.addEventListener('change', () => {
    getGameSettings().soundEnabled = sfxToggle.checked;
    if (window.GameAudio) GameAudio.setSoundEnabled(sfxToggle.checked);
    saveSetting();
  });
  musicToggle.addEventListener('change', () => {
    getGameSettings().musicEnabled = musicToggle.checked;
    if (window.GameAudio) GameAudio.setMusicEnabled(musicToggle.checked);
    saveSetting();
  });
  hapticsInput.addEventListener('change', () => {
    getGameSettings().haptics = hapticsInput.checked;
    saveSetting();
  });
  $('#settings-logout').addEventListener('click', () => {
    if (S) {
      rememberInterfaceTheme();
      save();
    }
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    S = null;
    isPreviewSession = false;
    if (window.GameAudio) GameAudio.setActive(false);
    backdrop.classList.add('hidden');
    $('#work-payout-backdrop').classList.add('hidden');
    $('#creation-showcase').classList.add('hidden');
    $('#popupback').classList.add('hidden');
    $('#app').classList.add('hidden');
    $('#auth').classList.remove('hidden');
    document.body.classList.remove('app-live');
    applyInterfaceTheme();
    $('#li-pass').value = '';
    switchTab(true);
    $('#li-user').focus({ preventScroll: true });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const wallpaperReveal = document.getElementById('wallpaper-reveal');
    if (wallpaperReveal && !wallpaperReveal.classList.contains('hidden')) {
      dismissWallpaperReveal();
      return;
    }
    // The Edit Body sheet sits above Settings, so it takes the Escape first.
    const editBodyBackdrop = $('#editbody-backdrop');
    if (editBodyBackdrop && !editBodyBackdrop.classList.contains('hidden')) {
      cancelEditBody();
      return;
    }
    if (!backdrop.classList.contains('hidden')) closeSettings();
  });
  document.addEventListener('pointerdown', unlockAudioPlayback);
  document.addEventListener('keydown', unlockAudioPlayback);
  document.addEventListener('pointerdown', (event) => {
    if (!S || !(event.target instanceof Element)) return;
    const control = event.target.closest('button, input[type="checkbox"], .settings-haptics');
    if (!control || !getGameSettings().haptics || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(12); } catch (error) {}
  });
  syncControls();
}

initSettings();
