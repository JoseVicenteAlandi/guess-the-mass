// Genera las páginas para buscadores a partir de index.html (que sigue siendo el juego y la fuente de todo).
//
//   node tools/build.mjs
//
// Crea o actualiza:
//   index.html (cabecera y texto del inicio), es/index.html, en/index.html,
//   es/cuanto-pesa/…, en/how-much-does-it-weigh/… (una página por objeto y la tabla de pesos),
//   sitemap.xml, robots.txt, 404.html, manifest.webmanifest y server/gtm-api/items.php.
// Vuelve a ejecutarlo cada vez que cambies index.html o la lista ITEMS.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://guessthemass.com';
const TODAY = new Date().toISOString().slice(0, 10);

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function write(f, content) {
    const full = path.join(ROOT, f);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// ---------- Datos del juego ----------
let game = read('index.html');
const itemsSrc = game.match(/const ITEMS = (\[[\s\S]*?\n {12}\]);/);
if (!itemsSrc) throw new Error('No encuentro ITEMS en index.html');
const ITEMS = new Function('return ' + itemsSrc[1])();

// ---------- Textos ----------
const L = {
    es: {
        locale: 'es-ES', ogLocale: 'es_ES',
        gameTitle: '¿Cuánto pesa? Juego de adivinar el peso · Guess the Mass',
        gameDesc: 'Juego gratis online: adivina cuánto pesan 140 animales, objetos y vehículos, de un mosquito a una ballena azul. Reto diario, ranking y modo balanza.',
        hub: '/es/cuanto-pesa/', game: '/es/',
        hubTitle: 'Tabla de pesos: cuánto pesan 140 animales y cosas · Guess the Mass',
        hubH1: 'Tabla de pesos: ¿cuánto pesa cada cosa?',
        hubDesc: 'Cuánto pesan 140 animales, alimentos, objetos y vehículos, ordenados de más ligero a más pesado: del mosquito a la ballena azul, en kilos y en libras.',
        hubIntro: 'Pesos medios aproximados de los 140 animales y objetos del juego, ordenados de más ligero a más pesado. Pulsa en cualquiera para ver su peso en kilos y en libras, comparaciones y un dato curioso.',
        itemTitle: (n, w) => `${n}: ¿cuánto pesa? (${w}) · Guess the Mass`,
        itemH1: n => `${n}: ¿cuánto pesa?`,
        itemDesc: (n, w, wi, d) => `${n}: peso medio aproximado de ${w} (${wi}). ${d}. Compáralo con otros pesos y pon a prueba tu ojo.`,
        avg: 'Peso medio aproximado',
        ref: 'Referencia', fact: 'Dato curioso',
        sentence: (w, wi) => `El peso medio de referencia es de <strong>${w}</strong>, es decir, unas <strong>${wi}</strong>. Es un valor aproximado: cada ejemplar o modelo concreto puede pesar algo más o algo menos.`,
        idea: 'Para hacerte una idea', near: 'Pesos parecidos', lighter: 'Más ligero', heavier: 'Más pesado',
        ctaH: '¿Sabrías adivinarlo sin mirar?', ctaP: 'Pon a prueba tu ojo con 140 animales y objetos en 10 rondas. Es gratis y no hace falta registrarse.',
        play: 'Jugar gratis', fullTable: 'Ver la tabla de pesos completa', home: 'Guess the Mass', crumbHub: '¿Cuánto pesa?',
        ranges: [[0, 1, 'Menos de 1 gramo'], [1, 1000, 'De 1 gramo a 1 kilo'], [1000, 1e5, 'De 1 a 100 kilos'], [1e5, 1e6, 'De 100 kilos a 1 tonelada'], [1e6, Infinity, 'Más de 1 tonelada']],
        nf: 'Página no encontrada', nfP: 'Esta página no existe, pero el juego sí.',
        other: 'English',
        pairHub: '/es/que-pesa-mas/', pairSeg: '-o-',
        pairHubTitle: '¿Qué pesa más? Comparativas de pesos de animales y cosas · Guess the Mass',
        pairHubH1: '¿Qué pesa más? Comparativas de pesos',
        pairHubDesc: '¿Qué pesa más, un león o un tigre? ¿Un elefante o un coche? Más de 200 comparativas de pesos de animales, objetos y vehículos, con la respuesta y cuántas veces pesa más.',
        pairHubIntro: 'Dos cosas, una balanza: ¿cuál pesa más y por cuánto? Aquí tienes más de 200 comparativas entre los animales, alimentos, objetos y vehículos del juego, ordenadas por peso.',
        pairTitle: (a, b) => `${a} vs. ${b}: ¿qué pesa más? · Guess the Mass`,
        pairH1: (a, b) => `${a} vs. ${b}: ¿qué pesa más?`,
        pairDesc: (h, wh, l, wl, r) => `¿Qué pesa más? ${h}: ${wh}. ${l}: ${wl}. ${r}. Compara pesos y pon a prueba tu ojo con el juego de la balanza.`,
        pairDescSame: (a, b, w) => `¿Qué pesa más? ${a} y ${b} pesan lo mismo: unos ${w} de media. Compara pesos y pon a prueba tu ojo con el juego de la balanza.`,
        heavierIs: 'Pesa más', same: 'Pesan lo mismo',
        times: r => `${r} veces más`,
        sameText: w => `Los dos pesan de media unos <strong>${w}</strong>. Si los pusieras en una balanza, quedaría casi equilibrada.`,
        diffText: (h, l, r, d) => `<strong>${h}</strong> pesa unas <strong>${r} veces</strong> más que ${l}: una diferencia de ${d}.`,
        pairCtaH: '¿Te atreves con la balanza?', pairCtaP: 'En el modo «¿Cuál pesa más?» tienes que inclinar la balanza hacia el objeto más pesado y adivinar cuántas veces pesa más.',
        otherPairs: 'Otras comparativas', itemPairs: 'Compáralo con…', allPairs: 'Ver todas las comparativas', crumbPairs: '¿Qué pesa más?',
        pairRanges: [[0, 1000, 'Cosas ligeras (menos de 1 kilo)'], [1000, 1e5, 'De 1 a 100 kilos'], [1e5, 1e6, 'De 100 kilos a 1 tonelada'], [1e6, Infinity, 'Gigantes (más de 1 tonelada)']],
    },
    en: {
        locale: 'en-US', ogLocale: 'en_US',
        gameTitle: 'Guess the Weight Game: How Heavy Is It? · Guess the Mass',
        gameDesc: 'Free online game: guess how much 140 animals, objects and vehicles weigh, from a mosquito to a blue whale. Daily challenge, leaderboard and balance mode.',
        hub: '/en/how-much-does-it-weigh/', game: '/en/',
        hubTitle: 'Weight Chart: How Much 140 Animals and Things Weigh · Guess the Mass',
        hubH1: 'Weight chart: how much does everything weigh?',
        hubDesc: 'How much 140 animals, foods, objects and vehicles weigh, from lightest to heaviest: from a mosquito to a blue whale, in pounds and kilograms.',
        hubIntro: 'Approximate average weights of the 140 animals and objects in the game, from lightest to heaviest. Tap any of them to see its weight in pounds and kilograms, comparisons and a fun fact.',
        itemTitle: (n, w) => `${n}: How Much Does It Weigh? (${w}) · Guess the Mass`,
        itemH1: n => `${n}: how much does it weigh?`,
        itemDesc: (n, w, wi, d) => `${n}: average weight of about ${w} (${wi}). ${d}. Compare it with similar weights and test your eye.`,
        avg: 'Approximate average weight',
        ref: 'Reference', fact: 'Fun fact',
        sentence: (w, wi) => `The reference average weight is <strong>${w}</strong>, which is about <strong>${wi}</strong>. It is an approximate value: any particular animal or model may weigh a little more or a little less.`,
        idea: 'To put it in perspective', near: 'Similar weights', lighter: 'Lighter', heavier: 'Heavier',
        ctaH: 'Could you have guessed it?', ctaP: 'Test your eye with 140 animals and objects over 10 rounds. It is free and there is no sign-up.',
        play: 'Play for free', fullTable: 'See the full weight chart', home: 'Guess the Mass', crumbHub: 'How much does it weigh?',
        ranges: [[0, 1, 'Under 1 gram'], [1, 1000, '1 gram to 1 kilogram (2.2 lb)'], [1000, 1e5, '1 to 100 kg (2.2 to 220 lb)'], [1e5, 1e6, '100 kg to 1 tonne (220 to 2,205 lb)'], [1e6, Infinity, 'Over 1 tonne']],
        nf: 'Page not found', nfP: 'This page does not exist, but the game does.',
        other: 'Español',
        pairHub: '/en/which-is-heavier/', pairSeg: '-or-',
        pairHubTitle: 'Which Is Heavier? Weight Comparisons of Animals and Things · Guess the Mass',
        pairHubH1: 'Which is heavier? Weight comparisons',
        pairHubDesc: 'Which is heavier, a lion or a tiger? An elephant or a car? Over 200 weight comparisons of animals, objects and vehicles, with the answer and how many times heavier.',
        pairHubIntro: 'Two things, one balance: which is heavier, and by how much? Here are over 200 comparisons between the animals, foods, objects and vehicles in the game, sorted by weight.',
        pairTitle: (a, b) => `${a} vs ${b}: Which Is Heavier? · Guess the Mass`,
        pairH1: (a, b) => `${a} vs ${b}: which is heavier?`,
        pairDesc: (h, wh, l, wl, r) => `Which is heavier? ${h}: ${wh}. ${l}: ${wl}. ${r}. Compare weights and test your eye with the balance game.`,
        pairDescSame: (a, b, w) => `Which is heavier? ${a} and ${b} weigh the same: about ${w} on average. Compare weights and test your eye with the balance game.`,
        heavierIs: 'Heavier', same: 'Same weight',
        times: r => `${r}× heavier`,
        sameText: w => `Both weigh about <strong>${w}</strong> on average. Put them on a balance and it would stay almost level.`,
        diffText: (h, l, r, d) => `<strong>${h}</strong> is about <strong>${r} times</strong> heavier than ${l}: a difference of ${d}.`,
        pairCtaH: 'Up for the balance challenge?', pairCtaP: 'In “Which is heavier?” you tip the balance towards the heavier object and guess how many times heavier it is.',
        otherPairs: 'More comparisons', itemPairs: 'Compare it with…', allPairs: 'See all comparisons', crumbPairs: 'Which is heavier?',
        pairRanges: [[0, 1000, 'Light things (under 1 kg / 2.2 lb)'], [1000, 1e5, '1 to 100 kg (2.2 to 220 lb)'], [1e5, 1e6, '100 kg to 1 tonne (220 to 2,205 lb)'], [1e6, Infinity, 'Giants (over 1 tonne)']],
    },
};

// ---------- Pesos ----------
const OZ = 28.349523125, LB = 453.59237, TON = 2000 * LB;
function num(v, locale) {
    const opts = v >= 100 ? { maximumFractionDigits: 0 } : { maximumSignificantDigits: 3 };
    return new Intl.NumberFormat(locale, opts).format(v >= 100 ? Math.round(v / Math.pow(10, Math.floor(Math.log10(v)) - 2)) * Math.pow(10, Math.floor(Math.log10(v)) - 2) : v);
}
function metric(g, lang) {
    const loc = L[lang].locale;
    if (g < 1) return `${num(g * 1000, loc)} mg`;
    if (g < 1000) return `${num(g, loc)} g`;
    if (g < 1e6) return `${num(g / 1000, loc)} kg`;
    return `${num(g / 1e6, loc)} t`;
}
function imperial(g, lang) {
    const loc = L[lang].locale;
    if (g < LB) return `${num(g / OZ, loc)} oz`;
    // En español se queda en libras; en inglés, a partir de 10 toneladas cortas se usan toneladas
    if (lang === 'es' || g < 10 * TON) return `${num(g / LB, loc)} lb`;
    const v = g / TON;
    return `${num(v, loc)} ${v === 1 ? 'US ton' : 'US tons'}`;
}
// Unidad principal por idioma (como en el juego): kg en español, libras en inglés
const main = (g, lang) => lang === 'es' ? metric(g, lang) : imperial(g, lang);
const second = (g, lang) => lang === 'es' ? imperial(g, lang) : metric(g, lang);
const fillW = (text, lang) => text.replace(/\{w:([\d.]+)\}/g, (_, v) => main(+v, lang));

// ---------- Objetos con su dirección ----------
const used = { es: new Set(), en: new Set() };
const items = ITEMS.map((it, i) => {
    const o = { ...it, i, url: {} };
    for (const lang of ['es', 'en']) {
        let sl = slug(it[lang][0]);
        while (used[lang].has(sl)) sl += '-2';
        used[lang].add(sl);
        o.url[lang] = L[lang].hub + sl + '/';
    }
    return o;
});
const byWeight = [...items].sort((a, b) => a.g - b.g || a.i - b.i);

// ---------- Comparativas «¿qué pesa más?» ----------
// No todas las combinaciones (serían casi 10.000 casi iguales): las clásicas que busca la gente
// y, para cada objeto, sus dos vecinos de peso más parecido (cuando la pregunta tiene gracia).
const CURATED = [
    ['León', 'Tigre de Bengala'], ['Elefante africano', 'Coche'], ['Oso polar', 'Piano de cola'], ['Moto', 'Gorila'],
    ['Ballena azul', 'Avión Airbus A320'], ['Tiranosaurio rex', 'Elefante africano'], ['Cocodrilo del Nilo', 'Tiburón blanco'],
    ['Caballo', 'Vaca'], ['Jirafa', 'Coche'], ['Cerebro humano', 'Corazón humano'], ['Labrador', 'Pingüino emperador'],
    ['Gato', 'Zorro'], ['Gallina', 'Pato'], ['Manzana', 'Naranja'], ['Plátano', 'Aguacate'], ['Smartphone', 'Manzana'],
    ['Portátil', 'Cerebro humano'], ['Delfín mular', 'Tiburón blanco'], ['Panda gigante', 'Oso polar'], ['Lobo ibérico', 'Labrador'],
    ['Ciervo', 'Caballo'], ['Camello', 'Caballo'], ['Autobús', 'Ballena azul'], ['Locomotora', 'Ballena azul'],
    ['Estatua de la Libertad', 'Ballena azul'], ['Rinoceronte', 'Hipopótamo'], ['Tractor', 'Elefante africano'],
    ['Coche de Fórmula 1', 'Coche'], ['Balón de fútbol', 'Balón de baloncesto'], ['Persona adulta', 'Gorila'],
    ['Persona adulta', 'Canguro rojo'], ['Hormiga', 'Grano de arroz'], ['Abeja', 'Mosquito'], ['Huevo', 'Pelota de tenis'],
    ['Ladrillo', 'Portátil'], ['Sandía', 'Gato'], ['Bicicleta', 'Patinete eléctrico'], ['Piano de cola', 'Moto'],
    ['Tiranosaurio rex', 'Autobús'], ['León', 'Gorila'], ['Cerdo', 'Persona adulta'], ['Oso polar', 'León'],
];
const byEs = n => { const x = items.find(o => o.es[0] === n); if (!x) throw new Error('Comparativa con un objeto que no existe: ' + n); return x; };
const pairs = [], pairKeys = new Set();
function addPair(a, b) {
    if (a === b) return;
    const k = Math.min(a.i, b.i) + '-' + Math.max(a.i, b.i);
    if (pairKeys.has(k)) return;
    pairKeys.add(k);
    const pr = { a, b, url: {} };
    for (const lang of ['es', 'en']) pr.url[lang] = L[lang].pairHub + slug(a[lang][0]) + L[lang].pairSeg + slug(b[lang][0]) + '/';
    pairs.push(pr);
}
CURATED.forEach(([x, y]) => addPair(byEs(x), byEs(y)));
for (const it of byWeight) {
    items.filter(o => o !== it)
        .map(o => ({ o, d: Math.abs(Math.log10(o.g / it.g)) }))
        .filter(x => x.d <= Math.log10(3))
        .sort((p, q) => p.d - q.d || p.o.i - q.o.i)
        .slice(0, 2)
        .forEach(x => addPair(it, x.o));
}
const pairsOf = it => pairs.filter(pr => pr.a === it || pr.b === it);
const pairLabel = (pr, lang) => `${pr.a.e} ${esc(pr.a[lang][0])} ${lang === 'es' ? 'vs.' : 'vs'} ${pr.b.e} ${esc(pr.b[lang][0])}`;

// ---------- Comparaciones ----------
const ANCHORS = ['📎', '🥚', '🍎', '🧍', '🚗', '🐘'].map(e => items.find(x => x.e === e)).filter(Boolean);
function round2(v) { const p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }
function comparisons(it, lang) {
    const out = [];
    const cands = ANCHORS.filter(a => a !== it).map(a => ({ a, r: it.g / a.g }))
        .filter(c => (c.r >= 2 && c.r <= 2000) || (1 / c.r >= 2 && 1 / c.r <= 2000))
        .sort((x, y) => Math.abs(Math.log10(Math.max(x.r, 1 / x.r)) - 1.4) - Math.abs(Math.log10(Math.max(y.r, 1 / y.r)) - 1.4));
    for (const { a, r } of cands.slice(0, 2)) {
        const nf = v => new Intl.NumberFormat(L[lang].locale).format(round2(v));
        const name = x => `${x.e} ${esc(x[lang][0])}`;
        out.push(r >= 1
            ? `1 × <b>${name(it)}</b> ≈ ${nf(r)} × <a href="${a.url[lang]}">${name(a)}</a>`
            : `${nf(1 / r)} × <b>${name(it)}</b> ≈ 1 × <a href="${a.url[lang]}">${name(a)}</a>`);
    }
    return out;
}

// ---------- Plantilla de las páginas de contenido ----------
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@700;800;900&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">`;
const ICONS = `<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="icon" href="/assets/icon-192.png" type="image/png" sizes="192x192">
    <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.webmanifest">`;

function headTags({ lang, title, desc, canonical, alt, ogType = 'website', jsonld }) {
    const og = `${SITE}/assets/og-${lang === 'x' ? 'en' : lang}.jpg`;
    const alts = alt ? `
    <link rel="alternate" hreflang="es" href="${SITE}${alt.es}">
    <link rel="alternate" hreflang="en" href="${SITE}${alt.en}">
    <link rel="alternate" hreflang="x-default" href="${SITE}${alt.x || alt.en}">` : '';
    const ogLang = lang === 'x' ? 'en' : lang;
    return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}">
    <link rel="canonical" href="${SITE}${canonical}">${alts}
    <meta property="og:type" content="${ogType}">
    <meta property="og:site_name" content="Guess the Mass">
    <meta property="og:url" content="${SITE}${canonical}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(desc)}">
    <meta property="og:image" content="${og}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:locale" content="${L[ogLang].ogLocale}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(title)}">
    <meta name="twitter:description" content="${esc(desc)}">
    <meta name="twitter:image" content="${og}">${jsonld ? `
    <script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}`;
}

function contentPage({ lang, title, desc, canonical, alt, jsonld, body }) {
    const t = L[lang], other = lang === 'es' ? 'en' : 'es';
    return `<!DOCTYPE html>
<html lang="${lang}">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0E0B1F">
    ${headTags({ lang, title, desc, canonical, alt, ogType: 'article', jsonld })}
    ${ICONS}
    ${FONTS}
    <link rel="stylesheet" href="/assets/site.css">
</head>

<body>
    <header class="top">
        <a class="brand" href="${t.game}"><span class="mark" aria-hidden="true"></span>Guess the Mass</a>
        <a class="lang" href="${alt[other]}" hreflang="${other}" lang="${other}">${L[lang].other}</a>
    </header>
    <main>
${body}
    </main>
    <footer>
        <a href="${t.game}">${esc(t.play)}</a> · <a href="${t.hub}">${esc(t.crumbHub)}</a> · <a href="${t.pairHub}">${esc(t.crumbPairs)}</a> · <a href="${alt[other]}" hreflang="${other}">${L[lang].other}</a>
        <p>© ${new Date().getFullYear()} Guess the Mass</p>
    </footer>
</body>

</html>
`;
}

const crumbsLd = list => ({
    '@type': 'BreadcrumbList',
    itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })),
});
const crumbsHtml = list => `        <nav class="crumbs" aria-label="breadcrumb"><ol>${list.map(([n, u], i) =>
    i === list.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ol></nav>`;

