// Genera las imágenes para compartir (assets/og-es.jpg, assets/og-en.jpg) y los iconos de la web.
//
//   node tools/make-images.cjs
//
// Necesita Playwright con Chromium. Solo hace falta volver a ejecutarlo si cambia el diseño.
const path = require('path');
const { chromium } = require('playwright');

const OUT = path.resolve(__dirname, '..', 'assets');

const TEXT = {
    es: { h: '¿Cuánto pesa?', sub: 'Adivina el peso de más de 300 animales y cosas', range: 'del mosquito a la ballena azul', cta: 'Juega gratis', tag: '10 rondas · reto diario · ranking' },
    en: { h: 'How heavy is it?', sub: 'Guess the weight of 300+ animals and things', range: 'from a mosquito to a blue whale', cta: 'Play for free', tag: '10 rounds · daily challenge · leaderboard' },
};

const LOGO = '<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 18v64M28 82h44M18 34h64M28 34l-11 26a11 11 0 0 0 22 0zM72 34l-11 26a11 11 0 0 0 22 0z" fill="none" stroke="#0E0B1F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function ogHtml(t) {
    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@800;900&family=Inter:wght@600;700&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: Inter, sans-serif; color: #F5F3FF;
    background: radial-gradient(90% 120% at 80% 30%, #6B2A7A 0%, #2A1660 45%, #0E0B1F 100%); position: relative; }
  .glow { position: absolute; width: 520px; height: 520px; right: 40px; top: 60px; border-radius: 50%;
    background: radial-gradient(circle, rgba(198,255,61,.22), rgba(198,255,61,0) 65%); }
  .left { position: absolute; left: 72px; top: 64px; width: 650px; }
  .brand { display: flex; align-items: center; gap: 16px; font-family: Unbounded; font-weight: 800; font-size: 30px; letter-spacing: -0.02em; }
  .mark { width: 60px; height: 60px; border-radius: 18px; background: #C6FF3D; padding: 6px; }
  h1 { margin-top: 44px; font-family: Unbounded; font-weight: 900; font-size: 84px; line-height: .98; letter-spacing: -0.05em;
    background: linear-gradient(100deg, #FFE38A 0%, #FF8CC6 55%, #FF4FA3 100%); -webkit-background-clip: text; color: transparent; }
  .sub { margin-top: 22px; font-size: 30px; font-weight: 700; line-height: 1.25; }
  .range { margin-top: 8px; font-size: 26px; font-weight: 600; color: #B9B2D9; }
  .row { position: absolute; left: 72px; bottom: 64px; display: flex; align-items: center; gap: 22px; }
  .cta { background: #C6FF3D; color: #0E0B1F; font-family: Unbounded; font-weight: 800; font-size: 28px; padding: 20px 34px; border-radius: 22px;
    box-shadow: 0 14px 40px rgba(198,255,61,.35); }
  .tag { font-size: 22px; font-weight: 600; color: #DCD6F5; }
  .scale { position: absolute; left: 750px; top: 120px; width: 420px; height: 400px; overflow: visible; }
  .emoji { position: absolute; font-size: 112px; line-height: 1; filter: drop-shadow(0 12px 18px rgba(0,0,0,.45)); }
  .q { position: absolute; left: 1060px; top: 44px; font-family: Unbounded; font-weight: 900; font-size: 64px; color: #C6FF3D; transform: rotate(10deg); }
  .squares { position: absolute; right: 86px; bottom: 70px; display: flex; gap: 10px; }
  .squares span { width: 34px; height: 34px; border-radius: 9px; }
</style></head><body>
  <div class="glow"></div>
  <div class="left">
    <div class="brand"><div class="mark">${LOGO}</div>Guess the Mass</div>
    <h1>${t.h}</h1>
    <div class="sub">${t.sub}</div>
    <div class="range">${t.range}</div>
  </div>
  <svg class="scale" viewBox="0 0 420 400">
    <rect x="198" y="88" width="24" height="270" rx="10" fill="#F5F3FF"/>
    <rect x="120" y="350" width="180" height="26" rx="13" fill="#F5F3FF"/>
    <line x1="45" y1="131" x2="375" y2="49" stroke="#F5F3FF" stroke-width="12" stroke-linecap="round"/>
    <circle cx="210" cy="90" r="20" fill="#C6FF3D"/>
    <!-- platillo izquierdo (más bajo: el elefante pesa más) -->
    <path d="M45 131 L-5 262 M45 131 L95 262" stroke="#D9C8E6" stroke-width="4"/>
    <path d="M-15 262 Q45 300 105 262 Z" fill="#FF4FA3"/>
    <!-- platillo derecho -->
    <path d="M375 49 L330 180 M375 49 L420 180" stroke="#D9C8E6" stroke-width="4"/>
    <path d="M320 180 Q375 214 430 180 Z" fill="#7CC6FE"/>
  </svg>
  <div class="emoji" style="left:736px; top:270px; font-size: 118px">🐘</div>
  <div class="emoji" style="left:1082px; top:218px; font-size: 86px">🍎</div>
  <div class="q">?</div>
  <div class="row"><div class="cta">${t.cta} →</div><div class="tag">${t.tag}</div></div>
  <div class="squares">${['#C6FF3D', '#C6FF3D', '#FFB020', '#C6FF3D', '#FF4F6D'].map(c => `<span style="background:${c}"></span>`).join('')}</div>
</body></html>`;
}

function iconHtml(size, rounded) {
    // Fondo a sangre y dibujo dentro de la «zona segura» para que sirva como icono adaptable (maskable)
    return `<!DOCTYPE html><html><head><style>*{margin:0}body{width:${size}px;height:${size}px;overflow:hidden}</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">
  <rect width="100" height="100" ${rounded ? 'rx="22"' : ''} fill="#C6FF3D"/>
  <g transform="translate(50 50) scale(.78) translate(-50 -50)">
    <path d="M50 18v64M28 82h44M18 34h64M28 34l-11 26a11 11 0 0 0 22 0zM72 34l-11 26a11 11 0 0 0 22 0z" fill="none" stroke="#0E0B1F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg></body></html>`;
}

(async () => {
    const b = await chromium.launch();
    for (const lang of ['es', 'en']) {
        const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
        await p.setContent(ogHtml(TEXT[lang]), { waitUntil: 'networkidle' });
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: path.join(OUT, `og-${lang}.jpg`), type: 'jpeg', quality: 86 });
        await p.close();
    }
    for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
        const p = await b.newPage({ viewport: { width: size, height: size } });
        await p.setContent(iconHtml(size, false));
        await p.screenshot({ path: path.join(OUT, name) });
        await p.close();
    }
    await b.close();
    console.log('OK: imágenes generadas en assets/');
})();
