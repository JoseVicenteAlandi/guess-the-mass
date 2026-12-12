// Material para redes sociales (TikTok, Reels, Shorts, Instagram), en español, en dist/social/.
// Todo sale del juego de verdad (versión de itch.io), grabando partidas con objetos elegidos:
//   video-*.mp4   1080x1920, ~25 s, sin sonido: arriba un rótulo y debajo la partida; al final, la web
//   post-*.jpg    1080x1350 (Instagram): pregunta (el objeto en el juego) y respuesta (el resultado)
//
//   node tools/build-crazygames.mjs --itch && node tools/make-social.cjs [videos|posts]
//
// Para elegir qué objetos salen se fija la «semilla» de la partida (la misma que usan los retos):
// con una semilla dada, el juego siempre saca los mismos objetos en el mismo orden.
// Necesita Playwright con Chromium y ffmpeg.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { WEIGHT_ES, serve, classicRound, duelRound } = require('./make-crazygames-videos.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'social');
const ITCH = path.join(ROOT, 'dist', 'itch');
const GAME_VP = { width: 520, height: 780 };   // 2:3, como en CrazyGames
const BANNER = 300;                            // 1920 = 300 de rótulo + 1620 de juego

// near: lo cerca que «apunta» el jugador del vídeo (1 = clavado, 0.4 = se queda corto)
const VIDEOS = [
    { file: 'video-cuanto-pesa-1', mode: 'classic', seed: 326, near: [1.04, 0.35, 1.0],  // Oso polar, Smartphone, Ballena azul
      title: '¿Cuánto pesa?', sub: 'Dilo en comentarios antes de que lo pese 👇' },
    { file: 'video-cuanto-pesa-2', mode: 'classic', seed: 454, near: [0.97, 1.6, 1.03],  // Copa del Mundo, Cocodrilo del Nilo, Corazón humano
      title: '¿Cuánto pesa?', sub: 'Dilo en comentarios antes de que lo pese 👇' },
    { file: 'video-que-pesa-mas', mode: 'duel', seed: 469, near: [1.05, 0.98, 1.1],       // Mosquito/Hormiga, Estatua/Avión, Hipopótamo/F1
      title: '¿Qué pesa más?', sub: '¿Y cuántas veces más? Dilo antes de que se mueva la balanza 👇' },
];
// Carruseles: primer objeto de cada partida, antes y después de pesarlo
const POSTS = [{ seed: 326, near: 1.0 }, { seed: 454, near: 0.98 }, { seed: 31, near: 1.02 }];  // Oso polar, Copa del Mundo, Avión A320

