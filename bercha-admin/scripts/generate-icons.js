const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Create SVG icons for Bercha Admin with BA + Khat leaf design
const assetsDir = path.join(__dirname, '../assets/images');

// Main icon SVG (1024x1024) - BA with khat leaf
const iconSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#10b981"/>
      <stop offset="100%" style="stop-color:#059669"/>
    </linearGradient>
  </defs>
  <!-- Background -->
  <rect width="1024" height="1024" rx="200" fill="url(#bgGrad)"/>
  <!-- Khat Leaf behind text -->
  <g transform="translate(512, 200) scale(2.5)">
    <path d="M0 0 C-20 40 -15 80 0 120 C15 80 20 40 0 0" fill="#34d399" opacity="0.6"/>
    <path d="M0 20 C-15 50 -10 90 0 120" stroke="#065f46" stroke-width="2" fill="none"/>
  </g>
  <!-- BA Text -->
  <text x="512" y="620" font-family="Arial Black, sans-serif" font-size="380" font-weight="900" fill="white" text-anchor="middle">BA</text>
  <!-- Small leaf accent -->
  <g transform="translate(750, 350) rotate(30) scale(1.2)">
    <path d="M0 0 C-10 20 -8 40 0 60 C8 40 10 20 0 0" fill="#6ee7b7"/>
  </g>
</svg>`;

// Android foreground (transparent background, just the content)
const androidForegroundSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <!-- Khat Leaf behind text -->
  <g transform="translate(512, 200) scale(2.5)">
    <path d="M0 0 C-20 40 -15 80 0 120 C15 80 20 40 0 0" fill="#34d399" opacity="0.6"/>
    <path d="M0 20 C-15 50 -10 90 0 120" stroke="#065f46" stroke-width="2" fill="none"/>
  </g>
  <!-- BA Text -->
  <text x="512" y="620" font-family="Arial Black, sans-serif" font-size="380" font-weight="900" fill="white" text-anchor="middle">BA</text>
  <!-- Small leaf accent -->
  <g transform="translate(750, 350) rotate(30) scale(1.2)">
    <path d="M0 0 C-10 20 -8 40 0 60 C8 40 10 20 0 0" fill="#6ee7b7"/>
  </g>
</svg>`;

// Android background (solid green)
const androidBackgroundSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="#10b981"/>
</svg>`;

// Splash icon (smaller, centered)
const splashSvg = `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <!-- Khat Leaf -->
  <g transform="translate(256, 80) scale(1.5)">
    <path d="M0 0 C-20 40 -15 80 0 120 C15 80 20 40 0 0" fill="#34d399" opacity="0.8"/>
    <path d="M0 20 C-15 50 -10 90 0 120" stroke="#065f46" stroke-width="2" fill="none"/>
  </g>
  <!-- BA Text -->
  <text x="256" y="380" font-family="Arial Black, sans-serif" font-size="180" font-weight="900" fill="white" text-anchor="middle">BA</text>
</svg>`;

// Favicon (small)
const faviconSvg = `<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="12" fill="#10b981"/>
  <text x="32" y="45" font-family="Arial Black, sans-serif" font-size="28" font-weight="900" fill="white" text-anchor="middle">BA</text>
</svg>`;

// Monochrome icon
const monochromeSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(512, 200) scale(2.5)">
    <path d="M0 0 C-20 40 -15 80 0 120 C15 80 20 40 0 0" fill="white" opacity="0.6"/>
  </g>
  <text x="512" y="620" font-family="Arial Black, sans-serif" font-size="380" font-weight="900" fill="white" text-anchor="middle">BA</text>
</svg>`;

// Save SVG files
fs.writeFileSync(path.join(assetsDir, 'icon.svg'), iconSvg);
fs.writeFileSync(path.join(assetsDir, 'android-icon-foreground.svg'), androidForegroundSvg);
fs.writeFileSync(path.join(assetsDir, 'android-icon-background.svg'), androidBackgroundSvg);
fs.writeFileSync(path.join(assetsDir, 'splash-icon.svg'), splashSvg);
fs.writeFileSync(path.join(assetsDir, 'favicon.svg'), faviconSvg);
fs.writeFileSync(path.join(assetsDir, 'android-icon-monochrome.svg'), monochromeSvg);

console.log('✅ SVG icons generated in assets/images/');

// Convert SVGs to PNGs
async function convertToPng() {
  try {
    // Main icon 1024x1024
    await sharp(Buffer.from(iconSvg))
      .resize(1024, 1024)
      .png()
      .toFile(path.join(assetsDir, 'icon.png'));
    console.log('✅ icon.png created (1024x1024)');

    // Android foreground 1024x1024
    await sharp(Buffer.from(androidForegroundSvg))
      .resize(1024, 1024)
      .png()
      .toFile(path.join(assetsDir, 'android-icon-foreground.png'));
    console.log('✅ android-icon-foreground.png created (1024x1024)');

    // Android background 1024x1024
    await sharp(Buffer.from(androidBackgroundSvg))
      .resize(1024, 1024)
      .png()
      .toFile(path.join(assetsDir, 'android-icon-background.png'));
    console.log('✅ android-icon-background.png created (1024x1024)');

    // Monochrome 1024x1024
    await sharp(Buffer.from(monochromeSvg))
      .resize(1024, 1024)
      .png()
      .toFile(path.join(assetsDir, 'android-icon-monochrome.png'));
    console.log('✅ android-icon-monochrome.png created (1024x1024)');

    // Splash icon 512x512
    await sharp(Buffer.from(splashSvg))
      .resize(512, 512)
      .png()
      .toFile(path.join(assetsDir, 'splash-icon.png'));
    console.log('✅ splash-icon.png created (512x512)');

    // Favicon 64x64
    await sharp(Buffer.from(faviconSvg))
      .resize(64, 64)
      .png()
      .toFile(path.join(assetsDir, 'favicon.png'));
    console.log('✅ favicon.png created (64x64)');

    console.log('');
    console.log('🎉 All icons generated successfully!');
  } catch (error) {
    console.error('Error converting to PNG:', error);
  }
}

convertToPng();
