// === Core Conversion Logic ===

/**
 * Convert 8-bit RGB (0-255) to Sega Genesis 3-bit per channel (0-7).
 * Genesis stores colors as 16-bit words: 0000 BBB0 GGG0 RRR0
 */
function rgbToGenesis(r, g, b) {
  // Quantize each 8-bit channel to 3-bit (0-7)
  const gr = (r >> 5) & 0x07;
  const gg = (g >> 5) & 0x07;
  const gb = (b >> 5) & 0x07;

  // Build the 16-bit Genesis color word: 0000 BBB0 GGG0 RRR0
  const word = (gb << 9) | (gg << 5) | (gr << 1);

  return { r: gr, g: gg, b: gb, word };
}

/**
 * Convert Genesis 3-bit channel (0-7) back to approximate 8-bit RGB.
 */
function genesisToRgb(gr, gg, gb) {
  // Map 0-7 back to 0-255 range (multiply by ~36.43, or use (val << 5) | (val << 2) | (val >> 1))
  const toEight = (v) => Math.round(v * 255 / 7);
  return { r: toEight(gr), g: toEight(gg), b: toEight(gb) };
}

/**
 * Format a 16-bit word as hex string, zero-padded to 4 chars.
 */
function wordToHex(word) {
  return word.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Format a 16-bit word as two space-separated bytes (big-endian).
 */
function wordToBytesBE(word) {
  const hi = ((word >> 8) & 0xFF).toString(16).toUpperCase().padStart(2, '0');
  const lo = (word & 0xFF).toString(16).toUpperCase().padStart(2, '0');
  return `${hi} ${lo}`;
}

/**
 * Format a 16-bit word as two space-separated bytes (little-endian).
 */
function wordToBytesLE(word) {
  const hi = ((word >> 8) & 0xFF).toString(16).toUpperCase().padStart(2, '0');
  const lo = (word & 0xFF).toString(16).toUpperCase().padStart(2, '0');
  return `${lo} ${hi}`;
}

/**
 * Format a 16-bit word as grouped binary: XXXX XXXX XXXX XXXX
 */
function wordToBinary(word) {
  const bin = word.toString(2).padStart(16, '0');
  return `${bin.slice(0,4)} ${bin.slice(4,8)} ${bin.slice(8,12)} ${bin.slice(12,16)}`;
}

/**
 * Convert a hex color string to {r, g, b} (0-255).
 */
function hexToRgb(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) {
    hex = hex[0]+hex[0] + hex[1]+hex[1] + hex[2]+hex[2];
  }
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 0xFF, g: (n >> 8) & 0xFF, b: n & 0xFF };
}

/**
 * Convert {r, g, b} to hex string (no #).
 */
function rgbToHex(r, g, b) {
  return [r, g, b].map(c => c.toString(16).toUpperCase().padStart(2, '0')).join('');
}

// === DOM Elements ===
const colorPicker = document.getElementById('colorPicker');
const hexInput    = document.getElementById('hexInput');
const rInput      = document.getElementById('rInput');
const gInput      = document.getElementById('gInput');
const bInput      = document.getElementById('bInput');

const originalSwatch = document.getElementById('originalSwatch');
const genesisSwatch  = document.getElementById('genesisSwatch');

const genesisHex     = document.getElementById('genesisHex');
const genesisBytes   = document.getElementById('genesisBytes');
const genesisBytesLE = document.getElementById('genesisBytesLE');
const genesisBinary  = document.getElementById('genesisBinary');
const genR           = document.getElementById('genR');
const genG           = document.getElementById('genG');
const genB           = document.getElementById('genB');

const toast       = document.getElementById('toast');
const paletteGrid = document.getElementById('paletteGrid');

// === Update UI ===

function updateOutput(r, g, b) {
  const gen = rgbToGenesis(r, g, b);
  const approx = genesisToRgb(gen.r, gen.g, gen.b);

  // Swatches
  originalSwatch.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
  genesisSwatch.style.backgroundColor  = `rgb(${approx.r}, ${approx.g}, ${approx.b})`;

  // Values
  genesisHex.textContent     = wordToHex(gen.word);
  genesisBytes.textContent   = wordToBytesBE(gen.word);
  genesisBytesLE.textContent = wordToBytesLE(gen.word);
  genesisBinary.textContent  = wordToBinary(gen.word);
  genR.textContent = gen.r;
  genG.textContent = gen.g;
  genB.textContent = gen.b;
}

function setFromRgb(r, g, b, skipElement) {
  if (skipElement !== hexInput)    hexInput.value    = rgbToHex(r, g, b);
  if (skipElement !== colorPicker) colorPicker.value = '#' + rgbToHex(r, g, b);
  if (skipElement !== rInput)      rInput.value      = r;
  if (skipElement !== gInput)      gInput.value      = g;
  if (skipElement !== bInput)      bInput.value      = b;
  updateOutput(r, g, b);
}

// === Event Listeners ===

colorPicker.addEventListener('input', () => {
  const { r, g, b } = hexToRgb(colorPicker.value);
  setFromRgb(r, g, b, colorPicker);
});

hexInput.addEventListener('input', () => {
  const val = hexInput.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
  hexInput.value = val;
  if (val.length === 6 || val.length === 3) {
    const { r, g, b } = hexToRgb(val);
    setFromRgb(r, g, b, hexInput);
  }
});

[rInput, gInput, bInput].forEach(input => {
  input.addEventListener('input', () => {
    let r = parseInt(rInput.value) || 0;
    let g = parseInt(gInput.value) || 0;
    let b = parseInt(bInput.value) || 0;
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    setFromRgb(r, g, b, input);
  });
});

// === Copy Buttons ===

let toastTimeout;
document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    if (target) {
      navigator.clipboard.writeText(target.textContent.trim()).then(() => {
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toast.classList.remove('show'), 1500);
      });
    }
  });
});

// === Generate Full Palette ===

function buildPalette() {
  const fragment = document.createDocumentFragment();
  for (let b = 0; b < 8; b++) {
    for (let g = 0; g < 8; g++) {
      for (let r = 0; r < 8; r++) {
        const approx = genesisToRgb(r, g, b);
        const word = (b << 9) | (g << 5) | (r << 1);
        const cell = document.createElement('div');
        cell.className = 'palette-cell';
        cell.style.backgroundColor = `rgb(${approx.r}, ${approx.g}, ${approx.b})`;
        cell.title = `#${rgbToHex(approx.r, approx.g, approx.b)} → 0x${wordToHex(word)}`;
        cell.addEventListener('click', () => {
          setFromRgb(approx.r, approx.g, approx.b);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        fragment.appendChild(cell);
      }
    }
  }
  paletteGrid.appendChild(fragment);
}

// === Init ===
updateOutput(255, 255, 255);
buildPalette();
