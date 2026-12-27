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
import { PAGES, GUIDE_INDEX } from './guides.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://guessthemass.com';
const TODAY = new Date().toISOString().slice(0, 10);

// ---------- Titular de la web (aviso legal y privacidad) ----------
// Mientras falte el nombre o el email, no se crean las páginas legales ni sus enlaces.
const OWNER = { name: 'Jose Vicente Alandi Belenguer', nif: '03152322B', email: 'contacto@guessthemass.com', place: 'Valencia, España' };
// Cuenta de AdSense (verificación y ads.txt). El código de anuncios aún no se carga.
const ADSENSE = 'ca-pub-6782286935863094';
const LEGAL_DATE = { es: '12 de diciembre de 2026', en: 'December 12, 2026' };
const HAS_LEGAL = !!(OWNER.name && OWNER.email);
const LEGAL_URL = { privacy: { es: '/es/privacidad/', en: '/en/privacy/' }, notice: { es: '/es/aviso-legal/', en: '/en/legal-notice/' } };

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
        gameDesc: 'Juego gratis online: adivina cuánto pesan casi 500 animales, objetos y vehículos, de un mosquito a una ballena azul. Reto diario, ranking y modo balanza.',
        hub: '/es/cuanto-pesa/', game: '/es/',
        hubTitle: 'Tabla de pesos: cuánto pesan casi 500 animales y cosas · Guess the Mass',
        hubH1: 'Tabla de pesos: ¿cuánto pesa cada cosa?',
        hubDesc: 'Cuánto pesan casi 500 animales, alimentos, objetos y vehículos, ordenados de más ligero a más pesado: del mosquito a la ballena azul, en kilos y en libras.',
        hubIntro: 'Pesos medios aproximados de los casi 500 animales y objetos del juego, ordenados de más ligero a más pesado. Pulsa en cualquiera para ver su peso en kilos y en libras, comparaciones y un dato curioso.',
        itemTitle: (n, w) => `${n}: ¿cuánto pesa? (${w}) · Guess the Mass`,
        itemH1: n => `${n}: ¿cuánto pesa?`,
        itemDesc: (n, w, wi, d) => `${n}: peso medio aproximado de ${w} (${wi}). ${d}. Compáralo con otros pesos y pon a prueba tu ojo.`,
        avg: 'Peso medio aproximado',
        ref: 'Referencia', fact: 'Dato curioso',
        sentence: (w, wi) => `El peso medio de referencia es de <strong>${w}</strong>, es decir, unas <strong>${wi}</strong>. Es un valor aproximado: cada ejemplar o modelo concreto puede pesar algo más o algo menos.`,
        idea: 'Para hacerte una idea', near: 'Pesos parecidos', lighter: 'Más ligero', heavier: 'Más pesado',
        ctaH: '¿Sabrías adivinarlo sin mirar?', ctaP: 'Pon a prueba tu ojo con casi 500 animales y objetos en 10 rondas. Es gratis y no hace falta registrarse.',
        play: 'Jugar gratis', fullTable: 'Ver la tabla de pesos completa', home: 'Guess the Mass', crumbHub: '¿Cuánto pesa?',
        ranges: [[0, 1, 'Menos de 1 gramo'], [1, 1000, 'De 1 gramo a 1 kilo'], [1000, 1e5, 'De 1 a 100 kilos'], [1e5, 1e6, 'De 100 kilos a 1 tonelada'], [1e6, Infinity, 'Más de 1 tonelada']],
        nf: 'Página no encontrada', nfP: 'Esta página no existe, pero el juego sí.',
        other: 'English',
        pairHub: '/es/que-pesa-mas/', pairSeg: '-o-',
        pairHubTitle: '¿Qué pesa más? Cientos de comparativas de pesos (con respuesta) · Guess the Mass',
        pairHubH1: '¿Qué pesa más? Comparativas de pesos',
        pairHubDesc: '¿Qué pesa más, un león o un tigre? ¿Un elefante o un coche? Cientos de comparativas de pesos de animales, objetos y vehículos, con la respuesta y cuántas veces pesa más.',
        pairHubIntro: 'Dos cosas, una balanza: ¿cuál pesa más y por cuánto? Aquí tienes cientos de comparativas entre los animales, alimentos, objetos y vehículos del juego, ordenadas por peso.',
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
        gameDesc: 'Free online game: guess how much nearly 500 animals, objects and vehicles weigh, from a mosquito to a blue whale. Daily challenge, leaderboard and balance mode.',
        hub: '/en/how-much-does-it-weigh/', game: '/en/',
        hubTitle: 'Weight Chart: How Much 480+ Animals and Things Weigh · Guess the Mass',
        hubH1: 'Weight chart: how much does everything weigh?',
        hubDesc: 'How much nearly 500 animals, foods, objects and vehicles weigh, from lightest to heaviest: from a mosquito to a blue whale, in pounds and kilograms.',
        hubIntro: 'Approximate average weights of the nearly 500 animals and objects in the game, from lightest to heaviest. Tap any of them to see its weight in pounds and kilograms, comparisons and a fun fact.',
        itemTitle: (n, w) => `${n}: How Much Does It Weigh? (${w}) · Guess the Mass`,
        itemH1: n => `${n}: how much does it weigh?`,
        itemDesc: (n, w, wi, d) => `${n}: average weight of about ${w} (${wi}). ${d}. Compare it with similar weights and test your eye.`,
        avg: 'Approximate average weight',
        ref: 'Reference', fact: 'Fun fact',
        sentence: (w, wi) => `The reference average weight is <strong>${w}</strong>, which is about <strong>${wi}</strong>. It is an approximate value: any particular animal or model may weigh a little more or a little less.`,
        idea: 'To put it in perspective', near: 'Similar weights', lighter: 'Lighter', heavier: 'Heavier',
        ctaH: 'Could you have guessed it?', ctaP: 'Test your eye with nearly 500 animals and objects over 10 rounds. It is free and there is no sign-up.',
        play: 'Play for free', fullTable: 'See the full weight chart', home: 'Guess the Mass', crumbHub: 'How much does it weigh?',
        ranges: [[0, 1, 'Under 1 gram'], [1, 1000, '1 gram to 1 kilogram (2.2 lb)'], [1000, 1e5, '1 to 100 kg (2.2 to 220 lb)'], [1e5, 1e6, '100 kg to 1 tonne (220 to 2,205 lb)'], [1e6, Infinity, 'Over 1 tonne']],
        nf: 'Page not found', nfP: 'This page does not exist, but the game does.',
        other: 'Español',
        pairHub: '/en/which-is-heavier/', pairSeg: '-or-',
        pairHubTitle: 'Which Is Heavier? Hundreds of Weight Comparisons (With Answers) · Guess the Mass',
        pairHubH1: 'Which is heavier? Weight comparisons',
        pairHubDesc: 'Which is heavier, a lion or a tiger? An elephant or a car? Hundreds of weight comparisons of animals, objects and vehicles, with the answer and how many times heavier.',
        pairHubIntro: 'Two things, one balance: which is heavier, and by how much? Here are hundreds of comparisons between the animals, foods, objects and vehicles in the game, sorted by weight.',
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

