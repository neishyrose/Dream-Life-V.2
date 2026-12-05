/* ---------- one pixel grid for the console's two screens ----------
   The screens are 180 virtual pixels across, and this measures how many device
   pixels one of them is on the phone in hand. Both screens share the number,
   so a border, a bar and a letter drawn in one is the same size in the other.

   Every canvas the game draws on has its smoothing turned off, and every
   picture, rectangle and sprite is laid down on a whole pixel: nothing lands
   between two pixels, so nothing shimmers when the room is scrolled. */

(function () {
  'use strict';

  const SCREEN_UNITS = 180;
  const root = document.documentElement;
  let unit = 2;

  // The game draws pixel art on its canvases, so smoothing starts off. A draw
  // that wants a smoothed picture (the shop's clothing crops) turns it back on.
  const rawGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const context = rawGetContext.call(this, type, ...rest);
    if (context && type === '2d') {
      context.imageSmoothingEnabled = false;
      context.imageSmoothingQuality = 'low';
    }
    return context;
  };

  // Whole pixels only: a picture, a rectangle or a stroke is snapped to the grid
  // before it reaches the canvas, so a sprite is never drawn on a half pixel.
  const rawDrawImage = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
    const snapped = args.map((value) => (typeof value === 'number' ? Math.round(value) : value));
    return rawDrawImage.apply(this, [image, ...snapped]);
  };
  ['fillRect', 'strokeRect'].forEach((name) => {
    const raw = CanvasRenderingContext2D.prototype[name];
    if (!raw) return;
    CanvasRenderingContext2D.prototype[name] = function (...args) {
      return raw.apply(this, args.map((value) => (typeof value === 'number' ? Math.round(value) : value)));
    };
  });
  ['moveTo', 'lineTo'].forEach((name) => {
    const raw = CanvasRenderingContext2D.prototype[name];
    if (!raw) return;
    CanvasRenderingContext2D.prototype[name] = function (x, y) {
      return raw.call(this, Math.round(Number(x) || 0), Math.round(Number(y) || 0));
    };
  });

  // The unit is a whole number of device pixels: the widest screen decides it,
  // so both screens keep the same virtual pixel and nothing is scaled by a
  // different amount in one than in the other.
  function measureUnit() {
    const screen = document.getElementById('console-screen')
      || document.getElementById('console-header-slot');
    const width = screen && screen.clientWidth > 40 ? screen.clientWidth : window.innerWidth;
    if (!width) return;
    const next = Math.max(1, Math.floor(width / SCREEN_UNITS));
    if (next !== unit) unit = next;
    root.style.setProperty('--px', unit + 'px');
    root.style.setProperty('--px-screen', String(SCREEN_UNITS));
  }

  window.PixelGrid = {
    get unit() { return unit; },
    get screenUnits() { return SCREEN_UNITS; },
    // A position in device pixels snapped to the grid's nearest whole cell.
    snap(value) { return Math.round(Number(value) || 0); },
    // A length in virtual pixels, as a whole number of them.
    snapUnits(value) { return Math.max(0, Math.round((Number(value) || 0) / unit)); },
    measure: measureUnit,
  };

  measureUnit();
  window.addEventListener('resize', measureUnit);
  window.addEventListener('orientationchange', measureUnit);
  document.addEventListener('DOMContentLoaded', measureUnit);
  // The console is measured and its screens placed after the page is ready, so the
  // unit is measured again there, and whenever the phone is turned over.
  if (typeof ResizeObserver === 'function') {
    const screen = document.getElementById('console-screen');
    if (screen) new ResizeObserver(measureUnit).observe(screen);
  }
  if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener('change', measureUnit);
  }
  window.addEventListener('load', measureUnit);
})();
