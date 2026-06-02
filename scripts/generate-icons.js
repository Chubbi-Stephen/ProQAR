// Script to generate PWA icons using Canvas API
// Run in browser console or as a Node script with canvas package

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#1A56DB';
  ctx.fillRect(0, 0, size, size);

  // Rounded corners (clip)
  // Text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.round(size * 0.38)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PQ', size / 2, size / 2 + size * 0.03);

  return canvas.toBuffer('image/png');
}

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), generateIcon(192));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), generateIcon(512));

console.log('Icons generated!');