// ---------- Páginas de pesos de referencia («cosas que pesan 1 kilo»…), animales más pesados y kilos a libras ----------
// Se buscan mucho (sobre todo para deberes del colegio). En español en el sistema métrico; en inglés, en libras y onzas
// (que es como se busca en EE. UU.), más 1 gramo y 1 kilo, que también se buscan en inglés.
const REF = {
    es: {
        hub: '/es/pesos-de-referencia/',
        hubTitle: 'Pesos de referencia: cosas que pesan 1 gramo, 1 kilo, 1 tonelada… · Guess the Mass',
        hubH1: 'Pesos de referencia: ¿qué cosas pesan…?',
        hubDesc: 'Ejemplos de cosas que pesan 1 gramo, 100 gramos, medio kilo, 1 kilo, 10 kilos, 100 kilos o 1 tonelada, los animales más pesados y una tabla de kilos a libras.',
        hubIntro: 'Para hacerte una idea de cuánto es un peso, lo mejor es compararlo con cosas que conoces. Aquí tienes ejemplos de objetos, alimentos y animales para cada peso, y cuántos hacen falta para llegar a él.',
        crumb: 'Pesos de referencia',
        sets: 'Cosas que pesan…', more: 'Más pesos',
        list: [
            ['cosas-que-pesan-1-gramo', 1, '1 gramo'], ['cosas-que-pesan-10-gramos', 10, '10 gramos'], ['cosas-que-pesan-100-gramos', 100, '100 gramos'],
            ['cosas-que-pesan-250-gramos', 250, '250 gramos'], ['cosas-que-pesan-medio-kilo', 500, 'medio kilo'], ['cosas-que-pesan-1-kilo', 1000, '1 kilo'],
            ['cosas-que-pesan-5-kilos', 5000, '5 kilos'], ['cosas-que-pesan-10-kilos', 1e4, '10 kilos'], ['cosas-que-pesan-50-kilos', 5e4, '50 kilos'],
            ['cosas-que-pesan-100-kilos', 1e5, '100 kilos'], ['cosas-que-pesan-1-tonelada', 1e6, '1 tonelada'],
        ],
        pair: { 1: 'things-that-weigh-1-gram', 1000: 'things-that-weigh-1-kilogram' },
        title: (w, n) => `Cosas que pesan ${w}: ${n} ejemplos de la vida real · Guess the Mass`,
        h1: w => `Cosas que pesan ${w}`,
        desc: (w, ex, n) => `¿Qué pesa ${w}? ${n} cosas del día a día que pesan más o menos ${w}, como ${ex}, y cuántas de cada una hacen falta para llegar a ${w}.`,
        intro: (w, wi) => `${w[0].toUpperCase() + w.slice(1)} equivale a unas ${wi}. Estos son objetos, alimentos y animales del día a día que pesan más o menos eso, ordenados del que más se acerca al que menos. Son pesos medios aproximados: cada uno puede variar un poco.`,
        about: w => `Pesan más o menos ${w}`,
        howMany: w => `¿Cuántos hacen falta para ${w}?`,
        howManyP: w => `Si no tienes nada que pese justo ${w} a mano, puedes juntar cosas más ligeras:`,
        need: (n, x, each) => `unos <strong>${n}</strong> (cada uno pesa ${each})`,
        quiz: '¿Sabrías calcularlo a ojo?',
        animals: { slug: 'animales-mas-pesados', crumb: 'Animales más pesados' },
        animalsTitle: 'Los 25 animales más pesados del mundo: ranking por peso · Guess the Mass',
        animalsH1: 'Los animales más pesados del mundo',
        animalsDesc: 'Ranking de los animales más pesados del mundo, de la ballena azul al elefante, el hipopótamo o la jirafa, con su peso medio en kilos y toneladas. Y los dinosaurios.',
        animalsIntro: 'Estos son los animales más pesados que existen hoy, ordenados por su peso medio de adulto. El primero, la ballena azul, es el animal más pesado que ha vivido nunca en la Tierra, más que cualquier dinosaurio.',
        animalsTop: 'Ranking por peso', extinct: 'Y los que ya no existen', extinctP: 'Algunos animales extintos fueron gigantes, pero ninguno llegó a pesar lo que una ballena azul:',
        lightest: 'Y los más ligeros', lightestP: 'En el otro extremo, algunos de los animales que menos pesan:',
        kg: { slug: 'kilos-a-libras', crumb: 'Kilos a libras' },
        kgTitle: 'Kilos a libras: tabla de conversión con ejemplos · Guess the Mass',
        kgH1: 'Kilos a libras: tabla de conversión',
        kgDesc: 'Pasa de kilos a libras y de libras a kilos: 1 kg son 2,2 lb y 1 lb son 0,45 kg. Tabla de conversión con ejemplos de cosas que pesan cada cantidad.',
        kgIntro: 'Un kilo son <strong>2,2046 libras</strong>, y una libra son <strong>0,4536 kilos</strong> (453,6 gramos). Para calcularlo de cabeza: multiplica los kilos por 2 y súmale un 10 % (10 kg → 20 + 2 = 22 lb).',
        kgCols: ['Kilos', 'Libras', 'Pesa más o menos lo mismo que…'], lbCols: ['Libras', 'Kilos', 'Pesa más o menos lo mismo que…'],
        kgH2: 'De kilos a libras', lbH2: 'De libras a kilos', ozP: 'Para pesos pequeños se usan onzas: 1 onza son 28,35 gramos, y 1 libra tiene 16 onzas.',
        hubSets: 'Cosas que pesan…', hubOther: 'Más listas',
    },
    en: {
        hub: '/en/weight-examples/',
        hubTitle: 'Weight Examples: Things That Weigh 1 Gram, 1 Pound, 1 Ton… · Guess the Mass',
        hubH1: 'Weight examples: what weighs…?',
        hubDesc: 'Examples of things that weigh 1 gram, 1 ounce, 1 pound, 1 kilogram, 10 pounds, 100 pounds or 1 ton, the heaviest animals, and a kg to lbs chart.',
        hubIntro: 'The best way to picture a weight is to compare it with things you know. Here are everyday objects, foods and animals for each weight, and how many of them it takes to get there.',
        crumb: 'Weight examples',
        sets: 'Things that weigh…', more: 'More weights',
        list: [
            ['things-that-weigh-1-gram', 1, '1 gram'], ['things-that-weigh-1-ounce', OZ, '1 ounce'], ['things-that-weigh-1-pound', LB, '1 pound'],
            ['things-that-weigh-1-kilogram', 1000, '1 kilogram'], ['things-that-weigh-5-pounds', 5 * LB, '5 pounds'], ['things-that-weigh-10-pounds', 10 * LB, '10 pounds'],
            ['things-that-weigh-50-pounds', 50 * LB, '50 pounds'], ['things-that-weigh-100-pounds', 100 * LB, '100 pounds'], ['things-that-weigh-1-ton', TON, '1 ton'],
        ],
        pair: { 1: 'cosas-que-pesan-1-gramo', 1000: 'cosas-que-pesan-1-kilo' },
        title: (w, n, g) => `${n} Things That Weigh ${w.replace(/\b[a-z]/g, c => c.toUpperCase())} (${eqEn(g, w)}): Everyday Examples · Guess the Mass`,
        h1: w => `Things that weigh ${w}`,
        desc: (w, ex, n) => `What weighs ${w}? ${n} everyday things that weigh about ${w}, like ${ex}, plus how many of each it takes to make ${w}. Can you guess them by eye?`,
        intro: (w, wi) => `${w[0].toUpperCase() + w.slice(1)} is about ${wi}. These everyday objects, foods and animals weigh roughly that much, from the closest match to the furthest. They are approximate averages: each one can vary a little.`,
        about: w => `Weigh about ${w}`,
        howMany: w => `How many make ${w}?`,
        howManyP: w => `Nothing that weighs exactly ${w} at hand? Put lighter things together:`,
        need: (n, x, each) => `about <strong>${n}</strong> (each weighs ${each})`,
        quiz: 'Could you guess it by eye?',
        animals: { slug: 'heaviest-animals', crumb: 'Heaviest animals' },
        animalsTitle: 'The 25 Heaviest Animals in the World, Ranked by Weight · Guess the Mass',
        animalsH1: 'The heaviest animals in the world',
        animalsDesc: 'The heaviest animals in the world ranked by weight, from the blue whale to the elephant, hippo and giraffe, with their average weight in pounds and tons. Plus dinosaurs.',
        animalsIntro: 'These are the heaviest animals alive today, ranked by their average adult weight. Number one, the blue whale, is the heaviest animal that has ever lived on Earth, heavier than any dinosaur.',
        animalsTop: 'Ranked by weight', extinct: 'And the ones that are gone', extinctP: 'Some extinct animals were giants, but none of them came close to a blue whale:',
        lightest: 'And the lightest', lightestP: 'At the other end, some of the lightest animals:',
        kg: { slug: 'kg-to-lbs', crumb: 'kg to lbs' },
        kgTitle: 'kg to lbs: Conversion Chart with Real-Life Examples · Guess the Mass',
        kgH1: 'Kilograms to pounds (kg to lbs) chart',
        kgDesc: 'Convert kg to lbs and lbs to kg: 1 kg is 2.2 lb and 1 lb is 0.45 kg. Conversion chart with examples of things that weigh each amount.',
        kgIntro: 'One kilogram is <strong>2.2046 pounds</strong>, and one pound is <strong>0.4536 kilograms</strong> (453.6 grams). Quick mental math: double the kilograms and add 10% (10 kg → 20 + 2 = 22 lb).',
        kgCols: ['Kilograms', 'Pounds', 'About the same as…'], lbCols: ['Pounds', 'Kilograms', 'About the same as…'],
        kgH2: 'Kilograms to pounds', lbH2: 'Pounds to kilograms', ozP: 'Small weights use ounces: 1 ounce is 28.35 grams, and there are 16 ounces in a pound.',
        hubSets: 'Things that weigh…', hubOther: 'More lists',
    },
};
for (const lang of ['es', 'en']) {
    const R = REF[lang];
    R.pages = R.list.map(([sl, g, label]) => ({ url: `/${lang}/${sl}/`, g, label, sl }));
    R.animalsUrl = `/${lang}/${R.animals.slug}/`;
    R.kgUrl = `/${lang}/${R.kg.slug}/`;
}
// Página de referencia más cercana a un peso (para enlazarla desde la ficha de cada objeto)
function refFor(g, lang) {
    let best = null, bd = Infinity;
    for (const p of REF[lang].pages) { const d = Math.abs(Math.log(g / p.g)); if (d < bd) { bd = d; best = p; } }
    return bd <= Math.log(1.6) ? best : null;
}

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
function addPair(a, b, curated = false) {
    if (a === b) return;
    const k = Math.min(a.i, b.i) + '-' + Math.max(a.i, b.i);
    if (pairKeys.has(k)) return;
    pairKeys.add(k);
    const pr = { a, b, url: {}, curated };
    for (const lang of ['es', 'en']) pr.url[lang] = L[lang].pairHub + slug(a[lang][0]) + L[lang].pairSeg + slug(b[lang][0]) + '/';
    pairs.push(pr);
}
CURATED.forEach(([x, y]) => addPair(byEs(x), byEs(y), true));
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
const FONTS = `<link rel="preload" href="/assets/fonts/unbounded-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/assets/fonts/fonts.css">`;
const ICONS = `<link rel="icon" href="/favicon.ico" sizes="48x48">
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="icon" href="/assets/icon-192.png" type="image/png" sizes="192x192">
    <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.webmanifest">`;

