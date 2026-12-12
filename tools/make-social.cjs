// Material para redes sociales (TikTok, Reels, Shorts, Instagram), en español, en dist/social/:
//   quiz-*.mp4           vídeos de preguntas «¿Cuánto pesa…?» / «¿Qué pesa más?» (1080x1920, ~25 s, sin sonido)
//   gameplay-es.mp4      una partida real en español (1080x1920, ~19 s, sin sonido)
//   post-*.jpg           imágenes para Instagram (1080x1350): pregunta y respuesta, para un carrusel
//
//   node tools/build-crazygames.mjs --itch && node tools/make-social.cjs
//
// Necesita Playwright con Chromium y ffmpeg. Los pesos salen de la lista ITEMS del juego.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { WEIGHT_ES, serve, classicRound, duelRound } = require('./make-crazygames-videos.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'social');
const ITCH = path.join(ROOT, 'dist', 'itch');
const FPS = 30;

// Emoji de cada objeto, por nombre en español
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const EMOJI = {};
for (const m of html.matchAll(/\{ e: '([^']*)', g: [\d.e]+, es: \['((?:[^'\\]|\\.)*)'/g)) EMOJI[m[2]] = m[1];

// Peso en español: 1.200 kg · 6,2 kg · 0,1 g · 150 t
function kilos(g) {
    const [f, s] = g >= 1e7 ? [1e6, 't'] : g >= 1000 ? [1000, 'kg'] : g >= 1 ? [1, 'g'] : [0.001, 'mg'];
    const n = Number((g / f).toPrecision(2));
    const [int, dec] = String(n).split('.');  // 1.200 con punto de miles (toLocaleString no lo pone en 4 cifras)
    return int.replace(/\B(?=(\d{3})+$)/g, '.') + (dec ? ',' + dec : '') + ' ' + s;
}
function check(name) {
    if (!WEIGHT_ES[name] || !EMOJI[name]) throw new Error('No está en el juego: ' + name);
    return { name, e: EMOJI[name], g: WEIGHT_ES[name] };
}
// Pregunta de 3 opciones: la buena es el peso real, en la posición ok; las otras dos, en gramos
const ask = (name, ok, ...wrong) => {
    const it = check(name);
    const opts = wrong.map(kilos);
    opts.splice(ok, 0, kilos(it.g));
    return { ...it, opts, ok };
};
const duel = (a, b) => ({ a: check(a), b: check(b) });

const QUIZZES = [
    {
        file: 'quiz-cuanto-pesa-animales', kind: 'weigh', title: '¿Cuánto pesa…?', hook: 'Animales: ¿aciertas las 4?',
        qs: [ask('Jirafa', 1, 400e3, 4000e3), ask('Abeja', 0, 1, 5), ask('Oso polar', 2, 150e3, 250e3), ask('Ballena azul', 1, 15e6, 1500e6)],
    },
    {
        file: 'quiz-cuanto-pesa-cosas', kind: 'weigh', title: '¿Cuánto pesa…?', hook: 'Esto no te lo esperas 😳',
        qs: [ask('Copa del Mundo', 1, 2000, 15000), ask('Coche de Fórmula 1', 0, 1500e3, 2500e3), ask('Avión Airbus A320', 1, 10e6, 120e6), ask('Estatua de la Libertad', 2, 25e6, 80e6)],
    },
    {
        file: 'quiz-que-pesa-mas', kind: 'duel', title: '¿Qué pesa más?', hook: 'La última es trampa 👀',
        qs: [duel('Cerebro humano', 'Portátil'), duel('Copa del Mundo', 'Sandía'), duel('Tiranosaurio rex', 'Elefante africano'), duel('Pingüino emperador', 'Labrador')],
    },
];
// Carrusel de Instagram: [pregunta, respuesta] por cada una
const POSTS = [QUIZZES[0].qs[0], QUIZZES[1].qs[0], QUIZZES[2].qs[3]];

// Tiempos (s)
const INTRO = 1.4, Q_IN = 0.8, Q_COUNT = 3, Q_HOLD = 1.5, OUTRO = 3.2;
const Q_LEN = Q_IN + Q_COUNT + Q_HOLD;

const FONT = f => 'file://' + path.join(ROOT, 'assets', 'fonts', f);
const PAGE = (w, h) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin.woff2')}) format('woff2'); }
  @font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-024F; }
  @font-face { font-family: Inter; font-weight: 400 800; src: url(${FONT('inter-latin.woff2')}) format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  body { width: ${w}px; height: ${h}px; overflow: hidden; color: #F5F3FF; font-family: Inter, 'Noto Color Emoji';
    background: radial-gradient(90% 60% at 50% 38%, #4A1F78 0%, #221447 55%, #0E0B1F 100%); }
  .wrap { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0 80px; }
  .brand { position: absolute; top: ${h > 1500 ? 130 : 60}px; left: 0; right: 0; display: flex; justify-content: center; align-items: center; gap: 16px;
    font-family: Unbounded; font-weight: 800; font-size: 40px; letter-spacing: -0.03em; }
  .brand i { font-style: normal; width: 64px; height: 64px; border-radius: 18px; background: #C6FF3D; color: #0E0B1F; display: grid; place-items: center; font-size: 38px; }
  .count { position: absolute; top: ${h > 1500 ? 230 : 150}px; left: 0; right: 0; text-align: center; font-weight: 800; font-size: 34px; color: #B9A9E0; letter-spacing: .08em; }
  h1 { font-family: Unbounded; font-weight: 900; font-size: 92px; letter-spacing: -0.04em; color: #C6FF3D; text-align: center; line-height: 1.02; }
  h2 { font-family: Unbounded; font-weight: 900; font-size: 84px; letter-spacing: -0.04em; text-align: center; line-height: 1.05; }
  .sub { margin-top: 34px; font-size: 48px; font-weight: 800; text-align: center; line-height: 1.25; }
  .ring { width: 330px; height: 330px; border-radius: 50%; display: grid; place-items: center; font-size: 190px; line-height: 1;
    background: radial-gradient(circle at 50% 40%, #3A2770 0%, #20163F 70%); box-shadow: 0 0 0 6px rgba(198,255,61,.15), 0 30px 80px rgba(0,0,0,.45); }
  .name { margin-top: 34px; font-family: Unbounded; font-weight: 900; font-size: 74px; letter-spacing: -0.04em; text-align: center; line-height: 1.05; }
  .timer { margin: 48px 0 34px; width: 100%; height: 22px; border-radius: 11px; background: rgba(255,255,255,.12); overflow: hidden; position: relative; }
  .timer b { position: absolute; inset: 0; background: linear-gradient(90deg, #FF4FA3, #C6FF3D); transform-origin: left; }
  .opts { width: 100%; display: flex; flex-direction: column; gap: 24px; }
  .opt { display: flex; align-items: center; gap: 30px; padding: 0 34px; height: 128px; border-radius: 30px; background: #2A1E52;
    border: 4px solid rgba(255,255,255,.14); font-family: Unbounded; font-weight: 800; font-size: 56px; letter-spacing: -0.03em; }
  .opt span { width: 72px; height: 72px; flex: none; border-radius: 20px; background: rgba(255,255,255,.12); display: grid; place-items: center; font-size: 40px; }
  .opt.ok { background: #C6FF3D; color: #0E0B1F; border-color: #C6FF3D; box-shadow: 0 0 60px rgba(198,255,61,.55); }
  .opt.ok span { background: #0E0B1F; color: #C6FF3D; }
  .vs { width: 100%; display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; gap: 20px; }
  .side { display: flex; flex-direction: column; align-items: center; padding: 40px 16px 34px; border-radius: 40px; background: #2A1E52; border: 5px solid rgba(255,255,255,.14); }
  .side .ring { width: 260px; height: 260px; font-size: 150px; }
  .side .name { font-size: 50px; margin-top: 26px; min-height: 2.1em; display: flex; align-items: center; }
  .side .w { margin-top: 18px; font-family: Unbounded; font-weight: 900; font-size: 52px; white-space: nowrap; letter-spacing: -0.04em; color: #C6FF3D; }
  .side.ok { border-color: #C6FF3D; box-shadow: 0 0 70px rgba(198,255,61,.45); }
  .vsx { font-family: Unbounded; font-weight: 900; font-size: 56px; color: #FF4FA3; }
  .verdict { margin-top: 40px; font-family: Unbounded; font-weight: 900; font-size: 62px; color: #C6FF3D; text-align: center; min-height: 1.2em; }
  .url { margin-top: 44px; padding: 26px 50px; border-radius: 999px; background: #C6FF3D; color: #0E0B1F; font-family: Unbounded; font-weight: 900; font-size: 58px; letter-spacing: -0.03em; }
  .pill { margin-top: 30px; font-size: 42px; font-weight: 800; color: #FF8CC6; text-align: center; }
</style></head><body><div class="brand"><i>⚖</i>Guess the Mass</div><div class="count" id="count"></div><div class="wrap" id="wrap"></div>
<script>
  const ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  const pop = k => { k = Math.min(1, Math.max(0, k)); return k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 4.5) : 1; };
  let scene = '';
  function set(id, html) { if (scene !== id) { scene = id; document.getElementById('wrap').innerHTML = html; } }
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  // Una pregunta en el instante t (0 = aparece). reveal: muestra la respuesta. timerOff: sin cuenta atrás (imágenes)
  window.question = function (q, kind, title, i, n, t, opt) {
    const T = ${JSON.stringify({ Q_IN, Q_COUNT })};
    const revealAt = T.Q_IN + T.Q_COUNT, rev = opt.reveal !== undefined ? opt.reveal : t >= revealAt;
    document.getElementById('count').textContent = n ? (i + 1) + ' / ' + n : '';
    if (kind === 'weigh') {
      set('q' + i + kind + (opt.timerOff ? 's' : ''), '<h1 style="font-size:70px">' + title + '</h1><div class="ring" style="margin-top:40px">' + q.e + '</div><div class="name">' + q.name + '</div>' +
        (opt.timerOff ? '<div style="height:50px"></div>' : '<div class="timer"><b></b></div>') +
        '<div class="opts">' + q.opts.map((o, j) => '<div class="opt"><span>' + 'ABC'[j] + '</span>' + o + '</div>').join('') + '</div>');
      $('.ring').style.transform = 'scale(' + pop(t / 0.45) + ')';
      $('.name').style.opacity = ease(t / 0.3);
      $$('.opt').forEach((el, j) => {
        const k = opt.timerOff ? 1 : ease((t - 0.25 - j * 0.1) / 0.35);
        el.style.transform = 'translateX(' + (1 - k) * 120 + 'px)';
        el.style.opacity = rev ? (j === q.ok ? 1 : 0.3) : k;
        el.classList.toggle('ok', rev && j === q.ok);
        if (rev && j === q.ok) el.style.transform = 'scale(' + (1 + 0.06 * Math.max(0, 1 - (t - revealAt) / 0.25) * (opt.reveal ? 0 : 1)) + ')';
      });
    } else {
      const heavy = q.a.g === q.b.g ? -1 : q.a.g > q.b.g ? 0 : 1;
      const side = (it, j) => '<div class="side"><div class="ring">' + it.e + '</div><div class="name">' + it.name + '</div><div class="w">' + it.w + '</div></div>';
      set('d' + i + (opt.timerOff ? 's' : ''), '<h1 style="font-size:70px;margin-bottom:56px">' + title + '</h1><div class="vs">' + side(q.a, 0) + '<div class="vsx">VS</div>' + side(q.b, 1) + '</div>' +
        (opt.timerOff ? '' : '<div class="timer"><b></b></div>') + '<div class="verdict"></div>');
      $$('.side').forEach((el, j) => {
        el.style.transform = 'scale(' + pop((t - j * 0.15) / 0.45) + ')';
        el.classList.toggle('ok', rev && (heavy === j || heavy === -1));
        el.style.opacity = rev && heavy !== -1 && heavy !== j ? 0.45 : 1;
        el.querySelector('.w').style.visibility = rev ? 'visible' : 'hidden';
      });
      $('.verdict').textContent = rev ? (heavy === -1 ? '¡Pesan lo mismo! 🤯' : '¡' + (heavy ? q.b : q.a).name + '!') : '';
    }
    const bar = $('.timer b');
    if (bar) bar.style.transform = 'scaleX(' + (1 - Math.min(1, Math.max(0, (t - T.Q_IN) / T.Q_COUNT))) + ')';
  };
  window.card = function (id, html, t) { document.getElementById('count').textContent = ''; set(id, html); document.getElementById('wrap').style.transform = 'scale(' + (0.9 + 0.1 * ease(t / 0.35)) + ')'; document.getElementById('wrap').style.opacity = ease(t / 0.25); };
  window.reset = function () { document.getElementById('wrap').style.transform = ''; document.getElementById('wrap').style.opacity = 1; };
</script></body></html>`;

const withW = q => q.a ? { a: { ...q.a, w: kilos(q.a.g) }, b: { ...q.b, w: kilos(q.b.g) } } : q;

async function renderQuiz(browser, quiz) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    fs.writeFileSync(path.join(OUT, '_quiz.html'), PAGE(1080, 1920));
    await page.goto('file://' + path.join(OUT, '_quiz.html'));
    await page.evaluate(() => document.fonts.ready);
    const frames = path.join(OUT, '_frames');
    fs.rmSync(frames, { recursive: true, force: true });
    fs.mkdirSync(frames);
    const total = INTRO + quiz.qs.length * Q_LEN + OUTRO;
    const n = Math.round(total * FPS);
    for (let f = 0; f < n; f++) {
        const t = f / FPS;
        if (t < INTRO) {
            await page.evaluate(([h, s, t]) => window.card('intro', '<h1>' + h + '</h1><div class="sub">' + s + '</div><div class="pill">⏱️ Tienes 3 segundos</div>', t), [quiz.title, quiz.hook, t]);
        } else if (t < INTRO + quiz.qs.length * Q_LEN) {
            const i = Math.floor((t - INTRO) / Q_LEN), tq = t - INTRO - i * Q_LEN;
            await page.evaluate(([q, k, title, i, n, tq]) => { window.reset(); window.question(q, k, title, i, n, tq, {}); }, [withW(quiz.qs[i]), quiz.kind, quiz.title, i, quiz.qs.length, tq]);
        } else {
            const to = t - INTRO - quiz.qs.length * Q_LEN;
            await page.evaluate(t => window.card('outro', '<h2>¿Cuántas<br>acertaste? 👇</h2><div class="sub">Juega gratis con 140 animales y cosas</div><div class="url">guessthemass.com</div>', t), to);
        }
        await page.screenshot({ path: path.join(frames, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
    }
    await page.close();
    fs.unlinkSync(path.join(OUT, '_quiz.html'));
    const mp4 = path.join(OUT, quiz.file + '.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, '%05d.jpg'),
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    fs.rmSync(frames, { recursive: true, force: true });
    console.log(`OK: ${path.relative(ROOT, mp4)} (${total.toFixed(1)} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB)`);
}

async function renderPosts(browser) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
    fs.writeFileSync(path.join(OUT, '_post.html'), PAGE(1080, 1350));
    await page.goto('file://' + path.join(OUT, '_post.html'));
    await page.evaluate(() => document.fonts.ready);
    let i = 1;
    for (const q of POSTS) {
        const kind = q.a ? 'duel' : 'weigh', title = q.a ? '¿Qué pesa más?' : '¿Cuánto pesa…?';
        for (const reveal of [false, true]) {
            await page.evaluate(([q, k, title, i, reveal]) => { window.reset(); window.question(q, k, title, i, 0, 9, { timerOff: true, reveal }); }, [withW(q), kind, title, i, reveal]);
            await page.evaluate(([reveal]) => {
                document.querySelectorAll('.foot').forEach(e => e.remove());
                const foot = document.createElement('div');
                foot.className = 'pill foot';
                foot.style.cssText = 'position:absolute;bottom:56px;left:0;right:0;margin:0';
                foot.textContent = reveal ? 'Juega gratis en guessthemass.com' : 'Desliza para ver la respuesta 👉';
                document.body.appendChild(foot);
            }, [reveal]);
            const f = path.join(OUT, `post-${i}-${reveal ? 'b-respuesta' : 'a-pregunta'}.jpg`);
            await page.screenshot({ path: f, type: 'jpeg', quality: 92 });
            console.log('OK: ' + path.relative(ROOT, f));
        }
        i++;
    }
    await page.close();
    fs.unlinkSync(path.join(OUT, '_post.html'));
}

async function renderGameplay(browser) {
    if (!fs.existsSync(path.join(ITCH, 'index.html'))) throw new Error('Antes: node tools/build-crazygames.mjs --itch');
    const srv = await serve(ITCH);
    const vp = { width: 450, height: 800 };
    const tmp = path.join(OUT, '_rec');
    fs.rmSync(tmp, { recursive: true, force: true });
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, locale: 'es-ES', recordVideo: { dir: tmp, size: vp } });
    await ctx.addInitScript(() => { localStorage.setItem('cuantoPesa.lang', '"es"'); localStorage.setItem('cuantoPesa.units', '"metric"'); });
    const page = await ctx.newPage();
    const t0 = Date.now();
    await page.goto(`http://localhost:${srv.address().port}/`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    const startAt = (Date.now() - t0) / 1000;
    const opts = { weights: WEIGHT_ES, start: 1000 };
    await page.click('#btn-classic');
    await page.waitForTimeout(300);
    if (await page.locator('#btn-play').isVisible()) await page.click('#btn-play');
    await page.waitForTimeout(400);
    await classicRound(page, 1.04, opts);
    await classicRound(page, 0.97, opts);
    await page.locator('[data-home]').first().click();
    await page.waitForTimeout(500);
    await page.click('#btn-duel');
    await page.waitForTimeout(300);
    if (await page.locator('#btn-play').isVisible()) await page.click('#btn-play');
    await page.waitForTimeout(400);
    await duelRound(page, 1.06, WEIGHT_ES);
    await page.waitForTimeout(300);
    const video = page.video();
    await ctx.close();
    srv.close();
    const mp4 = path.join(OUT, 'gameplay-es.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(startAt), '-i', await video.path(), '-t', '19.5',
        '-vf', `scale=1080:1920:flags=lanczos,fps=30`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', mp4]);
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`OK: ${path.relative(ROOT, mp4)} (${Math.round(fs.statSync(mp4).size / 1024)} KB)`);
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const only = process.argv[2];  // opcional: quiz | posts | gameplay
    const browser = await chromium.launch();
    if (!only || only === 'posts') await renderPosts(browser);
    if (!only || only === 'quiz') for (const q of QUIZZES) await renderQuiz(browser, q);
    if (!only || only === 'gameplay') await renderGameplay(browser);
    await browser.close();
})();