function cta(lang) {
    const t = L[lang];
    return `        <section class="cta">
            <h2>${esc(t.ctaH)}</h2>
            <p>${esc(t.ctaP)}</p>
            <a class="btn" href="${t.game}">${esc(t.play)}</a>
        </section>`;
}

// ---------- Páginas de cada objeto ----------
const pages = []; // para el sitemap: { es, en, x? }
for (const it of items) {
    const pos = byWeight.indexOf(it);
    for (const lang of ['es', 'en']) {
        const t = L[lang];
        const [name, desc, fact] = it[lang];
        const w = main(it.g, lang), wi = second(it.g, lang);
        const crumbs = [[t.home, t.game], [t.crumbHub, t.hub], [name, it.url[lang]]];
        const near = byWeight.slice(Math.max(0, pos - 4), pos + 5);
        const cmp = comparisons(it, lang);
        const body = `${crumbsHtml(crumbs)}
        <article>
            <div class="hero-emoji" aria-hidden="true">${it.e}</div>
            <h1>${esc(t.itemH1(name))}</h1>
            <p class="answer">${esc(t.avg)}: <strong>${esc(w)}</strong> <span>(${esc(wi)})</span></p>
            <p>${t.sentence(esc(w), esc(wi))}</p>
            <dl class="facts">
                <dt>${esc(t.ref)}</dt><dd>${esc(desc)}.</dd>
                <dt>${esc(t.fact)}</dt><dd>${esc(fillW(fact, lang))}</dd>
            </dl>
${cta(lang)}
            ${cmp.length ? `<h2>${esc(t.idea)}</h2>
            <ul class="cmp">${cmp.map(c => `<li>${c}</li>`).join('')}</ul>` : ''}
            <h2>${esc(t.near)}</h2>
            <ol class="scale">${near.map(x => x === it
            ? `<li class="me"><span>${x.e} ${esc(x[lang][0])}</span><b>${esc(main(x.g, lang))}</b></li>`
            : `<li><a href="${x.url[lang]}"><span>${x.e} ${esc(x[lang][0])}</span><b>${esc(main(x.g, lang))}</b></a></li>`).join('')}</ol>
            ${pairsOf(it).length ? `<h2>${esc(t.itemPairs)}</h2>
            <ul class="pairs">${pairsOf(it).map(pr => `<li><a href="${pr.url[lang]}">${pairLabel(pr, lang)}</a></li>`).join('')}</ul>` : ''}
            <p class="more"><a href="${t.hub}">${esc(t.fullTable)} →</a></p>
        </article>`;
        const title = t.itemTitle(name, w);
        const d = t.itemDesc(name, w, wi, desc);
        write(it.url[lang].slice(1) + 'index.html', contentPage({
            lang, title, desc: d, canonical: it.url[lang], alt: { es: it.url.es, en: it.url.en }, body,
            jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs)] },
        }));
    }
    pages.push({ es: it.url.es, en: it.url.en });
}

