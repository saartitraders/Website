#!/usr/bin/env node
// Builds the SAARTI website (saarti.in) into this WEBSITE folder.
//
//   node _build/build-site.js --preview   draft build: warns about [TO BE FILLED] and shows a
//                                         yellow "Preview: not final" bar on every page
//   node _build/build-site.js             final build: stops if [TO BE FILLED] is still used
//
// Run it from the WEBSITE folder, after _build/make-icons.js has made the logo files once.
// Read from the app folder named in _build/site.config.json (only read, never written):
//   constants/theme.ts       brand colours (BRAND_NAVY, BRAND_BLUE, BRAND_SKY, muted text)
//   constants/appInfo.ts     name, company, contact emails
//   constants/faqContent.ts  FAQ questions and answers
//   dist-legal/*/index.html  Privacy Policy, Terms, Delete account: the document content is
//                            copied word for word; the build checks that its text is unchanged
// The .ts files are transpiled in memory with the app's own typescript package.
// All other text is in _build/site-content.js.

const fs = require('fs');
const path = require('path');

const SITE = path.resolve(__dirname, '..');
const BUILD = __dirname;
const PREVIEW = process.argv.includes('--preview');
const MARKER = '[TO BE FILLED]';
const ORIGIN = 'https://saarti.in';
const LEGAL_DATE = '23 December 2026';

const written = [];
const fail = (msg) => {
  console.error(`\nSTOPPED: ${msg}\n${written.length ? 'Some files were already written; fix this and build again.' : 'Nothing was written.'}\n`);
  process.exit(1);
};

// ── Config: where the app is ────────────────────────────────────────────────────

const configPath = path.join(BUILD, 'site.config.json');
if (!fs.existsSync(configPath)) {
  fail('_build/site.config.json is missing. Copy _build/site.config.example.json to _build/site.config.json and set "appDir" to the SAARTI app folder on this computer.');
}
let config;
try {
  config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
} catch (e) {
  fail(`_build/site.config.json is not valid JSON (${e.message}). Windows paths need double backslashes: "F:\\\\SAARTI\\\\Saarti-DebtFree".`);
}
const appDir = typeof config.appDir === 'string' ? path.resolve(config.appDir) : '';
if (!appDir) fail('"appDir" is not set in _build/site.config.json. Set it to the SAARTI app folder, e.g. "F:\\\\SAARTI\\\\Saarti-DebtFree".');
const LEGAL_SOURCES = {
  'privacy-policy.html': 'dist-legal/privacy/index.html',
  'terms-and-conditions.html': 'dist-legal/terms/index.html',
  'delete-account.html': 'dist-legal/delete-account/index.html',
};
const APP_FILES = ['constants/theme.ts', 'constants/appInfo.ts', 'constants/faqContent.ts', ...Object.values(LEGAL_SOURCES), 'node_modules/typescript'];
const notFound = APP_FILES.filter((p) => !fs.existsSync(path.join(appDir, p)));
if (notFound.length) {
  fail(`"appDir" in _build/site.config.json is "${appDir}", but this is not the SAARTI app folder (not found there: ${notFound.join(', ')}). Fix "appDir" and run again.`);
}
if (SITE === appDir || SITE.startsWith(appDir + path.sep)) fail('The WEBSITE folder must not be inside the app folder.');

// Logo files made once by _build/make-icons.js
const BRAND_FILES = [
  'assets/images/brand/saarti-icon.svg', 'assets/images/brand/saarti-wordmark.png',
  'assets/images/favicon.svg', 'assets/images/favicon-32.png', 'assets/images/apple-touch-icon.png',
  'assets/images/icon-192.png', 'assets/images/icon-512.png', 'assets/images/og-image.png', 'site.webmanifest',
];
const noBrand = BRAND_FILES.filter((p) => !fs.existsSync(path.join(SITE, p)));
if (noBrand.length) fail(`Logo files are missing (${noBrand.join(', ')}). Run "node _build/make-icons.js" first.`);

// ── Load the app's TypeScript constants (read-only) ─────────────────────────────

const ts = require(path.join(appDir, 'node_modules', 'typescript'));

const loadTs = (relPath, modules = {}) => {
  const source = fs.readFileSync(path.join(appDir, relPath), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: relPath,
  });
  const mod = { exports: {} };
  const localRequire = (name) => {
    if (name in modules) return modules[name];
    throw new Error(`${relPath} imports "${name}", which build-site.js does not provide`);
  };
  new Function('exports', 'require', 'module', outputText)(mod.exports, localRequire, mod);
  return mod.exports;
};

const content = require('./site-content.js');

let appInfo, faqContent, theme;
try {
  // theme.ts only needs Platform.select from react-native, for the shadow style
  theme = loadTs('constants/theme.ts', { 'react-native': { Platform: { select: (o) => o.default } } });
  appInfo = loadTs('constants/appInfo.ts');
  faqContent = loadTs('constants/faqContent.ts', { '@/constants/appInfo': appInfo });
} catch (e) {
  fail(`Could not read the app's constants: ${e.message}`);
}

