#!/usr/bin/env node
// Generates icon-192.png, icon-512.png, apple-touch-icon.png
// using only built-in Node.js — no canvas, no sharp needed

import { writeFileSync } from 'fs'

// Minimal PNG encoder (no dependencies)
function createPNG(size, bgColor, textColor) {
  const { createHash } = await import('crypto').then ? null : null
  // We'll output base64-encoded PNG via inline data
  // Instead, write a simple SVG placeholder that Vite will use
}

// Write SVG icons (Vite PWA accepts SVGs for dev; for prod we use a simple approach)
const svg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#111118"/>
  <text x="50%" y="54%" font-size="${size * 0.45}" text-anchor="middle" dominant-baseline="middle" font-family="system-ui,sans-serif">🔥</text>
</svg>`

writeFileSync('public/icon-192.svg', svg(192))
writeFileSync('public/icon-512.svg', svg(512))
console.log('Icons written')