// ---------- Tabla de pesos ----------
for (const lang of ['es', 'en']) {
    const t = L[lang];
    const crumbs = [[t.home, t.game], [t.crumbHub, t.hub]];
    const groups = t.ranges.map(([lo, hi, label]) => {
        const list = byWeight.filter(x => x.g >= lo && x.g < hi);
        return list.length ? `            <h2>${esc(label)}</h2>
            <ol class="scale">${list.map(x => `<li><a href="${x.url[lang]}"><span>${x.e} ${esc(x[lang][0])}</span><b>${esc(main(x.g, lang))}</b></a></li>`).join('')}</ol>` : '';
    }).join('\n');
    const body = `${crumbsHtml(crumbs)}
        <article>
            <h1>${esc(t.hubH1)}</h1>
            <p>${esc(t.hubIntro)}</p>
${cta(lang)}
${groups}
        </article>`;
    write(t.hub.slice(1) + 'index.html', contentPage({
        lang, title: t.hubTitle, desc: t.hubDesc, canonical: t.hub, alt: { es: L.es.hub, en: L.en.hub }, body,
        jsonld: {
            '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs), {
                '@type': 'ItemList', name: t.hubH1, numberOfItems: byWeight.length,
                itemListElement: byWeight.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + x.url[lang], name: x[lang][0] })),
            }],
        },
    }));
}
pages.push({ es: L.es.hub, en: L.en.hub });

