/**
 * img-to-ascii.mjs — converts any image to ASCII art with optional dithering
 *
 * Usage:
 *   node scripts/img-to-ascii.mjs <image-path> [options]
 *
 * Options:
 *   --width=100          Output width in characters (default: 100)
 *   --chars=engraving    Character set (see CHAR_SETS below)
 *   --contrast=0.25      Contrast boost 0–1 (default: 0.25)
 *   --dither=fs          Dithering: none | fs (Floyd-Steinberg) | bayer (default: none)
 *   --no-invert          Bright pixels → dense chars (default: dark → dense)
 *   --out=path.txt       Save to file instead of stdout
 *
 * Examples:
 *   node scripts/img-to-ascii.mjs photo.jpg --width=180 --chars=halftone --dither=fs
 *   node scripts/img-to-ascii.mjs photo.jpg --width=200 --chars=engraving --dither=fs --out=art.txt
 */

import sharp from 'sharp';
import { writeFileSync } from 'fs';

// Character sets — ordered light → dark
const CHAR_SETS = {
  halftone:  ' ·.×+#▓',          // dot→cross→dense — newspaper halftone feel
  crosses:   ' ·.×+×#',          // all cross texture, no block chars — dense shadows stay hatched
  braille:   ' ⠂⠆⠖⠶⠿⣿',         // braille dots — scattered halftone, 6 density steps
  braille2:  ' ⠁⠂⠒⠆⠖⠶⠾⣿',       // braille dots — finer gradation, 8 steps
  stipple:   ' ·.:×+x#',          // fine stipple dots with cross texture
  engraving: ' ·.,,;:--==++**||##▓', // 19 steps — hatching marks, rich shadows
  etching:   ' .·:;=+*#%@',       // fine engraving feel
  classical: ' ·.,-:=+*#',        // vintage — no @ or % symbols
  block:     ' ░▒▓█',             // graphic block chars
  fine:      ' ·.,;:!+*#@',       // very granular, smooth gradients
  minimal:   ' ·.:+#█',           // sparse — good for hero backgrounds
};

// 4×4 Bayer ordered dithering threshold matrix (values 0–15, normalised to 0–1)
const BAYER_4X4 = [
   0,  8,  2, 10,
  12,  4, 14,  6,
   3, 11,  1,  9,
  15,  7, 13,  5,
].map(v => v / 16);