function headTags({ lang, title, desc, canonical, alt, ogType = 'website', jsonld }) {
    const og = `${SITE}/assets/og-${lang === 'x' ? 'en' : lang}.jpg`;
    const alts = alt && !alt.solo ? `
    <link rel="alternate" hreflang="es" href="${SITE}${alt.es}">
    <link rel="alternate" hreflang="en" href="${SITE}${alt.en}">
    <link rel="alternate" hreflang="x-default" href="${SITE}${alt.x || alt.en}">` : '';
    const ogLang = lang === 'x' ? 'en' : lang;
    return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}">
    <meta name="google-adsense-account" content="${ADSENSE}">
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

function contentPage({ lang, title, desc, canonical, alt, jsonld, body, noindex }) {
    const t = L[lang], other = lang === 'es' ? 'en' : 'es';
    return `<!DOCTYPE html>
<html lang="${lang}">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0E0B1F">${noindex ? `
    <meta name="robots" content="noindex, follow">` : ''}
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
        <a href="${t.game}">${esc(t.play)}</a> · <a href="${t.hub}">${esc(t.crumbHub)}</a> · <a href="${t.pairHub}">${esc(t.crumbPairs)}</a> · <a href="${REF[lang].hub}">${esc(REF[lang].crumb)}</a> · <a href="${alt[other]}" hreflang="${other}">${L[lang].other}</a>
        <p>${FOOT[lang].map(([u, n]) => `<a href="${u}">${esc(n)}</a>`).join(' · ')}</p>
        <p>© ${new Date().getFullYear()} Guess the Mass${HAS_LEGAL ? ` · <a href="${LEGAL_URL.privacy[lang]}">${lang === 'es' ? 'Privacidad y cookies' : 'Privacy and cookies'}</a> · <a href="${LEGAL_URL.notice[lang]}">${lang === 'es' ? 'Aviso legal' : 'Legal notice'}</a>` : ''}</p>
    </footer>
</body>

</html>
`;
}

const pageOf = k => PAGES.find(x => x.key === k);
const FOOT = Object.fromEntries(['es', 'en'].map(lang => [lang, [
    [pageOf('howto')[lang].url, pageOf('howto')[lang].crumb], [GUIDE_INDEX[lang].url, GUIDE_INDEX[lang].crumb],
    [pageOf('about')[lang].url, pageOf('about')[lang].crumb], [pageOf('contact')[lang].url, pageOf('contact')[lang].crumb],
]]));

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
            ${refFor(it.g, lang) ? `<p class="more"><a href="${refFor(it.g, lang).url}">${esc(lang === 'es' ? `Más cosas que pesan alrededor de ${refFor(it.g, lang).label}` : `More things that weigh about ${refFor(it.g, lang).label}`)} →</a></p>` : ''}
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