// ---------- Páginas de comparativas ----------
function ratioText(r, lang) {
    const v = r < 10 ? Math.round(r * 10) / 10 : round2(r);
    return new Intl.NumberFormat(L[lang].locale, { maximumFractionDigits: 1 }).format(v);
}
// Balanza inclinada hacia el más pesado (misma escala que el juego: hasta 22° con 1.000 veces más)
function balanceSvg(pr) {
    const r = pr.b.g / pr.a.g;
    const tt = Math.sqrt(Math.min(1, Math.abs(Math.log10(r)) / 3)) * Math.sign(Math.log10(r) || 0);
    const deg = tt * 22, rad = deg * Math.PI / 180;
    const cx = 160, cy = 46, arm = 118;
    const L1 = { x: cx - arm * Math.cos(rad), y: cy - arm * Math.sin(rad) };
    const R1 = { x: cx + arm * Math.cos(rad), y: cy + arm * Math.sin(rad) };
    const pan = (p, color) => `<path d="M${p.x} ${p.y} L${p.x - 34} ${p.y + 62} M${p.x} ${p.y} L${p.x + 34} ${p.y + 62}" stroke="#D9C8E6" stroke-width="2"/>` +
        `<path d="M${p.x - 42} ${p.y + 62} Q${p.x} ${p.y + 84} ${p.x + 42} ${p.y + 62} Z" fill="${color}"/>`;
    const emo = (p, e) => `<text x="${p.x}" y="${p.y + 58}" font-size="40" text-anchor="middle">${e}</text>`;
    return `<svg class="balance" viewBox="0 0 320 200" role="img" aria-hidden="true">
                <rect x="152" y="44" width="16" height="132" rx="7" fill="#F5F3FF"/>
                <rect x="104" y="170" width="112" height="16" rx="8" fill="#F5F3FF"/>
                <line x1="${L1.x.toFixed(1)}" y1="${L1.y.toFixed(1)}" x2="${R1.x.toFixed(1)}" y2="${R1.y.toFixed(1)}" stroke="#F5F3FF" stroke-width="8" stroke-linecap="round"/>
                <circle cx="${cx}" cy="${cy}" r="11" fill="#C6FF3D"/>
                ${pan(L1, '#FF4FA3')}${pan(R1, '#7CC6FE')}
                ${emo(L1, pr.a.e)}${emo(R1, pr.b.e)}
            </svg>`;
}
for (const pr of pairs) {
    for (const lang of ['es', 'en']) {
        const t = L[lang];
        const A = pr.a[lang][0], B = pr.b[lang][0];
        const same = pr.a.g === pr.b.g;
        const H = pr.a.g >= pr.b.g ? pr.a : pr.b, Lt = H === pr.a ? pr.b : pr.a;
        const r = H.g / Lt.g, rt = ratioText(r, lang);
        const crumbs = [[t.home, t.game], [t.crumbPairs, t.pairHub], [`${A} vs ${B}`, pr.url[lang]]];
        const card = x => `<div class="vs-card${!same && x === H ? ' win' : ''}">
                    <div class="vs-emoji" aria-hidden="true">${x.e}</div>
                    <div class="vs-name"><a href="${x.url[lang]}">${esc(x[lang][0])}</a></div>
                    <div class="vs-w">${esc(main(x.g, lang))}</div>
                    <div class="vs-w2">${esc(second(x.g, lang))}</div>
                    <p>${esc(fillW(x[lang][2], lang))}</p>
                </div>`;
        const related = [...new Set([...pairsOf(pr.a), ...pairsOf(pr.b)])].filter(x => x !== pr).slice(0, 8);
        const body = `${crumbsHtml(crumbs)}
        <article>
            <h1>${esc(t.pairH1(A, B))}</h1>
            <p class="verdict">${same ? `<strong>${esc(t.same)}</strong>` : `${esc(t.heavierIs)}: <strong>${H.e} ${esc(H[lang][0])}</strong> <span class="ratio">${esc(t.times(rt))}</span>`}</p>
            ${balanceSvg(pr)}
            <p>${same ? t.sameText(esc(main(H.g, lang))) : t.diffText(esc(H[lang][0]), esc(Lt[lang][0]), esc(rt), esc(main(H.g - Lt.g, lang)))}</p>
            <div class="vs-grid">
                ${card(pr.a)}
                ${card(pr.b)}
            </div>
        <section class="cta">
            <h2>${esc(t.pairCtaH)}</h2>
            <p>${esc(t.pairCtaP)}</p>
            <a class="btn" href="${t.game}">${esc(t.play)}</a>
        </section>
            ${related.length ? `<h2>${esc(t.otherPairs)}</h2>
            <ul class="pairs">${related.map(x => `<li><a href="${x.url[lang]}">${pairLabel(x, lang)}</a></li>`).join('')}</ul>` : ''}
            <p class="more"><a href="${t.pairHub}">${esc(t.allPairs)} →</a></p>
        </article>`;
        const desc = same ? t.pairDescSame(A, B, main(H.g, lang))
            : t.pairDesc(H[lang][0], main(H.g, lang), Lt[lang][0], main(Lt.g, lang), t.times(rt));
        write(pr.url[lang].slice(1) + 'index.html', contentPage({
            lang, title: t.pairTitle(A, B), desc, canonical: pr.url[lang], alt: { es: pr.url.es, en: pr.url.en }, body,
            jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs)] },
        }));
    }
    pages.push({ es: pr.url.es, en: pr.url.en });
}

