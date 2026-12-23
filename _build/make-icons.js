#!/usr/bin/env node
// One-time script: makes the SAARTI logo files, favicons, web manifest and social image.
//
//   node _build/make-icons.js
//
// Run it from the WEBSITE folder, again only when the logo changes. It reads (never writes)
// the app folder named in _build/site.config.json:
//   new-logo/icon.svg, new-logo/icon.png        the "Seedhi" icon (steps and dot on a blue tile)
//   assets/images/brand/saarti-wordmark.png      the only wordmark the website uses
// PNG sizes are made with the app's jimp-compact. The social image (og-image.png, 1200 x 630)
// is a headless Chrome screenshot of _build/og-template.html.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const SITE = path.resolve(__dirname, '..');
const BUILD = __dirname;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const NAVY = '#0B1F5C';

const config = JSON.parse(fs.readFileSync(path.join(BUILD, 'site.config.json'), 'utf8'));
const appDir = path.resolve(config.appDir);
const fromApp = (rel) => {
  const p = path.join(appDir, rel);
  if (!fs.existsSync(p)) throw new Error(`Not found in the app folder: ${rel}`);
  return p;
};
const out = (rel) => {
  const p = path.join(SITE, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  return p;
};
const made = [];

// Downscale in halving steps (bilinear), which stays sharp without jaggies
const resize = (Jimp, image, width) => {
  const img = image.clone();
  while (img.bitmap.width / 2 >= width) img.resize(Math.round(img.bitmap.width / 2), Jimp.AUTO, Jimp.RESIZE_BILINEAR);
  if (img.bitmap.width !== width) img.resize(width, Jimp.AUTO, Jimp.RESIZE_BICUBIC);
  return img;
};

(async () => {
  const Jimp = require(path.join(appDir, 'node_modules', 'jimp-compact'));

  // Icon as SVG: header, footer, About and the favicon
  const iconSvg = fs.readFileSync(fromApp('new-logo/icon.svg'), 'utf8');
  for (const rel of ['assets/images/brand/saarti-icon.svg', 'assets/images/favicon.svg']) {
    fs.writeFileSync(out(rel), iconSvg);
    made.push(rel);
  }

  // Icon as PNG in the sizes browsers and phones ask for
  const icon = await Jimp.read(fromApp('new-logo/icon.png'));
  for (const [rel, w] of [
    ['assets/images/favicon-32.png', 32],
    ['assets/images/apple-touch-icon.png', 180],
    ['assets/images/icon-192.png', 192],
    ['assets/images/icon-512.png', 512],
  ]) {
    await resize(Jimp, icon, w).writeAsync(out(rel));
    made.push(rel);
  }

  // Wordmark: the app's PNG, about 600 px wide
  const wordmarkRel = 'assets/images/brand/saarti-wordmark.png';
  try {
    const wm = await Jimp.read(fromApp('assets/images/brand/saarti-wordmark.png'));
    await (wm.bitmap.width > 600 ? resize(Jimp, wm, 600) : wm).writeAsync(out(wordmarkRel));
  } catch (e) {
    console.warn(`Could not resize the wordmark (${e.message}); copied as is.`);
    fs.copyFileSync(fromApp('assets/images/brand/saarti-wordmark.png'), out(wordmarkRel));
  }
  made.push(wordmarkRel);

  // Web app manifest
  fs.writeFileSync(out('site.webmanifest'), `${JSON.stringify({
    name: 'SAARTI',
    short_name: 'SAARTI',
    start_url: '/',
    display: 'browser',
    background_color: '#FFFFFF',
    theme_color: NAVY,
    icons: [
      { src: '/assets/images/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/assets/images/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }, null, 2)}\n`);
  made.push('site.webmanifest');

  // Social image: screenshot of the template (it loads the icon and wordmark made above)
  const ogRel = 'assets/images/og-image.png';
  const ogFile = out(ogRel);
  if (fs.existsSync(ogFile)) fs.unlinkSync(ogFile);
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=4000', `--screenshot=${ogFile}`,
    pathToFileURL(path.join(BUILD, 'og-template.html')).href,
  ], { stdio: 'ignore' });
  const og = await Jimp.read(ogFile);
  if (og.bitmap.width !== 1200 || og.bitmap.height !== 630) {
    og.cover(1200, 630, Jimp.HORIZONTAL_ALIGN_CENTER | Jimp.VERTICAL_ALIGN_TOP);
    await og.writeAsync(ogFile);
  }
  made.push(ogRel);

  console.log('Made:');
  made.forEach((f) => console.log(`  ${f} (${fs.statSync(path.join(SITE, f)).size} bytes)`));
})().catch((e) => {
  console.error(`make-icons failed: ${e.stack || e.message}`);
  process.exit(1);
});
