// Render assets/og/og-image.jpg (1200×630 social card) from the handoff still.
// Re-run whenever the title or the headline numbers change: node tools/og.js
const puppeteer = require('puppeteer-core');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.resolve(__dirname, '..');
const BG = path.join(ROOT, 'assets', 'video', 'scene-03b-poster.jpg');
const OUT = path.join(ROOT, 'assets', 'og', 'og-image.jpg');

const COPY = {
  eyebrow: 'Full-Stack Engineer',
  name: 'Andres Ochoa',
  line: 'Scalable web &amp; mobile',
  note: 'Eleven shipped products. Web and mobile.',
};

// System Helvetica, not the site's webfonts: the render must not depend on the network.
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;overflow:hidden;background:#07060C;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#F4F1FA}
  .bg{position:absolute;inset:0;background:url('data:image/jpeg;base64,${fs.readFileSync(BG).toString('base64')}') center 30%/cover no-repeat}
  .shade{position:absolute;inset:0;background:
    linear-gradient(90deg,rgba(7,6,12,.9) 0%,rgba(7,6,12,.62) 45%,rgba(7,6,12,.38) 100%),
    linear-gradient(to bottom,rgba(7,6,12,.35),rgba(7,6,12,.15) 40%,rgba(7,6,12,.55))}
  .copy{position:absolute;left:72px;top:50%;transform:translateY(-50%)}
  .eyebrow{font-size:24px;letter-spacing:.24em;text-transform:uppercase;color:#9A93B0;margin-bottom:22px}
  .name{font-size:84px;font-weight:700;letter-spacing:-.03em;line-height:1;margin-bottom:26px}
  .line{font-size:44px;font-weight:700;letter-spacing:-.02em;margin-bottom:56px;
    background:linear-gradient(100deg,#9B5CFF 0%,#E879F9 50%,#4CC9F0 100%);-webkit-background-clip:text;color:transparent}
  .note{font-size:24px;color:#B8B2CC}
</style></head><body>
  <div class="bg"></div><div class="shade"></div>
  <div class="copy">
    <p class="eyebrow">${COPY.eyebrow}</p>
    <p class="name">${COPY.name}</p>
    <p class="line">${COPY.line}</p>
    <p class="note">${COPY.note}</p>
  </div>
</body></html>`;

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    const png = await page.screenshot({ type: 'png' });
    await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(OUT);
    console.log(`wrote ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)}KB)`);
  } finally {
    await browser.close();
  }
})();