// Índice de comparativas
for (const lang of ['es', 'en']) {
    const t = L[lang];
    const crumbs = [[t.home, t.game], [t.crumbPairs, t.pairHub]];
    const sorted = [...pairs].sort((x, y) => Math.max(x.a.g, x.b.g) - Math.max(y.a.g, y.b.g));
    const groups = t.pairRanges.map(([lo, hi, label]) => {
        const list = sorted.filter(pr => { const m = Math.max(pr.a.g, pr.b.g); return m >= lo && m < hi; });
        return list.length ? `            <h2>${esc(label)}</h2>
            <ul class="pairs">${list.map(pr => `<li><a href="${pr.url[lang]}">${pairLabel(pr, lang)}</a></li>`).join('')}</ul>` : '';
    }).join('\n');
    const body = `${crumbsHtml(crumbs)}
        <article>
            <h1>${esc(t.pairHubH1)}</h1>
            <p>${esc(t.pairHubIntro)}</p>
${cta(lang)}
${groups}
            <p class="more"><a href="${t.hub}">${esc(t.fullTable)} →</a></p>
        </article>`;
    write(t.pairHub.slice(1) + 'index.html', contentPage({
        lang, title: t.pairHubTitle, desc: t.pairHubDesc, canonical: t.pairHub, alt: { es: L.es.pairHub, en: L.en.pairHub }, body,
        jsonld: {
            '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs), {
                '@type': 'ItemList', name: t.pairHubH1, numberOfItems: pairs.length,
                itemListElement: sorted.map((pr, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + pr.url[lang], name: `${pr.a[lang][0]} vs ${pr.b[lang][0]}` })),
            }],
        },
    }));
}
pages.push({ es: L.es.pairHub, en: L.en.pairHub });