const { APP_NAME, COMPANY_NAME, SUPPORT_EMAIL, CONTACT_EMAILS } = appInfo;
const { FAQ_ITEMS } = faqContent;
const { HOME, ABOUT, PAGES, FAQ_CATEGORIES, FOOTER_DISCLAIMER, PRODUCT_LINE, SCREENS } = content;
const YEAR = new Date().getFullYear();

const BRAND = { navy: theme.BRAND_NAVY, blue: theme.BRAND_BLUE, sky: theme.BRAND_SKY, muted: theme.colors.textSecondary };
const noColour = Object.keys(BRAND).filter((k) => !/^#[0-9A-Fa-f]{6}$/.test(BRAND[k] || ''));
if (noColour.length) fail(`Colours missing in the app's constants/theme.ts: ${noColour.join(', ')}`);

const warnings = [];
const warn = (msg) => warnings.push(msg);

// ── [TO BE FILLED] check ────────────────────────────────────────────────────────

const strings = (v) => (typeof v === 'string' ? [v]
  : Array.isArray(v) ? v.flatMap(strings)
    : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

const legalHtml = Object.fromEntries(Object.entries(LEGAL_SOURCES)
  .map(([file, rel]) => [file, fs.readFileSync(path.join(appDir, rel), 'utf8')]));

const usedTexts = {
  'Legal pages (dist-legal)': Object.values(legalHtml),
  'FAQ (faq.html, index.html)': FAQ_ITEMS,
  'Contact details (every page)': [CONTACT_EMAILS, SUPPORT_EMAIL, COMPANY_NAME],
  '_build/site-content.js': content,
};
const markerIn = Object.keys(usedTexts).filter((k) => strings(usedTexts[k]).some((s) => s.includes(MARKER)));
const hasMarkers = markerIn.length > 0;
if (hasMarkers) {
  const list = `"${MARKER}" is still in: ${markerIn.join('; ')}.`;
  if (!PREVIEW) fail(`${list}\nFill them in, or run with --preview for a draft.`);
  warn(list);
}

// ── HTML helpers ────────────────────────────────────────────────────────────────

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const MARKER_HTML = esc(MARKER);

// Escapes the text, links email addresses and (in preview) highlights [TO BE FILLED]
const inline = (s) => esc(s)
  .replace(EMAIL_RE, (m) => `<a href="mailto:${m}">${m}</a>`)
  .split(MARKER_HTML).join(`<mark class="todo">${MARKER_HTML}</mark>`);

const decode = (s) => String(s)
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&amp;/g, '&');
// Plain text of an HTML fragment: tags removed, entities decoded, white space collapsed
const plainText = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const slug = (s) => String(s).toLowerCase()
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64).replace(/-+$/, '');

const mailto = (email, subject) => `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

const ICONS = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21h4"/>',
  chart: '<path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  bank: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M8 14l2 2 4-4"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  fileDone: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="m9 14 6 0"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  swap: '<path d="M3 7h14l-3-3M21 17H7l3 3"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 21h16"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  bin: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
};
const icon = (name, width = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// ── Images ──────────────────────────────────────────────────────────────────────

const hasFile = (rel) => fs.existsSync(path.join(SITE, rel));

// Pixel size of a PNG or WebP file (for width/height attributes); null if unknown
const imageSize = (rel) => {
  const b = fs.readFileSync(path.join(SITE, rel));
  if (b.toString('ascii', 1, 4) === 'PNG') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (chunk === 'VP8L') {
      const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]];
      return { w: 1 + (b0 | ((b1 & 0x3f) << 8)), h: 1 + ((b1 >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10)) };
    }
    if (chunk === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  return null;
};

const WORDMARK = 'assets/images/brand/saarti-wordmark.png';
const WORDMARK_SIZE = imageSize(WORDMARK) || { w: 600, h: 88 };
const ICON_SVG = 'assets/images/brand/saarti-icon.svg';

// Icon + wordmark. The wordmark is the app's PNG; on dark backgrounds CSS turns it white.
const lockup = (L, { height = 22, lazy = false } = {}) => {
  const w = Math.round((WORDMARK_SIZE.w / WORDMARK_SIZE.h) * height);
  const lz = lazy ? ' loading="lazy" decoding="async"' : '';
  return `<img class="b-icon" src="${L(ICON_SVG)}" alt="" width="40" height="40"${lz}><img class="b-word" src="${L(WORDMARK)}" alt="${esc(APP_NAME)}" width="${w}" height="${height}"${lz}>`;
};

// Phone frame with the screenshot assets/images/screens/<name>.webp. A missing screenshot is
// never shown as a placeholder: phone() returns '' and the build lists it as a warning.
const missingScreens = new Set();
const screenPath = (name) => `assets/images/screens/${name}.webp`;
const hasScreen = (name) => {
  if (!SCREENS[name]) fail(`site-content.js uses a screenshot "${name}" that is not in SCREENS.`);
  if (hasFile(screenPath(name))) return true;
  missingScreens.add(screenPath(name));
  return false;
};
const phone = (name, { lazy = false } = {}) => {
  if (!hasScreen(name)) return '';
  const rel = screenPath(name);
  const size = imageSize(rel) || { w: 1080, h: 2400 };
  const inner = `<img src="${rel}" alt="${esc(SCREENS[name].alt)}" width="${size.w}" height="${size.h}"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
  return `<div class="phone"><div class="scr">${inner}</div></div>`;
};