// ---------- Páginas de pesos de referencia ----------
const lc = s => (s[1] && s[1] === s[1].toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(s[1])) || /\s[A-ZÁÉÍÓÚÑ0-9]/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
// «a trumpet», «an apple pie»; en español «una trompeta» no se añade (los nombres ya se leen bien sin artículo)
const art = (lang, s) => {
    if (lang !== 'en' || /^[0-9]/.test(s) || /^\S+s$/.test(s)) return s;
    if (/^[A-Z]/.test(s) && /\s[A-Z]\S*$/.test(s)) return 'the ' + s;   // the Liberty Bell
    return (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
};
const joinOr = (a, lang) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (lang === 'en' ? ' or ' : ' o ') + a[a.length - 1];
// Equivalencia para los títulos en inglés: 1 kilogram (2.2 lbs), 1 pound (454 g)…
const eqEn = (g, w) => {
    const met = g < 1000 ? `${Math.round(g)} g` : `${+(g / 1000).toPrecision(g < 1e4 ? 2 : 3)} kg`;
    if (/ounce|pound|ton/.test(w)) return met;                       // unidades imperiales → en métrico
    return g < 50 ? `${+(g / 28.349523125).toPrecision(2)} oz` : `${+(g / 453.59237).toPrecision(2)} lbs`;
};
function niceCount(n, lang) {
    const r = n < 20 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / Math.pow(10, Math.floor(Math.log10(n)) - 1)) * Math.pow(10, Math.floor(Math.log10(n)) - 1);
    return new Intl.NumberFormat(L[lang].locale).format(r);
}
const row = (x, lang, extra = '') => `<li><a href="${x.url[lang]}"><span>${x.e} ${esc(x[lang][0])}${extra}</span><b>${esc(main(x.g, lang))}</b></a></li>`;
const refNav = (lang, current) => {
    const R = REF[lang];
    return `            <h2>${esc(R.more)}</h2>
            <ul class="pairs">${R.pages.filter(p => p.url !== current).map(p => `<li><a href="${p.url}">${esc(R.h1(p.label))}</a></li>`).join('')}${current !== R.animalsUrl ? `<li><a href="${R.animalsUrl}">${esc(R.animalsH1)}</a></li>` : ''}${current !== R.kgUrl ? `<li><a href="${R.kgUrl}">${esc(R.kgH1)}</a></li>` : ''}</ul>`;
};
const quizCta = lang => cta(lang).replace(esc(L[lang].ctaH), esc(REF[lang].quiz));

