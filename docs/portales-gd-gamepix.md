# GameDistribution y GamePix: archivos y textos para subir el juego

## Archivos

| Portal | Juego (zip) | Imágenes |
|---|---|---|
| GameDistribution | `dist/guess-the-mass-gamedistribution.zip` | `dist/crazygames-covers/cover-gd-512x384.jpg`, `cover-gd-512x512.jpg`, `cover-gd-200x120.jpg` (y si piden 1920×1080: `cover-landscape-1920x1080.jpg`) |
| GamePix | `dist/guess-the-mass-gamepix.zip` | `dist/crazygames-covers/cover-gamepix-1360x850.jpg` (portada) y `cover-gamepix-icon-256x256.jpg` (icono) |

Capturas del juego (si las piden): `dist/itch-screenshots/`.

Para regenerarlos:

```
node tools/build-crazygames.mjs --gd --gd-id=EL_GAME_ID
node tools/build-crazygames.mjs --gpx
node tools/make-crazygames-images.cjs
```

## Datos del juego (los dos portales)

- **Nombre:** Guess the Mass
- **Categoría:** Puzzle / Quiz (si existe «Educational» o «Trivia», también vale)
- **Etiquetas:** weight, guessing, quiz, trivia, estimation, animals, educational, casual, brain, family
- **Público:** todas las edades. Sin violencia ni sangre.
- **Controles:** ratón o pantalla táctil (también teclado).
- **Orientación:** funciona en horizontal y en vertical; móvil y ordenador.
- **Idiomas:** inglés y español.

## Descripción (en inglés, que es lo que piden)

Guess the Mass is a fast, addictive weight-guessing game. How heavy is a pineapple, a fridge, a horse or a blue whale? In "How heavy?" mode, drag the ruler to estimate the weight of everyday objects, animals and vehicles and score up to 1,000 points per round. In "Which is heavier?" mode, tip the balance and guess how many times heavier one thing is than the other. Over 300 objects, combos, levels and avatar items to unlock.

## Cómo se juega (instrucciones)

**Desktop:** Click a mode. Drag the ruler left or right (or use the arrow keys) to set your guess, then press "Weigh it!". In "Which is heavier?", drag the slider to tip the balance towards the heavier object; the more you tip it, the bigger the difference.

**Mobile:** Tap a mode. Swipe the ruler to set your guess and tap "Weigh it!". In "Which is heavier?", slide to tip the balance.

The closer you are to the real weight, the more points you get: up to 1,000 per round, 10 rounds per game.

## Descripción corta (si piden una de una frase)

Guess the weight of everyday things, animals and vehicles: from an ant to a blue whale.
