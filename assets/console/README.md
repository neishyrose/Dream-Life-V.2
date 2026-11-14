# Dream Life console shell, v2 (iPhone 13 layout)

Every full-canvas file is **1170×2532 px**, which is the iPhone 13 at @3x (390×844 pt). All rects are `[x0, y0, x1, y1)` in canvas pixels; x1 and y1 are exclusive. The same numbers are in `rects.json`. The previous version is in `v1/`.

## Files

| file | what |
|---|---|
| console-full.png | Everything put together: shell, grip, 8 buttons with contact shadows, gear button, keychain. The background and both screens are transparent. |
| preview-pink.png | console-full over #F7B6C8, with light placeholders in the screens |
| iphone13-preview.png | The pink preview inside an iPhone 13 outline, with the display corners, notch, 47 pt top safe area, 34 pt home-indicator zone and home bar drawn on |
| compare.png | v1 next to v2 at the same height |
| shell.png | The body only. No keychain, no grip, no cream buttons, no gear button. Their sockets are empty recessed wells. The navy slider bar is included, with the grip track filled in. |
| slider-bar.png | The navy slider bar on its own (same canvas) |
| slider-grip.png | The ridged lilac grip (same canvas); the track behind it is filled in |
| keychain.png | Ball chain plus a soft contact shadow (same canvas). It hangs from the corner hole over the right rail. |
| button-1..8.png | Each cream button as a tight crop. 1–4 are the top row left→right, 5–8 the bottom row. |
| gear-button.png | The gear button as a tight crop |
| button-shadow.png | A soft shadow sprite in the shape of a button, padded 16 px on every side |

## Layout rects

- **Console body (shell bbox)**: `[0, 39, 1170, 2475]` (w 1170, h 2436)
- **Header screen opening**: `[169, 141, 1001, 444]` (w 832, h 303)
- **Main screen opening**: `[160, 900, 1011, 2183]` (w 851, h 1283)
- **Slider bar**: `[58, 2173, 1115, 2272]` (w 1057, h 99)
- **Slider grip** (rest position, centred): `[508, 2196, 667, 2242]` (w 159, h 46)
- **Gear button**: `[510, 2283, 658, 2430]` (w 148, h 147)
- **Keychain**: `[992, 111, 1161, 750]` (w 169, h 639)

The screen openings are rounded rects with a corner radius of about 11 px, and they are fully transparent.

### Buttons (where each tight crop goes on the canvas)

- button-1: `[181, 541, 364, 662]` (w 183, h 121)
- button-2: `[393, 541, 574, 662]` (w 181, h 121)
- button-3: `[604, 541, 784, 662]` (w 180, h 121)
- button-4: `[813, 541, 997, 662]` (w 184, h 121)
- button-5: `[179, 684, 366, 805]` (w 187, h 121)
- button-6: `[393, 684, 574, 804]` (w 181, h 120)
- button-7: `[604, 684, 784, 806]` (w 180, h 122)
- button-8: `[813, 684, 996, 805]` (w 183, h 121)

## iPhone 13 safe areas
- Top 141 px (47 pt) is the status bar and notch. Bottom 102 px (34 pt) is the home indicator.
- The header screen starts at y 141 and the gear button ends at y 2430, so everything you can interact with is inside the safe area `[0, 141, 1170, 2430]`. Only the shell's top and bottom edges reach into those zones.
- The phone's display corners have a radius of about 142 px and clip the shell's outer corners slightly on the device.
- The console is the full 1170 px wide. There are about 41 px of transparent margin above it and about 55 px below, where the app background shows.

## What changed from v1
- The side rails are back to the original thin proportions (about 105 px at this scale). The extra rail stretch was removed.
- The header screen, button panel and main screen are 180 source px wider, about 290 px wider at this scale. Only plain strips were stretched: the transparent screen interiors and the plain bezel and top-strip bands. Bezel corners and edges are untouched.
- The slider bar is longer. Its plain body and the track middle were stretched, and the rounded track ends and end caps stay crisp.
- The panel floor was repainted with 8 new wells. The buttons are scaled up uniformly ×1.4 and keep their aspect ratio.
- Extra height went into plain horizontal strips: the header screen (+40 source rows), the button panel (+53) and the main screen and rails alongside it (+238).
- The gear, grilles, grip, chain, top/bottom bumpers and corners were moved, never resized.

## Press animation (cream buttons + gear)
Layer order: shell → slider-grip → button-shadow → buttons → gear → keychain.
- Rest: draw `button-shadow.png` with its top-left at `(bx0 − 16, by0 − 16 + 3)`, centred on the button. Draw the button at its rect.
- Pressed (about 70 ms ease-out): move the button down 2–3 px and scale it to about 95% around its centre. Shrink the shadow to about 90%, move it to +1 px and fade it to about 50% opacity. Optionally darken the button with `brightness(0.95)`.
- Release: spring back, for example `cubic-bezier(.34,1.56,.64,1)` over about 160 ms.
- The empty well in `shell.png` shows round the edges while the button is scaled down, so it reads as a button sinking into its socket.

The gear button works the same way; for its shadow, use a blurred navy circle.