async function imgToAscii(imgPath, {
  width    = 100,
  charSet  = 'engraving',
  invert   = true,
  contrast = 0.25,
  dither   = 'none',
  lineRatio = 0.45,
} = {}) {
  const chars = CHAR_SETS[charSet] ?? charSet;

  const meta = await sharp(imgPath).metadata();
  const aspect = meta.height / meta.width;
  const height = Math.max(4, Math.round(width * aspect * lineRatio));

  // Get normalised grayscale pixels as Float32 in [0, 1]
  const { data: raw } = await sharp(imgPath)
    .resize(width, height, { fit: 'fill' })
    .greyscale()
    .normalise()
    .linear(1 + contrast, -(contrast * 128))
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Convert to float array, apply invert
  const pixels = new Float32Array(width * height);
  for (let i = 0; i < pixels.length; i++) {
    const v = Math.max(0, Math.min(255, raw[i])) / 255;
    pixels[i] = invert ? 1 - v : v;
  }

  // ── Braille pixel-map mode ────────────────────────────────────────────────
  // Each braille char is a 2×4 dot grid → sample at 2×width × 4×height,
  // FS-dither to binary at sub-pixel level, then pack bits into U+2800 codepoints.
  // Effective rendered resolution: (width*2) × (height*4) pixels.
  if (dither === 'braille') {
    const bW = width * 2;
    const bH = height * 4;

    const { data: rawHR } = await sharp(imgPath)
      .resize(bW, bH, { fit: 'fill' })
      .greyscale()
      .normalise()
      .linear(1 + contrast, -(contrast * 128))
      .toColourspace('b-w')
      .raw()
      .toBuffer({ resolveWithObject: true });

    const px = new Float32Array(bW * bH);
    for (let i = 0; i < px.length; i++) {
      const v = Math.max(0, Math.min(255, rawHR[i])) / 255;
      px[i] = invert ? 1 - v : v;
    }

    // FS dither to binary
    const errs = new Float32Array(bW * bH);
    const bits = new Uint8Array(bW * bH);
    for (let y = 0; y < bH; y++) {
      for (let x = 0; x < bW; x++) {
        const idx = y * bW + x;
        const val = Math.max(0, Math.min(1, px[idx] + errs[idx]));
        const on  = val >= 0.5 ? 1 : 0;
        bits[idx] = on;
        const err = val - on;
        if (x + 1 < bW)        errs[idx + 1]      += err * 7 / 16;
        if (y + 1 < bH) {
          if (x > 0)            errs[idx + bW - 1] += err * 3 / 16;
                                errs[idx + bW]     += err * 5 / 16;
          if (x + 1 < bW)      errs[idx + bW + 1] += err * 1 / 16;
        }
      }
    }

    // Standard braille Unicode bit layout for a 2×4 cell:
    //  col 0: dots 1(bit0) 2(bit1) 3(bit2) 7(bit6)
    //  col 1: dots 4(bit3) 5(bit4) 6(bit5) 8(bit7)
    const DOT = [
      [0,0,1],[0,1,2],[0,2,4],[0,3,64],
      [1,0,8],[1,1,16],[1,2,32],[1,3,128],
    ];

    let out = '';
    for (let cy = 0; cy < height; cy++) {
      for (let cx = 0; cx < width; cx++) {
        let code = 0;
        for (const [dc, dr, bit] of DOT) {
          if (bits[(cy * 4 + dr) * bW + (cx * 2 + dc)]) code |= bit;
        }
        out += String.fromCodePoint(0x2800 + code);
      }
      if (cy < height - 1) out += '\n';
    }
    return out;
  }

  // ── Dithering ─────────────────────────────────────────────────────────────

  if (dither === 'fs') {
    // Floyd-Steinberg: distribute quantisation error to 4 neighbours
    const errors = new Float32Array(width * height);

    let out = '';
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx  = y * width + x;
        const val  = Math.max(0, Math.min(1, pixels[idx] + errors[idx]));
        const ci   = Math.min(Math.floor(val * chars.length), chars.length - 1);
        out += chars[ci];

        // Quantisation error (difference between continuous val and snapped val)
        const snapped = ci / (chars.length - 1);
        const err = val - snapped;

        if (x + 1 < width)         errors[idx + 1]         += err * 7 / 16;
        if (y + 1 < height) {
          if (x > 0)               errors[idx + width - 1] += err * 3 / 16;
                                   errors[idx + width]     += err * 5 / 16;
          if (x + 1 < width)       errors[idx + width + 1] += err * 1 / 16;
        }
      }
      if (y < height - 1) out += '\n';
    }
    return out;
  }

  if (dither === 'bayer') {
    // Ordered Bayer dithering: threshold pixel against Bayer matrix value
    let out = '';
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx       = y * width + x;
        const threshold = BAYER_4X4[(y % 4) * 4 + (x % 4)];
        // Shift pixel value by scaled threshold before snapping
        const val = Math.max(0, Math.min(1, pixels[idx] + (threshold - 0.5) * 0.4));
        const ci  = Math.min(Math.floor(val * chars.length), chars.length - 1);
        out += chars[ci];
      }
      if (y < height - 1) out += '\n';
    }
    return out;
  }

  // ── Plain mapping (no dither) ─────────────────────────────────────────────
  let out = '';
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const val = pixels[y * width + x];
      const ci  = Math.min(Math.floor(val * chars.length), chars.length - 1);
      out += chars[ci];
    }
    if (y < height - 1) out += '\n';
  }
  return out;
}

// ── CLI ──────────────────────────────────────────────────────────────────────

const [, , imgPath, ...flags] = process.argv;

if (!imgPath || imgPath === '--help' || imgPath === '-h') {
  console.log(`
img-to-ascii — any image → dithered ASCII art

  node scripts/img-to-ascii.mjs <image> [options]

Options:
  --width=200              Output width in chars (default: 100)
  --chars=halftone         ${Object.keys(CHAR_SETS).join(' | ')}
  --dither=fs              none | fs (Floyd-Steinberg) | bayer
  --contrast=0.25          Contrast boost (default: 0.25)
  --no-invert              Bright pixels → dense chars
  --out=result.txt         Save to file

Best for newspaper halftone look:
  node scripts/img-to-ascii.mjs photo.jpg --width=180 --chars=halftone --dither=fs
  node scripts/img-to-ascii.mjs photo.jpg --width=200 --chars=stipple  --dither=bayer
`);
  process.exit(imgPath ? 0 : 1);
}

const opts = {};
let outFile = null;

for (const f of flags) {
  if (f.startsWith('--width='))    opts.width    = parseInt(f.split('=')[1], 10);
  if (f.startsWith('--chars='))    opts.charSet  = f.split('=')[1];
  if (f.startsWith('--contrast=')) opts.contrast = parseFloat(f.split('=')[1]);
  if (f.startsWith('--dither='))   opts.dither   = f.split('=')[1];
  if (f === '--no-invert')         opts.invert   = false;
  if (f.startsWith('--out='))      outFile       = f.split('=')[1];
}

try {
  const ascii = await imgToAscii(imgPath, opts);
  if (outFile) {
    writeFileSync(outFile, ascii, 'utf8');
    const lines = ascii.split('\n').length;
    const cols  = ascii.indexOf('\n');
    console.error(`✓ Saved to ${outFile}  (${cols} × ${lines} chars)`);
  } else {
    process.stdout.write(ascii + '\n');
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