// ── Waves (ported from the app's components/LoginScene.tsx) ─────────────────────
// y = amp·sin(a) + 0.28·amp·sin(2a + 1), a = 2πx / W. Each path is two widths wide; CSS slides
// it by exactly one width (translateX -50% of the 200%-wide SVG), so the loop never jumps.

const HARMONIC = 0.28;
const PEAK = 1 + HARMONIC;
const SEAM = 2;
const WAVE_W = 1440; // one period, in viewBox units; stretched to the page width

const curve = (pts) => {
  const f = (n) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)}`
      + ` ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
};

const wavePath = (amp, curveY, boxH) => {
  const total = WAVE_W * 2;
  const n = 48; // 24 points per period
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = (total * i) / n;
    const a = (2 * Math.PI * x) / WAVE_W;
    pts.push([x, curveY - (amp * Math.sin(a) + HARMONIC * amp * Math.sin(2 * a + 1))]);
  }
  return `${curve(pts)} L${total} ${boxH.toFixed(1)} L0 ${boxH.toFixed(1)} Z`;
};

// layers: back first, front last (raise 0). dir -1 = moves left, 1 = moves right.
const waveBand = (cls, layers) => {
  const front = layers[layers.length - 1];
  const baseline = Math.max(...layers.map((w) => w.raise + PEAK * w.amp));
  const height = Math.ceil(baseline + PEAK * front.amp + SEAM);
  const svgs = layers.map((w) => `<svg class="${w.dir < 0 ? 'w-l' : 'w-r'}" style="--d:${w.ms / 1000}s" viewBox="0 0 ${WAVE_W * 2} ${height}" preserveAspectRatio="none" focusable="false"><path fill="${w.color}"${w.opacity < 1 ? ` fill-opacity="${w.opacity}"` : ''} d="${wavePath(w.amp, baseline - w.raise, height)}"/></svg>`);
  return `<div class="wave ${cls}" style="height:${height}px" aria-hidden="true">${svgs.join('')}</div>`;
};

const SKY_OPACITY = 0.35;
// Hero bottom: white in front (9 s, to the left), sky behind it (13 s, to the right)
const HERO_WAVE = waveBand('wave-hero', [
  { amp: 12, raise: 9, ms: 13000, dir: 1, color: BRAND.sky, opacity: SKY_OPACITY },
  { amp: 12, raise: 0, ms: 9000, dir: -1, color: '#FFFFFF', opacity: 1 },
]);
// Footer top: navy in front, sky behind it
const FOOTER_WAVE = waveBand('wave-foot', [
  { amp: 12, raise: 12, ms: 14000, dir: -1, color: BRAND.sky, opacity: SKY_OPACITY },
  { amp: 11, raise: 0, ms: 10000, dir: 1, color: BRAND.navy, opacity: 1 },
]);

// ── Shared page parts ───────────────────────────────────────────────────────────

const write = (rel, text) => {
  const file = path.join(SITE, rel);
  if (!file.startsWith(SITE + path.sep)) throw new Error(`Refusing to write outside WEBSITE: ${file}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
  written.push(rel);
};

// 404.html can be served at any address, so it uses root links; other pages use relative links
const linker = (root) => (p) => (root ? `/${p === 'index.html' ? '' : p}` : p);

// The app is not live yet: never a download link, only "Coming soon"
const soonButton = (cls = '', label = 'Coming soon on Google Play') => `<span class="btn btn-primary ${cls}" aria-disabled="true">${icon('phone')}${label}</span>`;

const NAV = [
  { label: 'Home', href: 'index.html', key: 'index.html' },
  { label: 'Features', href: 'index.html#features' },
  { label: 'How it works', href: 'index.html#how' },
  { label: 'CIBIL', href: 'index.html#cibil' },
  { label: 'FAQ', href: 'faq.html', key: 'faq.html' },
  { label: 'About', href: 'about.html', key: 'about.html' },
  { label: 'Contact', href: 'contact.html', key: 'contact.html' },
];

const grievance = CONTACT_EMAILS.find((c) => c.key === 'grievance');

const header = (page, L) => `<div class="util"><div class="wrap">
  <a class="mail" href="${mailto(SUPPORT_EMAIL)}">${icon('mail')}${esc(SUPPORT_EMAIL)}</a>
  <div class="util-r"><a href="${L('faq.html')}">Help &amp; FAQ</a>${grievance ? `<a href="${L('contact.html')}#grievance">Grievance Officer</a>` : ''}<a href="${L('delete-account.html')}">Delete account</a></div>
</div></div>
<header class="nav"><div class="wrap">
  <a class="brand" href="${L('index.html')}" aria-label="${esc(APP_NAME)} home">${lockup(L)}</a>
  <nav class="links" id="menu" aria-label="Main">${NAV.map((n) => `<a href="${L(n.href)}"${n.key === page ? ' class="on" aria-current="page"' : ''}>${n.label}</a>`).join('')}<a class="m-only" href="${L('privacy-policy.html')}">Privacy Policy</a><a class="m-only" href="${L('delete-account.html')}">Delete account</a>${soonButton('btn-sm m-only')}</nav>
  <span class="nav-cta">${soonButton('btn-sm', 'Coming soon')}</span>
  <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><svg class="lines" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICONS.menu}</svg><svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICONS.close}</svg></button>