for (const lang of ['es', 'en']) {
    const R = REF[lang], t = L[lang], other = lang === 'es' ? 'en' : 'es';
    for (const p of R.pages) {
        // Lo que pesa más o menos eso (cuanto más cerca, antes)
        let about = [];
        for (const f of [1.6, 2, 3]) {
            about = items.filter(x => x.g >= p.g / f && x.g <= p.g * f);
            if (about.length >= 8) break;
        }
        about = about.sort((a, b) => Math.abs(Math.log(a.g / p.g)) - Math.abs(Math.log(b.g / p.g)) || a.i - b.i).slice(0, 16);
        // Cuántas cosas más ligeras hacen falta (repartidas entre pocas y muchas)
        const light = items.filter(x => x.g >= p.g / 400 && x.g <= p.g / 2.5).sort((a, b) => b.g - a.g);
        const step = Math.max(1, light.length / 9);
        const need = [];
        for (let k = 0; k < light.length && need.length < 9; k += step) need.push(light[Math.floor(k)]);
        const w = p.label, wi = second(p.g, lang);
        const crumbs = [[t.home, t.game], [R.crumb, R.hub], [R.h1(w), p.url]];
        const eachTxt = x => lang === 'es' ? ` <small>(${esc(main(x.g, lang))} la unidad)</small>` : ` <small>(${esc(main(x.g, lang))} each)</small>`;
        const body = `${crumbsHtml(crumbs)}
        <article>
            <h1>${esc(R.h1(w))}</h1>
            <p>${esc(R.intro(w, wi))}</p>
            <h2>${esc(R.about(w))}</h2>
            <ol class="scale">${about.map(x => row(x, lang)).join('')}</ol>
${quizCta(lang)}
            ${need.length ? `<h2>${esc(R.howMany(w))}</h2>
            <p>${esc(R.howManyP(w))}</p>
            <ol class="scale">${need.map(x => `<li><a href="${x.url[lang]}"><span>${x.e} ${esc(x[lang][0])}${eachTxt(x)}</span><b>× ${niceCount(p.g / x.g, lang)}</b></a></li>`).join('')}</ol>` : ''}
${refNav(lang, p.url)}
            <p class="more"><a href="${t.hub}">${esc(t.fullTable)} →</a></p>
        </article>`;
        const paired = R.pair[Math.round(p.g)];
        const alt = paired ? { [lang]: p.url, [other]: `/${other}/${paired}/` } : { [lang]: p.url, [other]: REF[other].hub, solo: true };
        write(p.url.slice(1) + 'index.html', contentPage({
            lang, title: R.title(w, about.length + need.length, p.g), desc: R.desc(w, joinOr(about.slice(0, 3).map(x => art(lang, lc(x[lang][0]))), lang), about.length + need.length),
            canonical: p.url, alt, body,
            jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs), {
                '@type': 'ItemList', name: R.h1(w), numberOfItems: about.length,
                itemListElement: about.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + x.url[lang], name: x[lang][0] })),
            }] },
        }));
        if (paired) { if (lang === 'es') pages.push({ es: p.url, en: alt.en }); }
        else pages.push({ solo: p.url });
    }

    // Animales más pesados
    const EXTINCT = ['🦕', '🦖', '🦣', '🦤'], NOT_ANIMAL = ['🪴', '🪵'];
    const isAnimal = x => { const c = x.e.codePointAt(0); return !NOT_ANIMAL.includes(x.e) && ((c >= 0x1F400 && c <= 0x1F43F) || (c >= 0x1F980 && c <= 0x1F9AE) || (c >= 0x1FAB0 && c <= 0x1FABF) || c === 0x1F577); };
    const animals = items.filter(isAnimal).sort((a, b) => b.g - a.g || a.i - b.i);
    const living = animals.filter(x => !EXTINCT.includes(x.e));
    const top = living.slice(0, 25), gone = animals.filter(x => EXTINCT.includes(x.e)), tiny = living.slice(-8).reverse();
    {
        const crumbs = [[t.home, t.game], [R.crumb, R.hub], [R.animals.crumb, R.animalsUrl]];
        const body = `${crumbsHtml(crumbs)}
        <article>
            <div class="hero-emoji" aria-hidden="true">🐋</div>
            <h1>${esc(R.animalsH1)}</h1>
            <p>${esc(R.animalsIntro)}</p>
            <h2>${esc(R.animalsTop)}</h2>
            <ol class="scale">${top.map((x, i) => `<li><a href="${x.url[lang]}"><span>${i + 1}. ${x.e} ${esc(x[lang][0])} <small>· ${esc(x[lang][1])}</small></span><b>${esc(main(x.g, lang))}</b></a></li>`).join('')}</ol>
${quizCta(lang)}
            <h2>${esc(R.extinct)}</h2>
            <p>${esc(R.extinctP)}</p>
            <ol class="scale">${gone.map(x => row(x, lang)).join('')}</ol>
            <h2>${esc(R.lightest)}</h2>
            <p>${esc(R.lightestP)}</p>
            <ol class="scale">${tiny.map(x => row(x, lang)).join('')}</ol>
${refNav(lang, R.animalsUrl)}
            <p class="more"><a href="${t.hub}">${esc(t.fullTable)} →</a></p>
        </article>`;
        write(R.animalsUrl.slice(1) + 'index.html', contentPage({
            lang, title: R.animalsTitle, desc: R.animalsDesc, canonical: R.animalsUrl, alt: { es: REF.es.animalsUrl, en: REF.en.animalsUrl }, body,
            jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs), {
                '@type': 'ItemList', name: R.animalsH1, numberOfItems: top.length,
                itemListElement: top.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + x.url[lang], name: x[lang][0] })),
            }] },
        }));
    }

    // Kilos a libras
    {
        const loc = t.locale, nf = (v, d = 2) => new Intl.NumberFormat(loc, { maximumFractionDigits: d }).format(v);
        const like = g => { const x = [...items].sort((a, b) => Math.abs(Math.log(a.g / g)) - Math.abs(Math.log(b.g / g)))[0]; return Math.abs(Math.log(x.g / g)) <= Math.log(1.35) ? `<a href="${x.url[lang]}">${x.e} ${esc(x[lang][0])}</a>` : '—'; };
        const kgRows = [0.1, 0.25, 0.5, 1, 2, 3, 5, 10, 20, 30, 50, 75, 100, 200, 500, 1000].map(k => `<tr><td>${nf(k)} kg</td><td>${nf(k / (LB / 1000))} lb</td><td>${like(k * 1000)}</td></tr>`).join('');
        const lbRows = [1, 2, 5, 10, 15, 20, 50, 100, 150, 200, 250, 500, 1000, 2000].map(l => `<tr><td>${nf(l)} lb</td><td>${nf(l * LB / 1000)} kg</td><td>${like(l * LB)}</td></tr>`).join('');
        const table = (cols, rows) => `<div class="wtable-wrap"><table class="wtable"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
        const crumbs = [[t.home, t.game], [R.crumb, R.hub], [R.kg.crumb, R.kgUrl]];
        const first = lang === 'es' ? [R.kgH2, R.kgCols, kgRows, R.lbH2, R.lbCols, lbRows] : [R.lbH2, R.lbCols, lbRows, R.kgH2, R.kgCols, kgRows];
        const body = `${crumbsHtml(crumbs)}
        <article>
            <h1>${esc(R.kgH1)}</h1>
            <p class="verdict">${R.kgIntro}</p>
            <h2>${esc(first[0])}</h2>
            ${table(first[1], first[2])}
${quizCta(lang)}
            <h2>${esc(first[3])}</h2>
            ${table(first[4], first[5])}
            <p>${esc(R.ozP)}</p>
${refNav(lang, R.kgUrl)}
        </article>`;
        write(R.kgUrl.slice(1) + 'index.html', contentPage({
            lang, title: R.kgTitle, desc: R.kgDesc, canonical: R.kgUrl, alt: { es: REF.es.kgUrl, en: REF.en.kgUrl }, body,
            jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs)] },
        }));
    }

    // Índice
    {
        const crumbs = [[t.home, t.game], [R.crumb, R.hub]];
        const body = `${crumbsHtml(crumbs)}
        <article>
            <h1>${esc(R.hubH1)}</h1>
            <p>${esc(R.hubIntro)}</p>
            <h2>${esc(R.hubSets)}</h2>
            <ul class="pairs">${R.pages.map(p => `<li><a href="${p.url}">${esc(R.h1(p.label))}</a></li>`).join('')}</ul>
            <h2>${esc(R.hubOther)}</h2>
            <ul class="pairs"><li><a href="${R.animalsUrl}">🐋 ${esc(R.animalsH1)}</a></li><li><a href="${R.kgUrl}">⚖️ ${esc(R.kgH1)}</a></li><li><a href="${t.hub}">📋 ${esc(t.hubH1)}</a></li><li><a href="${t.pairHub}">🆚 ${esc(t.pairHubH1)}</a></li></ul>
${cta(lang)}
        </article>`;
        write(R.hub.slice(1) + 'index.html', contentPage({
            lang, title: R.hubTitle, desc: R.hubDesc, canonical: R.hub, alt: { es: REF.es.hub, en: REF.en.hub }, body,
            jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs)] },
        }));
    }
}
pages.push({ es: REF.es.animalsUrl, en: REF.en.animalsUrl }, { es: REF.es.kgUrl, en: REF.en.kgUrl }, { es: REF.es.hub, en: REF.en.hub });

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
            // Solo las comparativas elegidas a mano se ofrecen a Google; las automáticas siguen
            // existiendo (se enlazan desde el juego y las fichas) pero no se indexan.
            noindex: !pr.curated,
        }));
    }
    if (pr.curated) pages.push({ es: pr.url.es, en: pr.url.en });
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
    const top = sorted.filter(pr => pr.curated);
    const body = `${crumbsHtml(crumbs)}
        <article>
            <h1>${esc(t.pairHubH1)}</h1>
            <p>${esc(t.pairHubIntro)}</p>
            <h2>${lang === 'es' ? 'Las más buscadas' : 'Most popular'}</h2>
            <ul class="pairs">${top.map(pr => `<li><a href="${pr.url[lang]}">${pairLabel(pr, lang)}</a></li>`).join('')}</ul>
${cta(lang)}
            <h2>${lang === 'es' ? 'Todas las comparativas' : 'All comparisons'}</h2>
${groups.replace(/<h2>/g, '<h3>').replace(/<\/h2>/g, '</h3>')}
            <p class="more"><a href="${t.hub}">${esc(t.fullTable)} →</a></p>
        </article>`;
    write(t.pairHub.slice(1) + 'index.html', contentPage({
        lang, title: t.pairHubTitle, desc: t.pairHubDesc, canonical: t.pairHub, alt: { es: L.es.pairHub, en: L.en.pairHub }, body,
        jsonld: {
            '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs), {
                '@type': 'ItemList', name: t.pairHubH1, numberOfItems: top.length,
                itemListElement: top.map((pr, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + pr.url[lang], name: `${pr.a[lang][0]} vs ${pr.b[lang][0]}` })),
            }],
        },
    }));
}
pages.push({ es: L.es.pairHub, en: L.en.pairHub });

// ---------- Páginas legales ----------
const LEGAL_TEXT = {
    es: {
        privacy: {
            title: 'Política de privacidad y cookies · Guess the Mass', h1: 'Privacidad y cookies',
            desc: 'Qué datos usa Guess the Mass, para qué, cuánto tiempo y cómo ejercer tus derechos. Información sobre cookies y almacenamiento local.',
            body: o => `
            <p class="updated">Última actualización: ${LEGAL_DATE.es}</p>
            <p>Guess the Mass es un juego gratuito que funciona sin registro (la cuenta es opcional y no pide email ni contraseña). Intentamos usar los mínimos datos posibles. Aquí te explicamos cuáles son y qué hacemos con ellos.</p>
            <h2>1. Responsable</h2>
            <p>${esc(o.name)}${o.nif ? ` (NIF ${esc(o.nif)})` : ''}${o.place ? `, ${esc(o.place)}` : ''}. Contacto: <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>.</p>
            <h2>2. Qué datos tratamos</h2>
            <ul>
                <li><strong>En tu navegador.</strong> Tus récords, tu progreso, tus ajustes (idioma, unidades, sonido) y tu apodo se guardan solo en tu dispositivo, en el almacenamiento local del navegador. No los recibimos salvo lo que se indica en el punto siguiente.</li>
                <li><strong>Cuenta (opcional).</strong> Si te pones un apodo se crea una cuenta con ese apodo, tu país (si lo eliges), tu avatar y tu experiencia. Para entrar se usa un código de cuenta que solo tienes tú: en el servidor no se guarda el código, sino una huella cifrada de él.</li>
                <li><strong>Salas privadas.</strong> Si juegas con amigos, mientras dura la sala se guardan tu apodo, avatar, país y puntos de esa sala. Las salas se borran solas a las 24 horas sin actividad.</li>
                <li><strong>Ranking.</strong> Al terminar una partida se envían al servidor la puntuación, el modo de juego, la fecha, tu país si lo has elegido y, si lo tienes, tu apodo o tu cuenta. Para evitar trampas y contar cuántas personas juegan cada día, se guarda un código calculado a partir de tu dirección IP con una clave secreta (un «hash»): no se guarda la IP y no se puede recuperar a partir de ese código.</li>
                <li><strong>Datos técnicos.</strong> Los proveedores que alojan la web y el ranking registran, como cualquier servidor, datos técnicos de las visitas (dirección IP, navegador, página pedida) para servir la web y protegerla de ataques.</li>
            </ul>
            <p>No pedimos tu nombre real, tu email ni ningún otro dato personal. Te recomendamos no usar tu nombre real como apodo.</p>
            <h2>3. Para qué y con qué base legal</h2>
            <ul>
                <li>Mostrar el ranking (mundial y por países) y tu posición, guardar tu cuenta y avatar, y hacer funcionar las salas privadas: para darte el servicio que usas al jugar.</li>
                <li>Evitar trampas y abusos, y saber cuántas personas juegan: nuestro interés legítimo en que el ranking sea justo y la web funcione.</li>
            </ul>
            <h2>4. Cuánto tiempo</h2>
            <p>Las puntuaciones del ranking y las cuentas se guardan mientras el juego exista, salvo que pidas que se borren. Las salas privadas se borran a las 24 horas sin actividad. Los datos de tu navegador se quedan en tu dispositivo hasta que los borres (por ejemplo, borrando los datos del sitio en tu navegador). Los registros técnicos de los proveedores se borran según sus propios plazos, normalmente en pocos días o semanas.</p>
            <h2>5. Con quién se comparten</h2>
            <p>No vendemos ni cedemos tus datos. Solo los tratan, por nuestra cuenta, los proveedores que hacen funcionar la web:</p>
            <ul>
                <li><strong>Cloudflare</strong> (alojamiento de la web y seguridad). Puede tratar datos fuera de la Unión Europea, con las garantías del Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales tipo.</li>
                <li><strong>Hostinger</strong> (servidor y base de datos del ranking), con servidores en la Unión Europea.</li>
            </ul>
            <h2>6. Tus derechos</h2>
            <p>Puedes pedir acceder a tus datos, corregirlos, borrarlos, oponerte a su uso, limitarlo o llevártelos escribiendo a <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>. Para localizar tus datos, dinos tu apodo y la fecha aproximada de las partidas. Si crees que no hemos atendido bien tu petición, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" rel="noopener">aepd.es</a>).</p>
            <h2>7. Cookies y almacenamiento local</h2>
            <p>Ahora mismo Guess the Mass <strong>no usa cookies de publicidad ni de analítica</strong>, ni propias ni de terceros. Por eso no te mostramos ningún aviso para aceptarlas.</p>
            <p>Sí usa el almacenamiento local del navegador para que el juego funcione y recuerde tu progreso. Es estrictamente necesario para el servicio que pides, así que no requiere consentimiento:</p>
            <table class="legal-table">
                <thead><tr><th>Nombre</th><th>Para qué</th><th>Duración</th></tr></thead>
                <tbody>
                    <tr><td><code>cuantoPesa.best</code>, <code>bestDuel</code>, <code>stats</code>, <code>xp</code>, <code>streak</code>, <code>daily</code>, <code>curve</code></td><td>Tus récords, estadísticas, nivel, racha y reto del día</td><td>Hasta que los borres</td></tr>
                    <tr><td><code>cuantoPesa.lang</code>, <code>units</code>, <code>sound</code>, <code>lastMode</code></td><td>Tus ajustes: idioma, unidades, sonido y último modo jugado</td><td>Hasta que los borres</td></tr>
                    <tr><td><code>cuantoPesa.nick</code></td><td>El apodo que usas en el ranking</td><td>Hasta que lo borres</td></tr>
                    <tr><td><code>cuantoPesa.profile</code>, <code>acct</code>, <code>acctTry</code></td><td>Tu avatar, tu país y el código de tu cuenta, para que sigas conectado</td><td>Hasta que los borres o cierres sesión</td></tr>
                </tbody>
            </table>
            <p>Cloudflare puede colocar alguna cookie técnica de seguridad (por ejemplo, para distinguir personas de robots). Es necesaria para proteger la web.</p>
            <p>Las fuentes de letra se sirven desde la propia web: no se pide nada a Google ni a otros terceros al cargar la página.</p>
            <p>Si en el futuro añadimos publicidad o analítica, te pediremos permiso antes con un aviso, podrás rechazarlas o cambiar de opinión cuando quieras, y actualizaremos esta página.</p>
            <h2>8. Menores</h2>
            <p>El juego es apto para todas las edades y no pide datos personales. Si eres menor de 14 años, no escribas tu nombre real como apodo.</p>
            <h2>9. Cambios</h2>
            <p>Si cambiamos esta política, publicaremos aquí la nueva versión con su fecha.</p>`,
        },
        notice: {
            title: 'Aviso legal · Guess the Mass', h1: 'Aviso legal',
            desc: 'Datos del titular de Guess the Mass, condiciones de uso, propiedad intelectual y responsabilidad.',
            body: o => `
            <p class="updated">Última actualización: ${LEGAL_DATE.es}</p>
            <h2>1. Titular</h2>
            <p>En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI), te informamos de que el titular de guessthemass.com es:</p>
            <ul>
                <li>Titular: ${esc(o.name)}</li>
                ${o.nif ? `<li>NIF: ${esc(o.nif)}</li>` : ''}
                ${o.place ? `<li>Domicilio: ${esc(o.place)}</li>` : ''}
                <li>Email: <a href="mailto:${esc(o.email)}">${esc(o.email)}</a></li>
            </ul>
            <h2>2. Uso de la web</h2>
            <p>Guess the Mass es un juego gratuito para adivinar el peso de las cosas. Al usarlo te comprometes a hacerlo de buena fe: no hacer trampas en el ranking, no usar apodos ofensivos o que suplanten a otras personas y no intentar dañar ni sobrecargar la web. Podemos borrar puntuaciones o apodos que no cumplan estas normas.</p>
            <h2>3. Contenidos</h2>
            <p>Los pesos son valores medios aproximados que se dan con fines de entretenimiento y divulgación. Un animal o un modelo concreto puede pesar más o menos. No uses estos datos para decisiones en las que el peso exacto importe.</p>
            <h2>4. Propiedad intelectual</h2>
            <p>El diseño, los textos y el código de Guess the Mass pertenecen a su titular. Los emojis se muestran con las fuentes de tu propio dispositivo y pertenecen a sus respectivos autores. Las fuentes de letra Inter y Unbounded se usan con la licencia SIL Open Font License.</p>
            <h2>5. Enlaces</h2>
            <p>No respondemos del contenido de las webs externas a las que se enlace.</p>
            <h2>6. Privacidad</h2>
            <p>Consulta la <a href="${LEGAL_URL.privacy.es}">política de privacidad y cookies</a>.</p>
            <h2>7. Ley aplicable</h2>
            <p>Estas condiciones se rigen por la ley española.</p>`,
        },
    },
    en: {
        privacy: {
            title: 'Privacy and Cookie Policy · Guess the Mass', h1: 'Privacy and cookies',
            desc: 'What data Guess the Mass uses, why, for how long, and how to exercise your rights. Information about cookies and local storage.',
            body: o => `
            <p class="updated">Last updated: ${LEGAL_DATE.en}</p>
            <p>Guess the Mass is a free game that works without signing up (an account is optional and needs no email or password). We try to use as little data as possible. Here is what it is and what we do with it.</p>
            <h2>1. Controller</h2>
            <p>${esc(o.name)}${o.nif ? ` (tax ID ${esc(o.nif)})` : ''}${o.place ? `, ${esc(o.place)}` : ''}. Contact: <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>.</p>
            <h2>2. What data we process</h2>
            <ul>
                <li><strong>In your browser.</strong> Your records, progress, settings (language, units, sound) and nickname are stored only on your device, in the browser's local storage. We don't receive them, except as described below.</li>
                <li><strong>Account (optional).</strong> If you pick a nickname, an account is created with that nickname, your country (if you choose one), your avatar and your XP. You log in with an account code that only you have: the server doesn't store the code, only an encrypted fingerprint of it.</li>
                <li><strong>Private rooms.</strong> If you play with friends, your nickname, avatar, country and points in that room are stored while the room lasts. Rooms are deleted automatically after 24 hours without activity.</li>
                <li><strong>Leaderboard.</strong> When you finish a game, your score, game mode, date, your country if you chose one and, if you have one, your nickname or account are sent to the server. To prevent cheating and count how many people play each day, we store a code calculated from your IP address with a secret key (a "hash"): your IP address is not stored and cannot be recovered from that code.</li>
                <li><strong>Technical data.</strong> Like any server, the providers hosting the website and the leaderboard log technical data about visits (IP address, browser, page requested) to serve the site and protect it from attacks.</li>
            </ul>
            <p>We don't ask for your real name, email or any other personal data. We recommend not using your real name as your nickname.</p>
            <h2>3. Purposes and legal basis</h2>
            <ul>
                <li>Showing the leaderboard (world and by country) and your position, keeping your account and avatar, and running private rooms: to provide the service you use when you play.</li>
                <li>Preventing cheating and abuse, and knowing how many people play: our legitimate interest in a fair leaderboard and a working website.</li>
            </ul>
            <h2>4. How long</h2>
            <p>Leaderboard scores and accounts are kept for as long as the game exists, unless you ask us to delete them. Private rooms are deleted after 24 hours without activity. Data in your browser stays on your device until you delete it (for example, by clearing the site's data in your browser). Providers' technical logs are deleted on their own schedules, usually within days or weeks.</p>
            <h2>5. Who we share it with</h2>
            <p>We don't sell or give away your data. It is only processed, on our behalf, by the providers that run the website:</p>
            <ul>
                <li><strong>Cloudflare</strong> (website hosting and security). It may process data outside the European Union, under the EU-US Data Privacy Framework and standard contractual clauses.</li>
                <li><strong>Hostinger</strong> (leaderboard server and database), with servers in the European Union.</li>
            </ul>
            <h2>6. Your rights</h2>
            <p>You can ask to access, correct, delete, object to, restrict or take a copy of your data by writing to <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>. To find your data, tell us your nickname and the approximate date of your games. If you think we haven't handled your request properly, you can complain to the Spanish Data Protection Agency (<a href="https://www.aepd.es" rel="noopener">aepd.es</a>) or to the authority in your country.</p>
            <h2>7. Cookies and local storage</h2>
            <p>Right now Guess the Mass <strong>does not use advertising or analytics cookies</strong>, whether its own or third-party. That's why we don't show you a banner to accept them.</p>
            <p>It does use the browser's local storage so the game works and remembers your progress. This is strictly necessary for the service you request, so it doesn't require consent:</p>
            <table class="legal-table">
                <thead><tr><th>Name</th><th>Purpose</th><th>Duration</th></tr></thead>
                <tbody>
                    <tr><td><code>cuantoPesa.best</code>, <code>bestDuel</code>, <code>stats</code>, <code>xp</code>, <code>streak</code>, <code>daily</code>, <code>curve</code></td><td>Your records, stats, level, streak and daily challenge</td><td>Until you delete them</td></tr>
                    <tr><td><code>cuantoPesa.lang</code>, <code>units</code>, <code>sound</code>, <code>lastMode</code></td><td>Your settings: language, units, sound and last mode played</td><td>Until you delete them</td></tr>
                    <tr><td><code>cuantoPesa.nick</code></td><td>The nickname you use on the leaderboard</td><td>Until you delete it</td></tr>
                    <tr><td><code>cuantoPesa.profile</code>, <code>acct</code>, <code>acctTry</code></td><td>Your avatar, country and account code, so you stay logged in</td><td>Until you delete them or log out</td></tr>
                </tbody>
            </table>
            <p>Cloudflare may set a technical security cookie (for example, to tell people from bots). It is needed to protect the website.</p>
            <p>Fonts are served from this website: nothing is requested from Google or other third parties when the page loads.</p>
            <p>If we add advertising or analytics in the future, we will ask for your permission first with a notice, you will be able to refuse or change your mind at any time, and we will update this page.</p>
            <h2>8. Children</h2>
            <p>The game is suitable for all ages and doesn't ask for personal data. If you are under 14, don't use your real name as your nickname.</p>
            <h2>9. Changes</h2>
            <p>If we change this policy, we will publish the new version here with its date.</p>`,
        },
        notice: {
            title: 'Legal Notice · Guess the Mass', h1: 'Legal notice',
            desc: 'Owner details for Guess the Mass, terms of use, intellectual property and liability.',
            body: o => `
            <p class="updated">Last updated: ${LEGAL_DATE.en}</p>
            <h2>1. Owner</h2>
            <p>In accordance with Spanish Law 34/2002 on information society services (LSSI), the owner of guessthemass.com is:</p>
            <ul>
                <li>Owner: ${esc(o.name)}</li>
                ${o.nif ? `<li>Tax ID: ${esc(o.nif)}</li>` : ''}
                ${o.place ? `<li>Address: ${esc(o.place)}</li>` : ''}
                <li>Email: <a href="mailto:${esc(o.email)}">${esc(o.email)}</a></li>
            </ul>
            <h2>2. Use of the website</h2>
            <p>Guess the Mass is a free game about guessing how much things weigh. By using it you agree to do so in good faith: no cheating on the leaderboard, no offensive nicknames or nicknames impersonating others, and no attempts to damage or overload the website. We may delete scores or nicknames that break these rules.</p>
            <h2>3. Content</h2>
            <p>Weights are approximate averages given for entertainment and educational purposes. A particular animal or model may weigh more or less. Don't rely on these figures where the exact weight matters.</p>
            <h2>4. Intellectual property</h2>
            <p>The design, text and code of Guess the Mass belong to its owner. Emojis are displayed with your own device's fonts and belong to their respective authors. The Inter and Unbounded fonts are used under the SIL Open Font License.</p>
            <h2>5. Links</h2>
            <p>We are not responsible for the content of external websites we link to.</p>
            <h2>6. Privacy</h2>
            <p>See the <a href="${LEGAL_URL.privacy.en}">privacy and cookie policy</a>.</p>
            <h2>7. Governing law</h2>
            <p>These terms are governed by Spanish law.</p>`,
        },
    },
};
if (HAS_LEGAL) {
    for (const kind of ['privacy', 'notice']) {
        const alt = LEGAL_URL[kind];
        for (const lang of ['es', 'en']) {
            const t = LEGAL_TEXT[lang][kind];
            const crumbs = [[L[lang].home, L[lang].game], [t.h1, alt[lang]]];
            write(alt[lang].slice(1) + 'index.html', contentPage({
                lang, title: t.title, desc: t.desc, canonical: alt[lang], alt,
                jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs)] },
                body: `${crumbsHtml(crumbs)}
        <article class="legal-page">
            <h1>${esc(t.h1)}</h1>${t.body(OWNER)}
        </article>`,
            }));
        }
        pages.push({ es: alt.es, en: alt.en });
    }
} else {
    console.warn('Aviso: faltan los datos de OWNER en tools/build.mjs; no se crean las páginas legales.');
}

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
                <p>Consulta el peso de los casi 500 animales y objetos del juego en la <a href="${L.es.hub}">tabla de pesos</a>. Algunos de los más buscados:</p>
                <ul class="links">${pop}</ul>
                <p>¿Y entre dos cosas? Descubre <a href="${L.es.pairHub}">qué pesa más</a>: un león o un tigre, un elefante o un coche, un oso polar o un piano de cola…</p>
                <p>¿Primera vez? Lee <a href="/es/como-se-juega/">cómo se juega</a> y nuestras <a href="/es/guias/">guías</a>, como <a href="/es/guias/como-calcular-el-peso-a-ojo/">cómo calcular el peso de algo a ojo</a>.</p>
                <p>¿Te cuesta imaginar un peso? Mira <a href="${REF.es.hub}">cosas que pesan 1 kilo, 100 gramos o 1 tonelada</a>, el ranking de <a href="${REF.es.animalsUrl}">los animales más pesados del mundo</a> y la tabla de <a href="${REF.es.kgUrl}">kilos a libras</a>.</p>${HAS_LEGAL ? `
                <p class="legal"><a href="/es/sobre-el-juego/">Sobre el juego</a> · <a href="/es/contacto/">Contacto</a> · <a href="${LEGAL_URL.privacy.es}">Privacidad y cookies</a> · <a href="${LEGAL_URL.notice.es}">Aviso legal</a></p>` : ''}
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
                <p>Look up the weight of all of the nearly 500 animals and objects in the game in the <a href="${L.en.hub}">weight chart</a>. Some of the most searched:</p>
                <ul class="links">${pop}</ul>
                <p>What about two things at once? Find out <a href="${L.en.pairHub}">which is heavier</a>: a lion or a tiger, an elephant or a car, a polar bear or a grand piano…</p>
                <p>New here? Read <a href="/en/how-to-play/">how to play</a> and our <a href="/en/guides/">guides</a>, such as <a href="/en/guides/how-to-estimate-weight/">how to estimate weight by eye</a>.</p>
                <p>Hard to picture a weight? See <a href="${REF.en.hub}">things that weigh 1 pound, 1 kilogram or 1 ton</a>, the <a href="${REF.en.animalsUrl}">heaviest animals in the world</a> and a <a href="${REF.en.kgUrl}">kg to lbs chart</a>.</p>${HAS_LEGAL ? `
                <p class="legal"><a href="/en/about/">About</a> · <a href="/en/contact/">Contact</a> · <a href="${LEGAL_URL.privacy.en}">Privacy and cookies</a> · <a href="${LEGAL_URL.notice.en}">Legal notice</a></p>` : ''}
            </section>`;
    return lang === 'es' ? es : en;
}
// En la raíz van los dos (el juego enseña el del idioma de cada persona); en /es/ y /en/, solo el suyo.

