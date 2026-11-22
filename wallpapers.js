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
      Leave speed alone to scroll one tile every 25 seconds.
      Leave smooth off. New tiles stay nearest-neighbour. Hearts is the
      only one with smooth: true, because that file does not divide
      evenly into the size it is drawn at.
   5. Delete placeholder: true. A placeholder is not offered as a reward
      and cannot be selected. It is only a locked silhouette.

   The chances live in WALLPAPER_UNLOCKS. That is the only copy.
   A miss does nothing: no cost, no loss, no message.
   ============================================================ */
'use strict';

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

  // PLACEHOLDER — no tile art. Do not draw a stand-in.
  // Shown as a locked silhouette only. Not offered, not selectable.
  // Replace this whole entry when a tile is approved, or delete it
  // and append a finished one using the steps at the top of this file.
  {
    id: 'placeholder-common',
    name: 'Placeholder',
    rarity: 'common',
    placeholder: true,
    image: '',
    tileWidth: 0,
    tileHeight: 0,
  },
  // PLACEHOLDER — no tile art. Do not draw a stand-in.
  {
    id: 'placeholder-uncommon',
    name: 'Placeholder',
    rarity: 'uncommon',
    placeholder: true,
    image: '',
    tileWidth: 0,
    tileHeight: 0,
  },
  // PLACEHOLDER — no tile art. Do not draw a stand-in.
  {
    id: 'placeholder-rare',
    name: 'Placeholder',
    rarity: 'rare',
    placeholder: true,
    image: '',
    tileWidth: 0,
    tileHeight: 0,
  },
  // PLACEHOLDER — no tile art. Do not draw a stand-in.
  {
    id: 'placeholder-legendary',
    name: 'Placeholder',
    rarity: 'legendary',
    placeholder: true,
    image: '',
    tileWidth: 0,
    tileHeight: 0,
  },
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
