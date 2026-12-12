// Genera la versión del juego para CrazyGames a partir de index.html.
//
//   node tools/build-crazygames.mjs          → versión para CrazyGames
//   node tools/build-crazygames.mjs --itch   → versión para itch.io (igual, pero sin el SDK de CrazyGames)
//
// Crea dist/crazygames/ (index.html + fuentes) y dist/guess-the-mass-crazygames.zip, listo para subir.
// Diferencias con la web:
//   - Sin textos para buscadores, enlaces externos, ranking online ni botones de compartir
//     (los portales no permiten enlaces a otras webs).
//   - Con el SDK de CrazyGames: avisa de cuándo se juega y pone un anuncio entre partidas.
//   - Rutas relativas, para que funcione dentro del iframe del portal.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ITCH = process.argv.includes('--itch');
const OUT = path.join(ROOT, 'dist', ITCH ? 'itch' : 'crazygames');
const ZIP = path.join(ROOT, 'dist', ITCH ? 'guess-the-mass-itch.zip' : 'guess-the-mass-crazygames.zip');

let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const cut = (re, label, by = '') => {
    if (!re.test(html)) throw new Error('No encuentro: ' + label);
    html = html.replace(re, by);
};

// Cabecera: fuera SEO, iconos y metaetiquetas de la web
cut(/<!--head:start-->[\s\S]*?<!--head:end-->/, 'cabecera SEO', '<title>Guess the Mass</title>');
html = html.replace(/\s*<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>/g, '');
html = html.replace(/\s*<meta name="google[^>]*>/g, '');
// Fuentes con rutas relativas
html = html.replace(/href="\/assets\/fonts\//g, 'href="assets/fonts/');

// Fuera el texto para buscadores (tiene enlaces a la web)
cut(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, 'texto SEO');
// Fuera el script de mudanza desde github.io (no aplica aquí)
cut(/<script>\s*\/\/ Mudanza a guessthemass\.com[\s\S]*?<\/script>/, 'script de mudanza');
// Ranking online apagado: la API no se llama nunca
cut(/function api\(action, query = '', body\) \{/, 'función api',
    "function api(action, query = '', body) {\n                if (window.GTM_CG) return Promise.reject(new Error('off'));");

// El juego arranca cuando el SDK está listo (para leer el progreso guardado en CrazyGames)
cut(/<script>\n        \(function \(\) \{/, 'inicio del script principal', '<script>\n        window.gtmBoot = function () {');
cut(/        \}\)\(\);\n    <\/script>\n<\/body>/, 'final del script principal', '        };\n        window.gtmWhenReady(window.gtmBoot);\n    </script>\n</body>');

// Lo que no tiene sentido en el portal se oculta
const hide = ['#btn-rank-home', '#live-today', '.home-side .side-card:first-child', '#rank-card', '#btn-share', '#btn-challenge', '#rank-dialog', '.nick-row', '#nick-area', '#btn-rooms', '#room-dialog', '#room-card', '#room-live', '.pf-online'];
const CG_HEAD = `
    <style>${hide.map(s => `.cg ${s}`).join(', ')} { display: none !important; } .cg .end-actions { grid-template-columns: 1fr !important; }</style>
    <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
    <script>
        // Puente con el SDK de CrazyGames. Si el SDK falla o no está, el juego sigue igual.
        window.GTM_CG = true;
        document.documentElement.classList.add('cg');
        (function () {
            var sdk = null, played = 0, playing = false;
            function safe(fn) { try { return fn(); } catch (e) { } }
            var booted = false, waiting = null;
            function boot() { if (booted || !waiting) return; booted = true; waiting(); }
            window.gtmWhenReady = function (fn) { waiting = fn; if (settled) boot(); };
            var settled = false;
            function settle() { settled = true; boot(); }
            var ready = safe(function () {
                return window.CrazyGames.SDK.init().then(function () {
                    sdk = window.CrazyGames.SDK;
                    // Progreso con el módulo de datos del SDK (si está disponible)
                    if (sdk.data && sdk.data.getItem && sdk.data.setItem) {
                        // La primera vez, pasa al SDK lo que hubiera en el navegador
                        safe(function () {
                            for (var i = 0; i < localStorage.length; i++) {
                                var k = localStorage.key(i);
                                if (k.indexOf('cuantoPesa.') === 0 && sdk.data.getItem(k) === null) sdk.data.setItem(k, localStorage.getItem(k));
                            }
                        });
                        window.gtmStorage = sdk.data;
                    }
                });
            });
            if (ready && ready.then) ready.then(settle, settle); else settle();
            setTimeout(settle, 5000);  // si el SDK no responde, el juego arranca igual
            window.gtmHook = function (ev, data) {
                if (!sdk) return;
                safe(function () {
                    if (ev === 'start' && !playing) { playing = true; sdk.game.gameplayStart(); }
                    else if ((ev === 'finish' || ev === 'stop') && playing) { playing = false; sdk.game.gameplayStop(); }
                    if (ev === 'finish') { played++; if (data && data.isNew) sdk.game.happytime(); }
                });
            };
            // Anuncio entre partidas: a partir de la segunda partida
            window.gtmBeforeStart = function (go) {
                if (!sdk || played === 0) return go();
                var done = false, finish = function () { if (!done) { done = true; go(); } };
                safe(function () {
                    sdk.ad.requestAd('midgame', { adStarted: function () { }, adFinished: finish, adError: finish });
                });
                setTimeout(function () { if (!done && !document.querySelector('[id^="crazygames"]')) finish(); }, 4000);
            };
        })();
    </script>`;
// itch.io: sin SDK, el juego arranca enseguida y guarda en el navegador
const ITCH_HEAD = `
    <style>${hide.map(s => `.cg ${s}`).join(', ')} { display: none !important; } .cg .end-actions { grid-template-columns: 1fr !important; }</style>
    <script>
        window.GTM_CG = true;
        document.documentElement.classList.add('cg');
        window.gtmWhenReady = function (fn) { fn(); };
    </script>`;
cut(/<\/head>/, 'fin de head', (ITCH ? ITCH_HEAD : CG_HEAD) + '\n</head>');

// Comprobación: ni un enlace externo ni rutas absolutas
if (/<a\s[^>]*href=/.test(html)) throw new Error('Quedan enlaces <a href> en la versión de CrazyGames');
if (/(?:src|href)="\/(?!\/)/.test(html)) throw new Error('Quedan rutas absolutas en la versión de CrazyGames');

// Escribir
fs.rmSync(OUT, { recursive: true, force: true });
fs.rmSync(ZIP, { force: true });
fs.mkdirSync(path.join(OUT, 'assets', 'fonts'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
for (const f of fs.readdirSync(path.join(ROOT, 'assets', 'fonts'))) {
    let c = fs.readFileSync(path.join(ROOT, 'assets', 'fonts', f));
    if (f.endsWith('.css')) c = String(c).replace(/url\(\/assets\/fonts\//g, 'url(');
    fs.writeFileSync(path.join(OUT, 'assets', 'fonts', f), c);
}
execFileSync('zip', ['-qr', ZIP, '.'], { cwd: OUT });
const kb = n => Math.round(n / 1024) + ' KB';
console.log(`OK: ${path.relative(ROOT, ZIP)} (${kb(fs.statSync(ZIP).size)})`);