function gameJsonLd(lang, canonical, desc) {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Guess the Mass', alternateName: ['GuessTheMass', 'guessthemass.com'], inLanguage: ['es', 'en'] },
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

// ---------- Páginas escritas a mano (tools/guides.mjs) ----------
const guides = PAGES.filter(x => x.kind === 'guide');
for (const pg of PAGES) {
    const alt = { es: pg.es.url, en: pg.en.url };
    for (const lang of ['es', 'en']) {
        const d = pg[lang], t = L[lang];
        const crumbs = pg.kind === 'guide'
            ? [[t.home, t.game], [GUIDE_INDEX[lang].crumb, GUIDE_INDEX[lang].url], [d.crumb, d.url]]
            : [[t.home, t.game], [d.crumb, d.url]];
        const more = pg.kind === 'guide' ? `
            <h2>${lang === 'es' ? 'Más guías' : 'More guides'}</h2>
            <ul class="pairs">${guides.filter(x => x !== pg).map(x => `<li><a href="${x[lang].url}">${x.emoji} ${esc(x[lang].h1)}</a></li>`).join('')}</ul>` : '';
        const ld = pg.kind === 'guide'
            ? [crumbsLd(crumbs), { '@type': 'Article', headline: d.h1, description: d.desc, inLanguage: lang, url: SITE + d.url, author: { '@type': 'Organization', name: 'Guess the Mass', url: SITE + '/' }, publisher: { '@type': 'Organization', name: 'Guess the Mass', url: SITE + '/' } }]
            : [crumbsLd(crumbs)];
        write(d.url.slice(1) + 'index.html', contentPage({
            lang, title: d.title, desc: d.desc, canonical: d.url, alt,
            jsonld: { '@context': 'https://schema.org', '@graph': ld },
            body: `${crumbsHtml(crumbs)}
        <article class="guide">
            <h1>${esc(d.h1)}</h1>${typeof d.body === 'function' ? d.body(OWNER) : d.body}
${pg.key === 'contact' ? '' : cta(lang)}${more}
        </article>`,
        }));
    }
    pages.push(alt);
}
for (const lang of ['es', 'en']) {
    const G = GUIDE_INDEX[lang], t = L[lang];
    const crumbs = [[t.home, t.game], [G.crumb, G.url]];
    write(G.url.slice(1) + 'index.html', contentPage({
        lang, title: G.title, desc: G.desc, canonical: G.url, alt: { es: GUIDE_INDEX.es.url, en: GUIDE_INDEX.en.url },
        jsonld: { '@context': 'https://schema.org', '@graph': [crumbsLd(crumbs)] },
        body: `${crumbsHtml(crumbs)}
        <article class="guide">
            <h1>${esc(G.h1)}</h1>
            <p>${esc(G.intro)}</p>
            <ul class="guide-list">${guides.map(x => `<li><a href="${x[lang].url}"><span class="ge" aria-hidden="true">${x.emoji}</span><span><strong>${esc(x[lang].h1)}</strong><small>${esc(x[lang].desc)}</small></span></a></li>`).join('')}</ul>
            <p><a href="${pageOf('howto')[lang].url}">${esc(pageOf('howto')[lang].h1)} →</a></p>
${cta(lang)}
        </article>`,
    }));
}
pages.push({ es: GUIDE_INDEX.es.url, en: GUIDE_INDEX.en.url });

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
    if (p.solo) { urls.push(`  <url>\n    <loc>${SITE}${p.solo}</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`); continue; }
    if (p.x) urls.push(urlEntry(p.x, p));
    urls.push(urlEntry(p.es, p), urlEntry(p.en, p));
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);
write('ads.txt', `google.com, ${ADSENSE.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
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
