// Crea le immagini di anteprima di una demo per il catalogo.
// Uso (dalla cartella del sito, con un server locale attivo, es. bundle exec jekyll serve):
//   node strumenti/screenshot.js slug [indirizzo-base]
// Esempio: node strumenti/screenshot.js bancone http://localhost:4000
// Crea in assets/images/temi/:  slug-desktop.jpg (1440×900), slug-full.jpg (pagina intera), slug-mobile.jpg (390×844)
// Richiede Playwright:  npm i -D playwright  &&  npx playwright install chromium
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const slug = process.argv[2];
  const base = (process.argv[3] || 'http://localhost:4000').replace(/\/$/, '');
  if (!slug) { console.error('Uso: node strumenti/screenshot.js slug [indirizzo-base]'); process.exit(1); }
  const out = path.join(__dirname, '..', 'assets', 'images', 'temi');
  fs.mkdirSync(out, { recursive: true });
  const url = `${base}/demo/${slug}/`;
  const browser = await chromium.launch();
  const scatta = async (vp, file, full, dpr = 1) => {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dpr, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'networkidle' });
    // nasconde banner e pulsanti flottanti che coprirebbero il tema
    await p.addStyleTag({ content: '.switcher,.wa-float,[data-cookie-banner]{display:none!important} [data-reveal]{opacity:1!important;transform:none!important}' });
    const h = await p.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 600) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(60); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(out, file), fullPage: full, type: 'jpeg', quality: 78 });
    await ctx.close();
  };
  await scatta({ width: 1440, height: 900 }, `${slug}-desktop.jpg`, false);
  await scatta({ width: 1280, height: 800 }, `${slug}-full.jpg`, true);
  await scatta({ width: 390, height: 844 }, `${slug}-mobile.jpg`, false, 2);
  await browser.close();
  console.log(`Immagini create in assets/images/temi/ per «${slug}»`);
})();