</div></header>`;

const footer = (L) => `<footer>${FOOTER_WAVE}<div class="wrap">
  <div class="f-grid">
    <div class="f-brand">
      <a class="brand" href="${L('index.html')}" aria-label="${esc(APP_NAME)} home">${lockup(L, { lazy: true })}</a>
      <p class="product">${esc(PRODUCT_LINE)}</p>
      <p class="disc">${esc(FOOTER_DISCLAIMER)}</p>
    </div>
    <div><h2>Pages</h2><ul><li><a href="${L('index.html')}">Home</a></li><li><a href="${L('index.html#features')}">Features</a></li><li><a href="${L('faq.html')}">Help &amp; FAQ</a></li><li><a href="${L('about.html')}">About</a></li><li><a href="${L('contact.html')}">Contact</a></li></ul></div>
    <div><h2>Legal</h2><ul><li><a href="${L('privacy-policy.html')}">Privacy Policy</a></li><li><a href="${L('terms-and-conditions.html')}">Terms of Service</a></li><li><a href="${L('delete-account.html')}">Delete account</a></li></ul></div>
    <div><h2>Contact</h2><ul>${CONTACT_EMAILS.map((c) => `<li>${inline(c.title)}<br><a class="mail" href="${mailto(c.email, c.subject)}">${esc(c.email)}</a></li>`).join('')}</ul></div>
  </div>
  <div class="f-bot"><span>© ${YEAR} ${esc(COMPANY_NAME)}</span><nav aria-label="Legal"><a href="${L('privacy-policy.html')}">Privacy Policy</a><a href="${L('terms-and-conditions.html')}">Terms</a><a href="${L('delete-account.html')}">Delete account</a></nav></div>
</div></footer>`;

const layout = ({ file, body, root = false, noindex = false, active = file }) => {
  const L = linker(root);
  const meta = PAGES[file];
  const url = file === 'index.html' ? `${ORIGIN}/` : `${ORIGIN}/${file}`;
  const og = `${ORIGIN}/assets/images/og-image.png`;
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="theme-color" content="${BRAND.navy}">
<meta name="robots" content="${noindex ? 'noindex' : 'index,follow'}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="${L('assets/images/favicon.svg')}">
<link rel="icon" type="image/png" sizes="32x32" href="${L('assets/images/favicon-32.png')}">
<link rel="apple-touch-icon" href="${L('assets/images/apple-touch-icon.png')}">
<link rel="manifest" href="${L('site.webmanifest')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(APP_NAME)}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="SAARTI logo. Track your credit cards, loans and EMIs in one place. Android app, coming soon.">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${og}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap">
<link rel="stylesheet" href="${L('assets/css/style.css')}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${PREVIEW ? `<div class="preview-bar" role="note">Preview: not final.${hasMarkers ? ` Some texts still say <mark>${MARKER_HTML}</mark>.` : ''}${missingScreens.size ? ' Some screenshots are missing and hidden.' : ''}</div>\n` : ''}${header(active, L)}
<main id="main">
${body}
</main>
${footer(L)}
<script src="${L('assets/js/main.js')}" defer></script>
</body>
</html>
`;
};

// Navy band at the top of inner pages, with the same wave as the home hero
const pageHero = (inner) => `<section class="page-hero"><div class="wrap">
${inner}
</div>${HERO_WAVE}</section>`;

const scard = (c) => `<div class="scard c-${c.colour}"><div class="top">Your bank<small>Example</small></div><div class="chip"></div><div class="num">•••• ${esc(c.last4)}</div><div class="bot"><span>${esc(c.left)}</span><span>${esc(c.right)}</span></div></div>`;

// ── FAQ: categories and anchors ─────────────────────────────────────────────────

