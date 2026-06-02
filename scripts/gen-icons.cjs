// Icon generator for PWA - generates PNG files using canvas
// Usage: node scripts/gen-icons.cjs

const fs = require('fs');
const path = require('path');

// Simple PNG encoder without external deps
function createPNG(width, height, pixels) {
  const zlib = require('zlib');
  
  function writeUint32(buf, offset, value) {
    buf[offset] = (value >>> 24) & 0xff;
    buf[offset + 1] = (value >>> 16) & 0xff;
    buf[offset + 2] = (value >>> 8) & 0xff;
    buf[offset + 3] = value & 0xff;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c;
    }
    for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const typeBytes = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4);
    writeUint32(len, 0, data.length);
    const crcBuf = Buffer.concat([typeBytes, data]);
    const crcVal = Buffer.alloc(4);
    writeUint32(crcVal, 0, crc32(crcBuf));
    return Buffer.concat([len, typeBytes, data, crcVal]);
  }

  // Raw scanlines with filter byte
  const rawLines = [];
  for (let y = 0; y < height; y++) {
    const line = Buffer.alloc(1 + width * 4);
    line[0] = 0; // filter none
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      line[1 + x * 4] = pixels[idx];
      line[1 + x * 4 + 1] = pixels[idx + 1];
      line[1 + x * 4 + 2] = pixels[idx + 2];
      line[1 + x * 4 + 3] = pixels[idx + 3];
    }
    rawLines.push(line);
  }

  const rawData = Buffer.concat(rawLines);
  const compressed = zlib.deflateSync(rawData);

  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  writeUint32(ihdrData, 0, width);
  writeUint32(ihdrData, 4, height);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 2; // color type: RGB - we'll use RGBA so 6
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;

  return Buffer.concat([
    header,
    chunk('IHDR', ihdrData),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function drawIcon(size) {
  const pixels = new Uint8Array(size * size * 4);
  const bg = { r: 26, g: 86, b: 219, a: 255 }; // #1A56DB

  // Fill background
  for (let i = 0; i < size * size; i++) {
    pixels[i * 4] = bg.r;
    pixels[i * 4 + 1] = bg.g;
    pixels[i * 4 + 2] = bg.b;
    pixels[i * 4 + 3] = bg.a;
  }

  // Draw rounded rectangle clipping (optional, skip for simplicity)
  // Draw "PQ" text as simple pixel art blocks (P and Q)
  // Using a simple bitmap font approach
  
  const fontSize = Math.round(size * 0.42);
  const centerX = size / 2;
  const centerY = size / 2;

  // Simple letter drawing: use filled rectangles to simulate a bold P and Q
  function fillRect(x, y, w, h, r, g, b, a) {
    for (let py = Math.max(0, y); py < Math.min(size, y + h); py++) {
      for (let px = Math.max(0, x); px < Math.min(size, x + w); px++) {
        const idx = (py * size + px) * 4;
        pixels[idx] = r;
        pixels[idx + 1] = g;
        pixels[idx + 2] = b;
        pixels[idx + 3] = a;
      }
    }
  }

  function fillCircle(cx, cy, radius, r, g, b, a) {
    for (let py = Math.round(cy - radius); py <= Math.round(cy + radius); py++) {
      for (let px = Math.round(cx - radius); px <= Math.round(cx + radius); px++) {
        const dx = px - cx;
        const dy = py - cy;
        if (dx * dx + dy * dy <= radius * radius) {
          if (py >= 0 && py < size && px >= 0 && px < size) {
            const idx = (py * size + px) * 4;
            pixels[idx] = r;
            pixels[idx + 1] = g;
            pixels[idx + 2] = b;
            pixels[idx + 3] = a;
          }
        }
      }
    }
  }

  const sw = Math.max(2, Math.round(size * 0.055)); // stroke width
  const lh = Math.round(size * 0.44); // letter height
  const lw = Math.round(size * 0.22); // letter width
  const gap = Math.round(size * 0.05); // gap between letters
  
  // Total width: lw + gap + lw
  const totalW = lw * 2 + gap;
  const startX = Math.round(centerX - totalW / 2);
  const startY = Math.round(centerY - lh / 2);

  const W = 255, W_A = 255;

  // === P ===
  const px = startX;
  const py = startY;
  const pr = Math.round(lw * 0.55); // P bump radius
  // Vertical bar
  fillRect(px, py, sw, lh, W, W, W, W_A);
  // Top of P bump: two horizontal bars + arc approximated as rect
  fillRect(px, py, lw - pr + sw, sw, W, W, W, W_A);
  fillRect(px, py + Math.round(lh * 0.45), lw - pr + sw, sw, W, W, W, W_A);
  // P bump circle
  fillCircle(px + lw - pr, py + Math.round(lh * 0.225), pr - sw / 2, bg.r, bg.g, bg.b, bg.a);
  fillCircle(px + lw - pr, py + Math.round(lh * 0.225), pr, W, W, W, W_A);
  // Erase inside bump
  fillCircle(px + lw - pr, py + Math.round(lh * 0.225), pr - sw, bg.r, bg.g, bg.b, bg.a);

  // === Q ===
  const qx = startX + lw + gap;
  const qy = startY;
  const qr = Math.round(lw * 0.5);
  const qcx = qx + qr;
  const qcy = qy + Math.round(lh * 0.48);
  // Outer circle
  fillCircle(qcx, qcy, qr, W, W, W, W_A);
  // Inner circle (erase)
  fillCircle(qcx, qcy, qr - sw, bg.r, bg.g, bg.b, bg.a);
  // Tail of Q
  fillRect(qx + Math.round(lw * 0.55), qy + Math.round(lh * 0.6), sw, Math.round(lh * 0.45), W, W, W, W_A);

  return createPNG(size, size, pixels);
}

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), drawIcon(192));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), drawIcon(512));

console.log('✓ Icons generated: icon-192.png and icon-512.png');