// ---------- Texto del inicio del juego ----------
const POPULAR = ['🐘', '🐋', '🧠', '🫀', '🚗', '🐻‍❄️', '🦒', '🦖', '🐎', '🐄', '✈️', '🗽'];
function seoBlock(lang, hidden) {
    const t = L[lang];
    const pop = POPULAR.map(e => items.find(x => x.e === e)).filter(Boolean)
        .map(x => `<li><a href="${x.url[lang]}">${x.e} ${esc(x[lang][0])}</a></li>`).join('');
    const es = `
            <section class="seo" data-seo="es" lang="es"${hidden ? ' hidden' : ''}>
                <h1>¿Cuánto pesa? El juego de adivinar el peso de las cosas</h1>
                <p>En Guess the Mass tienes que adivinar cuánto pesan animales, objetos y vehículos: desde un mosquito hasta una ballena azul. Son 10 rondas y cada una da hasta 1.000 puntos: cuanto más te acerques al peso real, más puntos.</p>
                <h2>Cómo se juega</h2>
                <p>En el modo <strong>¿Cuánto pesa?</strong> arrastras la regla, o escribes el número, hasta el peso que creas. En <strong>¿Cuál pesa más?</strong> inclinas una balanza hacia el objeto más pesado y dices cuántas veces pesa más. Cada día hay un <strong>reto del día</strong> con los mismos objetos para todo el mundo, y un ranking para comparar tu puntuación.</p>
                <h2>Preguntas frecuentes</h2>
                <details><summary>¿Es gratis?</summary><p>Sí. Es gratis, no hace falta registrarse y funciona en el móvil y en el ordenador.</p></details>
                <details><summary>¿Cómo se calculan los puntos?</summary><p>Se mide lo lejos que estás en proporción: fallar por el doble cuenta igual en una hormiga que en un elefante. Si te quedas a menos de un 2 % del peso real, te llevas los 1.000 puntos.</p></details>
                <details><summary>¿De dónde salen los pesos?</summary><p>Son pesos medios aproximados. Un animal o un modelo concreto puede pesar algo más o algo menos.</p></details>
                <details><summary>¿Puedo jugar en kilos o en libras?</summary><p>Sí: puedes cambiar entre kg y lb en el inicio, y también jugar en inglés.</p></details>
                <h2>¿Cuánto pesa…?</h2>
                <p>Consulta el peso de los 140 animales y objetos del juego en la <a href="${L.es.hub}">tabla de pesos</a>. Algunos de los más buscados:</p>
                <ul class="links">${pop}</ul>
                <p>¿Y entre dos cosas? Descubre <a href="${L.es.pairHub}">qué pesa más</a>: un león o un tigre, un elefante o un coche, un oso polar o un piano de cola…</p>
            </section>`;
    const en = `
            <section class="seo" data-seo="en" lang="en"${hidden ? ' hidden' : ''}>
                <h1>How heavy is it? The weight guessing game</h1>
                <p>In Guess the Mass you guess how much animals, objects and vehicles weigh, from a mosquito to a blue whale. There are 10 rounds worth up to 1,000 points each: the closer you get to the real weight, the more points you score.</p>
                <h2>How to play</h2>
                <p>In <strong>How heavy?</strong> you drag the ruler, or type a number, to the weight you think is right. In <strong>Which is heavier?</strong> you tip a balance towards the heavier object and say how many times heavier it is. There is a <strong>daily challenge</strong> with the same items for everyone, and a leaderboard to compare your score.</p>
                <h2>FAQ</h2>
                <details><summary>Is it free?</summary><p>Yes. It is free, there is no sign-up, and it works on phones and computers.</p></details>
                <details><summary>How are points calculated?</summary><p>What counts is how far off you are in proportion: being off by double counts the same for an ant as for an elephant. Get within 2% of the real weight and you score the full 1,000 points.</p></details>
                <details><summary>Where do the weights come from?</summary><p>They are approximate averages. A particular animal or model may weigh a little more or a little less.</p></details>
                <details><summary>Can I play in pounds or kilograms?</summary><p>Yes: switch between lb and kg on the home screen. You can also play in Spanish.</p></details>
                <h2>How much does it weigh?</h2>
                <p>Look up the weight of all 140 animals and objects in the game in the <a href="${L.en.hub}">weight chart</a>. Some of the most searched:</p>
                <ul class="links">${pop}</ul>
                <p>What about two things at once? Find out <a href="${L.en.pairHub}">which is heavier</a>: a lion or a tiger, an elephant or a car, a polar bear or a grand piano…</p>
            </section>`;
    return lang === 'es' ? es : en;
}
// En la raíz van los dos (el juego enseña el del idioma de cada persona); en /es/ y /en/, solo el suyo.