const faq = FAQ_ITEMS.map((item) => ({ ...item, id: slug(item.q), cat: null }));
for (const cat of FAQ_CATEGORIES) {
  for (const q of cat.questions) {
    const found = faq.find((f) => f.q === q);
    if (!found) warn(`site-content.js FAQ category "${cat.name}" lists a question that is not in the app: "${q}"`);
    else found.cat = cat.id;
  }
}
for (const f of faq) {
  if (!f.cat) {
    f.cat = FAQ_CATEGORIES[0].id;
    warn(`FAQ question not in any category, put in "${FAQ_CATEGORIES[0].name}": "${f.q}"`);
  }
}
const faqInCat = (cat) => cat.questions.map((q) => faq.find((f) => f.q === q && f.cat === cat.id)).filter(Boolean);
FAQ_CATEGORIES.forEach((cat) => {
  const n = faqInCat(cat).length;
  if (n < HOME.faq.perCategory) warn(`FAQ category "${cat.name}" has only ${n} question(s); the home page shows ${n} instead of ${HOME.faq.perCategory}.`);
});
const faqAnchor = (q) => {
  if (!q) return null;
  const f = faq.find((x) => x.q === q);
  if (!f) warn(`Feature "Learn more" link points to a question that is not in the app FAQ: "${q}" (link removed)`);
  return f ? `faq.html#${f.id}` : null;
};
const faqDetails = (f, { open = false, attrs = '' } = {}) => `<details id="${f.id}"${attrs}${open ? ' open' : ''}><summary>${esc(f.q)}</summary><p>${inline(f.a)}</p></details>`;

// ── Pages ───────────────────────────────────────────────────────────────────────

// Gallery columns on desktop, chosen so the rows are even: up to 6 screens in one row,
// more than 6 in rows of 3 to 6 (the fewest empty places; a short last row is centred).
const galleryCols = (n) => {
  if (n <= 6) return n;
  let best = 6;
  for (const c of [6, 5, 4, 3]) if ((Math.ceil(n / c) * c - n) < (Math.ceil(n / best) * best - n)) best = c;
  return best;
};

