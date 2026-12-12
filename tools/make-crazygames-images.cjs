// Genera las portadas para los portales en dist/crazygames-covers/ (CrazyGames, itch.io, GameDistribution y GamePix):
//   landscape 1920×1080 (16:9), portrait 800×1200 (2:3) y square 800×800.
//
//   node tools/make-crazygames-images.cjs
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'crazygames-covers');
const FONT = f => 'file://' + path.join(ROOT, 'assets', 'fonts', f);

// [nombre, ancho, alto, tamaño del título, ancho de la balanza, título en 2 líneas]
const SIZES = [['landscape', 1920, 1080, 150, 1100, false], ['portrait', 800, 1200, 128, 680, true], ['square', 800, 800, 96, 600, true], ['itch', 630, 500, 72, 470, true],
    // GameDistribution y GamePix
    ['gd', 512, 384, 56, 330, true], ['gd', 512, 512, 62, 390, true], ['gd', 200, 120, 17, 100, false],
    ['gamepix', 1360, 850, 112, 800, false], ['gamepix-icon', 256, 256, 30, 190, true]];

function html(w, h, title, scaleW, twoLines) {
    const wide = !twoLines;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin.woff2')}) format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  body { width: ${w}px; height: ${h}px; overflow: hidden; position: relative; color: #F5F3FF;
    background: radial-gradient(90% 90% at 50% 30%, #6B2A7A 0%, #2A1660 50%, #0E0B1F 100%); font-family: Unbounded; }
  .glow { position: absolute; left: 50%; top: ${wide ? 52 : 48}%; width: ${scaleW * 0.85}px; height: ${scaleW * 0.85}px; transform: translate(-50%, -50%);
    border-radius: 50%; background: radial-gradient(circle, rgba(198,255,61,.25), rgba(198,255,61,0) 65%); }
  h1 { position: absolute; left: 0; right: 0; top: ${wide ? 7 : 8}%; text-align: center; font-weight: 900; font-size: ${title}px;
    line-height: .95; letter-spacing: -0.05em; padding: 0 4%;
    background: linear-gradient(100deg, #FFE38A 0%, #FF8CC6 55%, #FF4FA3 100%); -webkit-background-clip: text; color: transparent;
    filter: drop-shadow(0 8px 24px rgba(0,0,0,.35)); }
  .scale { position: absolute; left: 50%; bottom: ${wide ? 4 : 6}%; width: ${scaleW}px; transform: translateX(-50%); overflow: visible; }
  .q { position: absolute; font-weight: 900; color: #C6FF3D; font-size: ${title * 0.8}px; transform: rotate(12deg); right: ${wide ? 14 : 5}%; top: ${wide ? 34 : h > w ? 36 : 30}%; }
</style></head><body>
  <div class="glow"></div>
  <h1>${wide ? 'Guess the Mass' : 'Guess<br>the Mass'}</h1>
  <div class="q">?</div>
  <svg class="scale" viewBox="0 0 440 330">
    <rect x="208" y="70" width="24" height="230" rx="10" fill="#F5F3FF"/>
    <rect x="130" y="292" width="180" height="26" rx="13" fill="#F5F3FF"/>
    <line x1="55" y1="112" x2="385" y2="34" stroke="#F5F3FF" stroke-width="12" stroke-linecap="round"/>
    <circle cx="220" cy="73" r="20" fill="#C6FF3D"/>
    <path d="M55 112 L5 240 M55 112 L105 240" stroke="#D9C8E6" stroke-width="4"/>
    <path d="M-5 240 Q55 278 115 240 Z" fill="#FF4FA3"/>
    <path d="M385 34 L340 160 M385 34 L430 160" stroke="#D9C8E6" stroke-width="4"/>
    <path d="M330 160 Q385 196 440 160 Z" fill="#7CC6FE"/>
    <text x="55" y="236" font-size="112" text-anchor="middle">🐘</text>
    <text x="385" y="156" font-size="70" text-anchor="middle">🐭</text>
  </svg>
</body></html>`;
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const b = await chromium.launch();
    for (const [name, w, h, title, scaleW, two] of SIZES) {
        const p = await b.newPage({ viewport: { width: w, height: h } });
        const tmp = path.join(OUT, '_tmp.html');
        fs.writeFileSync(tmp, html(w, h, title, scaleW, two));
        await p.goto('file://' + tmp, { waitUntil: 'load' });
        fs.unlinkSync(tmp);
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: path.join(OUT, `cover-${name}-${w}x${h}.jpg`), type: 'jpeg', quality: 90 });
        await p.close();
    }
    await b.close();
    console.log('OK:', fs.readdirSync(OUT).join(', '));
})();