function gameJsonLd(lang, canonical, desc) {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Guess the Mass', inLanguage: ['es', 'en'] },
            {
                '@type': ['VideoGame', 'WebApplication'], name: 'Guess the Mass', url: SITE + canonical, description: desc,
                image: `${SITE}/assets/og-${lang}.jpg`, applicationCategory: 'GameApplication', operatingSystem: 'Any',
                gamePlatform: 'Web browser', genre: ['Trivia', 'Quiz', 'Puzzle'], inLanguage: lang, isAccessibleForFree: true,
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
                isPartOf: { '@id': SITE + '/#website' },
            },
        ],
    };
}

function gamePage(kind) {
    const lang = kind === 'root' ? 'en' : kind;
    const t = L[lang];
    const canonical = kind === 'root' ? '/' : t.game;
    let head = headTags({
        lang: kind === 'root' ? 'x' : lang, title: t.gameTitle, desc: t.gameDesc, canonical,
        alt: { es: L.es.game, en: L.en.game, x: '/' }, jsonld: gameJsonLd(lang, canonical, t.gameDesc),
    });
    if (kind !== 'root') head += `
    <script>window.GTM_LANG = '${lang}'; window.GTM_ALT = { es: '/es/', en: '/en/' };</script>`;
    let html = game.replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, `<!--head:start-->\n    ${head}\n    <!--head:end-->`);
    html = html.replace(/<html lang="[a-z]+"/, `<html lang="${lang}"`);
    let seo;
    if (kind === 'root') seo = seoBlock('en', false) + seoBlock('es', true);
    else seo = seoBlock(lang, false);
    html = html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, `<!--seo:start-->${seo}\n            <!--seo:end-->`);
    return html;
}
game = gamePage('root');
write('index.html', game);
write('es/index.html', gamePage('es'));
write('en/index.html', gamePage('en'));
pages.unshift({ es: '/es/', en: '/en/', x: '/' });