const FONT = f => 'file://' + path.join(ROOT, 'assets', 'fonts', f);
const CSS = `
  @font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin.woff2')}) format('woff2'); }
  @font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-024F; }
  @font-face { font-family: Inter; font-weight: 400 800; src: url(${FONT('inter-latin.woff2')}) format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  body { overflow: hidden; color: #F5F3FF; font-family: Inter, 'Noto Color Emoji'; background: #0E0B1F; }
  .banner { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 60px;
    background: radial-gradient(80% 140% at 50% 0%, #4A1F78 0%, #1A1036 70%, #0E0B1F 100%); }
  h1 { font-family: Unbounded; font-weight: 900; letter-spacing: -0.04em; color: #C6FF3D; line-height: 1.02; }
  .sub { margin-top: 14px; font-weight: 800; line-height: 1.2; }
  .brand { display: flex; align-items: center; gap: 14px; font-family: Unbounded; font-weight: 800; letter-spacing: -0.03em; }
  .brand i { font-style: normal; border-radius: 18px; background: #C6FF3D; color: #0E0B1F; display: grid; place-items: center; }
  .url { padding: 26px 50px; border-radius: 999px; background: #C6FF3D; color: #0E0B1F; font-family: Unbounded; font-weight: 900; font-size: 58px; letter-spacing: -0.03em; }
`;
const page = (w, h, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS} body { width: ${w}px; height: ${h}px; }</style></head><body>${body}</body></html>`;

// Rótulo de arriba del vídeo (el juego va encima, desde y=300)
const VIDEO_BG = v => page(1080, 1920, `<div class="banner" style="height:${BANNER}px"><h1 style="font-size:86px">${v.title}</h1><div class="sub" style="font-size:40px">${v.sub}</div></div>`);
// Cierre del vídeo
const OUTRO = page(1080, 1920, `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;text-align:center;
  background:radial-gradient(90% 60% at 50% 42%, #4A1F78 0%, #221447 55%, #0E0B1F 100%)">
  <div class="brand" style="font-size:54px"><i style="width:84px;height:84px;font-size:50px">⚖</i>Guess the Mass</div>
  <h1 style="font-size:84px;color:#F5F3FF">¿Cuántas<br>acertaste? 👇</h1>
  <div class="sub" style="font-size:46px;margin:0">Juega gratis con más de 300 animales y cosas</div>
  <div class="url">guessthemass.com</div></div>`);
// Imagen de Instagram: rótulo + captura del juego
const POST = (img, title, sub) => page(1080, 1350, `<div class="banner" style="height:250px"><h1 style="font-size:78px">${title}</h1><div class="sub" style="font-size:36px">${sub}</div></div>
  <img src="${img}" style="position:absolute;top:250px;left:50%;transform:translateX(-50%);height:1100px;border-radius:28px 28px 0 0">`);

async function shoot(browser, html, w, h, file) {
    const tmp = path.join(OUT, '_tmp.html');
    fs.writeFileSync(tmp, html);
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    await p.goto('file://' + tmp);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(100);
    await p.screenshot({ path: file, type: file.endsWith('.png') ? 'png' : 'jpeg', ...(file.endsWith('.png') ? {} : { quality: 92 }) });
    await p.close();
    fs.unlinkSync(tmp);
}

// Abre el juego en español y prepara la semilla de la próxima partida
async function openGame(browser, url, record) {
    const ctx = await browser.newContext({ viewport: GAME_VP, deviceScaleFactor: 2, locale: 'es-ES', ...(record ? { recordVideo: { dir: record, size: GAME_VP } } : {}) });
    await ctx.addInitScript(() => {
        localStorage.setItem('cuantoPesa.lang', '"es"');
        localStorage.setItem('cuantoPesa.units', '"metric"');
        // La partida saca su semilla de Math.random(): la primera llamada tras fijarla devuelve esa
        const R = Math.random;
        window.__seed = null;
        Math.random = () => { if (window.__seed === null) return R(); const s = window.__seed; window.__seed = null; return s / 4294967296; };
    });
    const pg = await ctx.newPage();
    pg.recStart = Date.now();  // la grabación empieza al abrir la pestaña
    await pg.goto(url);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(500);
    return [ctx, pg];
}
const startWithSeed = (pg, mode, seed) => pg.evaluate(([mode, seed]) => { window.__seed = seed; document.getElementById(mode === 'duel' ? 'btn-duel' : 'btn-classic').click(); }, [mode, seed]);
const OPTS = { weights: WEIGHT_ES, start: 1000 };  // en español la regla empieza en 1 kg

async function makeVideo(browser, url, v) {
    const rec = path.join(OUT, '_rec');
    fs.rmSync(rec, { recursive: true, force: true });
    const [ctx, pg] = await openGame(browser, url, rec);
    const ss = (Date.now() - pg.recStart) / 1000;  // momento de la grabación en que empieza la partida
    await startWithSeed(pg, v.mode, v.seed);
    const t1 = Date.now();
    for (let i = 0; i < v.near.length; i++) {
        const last = i === v.near.length - 1;
        if (v.mode === 'duel') await duelRound(pg, v.near[i], WEIGHT_ES, { think: 1600, show: 2600, next: !last });
        else await classicRound(pg, v.near[i], { ...OPTS, think: 1500, show: 2400, last });
    }
    const dur = (Date.now() - t1) / 1000 + 0.3;
    const video = pg.video();
    await ctx.close();
    const webm = await video.path();
    const bg = path.join(OUT, '_bg.png'), outro = path.join(OUT, '_outro.png');
    await shoot(browser, VIDEO_BG(v), 1080, 1920, bg);
    await shoot(browser, OUTRO, 1080, 1920, outro);
    const mp4 = path.join(OUT, v.file + '.mp4');
    // Se salta la carga de la página: el vídeo empieza con la partida
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error',
        '-loop', '1', '-framerate', '30', '-i', bg,
        '-ss', ss.toFixed(2), '-t', dur.toFixed(2), '-i', webm,
        '-loop', '1', '-framerate', '30', '-t', '2.8', '-i', outro,
        '-filter_complex', `[1:v]scale=1080:1620:flags=lanczos,fps=30,setsar=1[g];[0:v][g]overlay=0:${BANNER}:shortest=1,setsar=1[m];[2:v]fps=30,setsar=1[o];[m][o]concat=n=2:v=1:a=0[v]`,
        '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    for (const f of [bg, outro]) fs.unlinkSync(f);
    fs.rmSync(rec, { recursive: true, force: true });
    const total = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString().trim();
    console.log(`OK: ${path.relative(ROOT, mp4)} (${Number(total).toFixed(1)} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB)`);
}

async function makePosts(browser, url) {
    let n = 1;
    for (const p of POSTS) {
        const [ctx, pg] = await openGame(browser, url);
        await startWithSeed(pg, 'classic', p.seed);
        await pg.waitForTimeout(900);
        const q = path.join(OUT, '_q.png'), a = path.join(OUT, '_a.png');
        await pg.screenshot({ path: q });
        await classicRound(pg, p.near, { ...OPTS, think: 100, show: 2600, last: true });
        await pg.screenshot({ path: a });
        await ctx.close();
        await shoot(browser, POST('file://' + q, '¿Cuánto pesa?', 'Piénsalo y desliza para ver la respuesta 👉'), 1080, 1350, path.join(OUT, `post-${n}-a-pregunta.jpg`));
        await shoot(browser, POST('file://' + a, 'La respuesta 👇', 'Juega gratis en guessthemass.com'), 1080, 1350, path.join(OUT, `post-${n}-b-respuesta.jpg`));
        for (const f of [q, a]) fs.unlinkSync(f);
        console.log(`OK: post-${n} (pregunta y respuesta)`);
        n++;
    }
}

(async () => {
    if (!fs.existsSync(path.join(ITCH, 'index.html'))) throw new Error('Antes: node tools/build-crazygames.mjs --itch');
    fs.mkdirSync(OUT, { recursive: true });
    const only = process.argv[2];
    const srv = await serve(ITCH);
    const url = `http://localhost:${srv.address().port}/`;
    const browser = await chromium.launch();
    if (!only || only === 'posts') await makePosts(browser, url);
    if (!only || only === 'videos') for (const v of VIDEOS) await makeVideo(browser, url, v);
    await browser.close();
    srv.close();
})();