const buildIndex = () => {
  const h = HOME.hero;
  const gallery = HOME.gallery.screens.filter(hasScreen);
  const cp = HOME.cta.photo;
  let ctaPhoto = '';
  if (cp && hasFile(cp.src)) {
    const size = imageSize(cp.src) || { w: 900, h: 1125 };
    ctaPhoto = `\n  <img class="cta-photo" src="${cp.src}" alt="${esc(cp.alt)}" width="${size.w}" height="${size.h}" loading="lazy" decoding="async">`;
  } else if (cp) warn(`CTA photo missing: ${cp.src}`);
  const body = `<section class="hero"><div class="wrap">
  <div class="hero-copy">
    <span class="eyebrow">${esc(h.eyebrow)}</span>
    <h1>${esc(h.titleBefore)}<em>${esc(h.titleEm)}</em>${esc(h.titleAfter)}</h1>
    <p class="lead">${esc(h.lead)}</p>
    <div class="ctas">
      ${soonButton()}
      <a class="btn btn-ghost" href="#how">${esc(h.secondaryCta)}</a>
    </div>
    <div class="trust-mini">${h.trust.map((t) => `<span>${icon('check', 2.4)}${esc(t)}</span>`).join('')}</div>
    <p class="byline">${esc(PRODUCT_LINE)}</p>
  </div>
  <div class="stage">
    ${phone(h.screen)}
    ${h.chips.map((c, i) => `<div class="float f${i + 1}" aria-hidden="true"><span class="ic">${icon(c.icon)}</span><span><b>${esc(c.title)}</b>${esc(c.text)}</span></div>`).join('\n    ')}
  </div>
</div>${HERO_WAVE}</section>

<div class="wrap steps" id="how"><ol class="steps-in">
${HOME.steps.map((s, i) => `  <li class="step"><span class="n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('\n')}
</ol></div>

<section class="block" id="features"><div class="wrap">
  <div class="head"><div><span class="eyebrow">${esc(HOME.features.eyebrow)}</span><h2>${esc(HOME.features.title)}</h2></div>
    <div class="arrows"><button class="arrow" type="button" data-dir="-1" aria-label="Previous features" aria-controls="rail">${icon('left')}</button><button class="arrow" type="button" data-dir="1" aria-label="Next features" aria-controls="rail">${icon('right')}</button></div></div>
  <ul class="rail" id="rail">
${HOME.features.items.map((f) => {
    const link = faqAnchor(f.faq);
    return `    <li class="svc"><span class="ic">${icon(f.icon, 1.8)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p>${link ? `<a class="more" href="${link}">Learn more<span class="sr"> about ${esc(f.title)}</span> ${icon('arrow')}</a>` : ''}</li>`;
  }).join('\n')}
  </ul>
</div></section>

<section class="block showcase"><div class="wrap show-grid">
  <div class="fan" aria-hidden="true">${HOME.cards.fan.map(scard).join('')}</div>
  <div>
    <span class="eyebrow">${esc(HOME.cards.eyebrow)}</span>
    <h2 class="h2">${esc(HOME.cards.title)}</h2>
    <p class="sub-text">${esc(HOME.cards.text)}</p>
    <div class="util-card">
      <div class="util-row"><span>Limit</span><b>${esc(HOME.cards.meter.limit)}</b></div>
      <div class="util-row"><span>Outstanding</span><b>${esc(HOME.cards.meter.outstanding)}</b></div>
      <div class="meter" role="img" aria-label="${HOME.cards.meter.percent}% of the limit used"><i style="width:${HOME.cards.meter.percent}%"></i></div>
      <div class="util-row"><span>Utilisation</span><b class="good">${HOME.cards.meter.percent}% used</b></div>
    </div>
    <p class="example">${esc(HOME.cards.note)}</p>
  </div>
</div></section>

<section class="block"><div class="wrap split">
  <div class="split-visual">
    ${phone(HOME.due.screen, { lazy: true })}
    <div class="paid" aria-hidden="true">${HOME.due.paid.map((p) => `<div class="row"><b>${esc(p.label)}</b><span class="pill ${p.kind}">${esc(p.pill)}</span></div>`).join('')}</div>
    <div class="remind" aria-hidden="true"><b>${esc(HOME.due.remind.title)}</b><small>${esc(HOME.due.remind.text)}</small></div>
  </div>
  <div>
    <span class="eyebrow">${esc(HOME.due.eyebrow)}</span>
    <h2 class="h2">${esc(HOME.due.title)}</h2>
    <p class="sub-text">${esc(HOME.due.text)}</p>
    <ul class="checks">
${HOME.due.checks.map((c) => `      <li>${icon('check', 3)}${esc(c)}</li>`).join('\n')}
    </ul>
  </div>
</div></section>

<section class="block cibil" id="cibil"><div class="wrap">
  <div class="head center"><div class="head-in"><span class="eyebrow">${esc(HOME.cibil.eyebrow)}</span><h2>${esc(HOME.cibil.title)}</h2></div></div>
  <div class="tabbar-wrap"><div class="tabbar" role="tablist" aria-label="CIBIL report steps">
${HOME.cibil.tabs.map((t, i) => `    <button class="tab" type="button" role="tab" id="cibil-tab-${i + 1}" aria-selected="${i === 0}" aria-controls="cibil-${i + 1}"${i ? ' tabindex="-1"' : ''}>${esc(t.label)}</button>`).join('\n')}
  </div></div>
${HOME.cibil.tabs.map((t, i) => {
    const shot = phone(t.screen, { lazy: true });
    return `  <div class="panel${shot ? '' : ' text-only'}" id="cibil-${i + 1}" role="tabpanel" aria-labelledby="cibil-tab-${i + 1}"${i ? ' hidden' : ''}>${shot}
    <div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p><div class="note">${esc(t.note)}</div></div></div>`;
  }).join('\n')}
</div></section>
${gallery.length ? `
<section class="block" id="screens"><div class="wrap">
  <div class="head center"><div class="head-in"><span class="eyebrow">${esc(HOME.gallery.eyebrow)}</span><h2>${esc(HOME.gallery.title)}</h2></div></div>
  <ul class="gallery cols-${galleryCols(gallery.length)}">
${gallery.map((name) => `    <li><figure>${phone(name, { lazy: true })}<figcaption>${esc(SCREENS[name].label)}</figcaption></figure></li>`).join('\n')}
  </ul>
</div></section>
` : ''}
<section aria-labelledby="privacy-title"><div class="wrap"><div class="trust">
  <div><span class="eyebrow">${esc(HOME.privacy.eyebrow)}</span><h2 id="privacy-title">${esc(HOME.privacy.title)}</h2><p class="sub">Read the full <a href="privacy-policy.html">Privacy Policy</a> or <a href="delete-account.html">delete your account</a>.</p></div>
  <div class="trust-grid">
${HOME.privacy.items.map((t) => `    <div class="t-item">${icon(t.icon)}<div><b>${esc(t.title)}</b><span>${esc(t.text)}</span></div></div>`).join('\n')}
  </div>
</div></div></section>

<section class="block" id="faq"><div class="wrap">
  <div class="head"><div><span class="eyebrow">${esc(HOME.faq.eyebrow)}</span><h2>${esc(HOME.faq.title)}</h2></div><a class="btn btn-ghost" href="faq.html">${esc(HOME.faq.allLabel)}</a></div>
  <div class="faq">
    <div class="cats" role="tablist" aria-label="FAQ categories">
${FAQ_CATEGORIES.map((c, i) => `      <button class="cat" type="button" role="tab" id="faq-tab-${c.id}" aria-selected="${i === 0}" aria-controls="faq-${c.id}"${i ? ' tabindex="-1"' : ''}>${esc(c.name)} ${icon('right')}</button>`).join('\n')}
    </div>
${FAQ_CATEGORIES.map((c, i) => `    <div class="qs" id="faq-${c.id}" role="tabpanel" aria-labelledby="faq-tab-${c.id}"${i ? ' hidden' : ''}>
${faqInCat(c).slice(0, HOME.faq.perCategory).map((f, j) => `      ${faqDetails({ ...f, id: `home-${f.id}` }, { open: j === 0 })}`).join('\n')}
    </div>`).join('\n')}
  </div>
</div></section>

<section aria-labelledby="cta-title"><div class="wrap"><div class="cta${ctaPhoto ? ' has-photo' : ''}">
  <div class="cta-text">
    <span class="eyebrow">${esc(HOME.cta.eyebrow)}</span>
    <h2 id="cta-title">${esc(HOME.cta.title)}</h2>
    <p>${esc(HOME.cta.text)}</p>
    <div>${soonButton()}</div>
  </div>${ctaPhoto}
</div></div></section>`;
  write('index.html', layout({ file: 'index.html', body }));
};

// Legal pages: the document content (<article class="card">) of the app's dist-legal page,
// copied word for word. Only id attributes are added to its <h2> headings, for "On this page".
const ARTICLE_RE = /<article class="card">([\s\S]*?)<\/article>/;
const legalResults = [];

const buildLegal = (file, eyebrow) => {
  const src = LEGAL_SOURCES[file];
  const m = legalHtml[file].match(ARTICLE_RE);
  if (!m) fail(`${src}: no <article class="card"> found.`);
  const original = m[1];
  if (!original.includes(`Last updated: ${LEGAL_DATE}`)) {
    const found = (original.match(/Last updated:[^<]*/) || ['no "Last updated" line'])[0];
    fail(`${src} does not say "${LEGAL_DATE}" (it says: ${found}).`);
  }
  const toc = [];
  const withIds = original.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => {
    let id = slug(plainText(inner));
    while (toc.some((t) => t.id === id)) id += '-2';
    toc.push({ id, html: inner });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  const body = `${pageHero(`  <span class="eyebrow">${esc(eyebrow)}</span>
  <p>${esc(PAGES[file].description)}</p>`)}
<div class="wrap inner-main"><div class="doc-layout">
  <nav class="toc" aria-label="On this page"><h2>On this page</h2><ol>
${toc.map((t) => `    <li><a href="#${t.id}">${t.html}</a></li>`).join('\n')}
  </ol></nav>
  <article class="doc">${withIds}</article>
</div></div>`;
  write(file, layout({ file, body }));

  // Check: the written page's document has the same text, and the same HTML apart from the ids
  const out = fs.readFileSync(path.join(SITE, file), 'utf8').match(/<article class="doc">([\s\S]*?)<\/article>/)[1];
  const sameText = plainText(out) === plainText(original);
  const sameHtml = out.replace(/<h2 id="[^"]*">/g, '<h2>') === original;
  legalResults.push({ file, src, sameText, sameHtml, words: plainText(original).split(' ').length });
  if (!sameText || !sameHtml) fail(`${file}: the document text is not identical to ${src}.`);
};

const contactCards = (Tag) => CONTACT_EMAILS.map((c) => `    <div class="contact-card" id="${esc(c.key)}"><span class="ic">${icon(c.key === 'grievance' ? 'shield' : 'mail')}</span><${Tag}>${inline(c.title)}</${Tag}><p>${inline(c.description)}</p><a class="mail" href="${mailto(c.email, c.subject)}">${esc(c.email)}</a></div>`).join('\n');

const buildFaq = () => {
  const body = `${pageHero(`  <span class="eyebrow">Help &amp; FAQ</span>
  <h1>Questions people ask</h1>
  <p>Answers from the ${esc(APP_NAME)} app's Help &amp; FAQ screen.</p>`)}
<section class="block faq-page"><div class="wrap">
  <h2 class="sr">Contact us</h2>
  <div class="contact-row">
${contactCards('h3').replace(/ id="[^"]*"/g, '')}
  </div>
  <div class="tabbar-wrap"><div class="tabbar" data-faq-filter aria-label="Show questions about">
    <button class="tab" type="button" data-cat="all" aria-pressed="true">All</button>
${FAQ_CATEGORIES.map((c) => `    <button class="tab" type="button" data-cat="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join('\n')}
  </div></div>
  <div class="faq-list">
${faq.map((f) => `    ${faqDetails(f, { attrs: ` data-cat="${f.cat}"` })}`).join('\n')}
  </div>
</div></section>`;
  write('faq.html', layout({ file: 'faq.html', body }));
};

const buildContact = () => {
  const body = `${pageHero(`  <span class="eyebrow">Contact</span>
  <h1>Talk to us</h1>
  <p>Write to us by email. We read every message.</p>`)}
<section class="block inner-block"><div class="wrap">
  <div class="contact-row">
${contactCards('h2')}
  </div>
  <div class="info-card">
    <p><b>${esc(PRODUCT_LINE)}</b></p>
    <p>Looking for a quick answer? See <a href="faq.html">Help &amp; FAQ</a>. To delete your account and data, see <a href="delete-account.html">Delete account</a>.</p>
  </div>
</div></section>`;
  write('contact.html', layout({ file: 'contact.html', body }));
};

const buildAbout = () => {
  const L = linker(false);
  const body = `${pageHero(`  <span class="eyebrow">${esc(ABOUT.eyebrow)}</span>
  <h1>${esc(ABOUT.title)}</h1>
  <p>${esc(ABOUT.intro)}</p>`)}
<section class="block inner-block"><div class="wrap about">
  <div class="mv">
    <div class="mv-card"><span class="eyebrow">Mission</span><p>${esc(ABOUT.mission)}</p></div>
    <div class="mv-card"><span class="eyebrow">Vision</span><p>${esc(ABOUT.vision)}</p></div>
  </div>

  <h2 class="h2">Our values</h2>
  <ul class="values">
${ABOUT.values.map((v) => `    <li><b>${esc(v.title)}</b><span>${esc(v.text)}</span></li>`).join('\n')}
  </ul>

  <div class="brand-story">
    <div class="logo-show"><img class="big-icon" src="${L(ICON_SVG)}" alt="" width="160" height="160" loading="lazy">${lockup(L, { height: 44, lazy: true }).replace(/^<img class="b-icon"[^>]*>/, '')}</div>
    <div class="story">
      <h2>The name</h2>
      <p>${esc(ABOUT.name)}</p>
      <h2>The symbol</h2>
      <ul>${ABOUT.symbol.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <h2>The wordmark</h2>
      <p>${esc(ABOUT.wordmark)}</p>
    </div>
  </div>

  <div class="not-box">
    <h2>What ${esc(APP_NAME)} is not</h2>
    <ul>${ABOUT.not.map((b) => `<li>${icon('close', 2.4)}<span>${esc(b)}</span></li>`).join('')}</ul>
  </div>

  <div class="info-card">
    <p><b>${esc(PRODUCT_LINE)}</b></p>
    <p>Questions? Write to <a class="mail" href="${mailto(SUPPORT_EMAIL)}">${esc(SUPPORT_EMAIL)}</a> or see the <a href="contact.html">Contact</a> page.</p>
  </div>
</div></section>`;
  write('about.html', layout({ file: 'about.html', body }));
};

const build404 = () => {
  const L = linker(true);
  const body = `${pageHero(`  <span class="eyebrow">404</span>
  <h1>This page could not be found</h1>
  <p>The page you are looking for does not exist or has moved.</p>`)}
<section class="notfound"><div class="wrap">
  <div class="ctas"><a class="btn btn-primary" href="${L('index.html')}">Back to home</a><a class="btn btn-ghost" href="${L('faq.html')}">Help &amp; FAQ</a></div>
</div></section>`;
  write('404.html', layout({ file: '404.html', body, root: true, noindex: true, active: null }));
};

const buildCss = () => {
  const tokens = {
    navy: BRAND.navy, blue: BRAND.blue, sky: BRAND.sky, muted: BRAND.muted,
    ok: theme.colors.success, 'ok-text': theme.colors.successText, 'ok-tint': theme.colors.successTint,
    warn: theme.colors.warningText, 'warn-tint': theme.colors.warningTint,
  };
  const missing = Object.keys(tokens).filter((k) => !tokens[k]);
  if (missing.length) fail(`Colours missing in the app's constants/theme.ts: ${missing.join(', ')}`);
  const vars = `  /* from the app's constants/theme.ts */\n${Object.entries(tokens).map(([k, v]) => `  --${k}:${v};`).join('\n')}`;
  const css = fs.readFileSync(path.join(BUILD, 'src', 'style.css'), 'utf8').replace('/*@THEME@*/', vars);
  write('assets/css/style.css', css);
  write('assets/js/main.js', fs.readFileSync(path.join(BUILD, 'src', 'main.js'), 'utf8'));
};

const buildSitemap = () => {
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const pages = ['', 'privacy-policy.html', 'terms-and-conditions.html', 'delete-account.html', 'faq.html', 'about.html', 'contact.html'];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${ORIGIN}/${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
};

// ── Run ─────────────────────────────────────────────────────────────────────────

// Screens first, so the preview bar knows whether any are missing
for (const name of new Set([HOME.hero.screen, HOME.due.screen, ...HOME.cibil.tabs.map((t) => t.screen), ...HOME.gallery.screens])) {
  if (!SCREENS[name]) fail(`site-content.js uses a screenshot "${name}" that is not in SCREENS.`);
  if (!hasFile(`assets/images/screens/${name}.webp`)) missingScreens.add(`assets/images/screens/${name}.webp`);
}

buildCss();
buildIndex();
buildLegal('privacy-policy.html', 'Legal');
buildLegal('terms-and-conditions.html', 'Legal');
buildLegal('delete-account.html', 'Your account');
buildFaq();
buildAbout();
buildContact();
build404();
buildSitemap();

if (missingScreens.size) warn(`${missingScreens.size} screenshot(s) missing, hidden on the site: ${[...missingScreens].map((s) => path.basename(s)).join(', ')}`);

console.log(`${PREVIEW ? 'PREVIEW' : 'FINAL'} build done. Files written in ${SITE}:`);
written.forEach((f) => console.log(`  ${f}`));
console.log('\nLegal text check (website document vs app dist-legal):');
legalResults.forEach((r) => console.log(`  ${r.file} vs ${r.src}: ${r.sameText ? 'text IDENTICAL' : 'text DIFFERENT'}, ${r.sameHtml ? 'HTML identical apart from heading ids' : 'HTML DIFFERENT'} (${r.words} words)`));
if (warnings.length) {
  console.warn(`\n${warnings.length} warning(s):`);
  warnings.forEach((w) => console.warn(`  - ${w}`));
}