// ---------- 404 ----------
write('404.html', `<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title>404 · Guess the Mass</title>
    ${ICONS}
    ${FONTS}
    <link rel="stylesheet" href="/assets/site.css">
</head>

<body>
    <main class="nf">
        <div class="hero-emoji" aria-hidden="true">⚖️</div>
        <h1>404</h1>
        <p lang="es">${esc(L.es.nfP)} <a href="/es/">${esc(L.es.play)}</a></p>
        <p lang="en">${esc(L.en.nfP)} <a href="/en/">${esc(L.en.play)}</a></p>
    </main>
</body>

</html>
`);

// ---------- sitemap.xml y robots.txt ----------
const urlEntry = (loc, p) => `  <url>
    <loc>${SITE}${loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <xhtml:link rel="alternate" hreflang="es" href="${SITE}${p.es}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${p.en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p.x || p.en}"/>
  </url>`;
const urls = [];
for (const p of pages) {
    if (p.x) urls.push(urlEntry(p.x, p));
    urls.push(urlEntry(p.es, p), urlEntry(p.en, p));
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

// ---------- manifest ----------
write('manifest.webmanifest', JSON.stringify({
    name: 'Guess the Mass', short_name: 'Guess the Mass',
    description: L.en.gameDesc, start_url: '/', scope: '/', display: 'standalone',
    background_color: '#0E0B1F', theme_color: '#0E0B1F',
    icons: [
        { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
}, null, 2) + '\n');

// ---------- Pesos para la API del ranking (mismo orden que ITEMS) ----------
write('server/gtm-api/items.php', `<?php
// Generado a partir de ITEMS en index.html (mismo orden). Peso en gramos por índice.
// No editar a mano: si cambias ITEMS en el juego, ejecuta \`node tools/build.mjs\`.
return [
${ITEMS.map((x, i) => `    ${x.g}, // ${i} ${x.es[0]}`).join('\n')}
];
`);

console.log(`OK: ${items.length} objetos, ${pairs.length} comparativas, ${urls.length} direcciones en el sitemap.`);
