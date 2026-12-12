# ⚖️ ¿Cuánto pesa?

Minijuego para adivinar el peso de las cosas: animales, comida, objetos y vehículos, desde un mosquito hasta una ballena azul.

## Cómo se juega

- 10 rondas con objetos al azar (140 en total).
- Elige el peso con la barra (de 1 mg a 500 t), escribiéndolo con su unidad o con los botones ÷2, −10 %, +10 % y ×2.
- Hasta **1.000 puntos por ronda**. El error se mide en escala logarítmica: pasarse al doble cuenta igual que quedarse en la mitad. Solo a menos de un 2 % del peso real te llevas los 1.000; si dices el doble o la mitad te quedas en unos 560, y si te equivocas 10 veces o más, 0.
- Al final verás el resumen de cada ronda y tu rango; el récord se guarda en el navegador y puedes copiar el resultado para compartirlo.

## Para engancharse

- **Niveles y XP:** cada partida da experiencia (puntos ÷ 10, más bonus por combo).
- **Combos:** rondas seguidas de 850 puntos o más.
- **Ritmo de récord:** durante la partida ves si vas por encima o por debajo de tu mejor partida, ronda a ronda.
- **Racha de días** jugando seguidos.
- **Reto del día:** los mismos 10 objetos para todo el mundo ese día (se sacan de la fecha, sin servidor).
- **Retar a un amigo:** comparte un enlace con tu puntuación; tu amigo juega con los mismos 10 objetos.
- **Ranking online:** al acabar ves tu posición («Top X %»); con un apodo, además, sales en la lista. Hay ranking de siempre y el del reto de hoy. La API está en `server/` (PHP + MySQL) y recalcula cada puntuación a partir de las respuestas. Si no responde, el juego funciona igual.
- **Cuentas sin contraseña y avatar:** con un apodo se crea una cuenta; para entrar desde otro dispositivo se usa un código de cuenta (XXXX-XXXX-XXXX-XXXX). El avatar se personaliza con piezas (color, ojos, boca, sombrero, gafas, extra y fondo) que se desbloquean subiendo de nivel. Sale al lado del nombre en el ranking.
- **Ranking mundial y por países:** cada jugador elige su país en el perfil.
- **Salas privadas («Jugar con amigos»):** de 2 a 8 personas juegan los mismos 10 objetos a la vez, con marcador en directo y revancha. Se entra con un código de 4 letras o con el enlace `?sala=CODIGO`. Funciona preguntando al servidor cada 1,5-2,5 s (sin WebSockets).
- Sonidos (se pueden quitar) y confeti al acertar y al batir el récord.

El progreso se guarda en el navegador; al servidor solo van el ranking, la cuenta (apodo, país, avatar y experiencia) y las salas.

## Modo «¿Cuál pesa más?»

Dos cosas, una en cada plato de la balanza. Arrastra la balanza (o usa la barra, o escríbelo: qué pesa más y cuántas veces) hacia el lado que creas que pesa más: cuanto más la inclines, más diferencia de peso estás diciendo (hasta ×1000). Al pulsar «¡Pesar!» la balanza se mueve a su posición real y tu respuesta queda marcada con una línea discontinua.

- Lado equivocado: 0 puntos.
- Lado correcto: de 500 a 1.000 puntos según lo bien que aciertes la diferencia (1.000 si estás a menos de un 5 %).
- Las parejas mezclan diferencias pequeñas, medianas y grandes. Cada modo guarda su propio récord.

## Ejecutarlo

El juego es un único `index.html` sin dependencias: ábrelo en el navegador. Publicado en https://guessthemass.com/ (Cloudflare, configurado en `wrangler.jsonc`). La dirección antigua de GitHub Pages lleva a la nueva con el progreso de cada jugador.

Los pesos son valores medios aproximados. Para añadir objetos, añádelos **al final** de la lista `ITEMS` (para no cambiar el orden que usa el ranking) y ejecuta:

```bash
node tools/build.mjs
```

Ese script genera, a partir de `index.html`, todo lo que es para buscadores y para el servidor:

