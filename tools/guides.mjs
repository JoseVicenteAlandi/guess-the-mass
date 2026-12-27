// Páginas escritas a mano: cómo se juega, sobre el juego, contacto y guías.
// Las usa tools/build.mjs. Cada página tiene su versión en español y en inglés.

export const GUIDE_INDEX = {
    es: { url: '/es/guias/', crumb: 'Guías', title: 'Guías sobre pesos: cómo calcularlos, historia del kilo y más · Guess the Mass', h1: 'Guías sobre pesos', desc: 'Artículos para entender los pesos: cómo calcular el peso de algo a ojo, por qué nos equivocamos tanto, la diferencia entre masa y peso y la historia del kilo.', intro: 'Artículos cortos para entender mejor los pesos y acertar más en el juego.' },
    en: { url: '/en/guides/', crumb: 'Guides', title: 'Weight Guides: How to Estimate Weight, the History of the Kilogram and More · Guess the Mass', h1: 'Guides about weight', desc: 'Articles to understand weight: how to estimate how heavy something is, why we get it so wrong, mass vs weight and the history of the kilogram.', intro: 'Short articles to help you understand weight better and score higher in the game.' },
};

export const PAGES = [
    // ---------------------------------------------------------------- Cómo se juega
    {
        key: 'howto', kind: 'page',
        es: {
            url: '/es/como-se-juega/', crumb: 'Cómo se juega',
            title: 'Cómo se juega a Guess the Mass: reglas, puntos y trucos · Guess the Mass',
            h1: 'Cómo se juega',
            desc: 'Reglas de Guess the Mass: los dos modos de juego, cómo se calculan los puntos, el combo, los niveles, el reto diario, el ranking y algunos trucos para acertar más.',
            body: `
            <p>Guess the Mass es un juego de adivinar pesos. Te salen animales, alimentos, objetos y vehículos, de una hormiga a una ballena azul, y tienes que acertar cuánto pesan. Cada partida tiene <strong>10 rondas</strong> y cada ronda da <strong>hasta 1.000 puntos</strong>, así que el máximo es 10.000.</p>

            <h2>Modo «¿Cuánto pesa?»</h2>
            <p>Aparece un objeto con una descripción corta (por ejemplo, «un plátano mediano» o «un elefante africano adulto»). Tienes tres formas de dar tu respuesta:</p>
            <ul>
                <li><strong>La regla:</strong> deslízala con el dedo o el ratón. Va de 1 miligramo a 500 toneladas, y cada salto de número multiplica el peso por 10. Si tocas un número de la regla, saltas directamente a él.</li>
                <li><strong>Los botones:</strong> ÷10, ÷2, −10 %, +10 %, ×2 y ×10, para ajustar el peso sin arrastrar.</li>
                <li><strong>Escribiéndolo:</strong> pon el número y elige la unidad.</li>
            </ul>
            <p>Cuando lo tengas, pulsa <strong>«¡Pesar!»</strong>. El juego te enseña el peso real, cuántas veces te has pasado o te has quedado corto y un dato curioso del objeto.</p>

            <h2>Modo «¿Cuál pesa más?»</h2>
            <p>Salen dos cosas en una balanza. Tienes que inclinarla hacia la que pesa más y decir <strong>cuántas veces</strong> pesa más que la otra. Si eliges la equivocada, sacas 0 puntos. Si eliges bien, sacas al menos 500, y cuanto más te acerques a la proporción real, más: si te quedas a menos de un 5 % de la cifra exacta, te llevas los 1.000.</p>

            <h2>Cómo se calculan los puntos</h2>
            <p>Lo que cuenta es <strong>la proporción</strong> entre tu respuesta y el peso real, no la diferencia en gramos. Así, decir el doble cuenta lo mismo en una hormiga que en un elefante. Esta tabla muestra los puntos que sacas según cuánto te equivoques (da igual que sea por arriba o por abajo):</p>
            <div class="wtable-wrap"><table class="wtable"><thead><tr><th>Te equivocas en…</th><th>Puntos</th></tr></thead><tbody>
                <tr><td>menos de un 2 %</td><td>1.000</td></tr>
                <tr><td>un 10 %</td><td>935</td></tr>
                <tr><td>un 25 %</td><td>850</td></tr>
                <tr><td>un 50 %</td><td>734</td></tr>
                <tr><td>el doble (o la mitad)</td><td>564</td></tr>
                <tr><td>el triple (o un tercio)</td><td>354</td></tr>
                <tr><td>5 veces</td><td>146</td></tr>
                <tr><td>10 veces o más</td><td>0</td></tr>
            </tbody></table></div>

            <h2>Combo, experiencia y niveles</h2>
            <p>Si sacas <strong>850 puntos o más</strong> en varias rondas seguidas, haces <strong>combo</strong>, y cada ronda del combo te da experiencia extra. Con la experiencia subes de nivel (cada 1.000 puntos de experiencia, un nivel), desde «Novato» hasta «Leyenda del peso». Al subir de nivel desbloqueas accesorios para tu personaje.</p>

            <h2>Reto diario, ranking y amigos</h2>
            <ul>
                <li><strong>Reto diario:</strong> cada día hay una partida de cada modo con los mismos objetos para todo el mundo. Solo cuenta la primera vez que la juegas, y al acabar ves cómo has quedado frente a los demás y la media del día.</li>
                <li><strong>Ranking:</strong> ponte un apodo para salir en la clasificación. Puedes verla de todos los tiempos, del reto de hoy y por países. En el ranking global solo cuentan las partidas normales, porque en ellas los objetos salen al azar.</li>
                <li><strong>Retar a un amigo:</strong> al acabar una partida puedes mandar un enlace para que otra persona juegue con los mismos objetos e intente superarte.</li>
                <li><strong>Salas:</strong> crea una sala y comparte el código. Todos juegan a la vez con los mismos objetos y ven la clasificación en directo. Va muy bien para jugar en familia o en clase.</li>
            </ul>

            <h2>Trucos para acertar más</h2>
            <ul>
                <li><strong>Usa objetos que conozcas como referencia:</strong> un litro de agua pesa 1 kilo, un huevo unos 60 gramos y una persona adulta unos 70 kilos. Lo explicamos con detalle en <a href="/es/guias/como-calcular-el-peso-a-ojo/">cómo calcular el peso de algo a ojo</a>.</li>
                <li><strong>Piensa primero en el orden de magnitud:</strong> ¿son gramos, kilos o toneladas? Acertar eso ya te asegura bastantes puntos.</li>
                <li><strong>Desconfía del tamaño:</strong> una cosa grande pero hueca pesa poco, y una pequeña de metal pesa mucho. En <a href="/es/guias/por-que-fallamos-al-adivinar-pesos/">por qué fallamos al adivinar pesos</a> te contamos las trampas más comunes.</li>
                <li><strong>Mira la descripción:</strong> no pesa lo mismo «un gato» que «un gato grande».</li>
            </ul>
            <p>Puedes consultar el peso de todo lo que sale en el juego en la <a href="/es/cuanto-pesa/">tabla de pesos</a>.</p>`,
        },
        en: {
            url: '/en/how-to-play/', crumb: 'How to play',
            title: 'How to Play Guess the Mass: Rules, Scoring and Tips · Guess the Mass',
            h1: 'How to play',
            desc: 'Guess the Mass rules: the two game modes, how points are calculated, combos, levels, the daily challenge, the leaderboard and some tips to score higher.',
            body: `
            <p>Guess the Mass is a weight guessing game. You are shown animals, foods, objects and vehicles, from an ant to a blue whale, and you have to guess how much they weigh. Each game has <strong>10 rounds</strong> and each round is worth <strong>up to 1,000 points</strong>, so the maximum is 10,000.</p>

            <h2>“How heavy?” mode</h2>
            <p>You see an object with a short description (for example, “a medium banana” or “an adult African elephant”). There are three ways to give your answer:</p>
            <ul>
                <li><strong>The ruler:</strong> slide it with your finger or mouse. It goes from 1 milligram to about 550 tons, and each step between numbers multiplies the weight by 10. Tap a number on the ruler to jump straight to it.</li>
                <li><strong>The buttons:</strong> ÷10, ÷2, −10%, +10%, ×2 and ×10, to fine-tune the weight without dragging.</li>
                <li><strong>Typing it:</strong> enter the number and pick the unit.</li>
            </ul>
            <p>When you are happy, press <strong>“Weigh it!”</strong>. The game shows the real weight, how many times too high or too low you were, and a fun fact about the object.</p>

            <h2>“Which is heavier?” mode</h2>
            <p>Two things sit on a balance. Tip it towards the heavier one and say <strong>how many times</strong> heavier it is. Pick the wrong side and you get 0 points. Pick the right one and you get at least 500, and the closer you are to the real ratio, the more you score: within 5% of the exact figure, you get the full 1,000.</p>

            <h2>How points are calculated</h2>
            <p>What counts is <strong>the ratio</strong> between your answer and the real weight, not the difference in pounds. So being off by double counts the same for an ant as for an elephant. This table shows the points you get depending on how far off you are (too high or too low makes no difference):</p>
            <div class="wtable-wrap"><table class="wtable"><thead><tr><th>You are off by…</th><th>Points</th></tr></thead><tbody>
                <tr><td>less than 2%</td><td>1,000</td></tr>
                <tr><td>10%</td><td>935</td></tr>
                <tr><td>25%</td><td>850</td></tr>
                <tr><td>50%</td><td>734</td></tr>
                <tr><td>double (or half)</td><td>564</td></tr>
                <tr><td>triple (or a third)</td><td>354</td></tr>
                <tr><td>5 times</td><td>146</td></tr>
                <tr><td>10 times or more</td><td>0</td></tr>
            </tbody></table></div>

            <h2>Combos, XP and levels</h2>
            <p>Score <strong>850 points or more</strong> in several rounds in a row and you build a <strong>combo</strong>, which gives you extra XP every round. XP makes you level up (one level every 1,000 XP), from “Rookie” all the way to “Weight legend”. Each new level unlocks accessories for your character.</p>

            <h2>Daily challenge, leaderboard and friends</h2>
            <ul>
                <li><strong>Daily challenge:</strong> every day there is one game of each mode with the same items for everyone. Only your first attempt counts, and at the end you see how you did compared with everyone else and the day's average.</li>
                <li><strong>Leaderboard:</strong> choose a nickname to appear on it. You can see the all-time ranking, today's daily and rankings by country. Only regular games count towards the all-time ranking, because their items are random.</li>
                <li><strong>Challenge a friend:</strong> after a game you can send a link so someone else plays the same items and tries to beat you.</li>
                <li><strong>Rooms:</strong> create a room and share the code. Everyone plays the same items at the same time and sees the live standings. Great for family game night or the classroom.</li>
            </ul>

            <h2>Tips to score higher</h2>
            <ul>
                <li><strong>Compare with things you know:</strong> a liter of water weighs about 2.2 pounds, an egg about 2 ounces and an adult about 150 pounds. We explain it step by step in <a href="/en/guides/how-to-estimate-weight/">how to estimate weight by eye</a>.</li>
                <li><strong>Get the order of magnitude first:</strong> is it ounces, pounds or tons? Getting that right already earns you plenty of points.</li>
                <li><strong>Don't trust size alone:</strong> something big but hollow is light, and something small made of metal is heavy. See <a href="/en/guides/why-we-misjudge-weight/">why we misjudge weight</a> for the most common traps.</li>
                <li><strong>Read the description:</strong> “a cat” and “a large cat” don't weigh the same.</li>
            </ul>
            <p>You can look up the weight of everything in the game in the <a href="/en/how-much-does-it-weigh/">weight chart</a>.</p>`,
        },
    },

    // ---------------------------------------------------------------- Sobre el juego
    {
        key: 'about', kind: 'page',
        es: {
            url: '/es/sobre-el-juego/', crumb: 'Sobre el juego',
            title: 'Sobre Guess the Mass: quién lo hace y de dónde salen los pesos · Guess the Mass',
            h1: 'Sobre Guess the Mass',
            desc: 'Qué es Guess the Mass, quién lo hace, por qué existe y cómo se eligen y se revisan los pesos de los casi 500 animales y objetos del juego.',
            body: `
            <p>Guess the Mass es un juego gratuito para adivinar cuánto pesan las cosas. Nació de una pregunta muy simple que todos nos hemos hecho alguna vez: <em>¿cuánto pesará esto?</em> Una sandía en el supermercado, la maleta antes de facturar, un oso polar en un documental… Casi nunca lo sabemos, y cuando lo averiguamos nos sorprende.</p>

            <h2>Quién lo hace</h2>
            <p>Guess the Mass es un proyecto independiente hecho por una sola persona desde Valencia (España). No hay ninguna empresa grande detrás: lo diseño, lo programo y lo voy mejorando con las ideas y los fallos que me mandan los jugadores. Los datos del responsable están en el <a href="/es/aviso-legal/">aviso legal</a>.</p>

            <h2>Por qué existe</h2>
            <p>Calcular pesos a ojo es una habilidad útil (en la cocina, en el gimnasio, al hacer la maleta) y se aprende comparando. El juego te da justo eso: cientos de comparaciones rápidas y un dato curioso de cada cosa. Además, mucha gente lo usa para jugar en familia o en clase, porque sirve para practicar las unidades de medida (gramos, kilos y toneladas, u onzas, libras y toneladas cortas) sin que parezca un ejercicio.</p>

            <h2>De dónde salen los pesos</h2>
            <p>Cada objeto del juego tiene un <strong>peso medio aproximado</strong>. Para elegirlo se miran datos públicos, como fichas técnicas de fabricantes, tablas de alimentos y referencias de biología sobre el peso de los animales adultos, y se redondea a una cifra razonable. Por eso la descripción de cada objeto dice de qué tipo es (por ejemplo, «un coche compacto» o «un tigre de Bengala macho»): un animal o un modelo concreto puede pesar algo más o algo menos.</p>
            <p>Si ves un peso que no te cuadra, <a href="/es/contacto/">escríbeme</a> y lo reviso. Varios pesos ya se han corregido gracias a los jugadores.</p>

            <h2>Qué hay en la web</h2>
            <ul>
                <li><a href="/es/">El juego</a>, con sus dos modos, el reto diario, el ranking y las salas para jugar con amigos.</li>
                <li>La <a href="/es/cuanto-pesa/">tabla de pesos</a> de todos los objetos, con una página para cada uno.</li>
                <li>Listas de <a href="/es/pesos-de-referencia/">pesos de referencia</a>, como cosas que pesan 1 kilo o 1 tonelada, y el ranking de <a href="/es/animales-mas-pesados/">los animales más pesados</a>.</li>
                <li><a href="/es/guias/">Guías</a> para entender los pesos y acertar más.</li>
            </ul>

            <h2>Gratis y sin registro</h2>
            <p>El juego es gratis y no hace falta registrarse: no te pedimos ni correo ni contraseña. Si quieres salir en el ranking, solo tienes que ponerte un apodo. Puedes leer qué datos se usan en la <a href="/es/privacidad/">política de privacidad</a>.</p>`,
        },
        en: {
            url: '/en/about/', crumb: 'About',
            title: 'About Guess the Mass: Who Makes It and Where the Weights Come From · Guess the Mass',
            h1: 'About Guess the Mass',
            desc: 'What Guess the Mass is, who makes it, why it exists, and how the weights of its nearly 500 animals and objects are chosen and checked.',
            body: `
            <p>Guess the Mass is a free game about guessing how much things weigh. It started with a question we have all asked at some point: <em>how heavy is this?</em> A watermelon at the supermarket, your suitcase before check-in, a polar bear in a documentary… We almost never know, and the answer is often surprising.</p>

            <h2>Who makes it</h2>
            <p>Guess the Mass is an independent project made by one person in Valencia, Spain. There is no big company behind it: I design it, code it and keep improving it with the ideas and bug reports players send me. The owner's details are in the <a href="/en/legal-notice/">legal notice</a>.</p>

            <h2>Why it exists</h2>
            <p>Estimating weight by eye is a handy skill (in the kitchen, at the gym, when packing a bag), and you learn it by comparing. That is exactly what the game gives you: hundreds of quick comparisons and a fun fact about each thing. Many people also play it with family or in class, because it is a painless way to practice units of measurement (ounces, pounds and tons, or grams, kilograms and tonnes).</p>

            <h2>Where the weights come from</h2>
            <p>Every item in the game has an <strong>approximate average weight</strong>. To choose it we look at public data, such as manufacturers' specifications, food tables and biology references for the weight of adult animals, and round it to a sensible figure. That is why each item's description says what kind it is (for example, “a compact car” or “a male Bengal tiger”): a particular animal or model may weigh a little more or less.</p>
            <p>If a weight looks wrong to you, <a href="/en/contact/">get in touch</a> and I will check it. Several weights have already been corrected thanks to players.</p>

            <h2>What's on the site</h2>
            <ul>
                <li><a href="/en/">The game</a>, with its two modes, the daily challenge, the leaderboard and rooms to play with friends.</li>
                <li>The <a href="/en/how-much-does-it-weigh/">weight chart</a> of every item, with a page for each one.</li>
                <li><a href="/en/weight-examples/">Weight examples</a>, such as things that weigh 1 pound or 1 ton, and the ranking of <a href="/en/heaviest-animals/">the heaviest animals</a>.</li>
                <li><a href="/en/guides/">Guides</a> to understand weight and score higher.</li>
            </ul>

            <h2>Free, no sign-up</h2>
            <p>The game is free and there is no sign-up: we never ask for an email or a password. If you want to appear on the leaderboard, just choose a nickname. You can read what data is used in the <a href="/en/privacy/">privacy policy</a>.</p>`,
        },
    },

    // ---------------------------------------------------------------- Contacto
    {
        key: 'contact', kind: 'page',
        es: {
            url: '/es/contacto/', crumb: 'Contacto',
            title: 'Contacto · Guess the Mass',
            h1: 'Contacto',
            desc: 'Cómo contactar con Guess the Mass para avisar de un peso incorrecto, de un fallo, proponer objetos nuevos o cualquier otra consulta.',
            body: o => `
            <p>¿Has visto un peso que no cuadra, algo que no funciona o se te ocurre un objeto que debería salir en el juego? Me encanta recibir mensajes de los jugadores: muchas de las mejoras del juego han salido de ahí.</p>
            <p>Escríbeme a <a href="mailto:${o.email}"><strong>${o.email}</strong></a>.</p>
            <h2>Para que pueda ayudarte mejor</h2>
            <ul>
                <li><strong>Si un peso está mal:</strong> dime qué objeto es y, si puedes, de dónde sale el dato que tienes.</li>
                <li><strong>Si algo no funciona:</strong> cuéntame qué estabas haciendo, en qué modo de juego y con qué móvil u ordenador y navegador.</li>
                <li><strong>Si quieres proponer objetos:</strong> mándame todos los que quieras. Los mejores son los que tienen un peso sorprendente.</li>
                <li><strong>Si eres profesor o profesora</strong> y lo usas en clase, también me gustará saber qué tal funciona y qué echas en falta.</li>
            </ul>
            <p>Suelo contestar en pocos días. Para cuestiones sobre tus datos, consulta la <a href="/es/privacidad/">política de privacidad</a>.</p>`,
        },
        en: {
            url: '/en/contact/', crumb: 'Contact',
            title: 'Contact · Guess the Mass',
            h1: 'Contact',
            desc: 'How to contact Guess the Mass to report a wrong weight or a bug, suggest new items or ask anything else.',
            body: o => `
            <p>Spotted a weight that looks off, something that doesn't work, or an item that should be in the game? I love hearing from players: many of the game's improvements came from their messages.</p>
            <p>Email me at <a href="mailto:${o.email}"><strong>${o.email}</strong></a>.</p>
            <h2>So I can help you better</h2>
            <ul>
                <li><strong>If a weight is wrong:</strong> tell me which item it is and, if you can, where your figure comes from.</li>
                <li><strong>If something doesn't work:</strong> tell me what you were doing, in which game mode and on which phone or computer and browser.</li>
                <li><strong>If you want to suggest items:</strong> send as many as you like. The best ones have a surprising weight.</li>
                <li><strong>If you are a teacher</strong> using it in class, I would also love to know how it goes and what you miss.</li>
            </ul>
            <p>I usually reply within a few days. For questions about your data, see the <a href="/en/privacy/">privacy policy</a>.</p>`,
        },
    },

    // ---------------------------------------------------------------- Guía: calcular el peso a ojo
    {
        key: 'estimate', kind: 'guide', emoji: '🎯',
        es: {
            url: '/es/guias/como-calcular-el-peso-a-ojo/', crumb: 'Cómo calcular el peso a ojo',
            title: 'Cómo calcular el peso de algo a ojo: 4 trucos que funcionan · Guess the Mass',
            h1: 'Cómo calcular el peso de algo a ojo',
            desc: 'Cuatro trucos sencillos para calcular cuánto pesa algo sin báscula: pesos de referencia, el truco del agua, multiplicar y el orden de magnitud. Con ejemplos.',
            body: `
            <p>Sin una báscula delante, casi todo el mundo calcula los pesos fatal. No es falta de inteligencia: es que casi nunca practicamos. La buena noticia es que hay unos pocos trucos que mejoran mucho la puntería. Son los mismos que usan los cocineros, los transportistas o los veterinarios cuando tienen que calcular «a ojo».</p>

            <h2>1. Ten a mano unos pesos de referencia</h2>
            <p>El cerebro es malo calculando pesos desde cero, pero bastante bueno <strong>comparando</strong>. Por eso lo primero es memorizar unas cuantas cosas cuyo peso conoces bien y que cubran todos los tamaños:</p>
            <div class="wtable-wrap"><table class="wtable"><thead><tr><th>Referencia</th><th>Peso</th></tr></thead><tbody>
                <tr><td>📎 Un clip</td><td>1 g</td></tr>
                <tr><td>📄 Un folio</td><td>5 g</td></tr>
                <tr><td>🪙 Una moneda de 1 €</td><td>7,5 g</td></tr>
                <tr><td>🥚 Un huevo</td><td>60 g</td></tr>
                <tr><td>🍎 Una manzana</td><td>180 g</td></tr>
                <tr><td>📱 Un móvil</td><td>190 g</td></tr>
                <tr><td>🥛 Un litro de agua</td><td>1 kg</td></tr>
                <tr><td>🧱 Un ladrillo macizo</td><td>3 kg</td></tr>
                <tr><td>🐈 Un gato</td><td>4,5 kg</td></tr>
                <tr><td>🧍 Una persona adulta</td><td>70 kg</td></tr>
                <tr><td>🚗 Un coche compacto</td><td>1.300 kg</td></tr>
                <tr><td>🐘 Un elefante africano</td><td>6.000 kg</td></tr>
            </tbody></table></div>
            <p>Cuando veas algo nuevo, pregúntate a cuál de estas cosas se parece más y si pesará más o menos. Tienes más ejemplos en las listas de <a href="/es/pesos-de-referencia/">pesos de referencia</a>.</p>

            <h2>2. El truco del agua: volumen × densidad</h2>
            <p>Un litro de agua pesa un kilo. Y muchas cosas pesan más o menos lo mismo que el agua que ocupan: la fruta, la carne, los animales y las personas. Por eso, si puedes imaginar <strong>cuántos litros ocupa</strong> algo, ya tienes su peso en kilos.</p>
            <p>Por ejemplo, una persona de 70 kilos ocupa unos 70 litros (unas 47 botellas de litro y medio). Una sandía que ocupe como una garrafa de 5 litros pesará unos 5 kilos.</p>
            <p>Para lo que no es agua, multiplica por su densidad aproximada:</p>
            <ul>
                <li><strong>Madera:</strong> entre la mitad y tres cuartos del agua (por eso flota).</li>
                <li><strong>Plástico:</strong> parecido al agua.</li>
                <li><strong>Piedra, cristal o cerámica:</strong> unas 2,5 veces el agua.</li>
                <li><strong>Hierro y acero:</strong> casi 8 veces el agua.</li>
                <li><strong>Oro:</strong> más de 19 veces el agua. Un cubo de oro de 10 cm de lado pesa más de 19 kilos.</li>
            </ul>
            <p>Y ojo con lo hueco: un balón, una caja o una maleta vacía pesan muchísimo menos que lo que ocupan.</p>

            <h2>3. Divide y multiplica</h2>
            <p>Si algo está hecho de muchas partes iguales, calcula una y multiplica. Una docena de huevos son unos 12 × 60 = 720 gramos. Una caja con 24 latas de refresco son unos 24 × 350 = 8,4 kilos. Un tren son muchos vagones, y un vagón es como varios camiones.</p>
            <p>Al revés también funciona: si sabes que algo pesa como 10 cosas que conoces, ya lo tienes.</p>

            <h2>4. Acierta primero el orden de magnitud</h2>
            <p>Antes de afinar, pregúntate: ¿esto son <strong>gramos, kilos o toneladas</strong>? Equivocarse de orden de magnitud (decir 50 kilos cuando son 5) es el error que más puntos quita en el juego, porque un fallo de 10 veces vale 0 puntos. En cambio, si aciertas el orden y te equivocas por el doble, aún sacas más de la mitad de los puntos.</p>
            <p>Un buen método es ir por saltos de 10: ¿pesa más que una manzana? ¿Y que 10 manzanas? ¿Y que 100? Cuando te pases, ya sabes en qué franja está.</p>

            <h2>Practica</h2>
            <p>Como cualquier habilidad, esto mejora con práctica, y el juego está pensado para eso: en cada ronda ves el peso real, cuántas veces te has equivocado y un dato curioso. Después de unas cuantas partidas, notarás que aciertas mucho más. <a href="/es/">Pruébalo ahora</a>, y si quieres saber por qué nos cuesta tanto, lee <a href="/es/guias/por-que-fallamos-al-adivinar-pesos/">por qué fallamos al adivinar pesos</a>.</p>`,
        },
        en: {
            url: '/en/guides/how-to-estimate-weight/', crumb: 'How to estimate weight',
            title: 'How to Estimate the Weight of Something by Eye: 4 Tricks That Work · Guess the Mass',
            h1: 'How to estimate the weight of something by eye',
            desc: 'Four simple tricks to estimate how much something weighs without a scale: reference weights, the water trick, multiplying and getting the order of magnitude right. With examples.',
            body: `
            <p>Without a scale, almost everyone is terrible at estimating weight. It isn't a lack of intelligence: we just hardly ever practice. The good news is that a few simple tricks make a huge difference. They are the same ones cooks, movers and vets use when they have to judge weight by eye.</p>

            <h2>1. Keep some reference weights in mind</h2>
            <p>The brain is bad at estimating weight from scratch, but quite good at <strong>comparing</strong>. So the first step is to memorize a handful of things whose weight you know well and that cover every size:</p>
            <div class="wtable-wrap"><table class="wtable"><thead><tr><th>Reference</th><th>Weight</th></tr></thead><tbody>
                <tr><td>📎 A paper clip</td><td>1 g (0.04 oz)</td></tr>
                <tr><td>📄 A sheet of paper</td><td>5 g (0.2 oz)</td></tr>
                <tr><td>🥚 An egg</td><td>2 oz</td></tr>
                <tr><td>🍎 An apple</td><td>6 oz</td></tr>
                <tr><td>📱 A smartphone</td><td>7 oz</td></tr>
                <tr><td>🥛 A liter of water</td><td>2.2 lb</td></tr>
                <tr><td>🧱 A solid brick</td><td>6.6 lb</td></tr>
                <tr><td>🐈 A cat</td><td>10 lb</td></tr>
                <tr><td>🧍 An adult person</td><td>150 lb</td></tr>
                <tr><td>🚗 A compact car</td><td>2,900 lb</td></tr>
                <tr><td>🐘 An African elephant</td><td>6.6 tons</td></tr>
            </tbody></table></div>
            <p>When you see something new, ask yourself which of these it looks closest to and whether it is heavier or lighter. There are more examples in our <a href="/en/weight-examples/">weight examples</a>.</p>

            <h2>2. The water trick: volume × density</h2>
            <p>A liter of water weighs one kilogram (2.2 lb), and a gallon of water weighs about 8.3 pounds. Lots of things weigh roughly the same as the water they displace: fruit, meat, animals and people. So if you can picture <strong>how much space</strong> something takes up in liters or gallons, you already have its weight.</p>
            <p>For example, a 150-pound adult takes up about 18 gallons. A watermelon the size of a 1-gallon jug weighs around 8 pounds.</p>
            <p>For things that aren't watery, multiply by their rough density:</p>
            <ul>
                <li><strong>Wood:</strong> half to three quarters of water (that's why it floats).</li>
                <li><strong>Plastic:</strong> about the same as water.</li>
                <li><strong>Stone, glass or ceramics:</strong> about 2.5 times water.</li>
                <li><strong>Iron and steel:</strong> almost 8 times water.</li>
                <li><strong>Gold:</strong> over 19 times water. A 4-inch cube of gold weighs more than 40 pounds.</li>
            </ul>
            <p>And watch out for hollow things: a ball, a box or an empty suitcase weighs far less than the space it fills.</p>

            <h2>3. Split it up and multiply</h2>
            <p>If something is made of many similar parts, estimate one and multiply. A dozen eggs is about 12 × 2 = 24 ounces, or 1.5 pounds. A case of 24 soda cans is about 24 × 12.5 oz ≈ 19 pounds. A train is many cars, and one rail car is like several trucks.</p>
            <p>It works the other way round too: if something weighs about as much as 10 things you know, you've got it.</p>

            <h2>4. Get the order of magnitude right first</h2>
            <p>Before fine-tuning, ask yourself: is this <strong>ounces, pounds or tons</strong>? Getting the order of magnitude wrong (saying 100 pounds when it's 10) is the mistake that costs the most points in the game, because being 10 times off scores 0. If you get the order right and are off by double, you still score more than half the points.</p>
            <p>A good method is to go in steps of 10: is it heavier than an apple? Than 10 apples? Than 100? When you overshoot, you know which range it is in.</p>

            <h2>Practice</h2>
            <p>Like any skill, this improves with practice, and that is exactly what the game is for: every round shows you the real weight, how far off you were and a fun fact. After a few games you will notice you are much closer. <a href="/en/">Try it now</a>, and if you want to know why it's so hard, read <a href="/en/guides/why-we-misjudge-weight/">why we misjudge weight</a>.</p>`,
        },
    },

    // ---------------------------------------------------------------- Guía: por qué fallamos
    {
        key: 'misjudge', kind: 'guide', emoji: '🤯',
        es: {
            url: '/es/guias/por-que-fallamos-al-adivinar-pesos/', crumb: 'Por qué fallamos al adivinar pesos',
            title: 'Por qué fallamos tanto al adivinar pesos: 5 trampas de la mente · Guess the Mass',
            h1: 'Por qué fallamos tanto al adivinar pesos',
            desc: 'La ilusión tamaño-peso, el efecto ancla, la falta de práctica con lo muy pequeño y lo muy grande… Las trampas que hacen que calculemos mal los pesos y cómo evitarlas.',
            body: `
            <p>Si has jugado alguna partida, ya lo sabes: hay pesos que nos parecen imposibles. ¿Una ballena azul pesa como 25 elefantes? ¿Un oso polar pesa lo mismo que un piano de cola? No es que seamos malos: nuestro cerebro tiene unas cuantas trampas que nos llevan a equivocarnos siempre en la misma dirección.</p>

            <h2>1. Juzgamos por el tamaño, no por el material</h2>
            <p>Lo primero que miramos es lo grande que es algo. Pero el peso depende también de lo que está hecho y de si está hueco. Un globo enorme pesa unos gramos y una bola de petanca, que cabe en la mano, pesa unos 700 gramos. El acero pesa casi 8 veces más que el agua y la madera, menos que el agua. Si no piensas en el material, fallarás por mucho.</p>

            <h2>2. La ilusión tamaño-peso</h2>
            <p>Es uno de los efectos más curiosos de la psicología, descrito por el médico francés Augustin Charpentier en 1891: si coges dos objetos que pesan exactamente lo mismo, uno grande y otro pequeño, <strong>el pequeño te parece más pesado</strong>. El cerebro espera que el grande pese más, y cuando no es así, lo «siente» más ligero de lo que es. Pasa incluso cuando sabes que los dos pesan igual.</p>

            <h2>3. Percibimos proporciones, no cantidades</h2>
            <p>Desde el siglo XIX se sabe que notamos las diferencias en proporción: entre 100 y 200 gramos notamos mucho la diferencia, pero entre 10,1 y 10,2 kilos no notamos nada, aunque en los dos casos sean 100 gramos. Es lo que se conoce como la ley de Weber-Fechner. Por eso el juego puntúa según la proporción del error: equivocarse por el doble cuenta igual en una hormiga que en un elefante.</p>

            <h2>4. No tenemos experiencia con lo muy pequeño ni con lo muy grande</h2>
            <p>Calculamos bastante bien lo que solemos levantar: una bolsa de la compra, un niño, una maleta. Pero nunca hemos cogido un mosquito (unos 2,5 miligramos) ni un camión, y ahí la intuición no sirve. Con lo muy pequeño solemos quedarnos cortos al pensar lo ligero que es, y con lo muy grande, cortos al pensar lo pesado que es. Una ballena azul pesa unas 150 toneladas: más de 2.000 personas adultas.</p>

            <h2>5. El efecto ancla</h2>
            <p>Los psicólogos Amos Tversky y Daniel Kahneman demostraron en 1974 que, cuando tenemos que calcular una cifra, nos quedamos «enganchados» al primer número que vemos, aunque no tenga nada que ver. En el juego, la regla empieza siempre en el mismo sitio, y es fácil quedarse cerca de ese número en vez de pensar desde cero. El truco es decidir primero si son gramos, kilos o toneladas, y solo después mover la regla.</p>

            <h2>Cómo evitar estas trampas</h2>
            <ul>
                <li>Piensa en <strong>de qué está hecho</strong>, no solo en lo grande que es.</li>
                <li>Compáralo con <strong>cosas que conozcas</strong> de un tamaño parecido.</li>
                <li>Decide el <strong>orden de magnitud</strong> antes de afinar.</li>
                <li>Con lo enorme, <strong>multiplica</strong>: ¿cuántos coches, cuántas personas?</li>
            </ul>
            <p>Lo explicamos paso a paso en <a href="/es/guias/como-calcular-el-peso-a-ojo/">cómo calcular el peso de algo a ojo</a>. Y la mejor forma de entrenar el ojo es <a href="/es/">jugar unas cuantas partidas</a>.</p>`,
        },
        en: {
            url: '/en/guides/why-we-misjudge-weight/', crumb: 'Why we misjudge weight',
            title: 'Why We Are So Bad at Guessing Weight: 5 Mind Traps · Guess the Mass',
            h1: 'Why we are so bad at guessing weight',
            desc: 'The size-weight illusion, anchoring, no experience with the very small or the very large… The mental traps that make us misjudge weight, and how to avoid them.',
            body: `
            <p>If you've played a game or two, you already know: some weights seem impossible. A blue whale weighs as much as 25 elephants? A polar bear weighs the same as a grand piano? It isn't that we are bad at it: our brains have a few traps that make us get it wrong in predictable ways.</p>

            <h2>1. We judge by size, not by material</h2>
            <p>The first thing we look at is how big something is. But weight also depends on what it's made of and whether it's hollow. A huge balloon weighs a fraction of an ounce, while a steel boules ball that fits in your hand weighs about a pound and a half. Steel is almost 8 times as heavy as water, and wood is lighter than water. If you don't think about the material, you will be way off.</p>

            <h2>2. The size-weight illusion</h2>
            <p>It is one of the strangest effects in psychology, described by the French physician Augustin Charpentier in 1891: pick up two objects of exactly the same weight, one big and one small, and <strong>the small one feels heavier</strong>. The brain expects the big one to be heavier, and when it isn't, it “feels” lighter than it really is. It happens even when you know they weigh the same.</p>

            <h2>3. We perceive ratios, not amounts</h2>
            <p>We have known since the 19th century that we notice differences in proportion: we easily feel the difference between 4 and 8 ounces, but not between 22.1 and 22.4 pounds, even though both differences are about the same few ounces. This is known as the Weber–Fechner law. That's why the game scores you on the ratio of your error: being off by double counts the same for an ant as for an elephant.</p>

            <h2>4. We have no experience with the very small or the very large</h2>
            <p>We are fairly good with things we often lift: a grocery bag, a child, a suitcase. But nobody has held a mosquito (about 2.5 milligrams) or a truck, so intuition doesn't help. With tiny things we underestimate how light they are, and with huge things we underestimate how heavy they are. A blue whale weighs about 165 tons: more than 2,000 adults.</p>

            <h2>5. Anchoring</h2>
            <p>The psychologists Amos Tversky and Daniel Kahneman showed in 1974 that when we estimate a number, we get “stuck” on the first number we see, even if it's unrelated. In the game, the ruler always starts in the same place, and it's easy to stay close to that number instead of thinking from scratch. The trick is to decide first whether it's ounces, pounds or tons, and only then move the ruler.</p>

            <h2>How to avoid these traps</h2>
            <ul>
                <li>Think about <strong>what it's made of</strong>, not just how big it is.</li>
                <li>Compare it with <strong>things you know</strong> of a similar size.</li>
                <li>Pick the <strong>order of magnitude</strong> before fine-tuning.</li>
                <li>For huge things, <strong>multiply</strong>: how many cars, how many people?</li>
            </ul>
            <p>We explain it step by step in <a href="/en/guides/how-to-estimate-weight/">how to estimate weight by eye</a>. And the best way to train your eye is to <a href="/en/">play a few games</a>.</p>`,
        },
    },

    // ---------------------------------------------------------------- Guía: masa y peso
    {
        key: 'massweight', kind: 'guide', emoji: '🌙',
        es: {
            url: '/es/guias/masa-y-peso/', crumb: 'Masa y peso',
            title: '¿Masa o peso? La diferencia explicada fácil · Guess the Mass',
            h1: '¿Masa o peso? La diferencia explicada fácil',
            desc: 'Masa y peso no son lo mismo: qué es cada uno, en qué se miden, por qué en la Luna pesarías seis veces menos y por qué en el día a día decimos «peso» a la masa.',
            body: `
            <p>El juego se llama Guess the <em>Mass</em> («adivina la masa») y en él preguntamos «¿cuánto pesa?». ¿Es lo mismo? En el día a día sí, pero en física no. Te lo explicamos sin fórmulas complicadas.</p>

            <h2>La masa: cuánta materia hay</h2>
            <p>La masa es <strong>la cantidad de materia</strong> que tiene un objeto. Se mide en kilogramos (o gramos, toneladas, libras…) y no cambia según dónde estés: una manzana de 180 gramos tiene la misma masa en tu cocina, en lo alto del Everest o en la Luna.</p>

            <h2>El peso: con cuánta fuerza te atrae la gravedad</h2>
            <p>El peso es <strong>la fuerza</strong> con la que la gravedad tira de esa masa. En física se mide en newtons, no en kilos. Y sí cambia según dónde estés: depende de la gravedad del sitio.</p>
            <ul>
                <li>En la <strong>Luna</strong> la gravedad es unas seis veces menor que en la Tierra. Una persona de 70 kilos tendría la misma masa, pero la báscula marcaría unos 12 kilos.</li>
                <li>En <strong>Júpiter</strong> la gravedad es unas 2,5 veces mayor: la misma persona «pesaría» más de 170 kilos.</li>
                <li>En la <strong>Estación Espacial Internacional</strong> los astronautas flotan, pero no han perdido masa: siguen siendo igual de difíciles de empujar.</li>
            </ul>

            <h2>Entonces, ¿por qué decimos «pesa 5 kilos»?</h2>
            <p>Porque en la Tierra la gravedad es prácticamente igual en todas partes, así que masa y peso van siempre juntos: si algo tiene el doble de masa, pesa el doble. Por eso las básculas miden la fuerza con la que las empujas, pero te muestran el resultado en kilos. Es una forma cómoda de hablar y todo el mundo la entiende. En el juego hacemos lo mismo.</p>
            <p>Curiosidad: la gravedad sí varía un poquito en la Tierra. En los polos es algo mayor que en el ecuador, así que una báscula muy precisa marcaría alrededor de un 0,5 % más en el Polo Norte que en el ecuador.</p>

            <h2>¿Y la densidad?</h2>
            <p>La densidad es cuánta masa cabe en un espacio. Un kilo de plumas y un kilo de plomo tienen la misma masa, pero las plumas ocupan muchísimo más. Entender la densidad es uno de los mejores trucos para <a href="/es/guias/como-calcular-el-peso-a-ojo/">calcular pesos a ojo</a>.</p>

            <h2>¿De dónde sale el kilo?</h2>
            <p>Durante 130 años, el kilo fue literalmente un cilindro de metal guardado cerca de París. Hoy se define a partir de una constante de la física. Te lo contamos en <a href="/es/guias/historia-del-kilo/">la historia del kilo</a>.</p>`,
        },
        en: {
            url: '/en/guides/mass-vs-weight/', crumb: 'Mass vs weight',
            title: 'Mass vs Weight: The Difference Explained Simply · Guess the Mass',
            h1: 'Mass vs weight: the difference explained simply',
            desc: 'Mass and weight are not the same: what each one is, how they are measured, why you would weigh six times less on the Moon, and why we say “weight” in everyday life.',
            body: `
            <p>The game is called Guess the <em>Mass</em>, yet we ask “how much does it weigh?”. Is that the same thing? In everyday life, yes. In physics, no. Here is the difference without complicated formulas.</p>

            <h2>Mass: how much stuff there is</h2>
            <p>Mass is <strong>the amount of matter</strong> in an object. It is measured in kilograms (or grams, tonnes, pounds…) and it doesn't change wherever you are: a 6-ounce apple has the same mass in your kitchen, on top of Everest or on the Moon.</p>

            <h2>Weight: how hard gravity pulls on it</h2>
            <p>Weight is <strong>the force</strong> with which gravity pulls on that mass. In physics it is measured in newtons, not pounds or kilograms. And it does change depending on where you are, because it depends on the local gravity.</p>
            <ul>
                <li>On the <strong>Moon</strong> gravity is about six times weaker than on Earth. A 150-pound person would have the same mass, but a bathroom scale would read about 25 pounds.</li>
                <li>On <strong>Jupiter</strong> gravity is about 2.5 times stronger: the same person would “weigh” around 380 pounds.</li>
                <li>On the <strong>International Space Station</strong> astronauts float, but they haven't lost any mass: they are just as hard to push.</li>
            </ul>

            <h2>So why do we say “it weighs 10 pounds”?</h2>
            <p>Because gravity is practically the same everywhere on Earth, so mass and weight always go together: if something has twice the mass, it weighs twice as much. That's why scales measure the force you push down with but show the result in pounds or kilograms. It's a handy way of talking and everyone understands it. The game does the same.</p>
            <p>Fun fact: gravity does vary a tiny bit around the Earth. It is slightly stronger at the poles than at the equator, so a very precise scale would read about 0.5% more at the North Pole than at the equator.</p>

            <h2>What about density?</h2>
            <p>Density is how much mass fits into a given space. A pound of feathers and a pound of lead have the same mass, but the feathers take up far more room. Understanding density is one of the best tricks for <a href="/en/guides/how-to-estimate-weight/">estimating weight by eye</a>.</p>

            <h2>Where does the kilogram come from?</h2>
            <p>For 130 years, the kilogram was literally a metal cylinder kept near Paris. Today it is defined by a constant of physics. Read the story in <a href="/en/guides/history-of-the-kilogram/">the history of the kilogram</a>.</p>`,
        },
    },

    // ---------------------------------------------------------------- Guía: historia del kilo
    {
        key: 'kilo', kind: 'guide', emoji: '🏛️',
        es: {
            url: '/es/guias/historia-del-kilo/', crumb: 'Historia del kilo',
            title: 'La historia del kilo: del cilindro de París a la constante de Planck · Guess the Mass',
            h1: 'La historia del kilo',
            desc: 'Cómo nació el kilogramo en la Revolución francesa, por qué durante 130 años fue un cilindro de metal guardado cerca de París y cómo se define desde 2019.',
            body: `
            <p>Cuando compras un kilo de naranjas, ese «kilo» tiene detrás más de 200 años de historia, una revolución, un cilindro de metal guardado bajo tres campanas de cristal y uno de los experimentos de física más precisos jamás hechos.</p>

            <h2>Antes del kilo: un caos de medidas</h2>
            <p>Hasta finales del siglo XVIII, cada país, y a veces cada ciudad, tenía sus propias medidas. En España se usaban la libra, la onza o la arroba, pero una libra no pesaba lo mismo en Castilla que en Valencia o en Cataluña. Comerciar era un lío y engañar en el peso, muy fácil.</p>

            <h2>1795: un kilo de agua</h2>
            <p>En plena Revolución francesa se decidió crear un sistema de medidas «para todos los tiempos y para todos los pueblos»: el sistema métrico. El gramo se definió como la masa de un centímetro cúbico de agua a la temperatura del hielo al fundirse, y el kilogramo, como mil gramos, es decir, más o menos <strong>un litro de agua</strong>. Por eso hoy sigue siendo verdad que un litro de agua pesa casi exactamente un kilo.</p>
            <p>El problema es que pesar agua con precisión es difícil, así que en 1799 se fabricó un cilindro de platino que pesaba exactamente eso: el «kilogramo de los Archivos».</p>

            <h2>1889: el Gran K</h2>
            <p>En 1875, diecisiete países firmaron en París la Convención del Metro. Unos años después, en 1889, se adoptó un nuevo patrón: un cilindro de una aleación de platino e iridio de unos 39 milímetros de alto y de ancho, conocido como el <strong>Prototipo Internacional del Kilogramo</strong> o «Gran K». Se guardaba en la Oficina Internacional de Pesas y Medidas, en Sèvres, cerca de París, bajo tres campanas de cristal y en una caja fuerte.</p>
            <p>Durante 130 años, <strong>un kilo era, por definición, lo que pesaba ese cilindro</strong>. Se hicieron copias para los distintos países, y de vez en cuando se llevaban a Francia para compararlas con el original.</p>

            <h2>El kilo que «adelgazaba»</h2>
            <p>En esas comparaciones apareció un problema: el Gran K y sus copias ya no pesaban exactamente lo mismo. Las diferencias llegaban a unos 50 microgramos, más o menos lo que pesa un grano de arena pequeño. Puede parecer nada, pero para la ciencia era grave: si el patrón cambia, ¿cuánto pesa de verdad un kilo? Y como el kilo era por definición el cilindro, ni siquiera se podía saber cuál había cambiado.</p>

            <h2>2019: el kilo se define con la física</h2>
            <p>La solución fue dejar de depender de un objeto. En noviembre de 2018, los países de la Convención del Metro votaron una nueva definición, que entró en vigor el <strong>20 de mayo de 2019</strong>. Desde entonces, el kilogramo se define a partir de la <strong>constante de Planck</strong>, un número fundamental de la física cuántica, al que se le fijó un valor exacto.</p>
            <p>Para medir masas con esa definición se usan instrumentos como la <strong>balanza de Kibble</strong>, que compara el peso de un objeto con una fuerza electromagnética medida con muchísima precisión. Así, cualquier laboratorio bien equipado del mundo puede reproducir el kilo sin necesidad de viajar a París. El Gran K sigue guardado en Sèvres, pero ya es solo una pieza de museo.</p>

            <h2>¿Y la libra?</h2>
            <p>Aunque Estados Unidos y algunos otros países usan libras y onzas en el día a día, desde 1959 la libra se define a partir del kilo: <strong>una libra son exactamente 0,45359237 kilos</strong>. O sea, que hasta la libra depende del kilo. Puedes ver la equivalencia con ejemplos en la tabla de <a href="/es/kilos-a-libras/">kilos a libras</a>.</p>

            <h2>Y en España</h2>
            <p>España adoptó oficialmente el sistema métrico con la Ley de Pesas y Medidas de 1849, aunque las arrobas, las libras y las onzas se siguieron usando en mercados y pueblos durante muchas décadas. Todavía hoy hay quien habla de «arrobas» de aceite o de uva.</p>
            <p>¿Quieres saber cuánto pesan las cosas en kilos? Mira <a href="/es/pesos-de-referencia/">cosas que pesan 1 kilo, 1 gramo o 1 tonelada</a> o <a href="/es/">pon a prueba tu ojo en el juego</a>.</p>`,
        },
        en: {
            url: '/en/guides/history-of-the-kilogram/', crumb: 'History of the kilogram',
            title: 'The History of the Kilogram: From a Metal Cylinder to the Planck Constant · Guess the Mass',
            h1: 'The history of the kilogram',
            desc: 'How the kilogram was born in the French Revolution, why for 130 years it was a metal cylinder kept near Paris, and how it has been defined since 2019.',
            body: `
            <p>Behind the humble kilogram there are more than 200 years of history: a revolution, a metal cylinder kept under three glass bell jars, and one of the most precise physics experiments ever made.</p>

            <h2>Before the kilogram: chaos</h2>
            <p>Until the end of the 18th century, every country, and sometimes every city, had its own units. A “pound” in one place was not the same as a pound somewhere else. Trade was a mess, and cheating on weight was easy.</p>

            <h2>1795: a kilogram of water</h2>
            <p>During the French Revolution, France set out to create a system of measurement “for all times, for all peoples”: the metric system. The gram was defined as the mass of one cubic centimeter of water at the temperature of melting ice, and the kilogram as a thousand grams, which is roughly <strong>one liter of water</strong>. That's why, to this day, a liter of water weighs almost exactly one kilogram.</p>
            <p>The problem is that weighing water precisely is hard, so in 1799 a platinum cylinder was made to weigh exactly that: the “Kilogram of the Archives”.</p>

            <h2>1889: Le Grand K</h2>
            <p>In 1875, seventeen countries signed the Metre Convention in Paris. In 1889 a new standard was adopted: a cylinder of platinum-iridium alloy about 39 millimeters tall and wide, known as the <strong>International Prototype of the Kilogram</strong>, or “Le Grand K”. It was kept at the International Bureau of Weights and Measures in Sèvres, near Paris, under three glass bell jars inside a safe.</p>
            <p>For 130 years, <strong>a kilogram was, by definition, the mass of that cylinder</strong>. Copies were made for different countries and, every few decades, they were brought back to France to be compared with the original.</p>

            <h2>The kilogram that “lost weight”</h2>
            <p>Those comparisons revealed a problem: Le Grand K and its copies no longer weighed exactly the same. The differences reached about 50 micrograms, roughly the weight of a small grain of sand. It sounds like nothing, but for science it was serious: if the standard changes, how much is a kilogram really? And since the kilogram was the cylinder by definition, there was no way to tell which one had changed.</p>

            <h2>2019: physics defines the kilogram</h2>
            <p>The solution was to stop depending on an object. In November 2018, the countries of the Metre Convention voted for a new definition, which came into force on <strong>May 20, 2019</strong>. Since then, the kilogram has been defined using the <strong>Planck constant</strong>, a fundamental number of quantum physics that was given an exact, fixed value.</p>
            <p>To measure mass with this definition, scientists use instruments such as the <strong>Kibble balance</strong>, which compares the weight of an object with an electromagnetic force measured with extreme precision. Any well-equipped lab in the world can now reproduce the kilogram without traveling to Paris. Le Grand K is still kept in Sèvres, but it is now just a museum piece.</p>

            <h2>And the pound?</h2>
            <p>The United States uses pounds and ounces in everyday life, but since 1959 the pound has been defined from the kilogram: <strong>one pound is exactly 0.45359237 kilograms</strong>. So even the pound depends on the kilogram. See the conversion with real-life examples in our <a href="/en/kg-to-lbs/">kg to lbs chart</a>.</p>

            <h2>Short ton, long ton, tonne</h2>
            <p>The word “ton” is confusing too. In the US a <strong>short ton</strong> is 2,000 pounds (907 kg). In the UK a <strong>long ton</strong> was 2,240 pounds (1,016 kg). And the metric <strong>tonne</strong> is 1,000 kilograms (about 2,205 pounds). In the game, “ton” means the US short ton.</p>
            <p>Want to picture these weights? See <a href="/en/weight-examples/">things that weigh 1 pound, 1 kilogram or 1 ton</a>, or <a href="/en/">test your eye in the game</a>.</p>`,
        },
    },
];
