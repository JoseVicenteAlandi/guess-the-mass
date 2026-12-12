// Graba los vídeos de muestra para CrazyGames (máx. 20 s, MP4) jugando la versión del portal sola:
//   dist/crazygames-videos/video-portrait-1080x1620.mp4 (el juego en vertical, como en un móvil)
//   dist/crazygames-videos/video-landscape-1920x1080.mp4 (ese mismo vídeo dentro de un «móvil», con el título a los lados)
//
//   node tools/build-crazygames.mjs && node tools/make-crazygames-videos.cjs
//
// Necesita Playwright con Chromium y ffmpeg.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'dist', 'crazygames');
const OUT = path.join(ROOT, 'dist', 'crazygames-videos');

// Pesos reales por nombre en inglés, sacados de la lista ITEMS del juego
const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
const WEIGHT = {}, WEIGHT_ES = {};
for (const m of html.matchAll(/\{ e: '[^']*', g: ([\d.e]+), es: \['((?:[^'\\]|\\.)*)'[^\]]*\], en: \['((?:[^'\\]|\\.)*)'/g)) {
    WEIGHT[m[3].replace(/\\'/g, "'")] = Number(m[1]);
    WEIGHT_ES[m[2].replace(/\\'/g, "'")] = Number(m[1]);
}

const FORMATS = [
    // nombre, viewport CSS, tamaño final
    ['portrait', { width: 520, height: 780 }, '1080x1620'],
];
const FONT = f => 'file://' + path.join(ROOT, 'assets', 'fonts', f);
// Fondo del vídeo horizontal: el vídeo vertical va encima, en el hueco del «móvil»
const PHONE = { w: 666, h: 1000, y: 40 };
const LANDSCAPE_BG = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin.woff2')}) format('woff2'); }
  @font-face { font-family: Inter; font-weight: 400 700; src: url(${FONT('inter-latin.woff2')}) format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1920px; height: 1080px; overflow: hidden; position: relative; color: #F5F3FF; font-family: Inter;
    background: radial-gradient(70% 90% at 50% 40%, #6B2A7A 0%, #2A1660 50%, #0E0B1F 100%); }
  .phone { position: absolute; left: ${(1920 - PHONE.w) / 2 - 14}px; top: ${PHONE.y - 14}px; width: ${PHONE.w + 28}px; height: ${PHONE.h + 28}px;
    border-radius: 44px; background: #0B0818; box-shadow: 0 30px 80px rgba(0,0,0,.6), 0 0 0 3px rgba(255,255,255,.12); }
  .side { position: absolute; top: 0; bottom: 0; width: ${(1920 - PHONE.w) / 2 - 40}px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 0 40px; }
  .l { left: 0; } .r { right: 0; }
  h1 { font-family: Unbounded; font-weight: 900; font-size: 92px; line-height: .95; letter-spacing: -0.05em;
    background: linear-gradient(100deg, #FFE38A 0%, #FF8CC6 55%, #FF4FA3 100%); -webkit-background-clip: text; color: transparent; }
  p { margin-top: 26px; font-size: 34px; font-weight: 700; line-height: 1.25; }
  .q { font-family: Unbounded; font-weight: 900; font-size: 64px; line-height: 1.05; color: #C6FF3D; }
  .emo { font-size: 110px; margin-bottom: 18px; }
</style></head><body>
  <div class="side l"><h1>Guess<br>the Mass</h1><p>Guess the weight of 300+ animals and things</p></div>
  <div class="phone"></div>
  <div class="side r"><div class="emo">🐘 🐭</div><div class="q">How heavy is it?</div><p>From a mosquito to a blue whale</p></div>
</body></html>`;

function serve(SRC_DIR = SRC) {
    return new Promise(res => {
        const srv = http.createServer((req, rsp) => {
            const f = path.join(SRC_DIR, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
            if (!f.startsWith(SRC_DIR) || !fs.existsSync(f)) { rsp.writeHead(404); return rsp.end(); }
            const type = f.endsWith('.html') ? 'text/html' : f.endsWith('.css') ? 'text/css' : f.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream';
            rsp.writeHead(200, { 'Content-Type': type });
            fs.createReadStream(f).pipe(rsp);
        }).listen(0, () => res(srv));
    });
}

async function smoothDrag(page, x0, y, x1, ms) {
    const steps = Math.max(8, Math.round(ms / 16));
    await page.mouse.move(x0, y);
    await page.mouse.down();
    for (let i = 1; i <= steps; i++) {
        const k = i / steps, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease in-out
        await page.mouse.move(x0 + (x1 - x0) * e, y);
        await page.waitForTimeout(16);
    }
    await page.waitForTimeout(250); // quieto antes de soltar: sin inercia
    await page.mouse.up();
}

// opts: pesos por nombre en el idioma que se ve y peso inicial de la regla (1 lb en inglés, 1 kg en español)
async function classicRound(page, near, opts = { weights: WEIGHT, start: 453.59237 }) {
    const name = (await page.textContent('#obj-name')).trim();
    const real = opts.weights[name];
    if (!real) throw new Error('Sin peso para ' + name);
    await page.waitForTimeout(opts.think || 700);
    const target = real * near;
    const start = opts.start;
    const box = await page.locator('#ruler').boundingBox();
    const y = box.y + box.height / 2;
    const dx = -Math.log10(target / start) * 96;
    // Si hay que mover mucho, en dos pasadas (como haría una persona)
    const xs = Math.abs(dx) > box.width * 0.8 ? [dx * 0.6, dx * 0.4] : [dx];
    for (const d of xs) {
        const from = d < 0 ? box.x + box.width * 0.85 : box.x + box.width * 0.15;
        await smoothDrag(page, from, y, from + d, 700);
        await page.waitForTimeout(150);
    }
    await page.waitForTimeout(350);
    await page.click('#btn-guess');
    await page.waitForTimeout(opts.show || 2000);
    if (opts.last) return;
    await page.click('#btn-next');
    await page.waitForTimeout(500);
}

async function duelRound(page, near, weights = WEIGHT, opts = {}) {
    const a = weights[(await page.textContent('#d-name-left')).trim()], b = weights[(await page.textContent('#d-name-right')).trim()];
    const r = Math.max(a, b) / Math.min(a, b) * near;
    const t = Math.sqrt(Math.min(1, Math.log10(r) / 3)) * (b > a ? 1 : -1);
    await page.waitForTimeout(opts.think || 700);
    const box = await page.locator('#duel-range').boundingBox();
    const y = box.y + box.height / 2, cx = box.x + box.width / 2;
    await smoothDrag(page, cx, y, cx + t * (box.width / 2 - 8), 900);
    await page.waitForTimeout(400);
    await page.click('#duel-guess');
    await page.waitForTimeout(opts.show || 2600);
    if (opts.next) { await page.click('#duel-next'); await page.waitForTimeout(500); }
}

module.exports = { WEIGHT, WEIGHT_ES, serve, smoothDrag, classicRound, duelRound };
if (require.main === module) (async () => {
    if (!fs.existsSync(path.join(SRC, 'index.html'))) throw new Error('Antes: node tools/build-crazygames.mjs');
    fs.mkdirSync(OUT, { recursive: true });
    const srv = await serve();
    const url = `http://localhost:${srv.address().port}/`;
    const b = await chromium.launch();
    for (const [name, vp, size] of FORMATS) {
        const tmp = path.join(OUT, '_rec');
        fs.rmSync(tmp, { recursive: true, force: true });
        const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, locale: 'en-US', recordVideo: { dir: tmp, size: { width: vp.width, height: vp.height } } });
        const page = await ctx.newPage();
        await page.route('https://sdk.crazygames.com/**', r => r.abort());
        const t0 = Date.now();
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(600);
        const startAt = (Date.now() - t0) / 1000;
        await page.click('#btn-classic');
        await page.waitForTimeout(300);
        if (await page.locator('#btn-play').isVisible()) await page.click('#btn-play');
        await page.waitForTimeout(400);
        await classicRound(page, 1.04);
        await classicRound(page, 0.97);
        // Al modo balanza
        await page.locator('[data-home]').first().click();
        await page.waitForTimeout(500);
        await page.click('#btn-duel');
        await page.waitForTimeout(300);
        if (await page.locator('#btn-play').isVisible()) await page.click('#btn-play');
        await page.waitForTimeout(400);
        await duelRound(page, 1.06);
        await page.waitForTimeout(300);
        const video = page.video();
        await ctx.close();
        const webm = await video.path();
        const mp4 = path.join(OUT, `video-${name}-${size}.mp4`);
        const [W, H] = size.split('x');
        console.log(`grabado: ${((Date.now() - t0) / 1000 - startAt).toFixed(1)} s útiles`);
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(startAt), '-i', webm, '-t', '19.5',
            '-vf', `scale=${W}:${H}:flags=lanczos,fps=30`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', mp4]);
        fs.rmSync(tmp, { recursive: true, force: true });
        const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString().trim();
        console.log(`OK: ${path.relative(ROOT, mp4)} (${Number(dur).toFixed(1)} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB)`);
    }
    // Horizontal: fondo + vídeo vertical encima
    const bg = path.join(OUT, '_bg.png');
    const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    fs.writeFileSync(path.join(OUT, '_bg.html'), LANDSCAPE_BG);
    await pg.goto('file://' + path.join(OUT, '_bg.html'));
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: bg });
    await pg.close();
    fs.unlinkSync(path.join(OUT, '_bg.html'));
    const portrait = path.join(OUT, 'video-portrait-1080x1620.mp4');
    const land = path.join(OUT, 'video-landscape-1920x1080.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', bg, '-i', portrait,
        '-filter_complex', `[1:v]scale=${PHONE.w}:${PHONE.h}:flags=lanczos[v];[0:v][v]overlay=(W-w)/2:${PHONE.y}:shortest=1,fps=30`,
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', land]);
    fs.unlinkSync(bg);
    console.log(`OK: ${path.relative(ROOT, land)} (${Math.round(fs.statSync(land).size / 1024)} KB)`);
    await b.close();
    srv.close();
})();
