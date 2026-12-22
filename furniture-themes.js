/* ============================================================
   furniture-themes.js — furniture sets for the wall and floor themes
   ------------------------------------------------------------
   Each folder in assets/Furniture holds one themed set: a numbered
   pair `NN_<name>_front.png` / `NN_<name>_back.png` for a piece
   that stands on the floor, and a single `NN_<name>.png` for one
   that hangs on the wall.

   FURNITURE_THEMES lists every piece as one row. The pictures are
   registered below as their own front/back crops, and game.js turns
   the rows into furniture shop items.
   ============================================================ */
'use strict';

// What using a piece does. Shared here so every row below names the
// same mood or hobby rather than repeating the object.
const THEME_USE = {
  decor: { kind: 'decor' },
  nap: { kind: 'mood', label: 'Take a nap', need: 'comfort' },
  sit: { kind: 'mood', label: 'Sit a while', need: 'social' },
  lounge: { kind: 'mood', label: 'Stretch out', need: 'comfort' },
  meal: { kind: 'mood', label: 'Share a meal', need: 'social' },
  cup: { kind: 'mood', label: 'Set down a cup', need: 'social' },
  wash: { kind: 'mood', label: 'Wash up', need: 'hygiene' },
  makeup: { kind: 'mood', label: 'Do your makeup', need: 'hygiene' },
  dressup: { kind: 'dressup' },
  treat: { kind: 'mood', label: 'Grab a treat', need: 'fun' },
  cook: { kind: 'skill', label: 'Cook a meal', skillId: 'cooking', skillName: 'Cooking' },
  paint: { kind: 'skill', label: 'Paint a picture', skillId: 'painting', skillName: 'Painting' },
  music: { kind: 'skill', label: 'Practice a tune', skillId: 'musicality', skillName: 'Musicality' },
  watch: { kind: 'mood', label: 'Watch a show', need: 'fun' },
  read: { kind: 'mood', label: 'Read for fun', need: 'fun' },
};

function themeSet(themeId, folder, rows) {
  return rows.map((row) => {
    const item = {
      id: themeId + '-' + row.key,
      theme: themeId,
      folder,
      name: row.name,
      icon: row.icon,
      price: row.price,
      file: row.file,
      back: !!row.back,
      desc: row.desc,
      interaction: row.use,
    };
    if (row.grid) item.grid = row.grid;
    if (row.wall) item.wall = row.wall;
    return item;
  });
}