- `es/` y `en/`: el juego con su idioma fijo, título, descripción y texto propios.
- `es/cuanto-pesa/…` y `en/how-much-does-it-weigh/…`: la tabla de pesos y una página por objeto.
- `es/que-pesa-mas/…` y `en/which-is-heavier/…`: comparativas «¿qué pesa más?» (las clásicas de la lista `CURATED` en `tools/build.mjs` y los vecinos de peso de cada objeto).
- Páginas legales (`es/privacidad`, `es/aviso-legal`, `en/privacy`, `en/legal-notice`): se crean al rellenar `OWNER` en `tools/build.mjs`.
- `assets/fonts/`: las fuentes Inter y Unbounded servidas desde la propia web (sin Google Fonts).
- `sitemap.xml`, `robots.txt`, `404.html`, `manifest.webmanifest`.
- `server/gtm-api/items.php`: los pesos que usa la API para comprobar las puntuaciones (hay que volver a subirlo al servidor).

Las imágenes para compartir y los iconos de `assets/` se generan con `node tools/make-images.cjs` (necesita Playwright).

## Idiomas

El juego está en español e inglés. Elige solo el idioma del navegador, se puede cambiar con el selector ES/EN de arriba (se recuerda la elección) o forzar con `?lang=en` / `?lang=es` en la dirección.

Los pesos se pueden ver en kilos (mg, g, kg, t) o en libras (oz, lb, toneladas cortas de EE. UU.) con el selector kg/lb. Por defecto, kilos en español y libras en inglés.

---

# ⚖️ Guess the Mass (English)

A little game about guessing how much things weigh — animals, food, objects and vehicles, from an ant to a blue whale.

- 10 random rounds out of 140 items.
- Pick a weight with the slider (1 mg to 550 tons), by typing it with its unit, or with the ÷2, −10%, +10% and ×2 buttons.
- Up to **1,000 points per round**. Error is measured on a log scale: guessing double counts the same as guessing half. Only within 2% of the real weight do you get all 1,000; double or half gets about 560, and 10× off or more gets 0.
- At the end you get a round-by-round summary and a rank; your best score is saved in the browser and you can copy your result to share it.

**"Which is heavier?" mode:** two things, one on each pan. Drag the scale (or use the slider, or type which one and how many times heavier) toward the side you think is heavier — the more you tip it, the bigger the difference you're claiming (up to ×1000). Hit "Weigh it!" and the scale swings to its real position, with your guess left as a dashed line. Wrong side = 0 points; right side = 500 to 1,000 depending on how close you got to the real difference. Each mode keeps its own best score.

It's a single `index.html` with no dependencies. Open it in a browser or publish it with GitHub Pages. Live at https://guessthemass.com/. Add `?lang=en` to the URL to force English.

Weights can be shown in imperial (oz, lb, US short tons) or metric (mg, g, kg, t) with the kg/lb toggle. English defaults to imperial.

## Versión para CrazyGames

```
node tools/build-crazygames.mjs        # crea dist/guess-the-mass-crazygames.zip
node tools/make-crazygames-images.cjs  # crea las portadas en dist/crazygames-covers/
node tools/make-crazygames-videos.cjs  # crea los vídeos de vista previa (máx. 20 s) en dist/crazygames-videos/ (necesita ffmpeg)
node tools/build-crazygames.mjs --itch  # versión para itch.io (sin SDK) en dist/guess-the-mass-itch.zip
node tools/make-social.cjs  # vídeos e imágenes para redes sociales en dist/social/ (textos en docs/redes-sociales.md)
```

También hay versiones para **GameDistribution** (`--gd --gd-id=ID`) y **GamePix** (`--gpx`); textos e imágenes en `docs/portales-gd-gamepix.md`.

La versión del portal no tiene ranking online, cuentas, salas, enlaces externos ni botones de compartir (el avatar sí), y usa el SDK de CrazyGames
(aviso de inicio y fin de partida y anuncio entre partidas). `dist/` no se publica en guessthemass.com.
