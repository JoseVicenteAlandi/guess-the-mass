// Vídeos verticales para TikTok, Instagram Reels y YouTube Shorts (1080×1920, 30 fps, con música y efectos).
// Edición rápida: gancho en el primer segundo, un objeto cada 8 tiempos de música, cuenta atrás con tictac,
// revelación con golpe, destello, sacudida y confeti, y final que invita a comentar.
//
//   node tools/make-social-videos.cjs [carpeta de salida] [solo=01,03]
//
// Necesita Playwright con Chromium y ffmpeg. La música y los efectos se sintetizan (tools/social-audio.cjs).
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { mix } = require('./social-audio.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'dist', 'social-videos'));
const ONLY = (process.argv.find(a => a.startsWith('solo=')) || '').slice(5).split(',').filter(Boolean);
const FPS = 30, BPM = 128, BEAT = 60 / BPM;

// ---------- Objetos (de la lista del juego) ----------
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ITEM = {};
for (const m of html.matchAll(/\{ e: '([^']*)', g: ([\d.e]+), es: \['((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'[^\]]*\], en: \['((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'/g)) {
    const un = s => s.replace(/\\'/g, "'");
    ITEM[un(m[3])] = { e: m[1], g: Number(m[2]), es: [un(m[3]), un(m[4])], en: [un(m[5]), un(m[6])] };
}
const it = n => { if (!ITEM[n]) throw new Error('No existe: ' + n); return ITEM[n]; };

// ---------- Vídeos ----------
const VIDEOS = [
    { id: '01', kind: 'quiz', items: ['Abeja', 'Smartphone', 'Gato', 'Oso polar', 'Ballena azul'],
      hook: { es: ['¿Cuánto pesa', 'una BALLENA AZUL?'], en: ['How much does', 'a BLUE WHALE weigh?'] },
      title: { es: 'Del más ligero al más pesado', en: 'From lightest to heaviest' },
      tags: { es: '#curiosidades #quiz #sabiasque #animales #ballena', en: '#funfacts #quiz #didyouknow #animals #whale' } },
    { id: '02', kind: 'duel', pairs: [['Jirafa', 'Coche'], ['Corazón humano', 'Smartphone'], ['Oso polar', 'Piano de cola'], ['Tiranosaurio rex', 'Elefante africano']],
      hook: { es: ['¿Cuál pesa MÁS?', 'El último engaña a todos'], en: ['Which is HEAVIER?', 'The last one fools everyone'] },
      title: { es: '¿Cuál pesa más?', en: 'Which is heavier?' },
      tags: { es: '#quiz #cualpesamas #curiosidades #reto #trivia', en: '#quiz #whichisheavier #trivia #challenge #funfacts' } },
    { id: '03', kind: 'quiz', items: ['Pizza', 'Bol de ramen', 'Tarta de cumpleaños', 'Paella para cuatro', 'Sandía'],
      hook: { es: ['¿Cuánto pesa', 'tu COMIDA favorita?'], en: ['How much does', 'your FAVOURITE FOOD weigh?'] },
      title: { es: 'Edición comida', en: 'Food edition' },
      tags: { es: '#comida #quiz #curiosidades #pizza #reto', en: '#food #quiz #funfacts #pizza #challenge' } },
    { id: '04', kind: 'quiz', items: ['Trineo', 'Pavo', 'Árbol de Navidad', 'Muñeco de nieve', 'Campana de la Libertad'],
      hook: { es: ['Quiz de NAVIDAD 🎄', '¿Cuánto pesa cada uno?'], en: ['CHRISTMAS quiz 🎄', 'How heavy is each one?'] },
      title: { es: 'Edición Navidad', en: 'Christmas edition' },
      tags: { es: '#navidad #quiz #curiosidades #muñecodenieve #reto', en: '#christmas #quiz #funfacts #snowman #challenge' } },
    { id: '05', kind: 'duel', pairs: [['Mosquito', 'Grano de arroz'], ['León', 'Tigre de Bengala'], ['Cerebro humano', 'Portátil'], ['Moto', 'Gorila']],
      hook: { es: ['¿León o TIGRE?', '¿Cuál pesa más?'], en: ['Lion or TIGER?', 'Which one is heavier?'] },
      title: { es: '¿Cuál pesa más?', en: 'Which is heavier?' },
      tags: { es: '#leon #tigre #animales #quiz #cualpesamas', en: '#lion #tiger #animals #quiz #whichisheavier' } },
    { id: '06', kind: 'quiz', items: ['Medalla de oro olímpica', 'Corona imperial británica', 'Copa del Mundo', 'Campana de la Libertad', 'Estatua de la Libertad'],
      hook: { es: ['Objetos FAMOSOS', '¿Sabes cuánto pesan?'], en: ['FAMOUS objects', 'Do you know their weight?'] },
      title: { es: 'Objetos famosos', en: 'Famous objects' },
      tags: { es: '#curiosidades #historia #quiz #copadelmundo #sabiasque', en: '#history #funfacts #quiz #worldcup #didyouknow' } },
    { id: '07', kind: 'quiz', items: ['Koala', 'Pingüino emperador', 'Canguro rojo', 'Jirafa', 'Ballena jorobada'],
      hook: { es: ['Solo 2 SEGUNDOS', 'para adivinar el peso'], en: ['Only 2 SECONDS', 'to guess the weight'] },
      title: { es: 'Animales', en: 'Animals' },
      tags: { es: '#animales #quiz #curiosidades #koala #jirafa', en: '#animals #quiz #funfacts #koala #giraffe' } },
];

const TXT = {
    es: { q: '¿Cuánto pesa?', dq: '¿Cuál pesa más?', times: n => `¡${n} veces más!`, end1: '¿Cuántas has acertado?', end2: 'Pon tu nota en los comentarios 👇', end3: 'Juega gratis en', locale: 'es-ES',
          caption: (v) => `${v.hook.es.join(' ')} 🤯 ¿Cuántas aciertas? Comenta tu nota 👇\n\nJuega gratis: guessthemass.com (enlace en el perfil)\n\n${v.tags.es} #guessthemass #fyp #parati` },
    en: { q: 'How heavy is it?', dq: 'Which is heavier?', times: n => `${n}× heavier!`, end1: 'How many did you get?', end2: 'Drop your score in the comments 👇', end3: 'Play free at', locale: 'en-US',
          caption: (v) => `${v.hook.en.join(' ')} 🤯 How many can you get? Comment your score 👇\n\nPlay free: guessthemass.com (link in bio)\n\n${v.tags.en} #guessthemass #fyp #foryou` },
};

// ---------- Pesos con buen formato (como en el juego) ----------
const OZ = 28.349523125, LB = 453.59237, TON = 2000 * LB;
function num(v, loc) {
    const d = Math.floor(Math.log10(v));
    const r = v >= 100 ? Math.round(v / Math.pow(10, d - 1)) * Math.pow(10, d - 1) : v;
    return new Intl.NumberFormat(loc, v >= 100 ? { maximumFractionDigits: 0 } : { maximumSignificantDigits: 2 }).format(r);
}
function fmt(g, lang) {
    const loc = TXT[lang].locale;
    if (lang === 'es') {
        if (g < 1) return `${num(g * 1000, loc)} mg`;
        if (g < 1000) return `${num(g, loc)} g`;
        if (g < 1e6) return `${num(g / 1000, loc)} kg`;
        return `${num(g / 1e6, loc)} t`;
    }
    if (g < 1) return `${num(g * 1000, loc)} mg`;
    if (g < LB) return `${num(g / OZ, loc)} oz`;
    if (g < 10 * TON) return `${num(g / LB, loc)} lb`;
    return `${num(g / TON, loc)} tons`;
}
// «= 25 × 🍎»: cuántas cosas conocidas hacen ese peso
const REFS = ['Fresa', 'Huevo', 'Manzana', 'Ladrillo', 'Bola de bolos', 'Persona adulta', 'Caballo', 'Coche', 'Elefante africano', 'Autobús'].map(it);
function equiv(g, self) {
    let best = null, bd = Infinity;
    for (const r of REFS) {
        if (r === self) continue;
        const n = g / r.g;
        if (n < 2.5 || n > 400) continue;
        const d = Math.abs(Math.log(n / 15));
        if (d < bd) { bd = d; best = { r, n }; }
    }
    if (!best) return null;
    const n = best.n < 20 ? Math.round(best.n) : best.n < 100 ? Math.round(best.n / 5) * 5 : Math.round(best.n / 10) * 10;
    return { n, e: best.r.e };
}
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- Guion: escenas y sonidos con sus tiempos ----------
function script(v, lang) {
    const T = TXT[lang], r = rng(Number(v.id) * 97 + (lang === 'en' ? 5 : 0));
    const scenes = [], sfx = [], drops = [];
    const b = n => n * BEAT;
    let at = 0;
    // Gancho (3 tiempos)
    scenes.push({ type: 'hook', t0: 0, t1: b(3), lines: v.hook[lang], title: v.title[lang] });
    sfx.push({ t: 0.02, type: 'impact' }, { t: b(1), type: 'whoosh' }, { t: b(1), type: 'pop', f: 900 });
    at = b(3);
    const list = v.kind === 'quiz' ? v.items.map(n => [it(n)]) : v.pairs.map(([x, y]) => [it(x), it(y)]);
    list.forEach((objs, i) => {
        const s = { type: v.kind, t0: at, t1: at + b(8), idx: i, total: list.length, q: v.kind === 'quiz' ? T.q : T.dq };
        if (v.kind === 'quiz') {
            const o = objs[0];
            const facs = [[1 / 6, 4], [1 / 3, 5], [1 / 4, 3], [1 / 5, 6], [3, 8], [1 / 8, 3]];
            const [f1, f2] = facs[Math.floor(r() * facs.length)];
            const opts = [o.g, o.g * f1, o.g * f2].map(g => fmt(g, lang));
            const order = [0, 1, 2];
            for (let k = 2; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
            if (i > 0 && order.indexOf(0) === scenes[scenes.length - 1].right) order.push(order.shift());   // que no repita letra seguida
            Object.assign(s, { e: o.e, name: o[lang][0], desc: o[lang][1], opts: order.map(k => opts[k]), right: order.indexOf(0), weight: fmt(o.g, lang), eq: equiv(o.g, o) });
            sfx.push({ t: at, type: 'whoosh' }, { t: at + 0.01, type: 'pop', f: 500 },
                { t: at + b(1.25), type: 'pop', f: 700 }, { t: at + b(1.5), type: 'pop', f: 820 }, { t: at + b(1.75), type: 'pop', f: 960 });
            if (s.eq) sfx.push({ t: at + b(5.5), type: 'cash' });
        } else {
            const [A, B] = objs, heavy = A.g > B.g ? 0 : 1, ratio = Math.max(A.g, B.g) / Math.min(A.g, B.g);
            const rt = ratio < 1.95 ? (Math.round(ratio * 10) / 10) : ratio < 20 ? Math.round(ratio) : Math.round(ratio / 5) * 5;
            Object.assign(s, { a: { e: A.e, name: A[lang][0], w: fmt(A.g, lang) }, b: { e: B.e, name: B[lang][0], w: fmt(B.g, lang) }, heavy,
                times: T.times(new Intl.NumberFormat(T.locale).format(rt)) });
            sfx.push({ t: at, type: 'whoosh' }, { t: at + 0.01, type: 'pop', f: 520 }, { t: at + b(0.5), type: 'swish' }, { t: at + b(0.5), type: 'pop', f: 680 },
                { t: at + b(1), type: 'impact' }, { t: at + b(5.25), type: 'pop', f: 900 }, { t: at + b(5.75), type: 'cash' });
        }
        // Cuenta atrás: tictac cada medio tiempo y luego cada cuarto; subida y golpe al revelar
        for (let k = 2; k < 3.5; k += 0.5) sfx.push({ t: at + b(k), type: 'tick', f: 2000 });
        for (let k = 3.5; k < 4.5; k += 0.25) sfx.push({ t: at + b(k), type: 'tick', f: 2600 });
        sfx.push({ t: at + b(3.4), type: 'riser', dur: b(1.1) }, { t: at + b(4.5), type: 'impact' }, { t: at + b(4.5), type: 'ding' });
        drops.push([at + b(3.5), at + b(4.5)]);
        sfx.push({ t: at + b(7.75), type: 'whoosh' });
        scenes.push(s);
        at += b(8);
    });
    // Final (6 tiempos)
    scenes.push({ type: 'end', t0: at, t1: at + b(6), l1: T.end1, l2: T.end2, l3: T.end3 });
    sfx.push({ t: at, type: 'impact' }, { t: at + b(1.5), type: 'pop', f: 800 }, { t: at + b(2.5), type: 'win' });
    return { scenes, sfx, drops, dur: at + b(6) };
}

// ---------- Página que dibuja cada fotograma ----------
const FONT = f => 'file://' + path.join(ROOT, 'assets', 'fonts', f);
const PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin.woff2')}) format('woff2'); }
@font-face { font-family: Unbounded; font-weight: 500 900; src: url(${FONT('unbounded-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-024F; }
@font-face { font-family: Inter; font-weight: 400 800; src: url(${FONT('inter-latin.woff2')}) format('woff2'); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 540px; height: 960px; overflow: hidden; background: #0E0B1F; }
body { font-family: Inter, sans-serif; color: #F5F3FF; }
#bg { position: absolute; inset: -40px; background: radial-gradient(60% 45% at 50% 32%, #7A2A8A 0%, #3A1A78 45%, #120D2C 80%); }
#rays { position: absolute; left: 50%; top: 32%; width: 1400px; height: 1400px; margin: -700px 0 0 -700px; opacity: .13;
  background: repeating-conic-gradient(from 0deg, #fff 0deg 7deg, transparent 7deg 20deg); border-radius: 50%;
  -webkit-mask: radial-gradient(circle, #000 10%, transparent 62%); mask: radial-gradient(circle, #000 10%, transparent 62%); }
#stage { position: absolute; inset: 0; }
.scene { position: absolute; inset: 0; display: none; }
.disp { font-family: Unbounded, sans-serif; font-weight: 900; letter-spacing: -0.02em; }
#top { position: absolute; left: 24px; right: 24px; top: 46px; display: flex; align-items: center; justify-content: space-between; }
#brand { display: flex; align-items: center; gap: 8px; font-family: Unbounded; font-weight: 800; font-size: 15px; }
#brand i { width: 26px; height: 26px; border-radius: 8px; background: #C6FF3D; display: grid; place-items: center; font-style: normal; font-size: 15px; }
#dots { display: flex; gap: 6px; }
#dots span { width: 26px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.22); }
#dots span.on { background: #C6FF3D; } #dots span.cur { background: #FF4FA3; }
/* Gancho */
.hook { position: absolute; left: 0; right: 0; top: 300px; text-align: center; padding: 0 26px; }
.hook .l { font-size: 40px; line-height: 1.12; display: block; text-shadow: 0 6px 0 rgba(0,0,0,.35); }
.hook .l2 { color: #C6FF3D; font-size: 46px; margin-top: 10px; }
.hook .chip { display: inline-block; margin-top: 26px; padding: 10px 18px; border-radius: 999px; background: #FF4FA3; color: #0E0B1F; font-family: Unbounded; font-weight: 800; font-size: 16px; }
/* Quiz */
.emoji { position: absolute; left: 50%; top: 196px; font-size: 168px; line-height: 1; transform-origin: 50% 60%; filter: drop-shadow(0 18px 24px rgba(0,0,0,.45)); }
.name { position: absolute; left: 0; right: 0; top: 382px; text-align: center; font-size: 36px; padding: 0 14px; white-space: nowrap; text-shadow: 0 4px 0 rgba(0,0,0,.35); }
.desc { position: absolute; left: 0; right: 0; top: 428px; text-align: center; font-size: 16px; color: #D9CFF5; }
.qq { position: absolute; left: 0; right: 0; top: 466px; text-align: center; font-family: Unbounded; font-weight: 800; font-size: 20px; color: #7CC6FE; }
.opts { position: absolute; left: 40px; right: 40px; top: 510px; display: flex; flex-direction: column; gap: 12px; }
.opt { height: 62px; border-radius: 18px; background: rgba(255,255,255,.1); border: 3px solid rgba(255,255,255,.25); display: flex; align-items: center; gap: 14px; padding: 0 18px;
  font-family: Unbounded; font-weight: 800; font-size: 26px; transform-origin: 50% 50%; }
.opt b { width: 34px; height: 34px; border-radius: 10px; background: rgba(255,255,255,.16); display: grid; place-items: center; font-size: 17px; }
.opt.ok { background: #C6FF3D; border-color: #E8FFB0; color: #0E0B1F; box-shadow: 0 0 40px rgba(198,255,61,.75); }
.opt.ok b { background: rgba(14,11,31,.15); }
.opt.ko { opacity: .28; }
.timer { position: absolute; left: 40px; right: 40px; top: 734px; height: 12px; border-radius: 6px; background: rgba(255,255,255,.15); overflow: hidden; }
.timer i { display: block; height: 100%; background: linear-gradient(90deg, #C6FF3D, #FFB020, #FF4F5E); border-radius: 6px; }
.stamp { position: absolute; left: 50%; top: 112px; font-size: 58px; color: #0E0B1F; background: #C6FF3D; padding: 6px 20px 10px; border-radius: 18px; white-space: nowrap;
  box-shadow: 0 10px 0 #7FB51E, 0 0 60px rgba(198,255,61,.6); }
.eq { position: absolute; left: 0; right: 0; top: 752px; text-align: center; font-family: Unbounded; font-weight: 800; font-size: 38px; text-shadow: 0 4px 0 rgba(0,0,0,.35); }
/* Duelo */
.side { position: absolute; left: 30px; right: 30px; height: 250px; border-radius: 28px; background: rgba(255,255,255,.07); border: 3px solid rgba(255,255,255,.18); }
.side.a { top: 140px; } .side.b { top: 470px; }
.side .se { position: absolute; left: 50%; top: 30px; font-size: 130px; line-height: 1; transform-origin: 50% 60%; }
.side .sn { position: absolute; left: 0; right: 0; bottom: 22px; text-align: center; font-size: 28px; padding: 0 14px; }
.side .sw { position: absolute; right: 16px; top: 16px; padding: 6px 12px; border-radius: 12px; background: #0E0B1F; font-family: Unbounded; font-weight: 800; font-size: 20px; }
.side.win { background: rgba(198,255,61,.18); border-color: #C6FF3D; box-shadow: 0 0 50px rgba(198,255,61,.5); }
.side.win .sw { background: #C6FF3D; color: #0E0B1F; }
.side.lose { opacity: .45; }
.vs { position: absolute; left: 50%; top: 398px; width: 104px; height: 104px; margin-left: -52px; border-radius: 50%; background: #FF4FA3; color: #0E0B1F; display: grid; place-items: center;
  font-size: 34px; box-shadow: 0 0 0 6px #0E0B1F, 0 0 40px rgba(255,79,163,.8); }
.dq { position: absolute; left: 0; right: 0; top: 96px; text-align: center; font-family: Unbounded; font-weight: 800; font-size: 22px; color: #7CC6FE; }
.times { position: absolute; left: 50%; top: 412px; font-size: 40px; color: #0E0B1F; background: #FFB020; padding: 8px 20px 12px; border-radius: 18px; white-space: nowrap; box-shadow: 0 8px 0 #B5760A, 0 0 50px rgba(255,176,32,.6); }
.timer.d { top: 742px; }
/* Final */
.end { position: absolute; left: 0; right: 0; top: 250px; text-align: center; padding: 0 26px; }
.end .e1 { font-size: 40px; line-height: 1.12; }
.end .e2 { margin-top: 22px; font-size: 22px; font-weight: 800; color: #C6FF3D; }
.end .e3 { margin-top: 60px; font-size: 18px; color: #D9CFF5; }
.end .url { display: inline-block; margin-top: 12px; padding: 14px 26px; border-radius: 20px; background: #C6FF3D; color: #0E0B1F; font-family: Unbounded; font-weight: 900; font-size: 26px; box-shadow: 0 8px 0 #7FB51E; }
#flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
#conf { position: absolute; inset: 0; pointer-events: none; }
#conf i { position: absolute; width: 12px; height: 18px; border-radius: 3px; }
</style></head><body>
<div id="bg"></div><div id="rays"></div>
<div id="stage">
  <div id="top"><div id="brand"><i>⚖️</i>Guess the Mass</div><div id="dots"></div></div>
  <div class="scene" id="s-hook"><div class="hook"><span class="l disp" id="h1"></span><span class="l l2 disp" id="h2"></span><span class="chip" id="hc"></span></div></div>
  <div class="scene" id="s-quiz">
    <div class="emoji" id="q-e"></div><div class="name disp" id="q-n"></div><div class="desc" id="q-d"></div><div class="qq" id="q-q"></div>
    <div class="opts"><div class="opt" id="o0"><b>A</b><span></span></div><div class="opt" id="o1"><b>B</b><span></span></div><div class="opt" id="o2"><b>C</b><span></span></div></div>
    <div class="timer" id="q-t"><i></i></div><div class="stamp disp" id="q-s"></div><div class="eq" id="q-eq"></div>
  </div>
  <div class="scene" id="s-duel">
    <div class="dq" id="d-q"></div>
    <div class="side a" id="d-a"><div class="se"></div><div class="sn disp"></div><div class="sw"></div></div>
    <div class="side b" id="d-b"><div class="se"></div><div class="sn disp"></div><div class="sw"></div></div>
    <div class="vs disp" id="d-vs">VS</div><div class="times disp" id="d-x"></div>
    <div class="timer d" id="d-t"><i></i></div>
  </div>
  <div class="scene" id="s-end"><div class="end"><div class="e1 disp" id="e1"></div><div class="e2" id="e2"></div><div class="e3" id="e3"></div><div class="url" id="eu">guessthemass.com</div></div></div>
  <div id="conf"></div>
</div>
<div id="flash"></div>
<script>
const BEAT = ${BEAT};
let S = null;
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const outBack = x => { x = clamp(x); const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const outCubic = x => 1 - Math.pow(1 - clamp(x), 3);
const conf = [];
for (let i = 0; i < 46; i++) { const el = document.createElement('i'); $('conf').appendChild(el); conf.push(el); }
const COLORS = ['#C6FF3D', '#FF4FA3', '#7CC6FE', '#FFB020', '#FFFFFF'];
function rnd(i) { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
function setup(data) { S = data; }
// pop: escala de 0 a 1 con rebote empezando en t0 (s), dura d
const pop = (t, t0, d = 0.28) => t < t0 ? 0 : outBack((t - t0) / d);
function render(t) {
  const sc = S.scenes.find(s => t >= s.t0 && t < s.t1) || S.scenes[S.scenes.length - 1];
  const lt = t - sc.t0, bt = lt / BEAT;
  ['hook', 'quiz', 'duel', 'end'].forEach(k => $('s-' + k).style.display = sc.type === k ? 'block' : 'none');
  // Pulso con la música y rayos girando
  const ph = (t / BEAT) % 1;
  $('bg').style.transform = 'scale(' + (1 + 0.03 * Math.exp(-ph * 7)) + ')';
  $('rays').style.transform = 'rotate(' + (t * 14) + 'deg) scale(' + (1 + 0.05 * Math.exp(-ph * 7)) + ')';
  // Puntos de progreso
  const total = S.total;
  if ($('dots').children.length !== total) $('dots').innerHTML = '<span></span>'.repeat(total);
  [...$('dots').children].forEach((d, i) => { d.className = sc.type === 'end' ? 'on' : sc.idx === undefined ? '' : i < sc.idx ? 'on' : i === sc.idx ? 'cur' : ''; });
  $('dots').style.opacity = sc.type === 'hook' ? 0 : 1;
  let shake = 0, flash = 0, reveal = null;
  // Entrada de escena: zoom desde grande (corte rápido)
  const enter = clamp(lt / 0.16);
  $('stage').style.filter = enter < 1 ? 'blur(' + ((1 - enter) * 8) + 'px)' : 'none';
  if (sc.type === 'hook') {
    $('h1').textContent = sc.lines[0]; $('h2').textContent = sc.lines[1]; $('hc').textContent = sc.title;
    const a = pop(t, sc.t0, 0.3), b2 = pop(t, sc.t0 + BEAT, 0.3), c = pop(t, sc.t0 + BEAT * 2, 0.25);
    $('h1').style.transform = 'scale(' + (a * (1 + 0.04 * Math.sin(lt * 9))) + ')';
    $('h2').style.transform = 'scale(' + b2 + ') rotate(' + (-3 + 2 * Math.sin(lt * 7)) + 'deg)';
    $('hc').style.transform = 'scale(' + c + ')';
    shake = Math.exp(-lt * 9) * 10 + (lt > BEAT ? Math.exp(-(lt - BEAT) * 10) * 6 : 0);
    flash = Math.exp(-lt * 14) * 0.7;
  } else if (sc.type === 'quiz') {
    $('q-e').textContent = sc.e; $('q-n').textContent = sc.name; $('q-n').style.fontSize = (sc.name.length > 22 ? 24 : sc.name.length > 16 ? 29 : 36) + 'px'; $('q-d').textContent = sc.desc; $('q-q').textContent = sc.q;
    const tr = BEAT * 4.5, rev = lt >= tr;
    const e = pop(t, sc.t0, 0.32);
    const bob = Math.sin(lt * 5) * 6;
    const revScale = rev ? 1 + 0.25 * Math.exp(-(lt - tr) * 8) : 1;
    $('q-e').style.transform = 'translateX(-50%) translateY(' + bob + 'px) scale(' + (e * revScale * (rev ? 0.78 : 1)) + ') rotate(' + (Math.sin(lt * 3) * 4) + 'deg)';
    $('q-e').style.top = rev ? '214px' : '196px';
    $('q-n').style.transform = 'scale(' + pop(t, sc.t0 + BEAT * 0.5) + ')';
    $('q-d').style.opacity = clamp((bt - 0.7) * 3);
    $('q-q').style.transform = 'scale(' + pop(t, sc.t0 + BEAT) + ')';
    for (let k = 0; k < 3; k++) {
      const o = $('o' + k);
      o.querySelector('span').textContent = sc.opts[k];
      const p = pop(t, sc.t0 + BEAT * (1.25 + k * 0.25), 0.25);
      let tf = 'translateX(' + ((1 - p) * (k % 2 ? 300 : -300)) + 'px) scale(' + (0.6 + 0.4 * p) + ')';
      o.className = 'opt';
      if (rev) {
        if (k === sc.right) { o.className = 'opt ok'; tf += ' scale(' + (1 + 0.12 * Math.exp(-(lt - tr) * 6)) + ')'; }
        else { o.className = 'opt ko'; tf += ' translateX(' + (Math.sin((lt - tr) * 60) * 10 * Math.exp(-(lt - tr) * 8)) + 'px)'; }
      }
      o.style.transform = tf; o.style.opacity = p > 0 ? 1 : 0;
    }
    const tp = clamp((lt - BEAT * 2) / (BEAT * 2.5));
    $('q-t').style.opacity = lt > BEAT * 2 && !rev ? 1 : 0;
    $('q-t').firstChild.style.width = ((1 - tp) * 100) + '%';
    const s = rev ? pop(t, sc.t0 + tr, 0.3) : 0;
    $('q-s').textContent = sc.weight;
    $('q-s').style.transform = 'translateX(-50%) scale(' + (s * (1 + 0.6 * Math.exp(-(lt - tr) * 10))) + ') rotate(-5deg)';
    $('q-s').style.opacity = rev ? 1 : 0;
    $('q-eq').innerHTML = sc.eq ? '= ' + sc.eq.n + ' × ' + sc.eq.e : '';
    $('q-eq').style.transform = 'scale(' + pop(t, sc.t0 + BEAT * 5.5, 0.3) + ')';
    // Tensión antes de revelar: el emoji tiembla
    if (!rev && bt > 3.5) shake = (bt - 3.5) * 3;
    if (rev) { reveal = tr; shake = Math.exp(-(lt - tr) * 7) * 16; flash = Math.exp(-(lt - tr) * 12) * 0.85; }
  } else if (sc.type === 'duel') {
    $('d-q').textContent = sc.q;
    const tr = BEAT * 4.5, rev = lt >= tr;
    [['a', sc.a, 0], ['b', sc.b, 0.5]].forEach(([k, o, dl], i) => {
      const el = $('d-' + k);
      el.querySelector('.se').textContent = o.e; el.querySelector('.sn').textContent = o.name; el.querySelector('.sn').style.fontSize = (o.name.length > 20 ? 22 : 28) + 'px'; el.querySelector('.sw').textContent = o.w;
      const p = pop(t, sc.t0 + BEAT * dl, 0.3);
      el.style.transform = 'translateX(' + ((1 - p) * (i ? 500 : -500)) + 'px)';
      const win = rev && sc.heavy === i;
      el.className = 'side ' + k + (rev ? (win ? ' win' : ' lose') : '');
      const em = el.querySelector('.se');
      const g = win ? 1 + 0.35 * Math.exp(-(lt - tr) * 6) + 0.12 : rev ? 0.8 : 1;
      em.style.transform = 'translateX(-50%) scale(' + g + ') rotate(' + (Math.sin(lt * 4 + i * 2) * 5) + 'deg)';
      el.querySelector('.sw').style.transform = 'scale(' + (rev ? pop(t, sc.t0 + tr + BEAT * 0.75, 0.25) : 0) + ')';
    });
    $('d-q').style.transform = 'scale(' + pop(t, sc.t0 + BEAT * 1.5) + ')';
    $('d-vs').style.transform = 'scale(' + (rev ? 0 : pop(t, sc.t0 + BEAT, 0.3) * (1 + 0.08 * Math.sin(lt * 12))) + ') rotate(' + (lt * 20) + 'deg)';
    $('d-x').textContent = sc.times;
    $('d-x').style.transform = 'translateX(-50%) scale(' + (rev ? pop(t, sc.t0 + BEAT * 5.75, 0.3) : 0) + ') rotate(-4deg)';
    const tp = clamp((lt - BEAT * 2) / (BEAT * 2.5));
    $('d-t').style.opacity = lt > BEAT * 2 && !rev ? 1 : 0;
    $('d-t').firstChild.style.width = ((1 - tp) * 100) + '%';
    if (lt >= BEAT && lt < BEAT * 1.6) shake = Math.exp(-(lt - BEAT) * 10) * 8;
    if (!rev && bt > 3.5) shake = (bt - 3.5) * 3;
    if (rev) { reveal = tr; shake = Math.exp(-(lt - tr) * 7) * 16; flash = Math.exp(-(lt - tr) * 12) * 0.85; }
  } else if (sc.type === 'end') {
    $('e1').textContent = sc.l1; $('e2').textContent = sc.l2; $('e3').textContent = sc.l3;
    $('e1').style.transform = 'scale(' + pop(t, sc.t0, 0.3) * (1 + 0.03 * Math.sin(lt * 8)) + ')';
    $('e2').style.transform = 'scale(' + pop(t, sc.t0 + BEAT * 1.5, 0.3) + ')';
    $('e3').style.opacity = clamp((bt - 2.3) * 3);
    $('eu').style.transform = 'scale(' + pop(t, sc.t0 + BEAT * 2.5, 0.35) * (1 + 0.05 * Math.exp(-ph * 6)) + ')';
    shake = Math.exp(-lt * 9) * 10; flash = Math.exp(-lt * 14) * 0.6;
    if (bt > 2.5) reveal = BEAT * 2.5;
  }
  // Sacudida, destello y confeti
  const sx = shake * Math.sin(t * 97), sy = shake * Math.cos(t * 83);
  $('stage').style.transform = 'translate(' + sx + 'px,' + sy + 'px) scale(' + (2 - Math.min(1, 0.35 + enter * 0.65) * 1) + ')';
  $('flash').style.opacity = flash;
  conf.forEach((c, i) => {
    if (reveal === null) { c.style.display = 'none'; return; }
    const ct = lt - reveal; if (ct > 2.2) { c.style.display = 'none'; return; }
    c.style.display = 'block';
    const ang = rnd(i) * Math.PI * 2, sp = 260 + rnd(i + 99) * 420;
    const x = 270 + Math.cos(ang) * sp * ct, y = 330 + Math.sin(ang) * sp * ct - 380 * ct + 520 * ct * ct;
    c.style.background = COLORS[i % COLORS.length];
    c.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (ct * 720 * (rnd(i + 7) - 0.5)) + 'deg)';
    c.style.opacity = clamp(1.6 - ct);
  });
}
</script></body></html>`;

async function renderVideo(browser, v, lang) {
    const S = script(v, lang);
    S.total = v.kind === 'quiz' ? v.items.length : v.pairs.length;
    const dir = path.join(OUT, lang);
    fs.mkdirSync(dir, { recursive: true });
    const base = path.join(dir, `${v.id}-${lang}`);
    // Audio
    const wav = base + '.wav';
    fs.writeFileSync(wav, mix(S.dur, S.sfx, { drops: S.drops, seed: Number(v.id) }));
    // Imagen
    const pagePath = path.join(OUT, '_page.html');
    fs.writeFileSync(pagePath, PAGE);
    const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
    await page.goto('file://' + pagePath);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(d => setup(d), S);
    const frames = Math.ceil(S.dur * FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', wav,
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS),
        '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', base + '.mp4']);
    const done = new Promise((res, rej) => { ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))); });
    for (let f = 0; f < frames; f++) {
        await page.evaluate(t => render(t), f / FPS);
        const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await done;
    await page.close();
    fs.unlinkSync(wav);
    // Portada (el momento de la primera revelación) y texto para publicar
    fs.writeFileSync(base + '.txt', TXT[lang].caption(v) + '\n');
    console.log(`${path.basename(base)}.mp4  ${S.dur.toFixed(1)} s`);
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch();
    for (const v of VIDEOS) {
        if (ONLY.length && !ONLY.includes(v.id)) continue;
        for (const lang of ['es', 'en']) await renderVideo(browser, v, lang);
    }
    await browser.close();
    fs.rmSync(path.join(OUT, '_page.html'), { force: true });
})();