const FURNITURE_THEMES = [
  ...themeSet('2010s', '2010s Theme', [
    { key: 'bed', name: '2010s Bed', icon: '▰', price: 520, file: '01_2010s_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A sleek 2010s bed with a padded headboard and clean linen.' },
    { key: 'bedside-table', name: '2010s Bedside Table', icon: '▤', price: 140, file: '02_2010s_bedside_table', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A compact bedside table with a single drawer and lamp space.' },
    { key: 'wardrobe', name: '2010s Wardrobe', icon: '▤', price: 380, file: '03_2010s_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A wide 2010s wardrobe with mirrored sliding doors.' },
    { key: 'vanity-desk', name: '2010s Vanity Desk', icon: '▣', price: 300, file: '04_2010s_vanity_desk', back: true, grid: [2, 1], use: THEME_USE.makeup, desc: 'A clean-lined vanity desk with a bright round mirror.' },
    { key: 'vanity-stool', name: '2010s Vanity Stool', icon: '▰', price: 95, file: '05_2010s_vanity_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A softly padded stool for the vanity.' },
    { key: 'fridge', name: '2010s Fridge', icon: '▤', price: 280, file: '06_2010s_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A tall silver fridge with a tidy water dispenser.' },
    { key: 'oven', name: '2010s Oven', icon: '♨', price: 240, file: '07_2010s_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A modern oven with a sleek glass door.' },
    { key: 'kitchen-sink-counter', name: '2010s Kitchen Sink Counter', icon: '▤', price: 280, file: '08_2010s_kitchen_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A long kitchen counter with a deep sink and drying rack.' },
    { key: 'dining-table', name: '2010s Dining Table', icon: '▤', price: 260, file: '09_2010s_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A smooth dining table with slim legs and room for four.' },
    { key: 'dining-chair', name: '2010s Dining Chair', icon: '▰', price: 95, file: '10_2010s_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A simple moulded dining chair with a cushioned seat.' },
    { key: 'photo-grid', name: '2010s Photo Grid', icon: '▣', price: 180, file: '11_2010s_photo_grid', wall: [2, 1], use: THEME_USE.decor, desc: 'A grid of little photos for a blank wall.' },
    { key: 'macrame-hanging', name: '2010s Macrame Hanging', icon: '▣', price: 170, file: '12_2010s_macrame_hanging', wall: [1, 2], use: THEME_USE.decor, desc: 'A knotted macrame hanging with soft fringe.' },
    { key: 'hexagon-shelves', name: '2010s Hexagon Shelves', icon: '▤', price: 170, file: '13_2010s_hexagon_shelves', wall: [2, 2], use: THEME_USE.decor, desc: 'A honeycomb of hexagon shelves for small treasures.' },
  ]),
  ...themeSet('2k', '2K theme', [
    { key: 'bed', name: 'Y2K Bed', icon: '▰', price: 520, file: '01_y2k_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A glossy Y2K bed with a silver frame and bright cushions.' },
    { key: 'bedside-table', name: 'Y2K Bedside Table', icon: '▤', price: 140, file: '02_y2k_bedside_table', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A shiny Y2K bedside table with a curved top.' },
    { key: 'wardrobe', name: 'Y2K Wardrobe', icon: '▤', price: 380, file: '03_y2k_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A glossy Y2K wardrobe with rounded edges and mirrored doors.' },
    { key: 'vanity-table', name: 'Y2K Vanity Table', icon: '▣', price: 300, file: '04_y2k_vanity_table', back: true, grid: [2, 1], use: THEME_USE.makeup, desc: 'A Y2K vanity table with a butterfly mirror and bright bulbs.' },
    { key: 'vanity-stool', name: 'Y2K Vanity Stool', icon: '▰', price: 95, file: '05_y2k_vanity_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A glossy stool with a cushioned pink seat.' },
    { key: 'fridge', name: 'Y2K Fridge', icon: '▤', price: 280, file: '06_y2k_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A retro Y2K fridge with a shiny curved door.' },
    { key: 'oven', name: 'Y2K Oven', icon: '♨', price: 240, file: '07_y2k_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A Y2K oven with a glossy front and bright knobs.' },
    { key: 'kitchen-sink-counter', name: 'Y2K Kitchen Sink Counter', icon: '▤', price: 280, file: '08_y2k_kitchen_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A glossy kitchen counter with a deep sink and chrome tap.' },
    { key: 'dining-table', name: 'Y2K Dining Table', icon: '▤', price: 260, file: '09_y2k_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A shiny dining table with a glass top and silver legs.' },
    { key: 'dining-chair', name: 'Y2K Dining Chair', icon: '▰', price: 95, file: '10_y2k_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A bright Y2K chair with a curved back and glossy finish.' },
    { key: 'butterfly-wall-art', name: 'Y2K Butterfly Wall Art', icon: '▣', price: 180, file: '11_y2k_butterfly_wall_art', wall: [2, 2], use: THEME_USE.decor, desc: 'A shimmering butterfly picture for the wall.' },
    { key: 'flower-wall-mirror', name: 'Y2K Flower Wall Mirror', icon: '▣', price: 190, file: '12_y2k_flower_wall_mirror', wall: [1, 2], use: THEME_USE.decor, desc: 'A flower-shaped mirror with a glossy frame.' },
    { key: 'wall-shelf', name: 'Y2K Wall Shelf', icon: '▤', price: 160, file: '13_y2k_wall_shelf', wall: [2, 1], use: THEME_USE.decor, desc: 'A curved wall shelf with room for little finds.' },
  ]),
  ...themeSet('70s', '70s Theme', [
    { key: 'bed', name: '70s Bed', icon: '▰', price: 500, file: '01_70s_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A warm 70s bed with a wooden headboard and patterned quilt.' },
    { key: 'bedside-table', name: '70s Bedside Table', icon: '▤', price: 140, file: '02_70s_bedside_table', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A low wooden bedside table with a round lamp.' },
    { key: 'wardrobe', name: '70s Wardrobe', icon: '▤', price: 380, file: '03_70s_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A warm teak wardrobe with woven panels.' },
    { key: 'loveseat', name: '70s Loveseat', icon: '▰', price: 340, file: '04_70s_loveseat', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A two-seat 70s loveseat in earthy orange and brown.' },
    { key: 'record-console', name: '70s Record Console', icon: '▣', price: 260, file: '05_70s_record_console', back: true, grid: [2, 1], use: THEME_USE.music, desc: 'A low record console with a player and woven speaker front.' },
    { key: 'fridge', name: '70s Fridge', icon: '▤', price: 280, file: '06_70s_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A warm 70s fridge in harvest gold.' },
    { key: 'oven', name: '70s Oven', icon: '♨', price: 240, file: '07_70s_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A retro 70s oven with big round dials.' },
    { key: 'kitchen-sink-counter', name: '70s Kitchen Sink Counter', icon: '▤', price: 280, file: '08_70s_kitchen_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A warm kitchen counter with a deep sink and tiled back.' },
    { key: 'dining-table', name: '70s Dining Table', icon: '▤', price: 260, file: '09_70s_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A wooden dining table with a patterned top.' },
    { key: 'dining-chair', name: '70s Dining Chair', icon: '▰', price: 95, file: '10_70s_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A curved wooden dining chair in warm 70s tones.' },
  ]),
  ...themeSet('80s', '80s Theme', [
    { key: 'memphis-bed', name: '80s Memphis Bed', icon: '▰', price: 520, file: '01_80s_memphis_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A bold Memphis bed with geometric shapes and bright colours.' },
    { key: 'bedside-table', name: '80s Bedside Table', icon: '▤', price: 140, file: '02_80s_bedside_table', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A playful bedside table with a geometric pattern.' },
    { key: 'geometric-wardrobe', name: '80s Geometric Wardrobe', icon: '▤', price: 380, file: '03_80s_geometric_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A bright wardrobe decorated with bold 80s shapes.' },
    { key: 'pastel-shell-sofa', name: '80s Pastel Shell Sofa', icon: '▰', price: 400, file: '04_80s_pastel_shell_sofa', back: true, grid: [3, 1], use: THEME_USE.sit, desc: 'A pastel shell sofa with a curved back and glossy arms.' },
    { key: 'crt-tv-boombox-stand', name: '80s CRT TV Boombox Stand', icon: '▣', price: 260, file: '05_80s_crt_tv_boombox_stand', back: true, grid: [2, 1], use: THEME_USE.watch, desc: 'A stand with a chunky CRT television and a boombox.' },
    { key: 'pastel-fridge', name: '80s Pastel Fridge', icon: '▤', price: 280, file: '06_80s_pastel_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A pastel fridge with rounded corners and bright trim.' },
    { key: 'pastel-oven', name: '80s Pastel Oven', icon: '♨', price: 240, file: '07_80s_pastel_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A pastel oven with a bold dial and geometric door.' },
    { key: 'kitchen-sink-counter', name: '80s Kitchen Sink Counter', icon: '▤', price: 280, file: '08_80s_kitchen_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A bright kitchen counter with a deep sink and neon accents.' },
    { key: 'pastel-dining-table', name: '80s Pastel Dining Table', icon: '▤', price: 260, file: '09_80s_pastel_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A pastel dining table with a geometric top and bold legs.' },
    { key: 'tubular-dining-chair', name: '80s Tubular Dining Chair', icon: '▰', price: 95, file: '10_80s_tubular_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A tubular metal chair with a brightly coloured seat.' },
    { key: 'palm-sunset-wall-art', name: '80s Palm Sunset Wall Art', icon: '▣', price: 180, file: '11_80s_palm_sunset_wall_art', wall: [2, 2], use: THEME_USE.decor, desc: 'A vivid 80s sunset with palms for the wall.' },
    { key: 'memphis-wall-clock', name: '80s Memphis Wall Clock', icon: '▣', price: 150, file: '12_80s_memphis_wall_clock', wall: [1, 1], use: THEME_USE.decor, desc: 'A colourful geometric clock for the wall.' },
    { key: 'vinyl-cassette-wall-shelf', name: '80s Vinyl Cassette Wall Shelf', icon: '▤', price: 160, file: '13_80s_vinyl_cassette_wall_shelf', wall: [2, 1], use: THEME_USE.decor, desc: 'A wall shelf shaped like a cassette with room for records.' },
  ]),
  ...themeSet('90s', '90s Theme', [
    { key: 'bed', name: '90s Bed', icon: '▰', price: 520, file: '01_90s_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A colourful 90s bed with a soft quilt and bright cushions.' },
    { key: 'bedside-table', name: '90s Bedside Table', icon: '▤', price: 140, file: '02_90s_bedside_table', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A playful bedside table with bright drawer pulls.' },
    { key: 'wardrobe', name: '90s Wardrobe', icon: '▤', price: 380, file: '03_90s_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A roomy 90s wardrobe with bright panels and stickers.' },
    { key: 'inflatable-sofa', name: '90s Inflatable Sofa', icon: '▰', price: 400, file: '04_90s_inflatable_sofa', back: true, grid: [3, 1], use: THEME_USE.sit, desc: 'A shiny inflatable sofa in bright 90s colours.' },
    { key: 'tv-console', name: '90s TV Console', icon: '▣', price: 260, file: '05_90s_tv_console', back: true, grid: [2, 1], use: THEME_USE.watch, desc: 'A chunky TV console with a bright television on top.' },
    { key: 'fridge', name: '90s Fridge', icon: '▤', price: 280, file: '06_90s_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A bright 90s fridge covered in colourful magnets.' },
    { key: 'oven', name: '90s Oven', icon: '♨', price: 240, file: '07_90s_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A colourful 90s oven with bold controls.' },
    { key: 'kitchen-sink-counter', name: '90s Kitchen Sink Counter', icon: '▤', price: 280, file: '08_90s_kitchen_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A bright kitchen counter with a deep sink and splashy tiles.' },
    { key: 'dining-table', name: '90s Dining Table', icon: '▤', price: 260, file: '09_90s_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A bright dining table with a patterned top.' },
    { key: 'dining-chair', name: '90s Dining Chair', icon: '▰', price: 95, file: '10_90s_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A colourful dining chair with a curved back.' },
    { key: 'star-moon-poster', name: '90s Star Moon Poster', icon: '▣', price: 160, file: '11_90s_star_moon_poster', wall: [2, 2], use: THEME_USE.decor, desc: 'A starry moon poster in bright 90s colours.' },
    { key: 'cd-wall-shelf', name: '90s CD Wall Shelf', icon: '▤', price: 150, file: '12_90s_cd_wall_shelf', wall: [2, 1], use: THEME_USE.decor, desc: 'A wall shelf for favourite CDs and small keepsakes.' },
    { key: 'heart-wall-mirror', name: '90s Heart Wall Mirror', icon: '▣', price: 190, file: '13_90s_heart_wall_mirror', wall: [1, 2], use: THEME_USE.decor, desc: 'A little heart mirror with a bright frame.' },
  ]),
  ...themeSet('african', 'African Home', [
    { key: 'daybed', name: 'African Daybed', icon: '▰', price: 360, file: '01_african_daybed', back: true, grid: [3, 1], use: THEME_USE.lounge, desc: 'A low woven daybed with warm earth-toned cushions.' },
    { key: 'carved-stool', name: 'African Carved Stool', icon: '▰', price: 110, file: '02_african_carved_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A hand-carved wooden stool with a patterned top.' },
    { key: 'coffee-table', name: 'African Coffee Table', icon: '▤', price: 180, file: '03_african_coffee_table', back: true, grid: [2, 1], use: THEME_USE.cup, desc: 'A low coffee table with carved legs and a woven runner.' },
    { key: 'djembe-drum', name: 'African Djembe Drum', icon: '♫', price: 200, file: '04_african_djembe_drum', back: true, grid: [1, 1], use: THEME_USE.music, desc: 'A tall hand drum with a warm wooden sound.' },
    { key: 'woven-basket-set', name: 'African Woven Basket Set', icon: '▤', price: 170, file: '05_african_woven_basket_set', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A set of woven baskets in warm natural tones.' },
    { key: 'terracotta-planter', name: 'African Terracotta Planter', icon: '✿', price: 140, file: '06_african_terracotta_planter', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A terracotta pot with a leafy plant.' },
    { key: 'sideboard-cabinet', name: 'African Sideboard Cabinet', icon: '▤', price: 300, file: '07_african_sideboard_cabinet', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A carved sideboard with woven doors and warm wood.' },
    { key: 'accent-armchair', name: 'African Accent Armchair', icon: '▰', price: 220, file: '08_african_accent_armchair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A carved armchair with a patterned cushion.' },
    { key: 'floor-pouf', name: 'African Floor Pouf', icon: '▰', price: 130, file: '09_african_floor_pouf', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A soft woven floor pouf in warm earthy colours.' },
    { key: 'woven-floor-lamp', name: 'African Woven Floor Lamp', icon: '✦', price: 150, file: '10_african_woven_floor_lamp', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A tall woven lamp that throws a warm glow.' },
    { key: 'woven-wall-baskets', name: 'African Woven Wall Baskets', icon: '▤', price: 170, file: '11_african_woven_wall_baskets', wall: [2, 2], use: THEME_USE.decor, desc: 'A cluster of woven baskets for the wall.' },
    { key: 'mudcloth-tapestry', name: 'African Mudcloth Tapestry', icon: '▣', price: 200, file: '12_african_mudcloth_tapestry', wall: [2, 2], use: THEME_USE.decor, desc: 'A patterned mudcloth tapestry in warm earthy tones.' },
    { key: 'beaded-wall-mirror', name: 'African Beaded Wall Mirror', icon: '▣', price: 190, file: '13_african_beaded_wall_mirror', wall: [1, 2], use: THEME_USE.decor, desc: 'A wall mirror framed with bright beads.' },
  ]),
  ...themeSet('art-studio', 'Art Studio', [
    { key: 'wooden-easel', name: 'Wooden Easel', icon: '✎', price: 250, file: '01_wooden_easel', back: true, grid: [1, 2], use: THEME_USE.paint, desc: 'A sturdy wooden easel with a canvas waiting for its first stroke.' },
    { key: 'art-supply-cart', name: 'Art Supply Cart', icon: '▤', price: 260, file: '02_art_supply_cart', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A rolling cart of brushes, paints and clean jars.' },
    { key: 'artist-stool', name: 'Artist Stool', icon: '▰', price: 100, file: '03_artist_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A tall artist stool with a paint-splattered seat.' },
    { key: 'paint-table', name: 'Paint Table', icon: '▤', price: 240, file: '04_paint_table', back: true, grid: [2, 2], use: THEME_USE.paint, desc: 'A broad paint table with paper, palettes and brushes.' },
    { key: 'canvas-rack', name: 'Canvas Rack', icon: '▤', price: 220, file: '05_canvas_rack', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A rack of blank canvases in every size.' },
    { key: 'sculpture-pedestal', name: 'Sculpture Pedestal', icon: '▤', price: 170, file: '06_sculpture_pedestal', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A plain pedestal ready for a finished sculpture.' },
    { key: 'storage-flat-file', name: 'Storage Flat File', icon: '▤', price: 240, file: '07_storage_flat_file', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A flat file of drawings and prints.' },
    { key: 'ceramic-kiln-table', name: 'Ceramic Kiln Table', icon: '♨', price: 280, file: '08_ceramic_kiln_table', back: true, grid: [2, 2], use: THEME_USE.decor, desc: 'A working table with a small ceramic kiln built in.' },
    { key: 'bouquet-still-life-table', name: 'Bouquet Still Life Table', icon: '✿', price: 220, file: '09_bouquet_still_life_table', back: true, grid: [2, 2], use: THEME_USE.decor, desc: 'A side table set with a bowl of flowers and a sketchbook.' },
    { key: 'floor-plant-pot', name: 'Floor Plant Pot', icon: '✿', price: 120, file: '10_floor_plant_pot', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A leafy floor plant in a well-loved pot.' },
    { key: 'framed-gallery-trio', name: 'Framed Gallery Trio', icon: '▣', price: 210, file: '11_framed_gallery_trio', wall: [2, 2], use: THEME_USE.decor, desc: 'Three framed gallery prints hung as a set.' },
    { key: 'pegboard-supply-rack', name: 'Pegboard Supply Rack', icon: '▤', price: 180, file: '12_pegboard_supply_rack', wall: [2, 2], use: THEME_USE.decor, desc: 'A pegboard rack of tools and supplies for the studio.' },
    { key: 'pastel-swatch-chart', name: 'Pastel Swatch Chart', icon: '▣', price: 160, file: '13_pastel_swatch_chart', wall: [2, 2], use: THEME_USE.decor, desc: 'A chart of pastel swatches pinned up for inspiration.' },
  ]),
  ...themeSet('ballroom', 'Ballroom', [
    { key: 'grand-piano', name: 'Ballroom Grand Piano', icon: '♫', price: 600, file: '01_ballroom_grand_piano', back: true, grid: [3, 2], use: THEME_USE.music, desc: 'A grand piano with an open lid and polished keys.' },
    { key: 'piano-bench', name: 'Piano Bench', icon: '▰', price: 120, file: '02_ballroom_piano_bench', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A padded bench for the piano.' },
    { key: 'velvet-settee', name: 'Velvet Settee', icon: '▰', price: 400, file: '03_ballroom_velvet_settee', back: true, grid: [3, 1], use: THEME_USE.sit, desc: 'A plush velvet settee with a carved frame.' },
    { key: 'banquet-table', name: 'Banquet Table', icon: '▤', price: 320, file: '04_ballroom_banquet_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A long banquet table laid for a grand evening.' },
    { key: 'banquet-chair', name: 'Banquet Chair', icon: '▰', price: 110, file: '05_ballroom_banquet_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A gilded chair with a plush velvet seat.' },
    { key: 'fountain-table', name: 'Fountain Table', icon: '◉', price: 300, file: '06_ballroom_fountain_table', back: true, grid: [2, 2], use: THEME_USE.decor, desc: 'A stone fountain table with soft falling water.' },
    { key: 'harp', name: 'Ballroom Harp', icon: '♫', price: 380, file: '07_ballroom_harp', back: true, grid: [2, 2], use: THEME_USE.music, desc: 'A tall golden harp with delicate strings.' },
    { key: 'floral-column', name: 'Floral Column', icon: '✿', price: 240, file: '08_ballroom_floral_column', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A white column wrapped in climbing flowers.' },
    { key: 'stanchion-rope', name: 'Ballroom Stanchion Rope', icon: '▤', price: 150, file: '09_ballroom_stanchion_rope', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A velvet rope between two golden posts.' },
    { key: 'dessert-cart', name: 'Ballroom Dessert Cart', icon: '♨', price: 260, file: '10_ballroom_dessert_cart', back: true, grid: [2, 1], use: THEME_USE.treat, desc: 'A gilded cart of little cakes and sweets.' },
    { key: 'wall-sconce', name: 'Ballroom Wall Sconce', icon: '✦', price: 150, file: '11_ballroom_wall_sconce', wall: [1, 1], use: THEME_USE.decor, desc: 'A glowing sconce with a crystal drop.' },
    { key: 'oval-mirror', name: 'Ballroom Oval Mirror', icon: '▣', price: 190, file: '12_ballroom_oval_mirror', wall: [1, 2], use: THEME_USE.decor, desc: 'An oval mirror in a gilded frame.' },
    { key: 'velvet-curtains', name: 'Ballroom Velvet Curtains', icon: '▣', price: 200, file: '13_ballroom_velvet_curtains', wall: [2, 2], use: THEME_USE.decor, desc: 'Heavy velvet curtains tied back with gold tassels.' },
  ]),
  ...themeSet('botanic', 'Botanic', [
    { key: 'bed', name: 'Botanical Bed', icon: '▰', price: 520, file: '01_botanical_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A soft bed under a canopy of pressed leaves.' },
    { key: 'fridge', name: 'Botanical Fridge', icon: '▤', price: 280, file: '02_botanical_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A leafy green fridge with a fresh finish.' },
    { key: 'oven', name: 'Botanical Oven', icon: '♨', price: 240, file: '03_botanical_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A garden-green oven with leafy details.' },
    { key: 'sink-counter', name: 'Botanical Sink Counter', icon: '▤', price: 280, file: '04_botanical_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A pale counter with a deep sink and trailing plants.' },
    { key: 'wardrobe', name: 'Botanical Wardrobe', icon: '▤', price: 380, file: '05_botanical_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A tall wardrobe wrapped in botanical prints.' },
    { key: 'nightstand-lamp', name: 'Botanical Nightstand Lamp', icon: '✦', price: 140, file: '06_botanical_nightstand_lamp', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little lamp with a leaf-shaped shade.' },
    { key: 'dining-table', name: 'Botanical Dining Table', icon: '▤', price: 260, file: '07_botanical_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A natural wood table with a runner of leaves.' },
    { key: 'dining-chair', name: 'Botanical Dining Chair', icon: '▰', price: 95, file: '08_botanical_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A leafy green chair with a woven seat.' },
    { key: 'loveseat-sofa', name: 'Botanical Loveseat Sofa', icon: '▰', price: 360, file: '09_botanical_loveseat_sofa', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A botanical loveseat with fern-print cushions.' },
    { key: 'bookshelf', name: 'Botanical Bookshelf', icon: '▤', price: 300, file: '10_botanical_bookshelf', back: true, grid: [2, 1], use: THEME_USE.read, desc: 'A wooden bookshelf with trailing plants between the stories.' },
    { key: 'framed-fern-print', name: 'Framed Fern Print', icon: '▣', price: 180, file: '11_botanical_framed_fern_print', wall: [2, 2], use: THEME_USE.decor, desc: 'A framed fern print in soft botanical greens.' },
    { key: 'hanging-herb-shelf', name: 'Hanging Herb Shelf', icon: '▤', price: 160, file: '12_botanical_hanging_herb_shelf', wall: [2, 1], use: THEME_USE.decor, desc: 'A wall shelf of little herb pots.' },
    { key: 'macrame-plant-hanger', name: 'Macrame Plant Hanger', icon: '✿', price: 160, file: '13_botanical_macrame_plant_hanger', wall: [1, 2], use: THEME_USE.decor, desc: 'A knotted hanger holding a trailing plant.' },
  ]),
  ...themeSet('butterfly', 'Butterfly Room', [
    { key: 'bed', name: 'Butterfly Bed', icon: '▰', price: 520, file: '01_butterfly_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A dreamy bed with butterfly-print bedding.' },
    { key: 'bedside-table', name: 'Butterfly Bedside Table', icon: '▤', price: 140, file: '02_butterfly_bedside_table', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little bedside table with a butterfly knob.' },
    { key: 'wardrobe', name: 'Butterfly Wardrobe', icon: '▤', price: 380, file: '03_butterfly_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A soft wardrobe with butterfly-wing doors.' },
    { key: 'vanity-table', name: 'Butterfly Vanity Table', icon: '▣', price: 300, file: '04_butterfly_vanity_table', back: true, grid: [2, 1], use: THEME_USE.makeup, desc: 'A vanity table with a butterfly-shaped mirror.' },
    { key: 'vanity-stool', name: 'Butterfly Vanity Stool', icon: '▰', price: 95, file: '05_butterfly_vanity_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A cushioned stool with a wing-shaped back.' },
    { key: 'fridge', name: 'Butterfly Fridge', icon: '▤', price: 280, file: '06_butterfly_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A pastel fridge decorated with butterflies.' },
    { key: 'oven', name: 'Butterfly Oven', icon: '♨', price: 240, file: '07_butterfly_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A soft oven with butterfly details.' },
    { key: 'kitchen-sink-counter', name: 'Butterfly Kitchen Sink Counter', icon: '▤', price: 280, file: '08_butterfly_kitchen_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A pastel counter with a deep sink and butterfly tiles.' },
    { key: 'dining-table', name: 'Butterfly Dining Table', icon: '▤', price: 260, file: '09_butterfly_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A soft dining table with a butterfly centrepiece.' },
    { key: 'dining-chair', name: 'Butterfly Dining Chair', icon: '▰', price: 95, file: '10_butterfly_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A light chair with a butterfly-patterned seat.' },
    { key: 'wing-mirror', name: 'Butterfly Wing Mirror', icon: '▣', price: 190, file: '11_butterfly_wing_mirror', wall: [1, 2], use: THEME_USE.decor, desc: 'A mirror framed with butterfly wings.' },
    { key: 'garland', name: 'Butterfly Garland', icon: '▣', price: 150, file: '12_butterfly_garland', wall: [2, 1], use: THEME_USE.decor, desc: 'A paper garland of butterflies for the wall.' },
    { key: 'shadowbox', name: 'Butterfly Shadowbox', icon: '▣', price: 180, file: '13_butterfly_shadowbox', wall: [1, 2], use: THEME_USE.decor, desc: 'A framed shadowbox of pinned butterflies.' },
  ]),
  ...themeSet('sky-gingham', 'Sky Gingham', [
    { key: 'bed', name: 'Sky Gingham Bed', icon: '▰', price: 520, file: '01_gingham_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A soft gingham bed in pale sky blue.' },
    { key: 'fridge', name: 'Sky Gingham Fridge', icon: '▤', price: 280, file: '02_sky_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A blue gingham fridge with a fresh country finish.' },
    { key: 'oven', name: 'Sky Gingham Oven', icon: '♨', price: 240, file: '03_sky_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A pale oven with a gingham-patterned door.' },
    { key: 'sink-counter', name: 'Sky Gingham Sink Counter', icon: '▤', price: 280, file: '04_sky_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A blue gingham counter with a deep sink.' },
    { key: 'wardrobe', name: 'Sky Gingham Wardrobe', icon: '▤', price: 380, file: '05_sky_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A tall wardrobe with blue gingham doors.' },
    { key: 'nightstand-lamp', name: 'Sky Gingham Nightstand Lamp', icon: '✦', price: 140, file: '06_sky_nightstand_lamp', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little lamp with a blue gingham shade.' },
    { key: 'dining-table', name: 'Sky Gingham Dining Table', icon: '▤', price: 260, file: '07_gingham_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A fresh dining table with a blue gingham runner.' },
    { key: 'dining-chair', name: 'Sky Gingham Dining Chair', icon: '▰', price: 95, file: '08_gingham_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A cozy chair with a blue gingham cushion.' },
    { key: 'loveseat-sofa', name: 'Sky Gingham Loveseat Sofa', icon: '▰', price: 360, file: '09_gingham_loveseat_sofa', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A soft loveseat in pale blue gingham.' },
    { key: 'bookshelf', name: 'Sky Gingham Bookshelf', icon: '▤', price: 300, file: '10_sky_bookshelf', back: true, grid: [2, 1], use: THEME_USE.read, desc: 'A white bookshelf with a blue gingham back.' },
    { key: 'framed-gingham-bow-print', name: 'Framed Gingham Bow Print', icon: '▣', price: 180, file: '11_framed_gingham_bow_print', wall: [2, 2], use: THEME_USE.decor, desc: 'A framed bow print in soft sky gingham.' },
    { key: 'plate-mug-wall-rack', name: 'Sky Gingham Plate and Mug Wall Rack', icon: '▤', price: 160, file: '12_sky_plate_mug_wall_rack', wall: [2, 1], use: THEME_USE.decor, desc: 'A wall rack of blue gingham plates and mugs.' },
    { key: 'wall-sconce', name: 'Sky Gingham Wall Sconce', icon: '✦', price: 150, file: '13_sky_gingham_wall_sconce', wall: [1, 1], use: THEME_USE.decor, desc: 'A little sconce with a sky-blue gingham shade.' },
  ]),
  ...themeSet('castle-bedroom', 'Castle Bedroom', [
    { key: 'royal-canopy-bed', name: 'Royal Canopy Bed', icon: '▰', price: 540, file: '01_royal_canopy_bed_2x2', back: true, grid: [2, 2], use: THEME_USE.nap, desc: 'A royal canopy bed with velvet drapes and gilded posts.' },
    { key: 'gothic-wardrobe', name: 'Gothic Wardrobe', icon: '▤', price: 380, file: '02_gothic_wardrobe_2x1', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A tall gothic wardrobe with carved arches.' },
    { key: 'royal-vanity', name: 'Royal Vanity', icon: '▣', price: 320, file: '03_royal_vanity_2x1', back: true, grid: [2, 1], use: THEME_USE.makeup, desc: 'A royal vanity with a golden mirror and velvet stool.' },
    { key: 'royal-tufted-chair', name: 'Royal Tufted Chair', icon: '▰', price: 220, file: '04_royal_tufted_chair_1x1', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A tufted velvet throne chair with gilded feet.' },
    { key: 'gothic-nightstand', name: 'Gothic Nightstand', icon: '▤', price: 140, file: '05_gothic_nightstand_1x1', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little gothic nightstand with carved drawers.' },
    { key: 'standing-candelabra', name: 'Standing Candelabra', icon: '✦', price: 130, file: '06_standing_candelabra_1x1', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A tall golden candelabra ready to be lit.' },
    { key: 'royal-wall-tapestry', name: 'Royal Wall Tapestry', icon: '▣', price: 180, file: '07_royal_wall_tapestry_1x2', wall: [1, 2], use: THEME_USE.decor, desc: 'A woven royal tapestry for a castle wall.' },
    { key: 'gothic-wall-sconce', name: 'Gothic Wall Sconce', icon: '✦', price: 130, file: '08_gothic_wall_sconce_1x1', wall: [1, 1], use: THEME_USE.decor, desc: 'A little wrought iron sconce for the wall.' },
    { key: 'gothic-wall-shelf', name: 'Gothic Wall Shelf', icon: '▤', price: 160, file: '09_gothic_wall_shelf_2x1', wall: [2, 1], use: THEME_USE.decor, desc: 'A carved gothic shelf for tiny treasures.' },
  ]),
  ...themeSet('chinese', 'Chinese theme', [
    { key: 'canopy-bed', name: 'Chinese Canopy Bed', icon: '▰', price: 540, file: '01_chinese_canopy_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A lacquered canopy bed with red silk drapes.' },
    { key: 'nightstand', name: 'Chinese Nightstand', icon: '▤', price: 140, file: '02_chinese_nightstand', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little red lacquer nightstand with gold handles.' },
    { key: 'folding-screen', name: 'Chinese Folding Screen', icon: '▤', price: 200, file: '03_chinese_folding_screen', back: true, grid: [2, 2], use: THEME_USE.decor, desc: 'A painted folding screen with gold leaf.' },
    { key: 'armchair', name: 'Chinese Armchair', icon: '▰', price: 220, file: '04_chinese_armchair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A carved armchair with red silk cushions.' },
    { key: 'tea-table', name: 'Chinese Tea Table', icon: '▤', price: 240, file: '05_chinese_tea_table', back: true, grid: [2, 2], use: THEME_USE.cup, desc: 'A low table laid for a proper tea.' },
    { key: 'cabinet-wardrobe', name: 'Chinese Cabinet Wardrobe', icon: '▤', price: 360, file: '06_chinese_cabinet_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A lacquered wardrobe with painted doors.' },
    { key: 'drum-stool', name: 'Chinese Drum Stool', icon: '▰', price: 110, file: '07_chinese_drum_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A round drum stool with painted porcelain sides.' },
    { key: 'porcelain-planter', name: 'Chinese Porcelain Planter', icon: '✿', price: 150, file: '08_chinese_porcelain_planter', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A painted porcelain pot with trailing leaves.' },
    { key: 'sideboard', name: 'Chinese Sideboard', icon: '▤', price: 320, file: '09_chinese_sideboard', back: true, grid: [3, 1], use: THEME_USE.decor, desc: 'A low sideboard with red lacquer and brass trim.' },
    { key: 'floor-lantern', name: 'Chinese Floor Lantern', icon: '✦', price: 150, file: '10_chinese_floor_lantern', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A tall paper lantern casting a warm red glow.' },
    { key: 'paper-lantern', name: 'Chinese Paper Lantern', icon: '✦', price: 140, file: '11_chinese_paper_lantern', wall: [1, 2], use: THEME_USE.decor, desc: 'A red paper lantern for the wall.' },
    { key: 'folding-fan', name: 'Chinese Folding Fan', icon: '▣', price: 160, file: '12_chinese_folding_fan', wall: [2, 2], use: THEME_USE.decor, desc: 'A painted folding fan for the wall.' },
    { key: 'scroll-painting', name: 'Chinese Scroll Painting', icon: '▣', price: 190, file: '13_chinese_scroll_painting', wall: [2, 2], use: THEME_USE.decor, desc: 'A traditional ink scroll painting.' },
  ]),
  ...themeSet('cinema-room', 'Cinema Room', [
    { key: 'plush-recliner-chair', name: 'Plush Recliner Chair', icon: '▰', price: 200, file: '01_plush_recliner_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A plush reclining seat ready for the film.' },
    { key: 'cinema-loveseat', name: 'Cinema Loveseat', icon: '▰', price: 340, file: '02_cinema_loveseat', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A deep red loveseat with room for two.' },
    { key: 'popcorn-machine-cart', name: 'Popcorn Machine Cart', icon: '♨', price: 260, file: '03_popcorn_machine_cart', back: true, grid: [2, 1], use: THEME_USE.treat, desc: 'A striped cart of warm popcorn.' },
    { key: 'snack-concession-table', name: 'Snack Concession Table', icon: '▤', price: 240, file: '04_snack_concession_table', back: true, grid: [2, 2], use: THEME_USE.treat, desc: 'A little table of sweets and cinema snacks.' },
    { key: 'projector-stand', name: 'Projector Stand', icon: '▣', price: 180, file: '05_projector_stand', back: true, grid: [1, 1], use: THEME_USE.watch, desc: 'A stand with a little film projector.' },
    { key: 'cinema-beanbag', name: 'Cinema Beanbag', icon: '▰', price: 130, file: '06_cinema_beanbag', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A soft beanbag for the front row.' },
    { key: 'blanket-basket', name: 'Blanket Basket', icon: '▤', price: 150, file: '07_blanket_basket', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A basket of cosy blankets for movie night.' },
    { key: 'mini-drink-fridge', name: 'Mini Drink Fridge', icon: '▤', price: 220, file: '08_mini_drink_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A little fridge full of cold drinks.' },
    { key: 'velvet-rope-stanchion', name: 'Velvet Rope Stanchion', icon: '▤', price: 150, file: '09_velvet_rope_stanchion', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A velvet rope between two golden posts.' },
    { key: 'movie-floor-lamp', name: 'Movie Floor Lamp', icon: '✦', price: 150, file: '10_movie_floor_lamp', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little standing lamp for the screening room.' },
    { key: 'projector-screen', name: 'Projector Screen', icon: '▣', price: 190, file: '11_projector_screen', wall: [2, 2], use: THEME_USE.decor, desc: 'A pull-down cinema screen for the wall.' },
    { key: 'vintage-cinema-sconce', name: 'Vintage Cinema Sconce', icon: '✦', price: 140, file: '12_vintage_cinema_sconce', wall: [1, 1], use: THEME_USE.decor, desc: 'A glowing sconce with a vintage bulb.' },
    { key: 'pastel-marquee-border-frame', name: 'Pastel Marquee Border Frame', icon: '▣', price: 210, file: '13_pastel_marquee_border_frame', wall: [3, 1], use: THEME_USE.decor, desc: 'A pastel marquee frame dotted with little lights.' },
  ]),
  ...themeSet('cloud-palace', 'Cloud Palace', [
    { key: 'cloud-loveseat-sofa', name: 'Cloud Loveseat Sofa', icon: '▰', price: 360, file: '01_cloud_loveseat_sofa', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A soft cloud loveseat with billowing cushions.' },
    { key: 'celestial-tea-table', name: 'Celestial Tea Table', icon: '▤', price: 240, file: '02_celestial_tea_table', back: true, grid: [2, 2], use: THEME_USE.cup, desc: 'A star-topped tea table for two.' },
    { key: 'cloud-armchair', name: 'Cloud Armchair', icon: '▰', price: 220, file: '03_cloud_armchair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A puffy cloud armchair that floats you off your feet.' },
    { key: 'golden-harp-pedestal', name: 'Golden Harp Pedestal', icon: '✦', price: 200, file: '04_golden_harp_pedestal', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little golden harp on a shining pedestal.' },
    { key: 'starlight-vanity', name: 'Starlight Vanity', icon: '▣', price: 320, file: '05_starlight_vanity', back: true, grid: [2, 1], use: THEME_USE.makeup, desc: 'A vanity lit like a night sky full of stars.' },
    { key: 'celestial-cloud-wardrobe', name: 'Celestial Cloud Wardrobe', icon: '▤', price: 380, file: '06_celestial_cloud_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A tall cloud wardrobe painted with stars.' },
    { key: 'cloud-dining-chair', name: 'Cloud Dining Chair', icon: '▰', price: 100, file: '07_cloud_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A soft round dining chair with a cloud cushion.' },
    { key: 'starlight-vanity-stool', name: 'Starlight Vanity Stool', icon: '▰', price: 95, file: '08_starlight_vanity_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A little starry stool for the vanity.' },
    { key: 'cloud-palace-bed', name: 'Cloud Palace Bed', icon: '▰', price: 540, file: '09_cloud_palace_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A grand cloud bed drifting under the stars.' },
    { key: 'starlight-wing-wall-sconce', name: 'Starlight Wing Wall Sconce', icon: '✦', price: 150, file: '11_starlight_wing_wall_sconce', wall: [1, 1], use: THEME_USE.decor, desc: 'A starry wing-shaped sconce for the wall.' },
    { key: 'celestial-silk-wall-banner', name: 'Celestial Silk Wall Banner', icon: '▣', price: 170, file: '12_celestial_silk_wall_banner', wall: [2, 1], use: THEME_USE.decor, desc: 'A star-painted silk banner for the wall.' },
  ]),
  ...themeSet('coastal-shiplap', 'Coastal Shiplap', [
    { key: 'bed', name: 'Coastal Bed', icon: '▰', price: 520, file: '01_coastal_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A breezy bed in whitewashed shiplap and pale linen.' },
    { key: 'fridge', name: 'Coastal Fridge', icon: '▤', price: 280, file: '02_coastal_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A whitewashed fridge with a fresh coastal finish.' },
    { key: 'oven', name: 'Coastal Oven', icon: '♨', price: 240, file: '03_coastal_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A pale oven with a shiplap-patterned door.' },
    { key: 'sink-counter', name: 'Coastal Sink Counter', icon: '▤', price: 280, file: '04_coastal_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A whitewashed counter with a deep sink.' },
    { key: 'wardrobe', name: 'Coastal Wardrobe', icon: '▤', price: 380, file: '05_coastal_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A tall wardrobe with whitewashed shiplap doors.' },
    { key: 'nightstand-lamp', name: 'Coastal Nightstand Lamp', icon: '✦', price: 140, file: '06_coastal_nightstand_lamp', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little lamp with a whitewashed shade.' },
    { key: 'dining-table', name: 'Coastal Dining Table', icon: '▤', price: 260, file: '07_coastal_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A fresh dining table with a pale coastal runner.' },
    { key: 'dining-chair', name: 'Coastal Dining Chair', icon: '▰', price: 95, file: '08_coastal_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A cozy chair with a pale coastal cushion.' },
    { key: 'loveseat-sofa', name: 'Coastal Loveseat Sofa', icon: '▰', price: 360, file: '09_coastal_loveseat_sofa', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A soft loveseat in whitewashed shiplap.' },
    { key: 'bookshelf', name: 'Coastal Bookshelf', icon: '▤', price: 300, file: '10_coastal_bookshelf', back: true, grid: [2, 1], use: THEME_USE.read, desc: 'A whitewashed bookshelf with a blue coastal back.' },
    { key: 'framed-sailboat-print', name: 'Framed Sailboat Print', icon: '▣', price: 190, file: '11_coastal_framed_sailboat_print', wall: [2, 2], use: THEME_USE.decor, desc: 'A framed sailboat print for the wall.' },
    { key: 'rope-porthole-mirror', name: 'Rope Porthole Mirror', icon: '▣', price: 170, file: '12_coastal_rope_porthole_mirror', wall: [1, 2], use: THEME_USE.decor, desc: 'A round porthole mirror framed in rope.' },
    { key: 'brass-lantern-sconce', name: 'Brass Lantern Sconce', icon: '✦', price: 140, file: '13_coastal_brass_lantern_sconce', wall: [1, 1], use: THEME_USE.decor, desc: 'A little brass lantern light for the wall.' },
  ]),
  ...themeSet('commercial-kitchen', 'Commercial Kitchen', [
    { key: 'stainless-prep-table', name: 'Stainless Prep Table', icon: '▤', price: 260, file: '01_stainless_prep_table', back: true, grid: [2, 2], use: THEME_USE.cook, desc: 'A stainless prep table with room for every ingredient.' },
    { key: 'commercial-gas-range', name: 'Commercial Gas Range', icon: '♨', price: 280, file: '02_commercial_gas_range', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A heavy gas range with a warming oven.' },
    { key: 'industrial-double-fridge', name: 'Industrial Double Fridge', icon: '▤', price: 320, file: '03_industrial_double_fridge', back: true, grid: [2, 1], use: THEME_USE.treat, desc: 'A tall stainless double fridge for a busy kitchen.' },
    { key: 'prep-sink-station', name: 'Prep Sink Station', icon: '▤', price: 300, file: '04_prep_sink_station', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A deep stainless sink with space to prep.' },
    { key: 'baking-rack-cart', name: 'Baking Rack Cart', icon: '▤', price: 220, file: '05_baking_rack_cart', back: true, grid: [2, 1], use: THEME_USE.cook, desc: 'A rolling rack of warm trays and loaves.' },
    { key: 'stand-mixer-counter', name: 'Stand Mixer Counter', icon: '▤', price: 280, file: '06_stand_mixer_counter', back: true, grid: [3, 1], use: THEME_USE.cook, desc: 'A stainless counter with a sturdy stand mixer.' },
    { key: 'dish-drying-shelf', name: 'Dish Drying Shelf', icon: '▤', price: 200, file: '07_dish_drying_shelf', back: true, grid: [2, 1], use: THEME_USE.wash, desc: 'A shelf of clean plates and shining pots.' },
    { key: 'herb-ingredient-crate', name: 'Herb Ingredient Crate', icon: '✿', price: 150, file: '08_herb_ingredient_crate', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little crate of fresh herbs and jars.' },
    { key: 'espresso-bar-cart', name: 'Espresso Bar Cart', icon: '♨', price: 260, file: '09_espresso_bar_cart', back: true, grid: [2, 1], use: THEME_USE.treat, desc: 'A rolling cart with a steaming espresso machine.' },
    { key: 'kitchen-stool', name: 'Kitchen Stool', icon: '▰', price: 100, file: '10_kitchen_stool', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A tall stainless stool for the kitchen.' },
    { key: 'hanging-pot-rack', name: 'Hanging Pot Rack', icon: '▤', price: 160, file: '11_hanging_pot_rack', wall: [2, 1], use: THEME_USE.decor, desc: 'A rack of copper pots hung above the counter.' },
    { key: 'magnetic-knife-strip', name: 'Magnetic Knife Strip', icon: '▤', price: 140, file: '12_magnetic_knife_strip', wall: [2, 1], use: THEME_USE.decor, desc: 'A wooden strip holding a neat row of knives.' },
    { key: 'stainless-spice-shelf', name: 'Stainless Spice Shelf', icon: '▤', price: 150, file: '13_stainless_spice_shelf', wall: [2, 1], use: THEME_USE.decor, desc: 'A stainless shelf of little spice jars.' },
  ]),
  ...themeSet('cottage-garden', 'Cottage Garden', [
    { key: 'garden-bench', name: 'Garden Bench', icon: '▰', price: 220, file: '01_garden_bench_2x1', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A wooden garden bench under climbing roses.' },
    { key: 'tea-table', name: 'Garden Tea Table', icon: '▤', price: 200, file: '02_tea_table_2x2', back: true, grid: [2, 2], use: THEME_USE.cup, desc: 'A weathered tea table laid for two.' },
    { key: 'garden-chair', name: 'Garden Chair', icon: '▰', price: 110, file: '03_garden_chair_1x1', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A wooden chair with a patterned garden cushion.' },
    { key: 'potting-hutch', name: 'Potting Hutch', icon: '▤', price: 240, file: '04_potting_hutch_2x1', back: true, grid: [2, 1], use: THEME_USE.decor, desc: 'A little hutch of seed packets and terracotta pots.' },
    { key: 'tiered-flower-stand', name: 'Tiered Flower Stand', icon: '✿', price: 150, file: '05_tiered_flower_stand_1x1', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A tiered stand overflowing with garden flowers.' },
    { key: 'lantern-lamp-post', name: 'Lantern Lamp Post', icon: '✦', price: 160, file: '06_lantern_lamp_post_1x1', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A tall garden lantern with a warm flicker.' },
    { key: 'hanging-floral-shelf', name: 'Hanging Floral Shelf', icon: '▤', price: 150, file: '07_hanging_floral_shelf_2x1', wall: [2, 1], use: THEME_USE.decor, desc: 'A little wall shelf of trailing garden blooms.' },
    { key: 'pastel-rose-wreath', name: 'Pastel Rose Wreath', icon: '✿', price: 140, file: '08_pastel_rose_wreath_1x1', wall: [1, 1], use: THEME_USE.decor, desc: 'A soft wreath of pastel garden roses.' },
    { key: 'climbing-rose-trellis', name: 'Climbing Rose Trellis', icon: '✿', price: 160, file: '09_climbing_rose_trellis_1x2', wall: [1, 2], use: THEME_USE.decor, desc: 'A tall trellis winding with climbing roses.' },
  ]),
  ...themeSet('cozy-bakery', 'Cozy Bakery', [
    { key: 'bakery-bed', name: 'Bakery Bed', icon: '▰', price: 520, file: '01_bakery_bed', back: true, grid: [3, 2], use: THEME_USE.nap, desc: 'A warm bakery bed with a ruffled gingham quilt.' },
    { key: 'fridge', name: 'Bakery Fridge', icon: '▤', price: 280, file: '02_bakery_fridge', back: true, grid: [1, 2], use: THEME_USE.treat, desc: 'A pastel fridge with cream trim.' },
    { key: 'oven', name: 'Bakery Oven', icon: '♨', price: 240, file: '03_bakery_oven', back: true, grid: [1, 1], use: THEME_USE.cook, desc: 'A cosy oven with a gingham-patterned door.' },
    { key: 'sink-counter', name: 'Bakery Sink Counter', icon: '▤', price: 280, file: '04_bakery_sink_counter', back: true, grid: [3, 1], use: THEME_USE.wash, desc: 'A warm counter with a deep sink and cream tiles.' },
    { key: 'wardrobe', name: 'Bakery Wardrobe', icon: '▤', price: 380, file: '05_bakery_wardrobe', back: true, grid: [2, 1], use: THEME_USE.dressup, desc: 'A tall wardrobe with gingham doors.' },
    { key: 'nightstand-lamp', name: 'Bakery Nightstand Lamp', icon: '✦', price: 140, file: '06_bakery_nightstand_lamp', back: true, grid: [1, 1], use: THEME_USE.decor, desc: 'A little lamp with a warm cream shade.' },
    { key: 'dining-table', name: 'Bakery Dining Table', icon: '▤', price: 260, file: '07_bakery_dining_table', back: true, grid: [2, 2], use: THEME_USE.meal, desc: 'A cosy table with a gingham runner and fresh bakes.' },
    { key: 'dining-chair', name: 'Bakery Dining Chair', icon: '▰', price: 95, file: '08_bakery_dining_chair', back: true, grid: [1, 1], use: THEME_USE.sit, desc: 'A soft chair with a cream cushion.' },
    { key: 'loveseat-sofa', name: 'Bakery Loveseat Sofa', icon: '▰', price: 360, file: '09_bakery_loveseat_sofa', back: true, grid: [2, 1], use: THEME_USE.sit, desc: 'A soft loveseat in warm bakery tones.' },
    { key: 'bookshelf', name: 'Bakery Bookshelf', icon: '▤', price: 300, file: '10_bakery_bookshelf', back: true, grid: [2, 1], use: THEME_USE.read, desc: 'A cosy bookshelf of recipe books and bakes.' },
    { key: 'framed-croissant-bow-print', name: 'Framed Croissant Bow Print', icon: '▣', price: 190, file: '11_framed_croissant_bow_print', wall: [2, 2], use: THEME_USE.decor, desc: 'A framed print of warm pastries and a bow.' },
    { key: 'whisk-mug-wall-rack', name: 'Whisk and Mug Wall Rack', icon: '▤', price: 160, file: '12_bakery_whisk_mug_wall_rack', wall: [2, 1], use: THEME_USE.decor, desc: 'A wall rack of mugs and shining whisks.' },
    { key: 'gingham-wall-sconce', name: 'Bakery Gingham Wall Sconce', icon: '✦', price: 150, file: '13_bakery_gingham_wall_sconce', wall: [1, 1], use: THEME_USE.decor, desc: 'A little sconce with a warm gingham shade.' },
  ]),
];

// One picture per view. A floor piece has a front and a back; a wall
// piece has one picture, used for both turns. leavePixels keeps the
// painted pixels as they are.
const FURNITURE_THEME_ANGLE_ART = {};
FURNITURE_THEMES.forEach((item) => {
  const folder = 'assets/Furniture/' + item.folder + '/';
  const sides = item.back
    ? { front: item.file + '_front', back: item.file + '_back' }
    : { single: item.file };
  FURNITURE_THEME_ANGLE_ART[item.id] = item.back
    ? { front: item.id + '-front', back: item.id + '-back' }
    : { front: item.id, back: item.id };
  Object.keys(sides).forEach((side) => {
    const cropId = side === 'single' ? item.id : item.id + '-' + side;
    if (ASSET_CROPS[cropId]) return;
    const assetKey = 'furnitureTheme' + cropId.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase());
    ASSET_FILES[assetKey] = folder + sides[side] + '.png';
    ASSET_CROPS[cropId] = {
      // Kept at 256: the theme sets hold hundreds of crops, and at 512 their
      // canvases alone pushed the phone past its canvas memory budget, which
      // left shop thumbnails blank.
      img: assetKey, x: 0, y: 0, w: 1, h: 1, maxSide: 256,
      leavePixels: true, preserveBounds: true, preserveComponents: true,
    };
  });
});
