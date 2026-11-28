/* ============================================================
   wallpapers.js — scrolling wallpaper themes

   Hearts is the wallpaper that already drifts up the screen. Every
   other theme is the same kind of thing: one seamless tile, a name,
   and a rarity. The game paints it the way it paints Hearts.

   How to add a theme
   ------------------
   1. Drop a seamless tile PNG in assets/themes/.
      It has to repeat on both edges, the same way assets/themes/hearts.png
      does. Leave the pixels as they were drawn. Do not scale the file.
   2. Append one entry to WALLPAPER_THEMES below. Copy the Hearts entry
      and change id, name, rarity, image, tileWidth and tileHeight.
      tileWidth and tileHeight are the file's pixel size.
      id is the save key. Never rename an id once a save might have it.
   3. Rarity is one of: common, uncommon, rare, legendary.
      Starter is only for Hearts, which is always unlocked.
   4. Leave columnsPerTile and columnsAcross alone to match Hearts
      (one tile across a quarter of the screen, so a row holds about four).
      speed is the tile's own pixel height divided by the seconds one repeat
      should take, so 1024 / 25 is one tile every 25 seconds.
   5. smooth: true is for a tile drawn far smaller than the file it comes
      from. A 1024 tile is drawn at about a tenth of that, and
      nearest-neighbour turns it into noise. Leave it off for a tile drawn
      near its own size.

   The chances live in WALLPAPER_UNLOCKS. That is the only copy.
   A miss does nothing: no cost, no loss, no message.
   ============================================================ */
'use strict';

// TESTING: every finished tile counts as found, so the Style tab lists all of
// them and any one can be put on screen while they are being tried out. Set
// this to false to go back to earning them through the rolls in
// WALLPAPER_UNLOCKS.
const WALLPAPERS_ALL_UNLOCKED = true;

const WALLPAPER_UNLOCKS = {
  // Chance that this moment offers one wallpaper the player does not
  // have yet. Rolled once per level gained, once per promotion, and
  // once per outfit card just completed.
  events: {
    levelUp: 0.08,
    promotion: 0.20,
    outfitCard: 0.05,
  },
  // Share of that offer while more than one wallpaper is still locked.
  // A 0 is never chosen. If only one wallpaper is left, the event chance
  // above applies to it on its own, however rare it is.
  rarityWeight: {
    common: 55,
    uncommon: 27,
    rare: 13,
    legendary: 5,
  },
};

const WALLPAPER_RARITY_LABELS = {
  starter: 'Always yours',
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};

const WALLPAPER_THEMES = [
  {
    id: 'hearts',
    name: 'Hearts',
    rarity: 'starter',
    alwaysUnlocked: true,
    image: 'assets/themes/hearts.png',
    tileWidth: 376,
    tileHeight: 342,
    columnsPerTile: 1,
    columnsAcross: 4,
    // This file does not scale by a whole number of pixels at the size
    // Hearts is drawn, so nearest-neighbour makes the tile uneven.
    // Every theme added later leaves this off.
    smooth: true,
    speed: 342 / 25,
  },

  // The rest of the tiles, in the order they were drawn. Every one is a
  // 1024 x 1024 seamless tile.
  // Rare
  { id: 'crescent-moons', name: 'Crescent Moons', rarity: 'rare', image: 'assets/themes/01_crescent_moons.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'bows-and-ribbons', name: 'Bows and Ribbons', rarity: 'rare', image: 'assets/themes/02_bows_and_ribbons.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  // Uncommon
  { id: 'strawberries', name: 'Strawberries', rarity: 'uncommon', image: 'assets/themes/03_strawberries.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  // Common
  { id: 'daisies', name: 'Daisies', rarity: 'common', image: 'assets/themes/04_daisies.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'clouds-and-raindrops', name: 'Clouds and Raindrops', rarity: 'common', image: 'assets/themes/05_clouds_and_raindrops.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'butterflies', name: 'Butterflies', rarity: 'uncommon', image: 'assets/themes/06_butterflies.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'cherries', name: 'Cherries', rarity: 'common', image: 'assets/themes/07_cherries.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'pastel-macarons', name: 'Pastel Macarons', rarity: 'uncommon', image: 'assets/themes/08_pastel_macarons.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'seashells', name: 'Seashells', rarity: 'uncommon', image: 'assets/themes/09_seashells.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'kitten-paw-prints', name: 'Kitten Paw Prints', rarity: 'uncommon', image: 'assets/themes/10_kitten_paw_prints.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'porcelain-teacups', name: 'Porcelain Teacups', rarity: 'rare', image: 'assets/themes/11_porcelain_teacups.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'spotted-mushrooms', name: 'Spotted Mushrooms', rarity: 'rare', image: 'assets/themes/12_spotted_mushrooms.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'tulips', name: 'Tulips', rarity: 'common', image: 'assets/themes/14_tulips.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'crystal-gems', name: 'Crystal Gems', rarity: 'legendary', image: 'assets/themes/15_crystal_gems.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'cupcakes', name: 'Cupcakes', rarity: 'uncommon', image: 'assets/themes/16_cupcakes.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'botanical-leaves', name: 'Botanical Leaves', rarity: 'common', image: 'assets/themes/17_botanical_leaves.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'lace-medallions', name: 'Lace Medallions', rarity: 'rare', image: 'assets/themes/18_lace_medallions.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
  { id: 'music-notes', name: 'Music Notes', rarity: 'common', image: 'assets/themes/19_music_notes.png', tileWidth: 1024, tileHeight: 1024, columnsPerTile: 1, columnsAcross: 4, smooth: true, speed: 1024 / 25 },
];

function wallpaperThemeById(id) {
  return WALLPAPER_THEMES.find((theme) => theme.id === id) || null;
}

// A theme can be painted, offered, and selected only once its tile exists.
function wallpaperThemeReady(theme) {
  return !!(theme && !theme.placeholder && theme.image && theme.tileWidth > 0 && theme.tileHeight > 0);
}

function wallpaperRarityLabel(rarity) {
  return WALLPAPER_RARITY_LABELS[rarity] || 'Wallpaper';
}

// candidates are the locked themes still allowed for this roll.
// random is optional so a test can feed the roll.
function pickLockedWallpaper(candidates, random) {
  const list = Array.isArray(candidates) ? candidates.filter(Boolean) : [];
  if (!list.length) return null;
  const roll = typeof random === 'function' ? random : Math.random;
  const weights = list.map((theme) => {
    const weight = Number(WALLPAPER_UNLOCKS.rarityWeight[theme.rarity]);
    return weight > 0 ? weight : 0;
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) return null;
  let cursor = roll() * total;
  for (let index = 0; index < list.length; index++) {
    cursor -= weights[index];
    if (cursor < 0) return list[index];
  }
  return list[list.length - 1];
}
