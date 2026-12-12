# Guess the Mass en redes sociales

Material en `dist/social/` (se rehace con `node tools/make-social.cjs`):

| Archivo | Para qué |
|---|---|
| `video-cuanto-pesa-1.mp4` | TikTok / Reels / Shorts: oso polar, smartphone y ballena azul |
| `video-cuanto-pesa-2.mp4` | TikTok / Reels / Shorts: Copa del Mundo, cocodrilo y corazón humano |
| `video-que-pesa-mas.mp4` | TikTok / Reels / Shorts: mosquito/hormiga, Estatua de la Libertad/avión, hipopótamo/F1 |
| `post-1-…`, `post-2-…`, `post-3-…` | Carruseles de Instagram (pregunta + respuesta) |
| `dist/crazygames-videos/video-portrait-1080x1620.mp4` | Reddit (partida en inglés) |
| `assets/icon-512.png` | Foto de perfil |

Los vídeos son partidas reales del juego: arriba sale la pregunta, se mueve la regla (o la balanza), se pesa y sale el resultado. No tienen sonido a propósito: al subirlos, añade una música de moda desde la propia app (TikTok e Instagram lo premian).

---

## 1. Crear las cuentas

Nombre de usuario en todas: **guessthemass** (si está cogido: `guessthemass.game` o `guessthemassgame`).
Foto de perfil: `icon-512.png`.

**Biografía** (máx. 160 caracteres; en TikTok, 80):

```
¿Cuánto pesa una jirafa? ¿Y una ballena azul? 🦒🐋 Juego gratis de adivinar pesos. Juega en guessthemass.com
```

TikTok: `Juego gratis de adivinar pesos 🦒🐋 guessthemass.com`

Enlace del perfil: `https://guessthemass.com`

---

## 2. Textos para cada vídeo

### video-cuanto-pesa-1.mp4

```
¿Cuánto pesa un oso polar? ¿Y una ballena azul? 🐻‍❄️🐋 Dilo antes de que lo pese 👇

Juega gratis en guessthemass.com (enlace en el perfil)

#quiz #trivia #animales #sabiasque #curiosidades #juegos #adivina #retos
```

### video-cuanto-pesa-2.mp4

```
La Copa del Mundo pesa más de lo que crees 🏆😳 ¿Y un corazón humano? ¿Cuántas acertaste?

Juega gratis en guessthemass.com (enlace en el perfil)

#quiz #trivia #curiosidades #sabiasque #futbol #mundial #juegos #retos
```

### video-que-pesa-mas.mp4

```
¿Qué pesa más: un mosquito o una hormiga? 🦟🐜 ¿Y un hipopótamo o un Fórmula 1? Dilo antes de que se mueva la balanza 👇

Juega gratis en guessthemass.com (enlace en el perfil)

#quepesamas #quiz #trivia #curiosidades #sabiasque #juegos #retos #formula1
```

**En los tres:** fija un comentario tuyo, por ejemplo *«Yo dije que la ballena pesaba 50 t 😅 ¿y tú?»*. Ayuda a que la gente comente.

---

## 3. Carruseles de Instagram

Sube cada pareja como **un solo post con 2 fotos** (primero la pregunta, luego la respuesta):

| Post | Fotos | Texto |
|---|---|---|
| 1 | `post-1-a-pregunta`, `post-1-b-respuesta` | `¿Cuánto pesa un oso polar? 🐻‍❄️ Piénsalo antes de deslizar 👉 Más en guessthemass.com (enlace en el perfil) #quiz #animales #curiosidades #sabiasque` |
| 2 | `post-2-a-pregunta`, `post-2-b-respuesta` | `¿Cuánto pesa la Copa del Mundo? 🏆 Dilo en comentarios y desliza para ver la respuesta 👉 #quiz #futbol #mundial #curiosidades` |
| 3 | `post-3-a-pregunta`, `post-3-b-respuesta` | `¿Cuánto pesa un avión de pasajeros? ✈️ Dilo en comentarios y desliza 👉 #quiz #aviones #curiosidades #sabiasque` |

---

## 4. Reddit (en inglés)

Reddit es muy estricto con la publicidad: cuenta propia con algo de historial, **un post por comunidad**, leer las normas de cada una antes y contestar a los comentarios. Sube el vídeo `video-portrait-1080x1620.mp4` o pon solo el enlace, según lo que permita cada comunidad.

**r/WebGames** (juegos de navegador)

```
Title: Guess the Mass – guess the weight of 300+ animals and things, from a mosquito to a blue whale

Link: https://guessthemass.com
```

**r/playmygame** y **r/IndieGaming**

```
Title: I made a free browser game where you guess how much things weigh

Body:
Hi! I made Guess the Mass, a small web game: you slide a ruler to guess the weight of animals, food and everyday things. There's also a "which is heavier?" mode with a balance scale, and a daily challenge with the same 10 items for everyone.

It works on mobile and desktop, no sign-up: https://guessthemass.com

I'd love feedback: was anything confusing? Which weight surprised you the most?
```

---

## 5. Calendario de las primeras 2 semanas

| Día | Qué |
|---|---|
| 1 | Crear cuentas. Subir `video-cuanto-pesa-1` a TikTok, Reels y Shorts |
| 2 | Carrusel 1 en Instagram |
| 3 | `video-que-pesa-mas` |
| 4 | Post en r/WebGames |
| 5 | `video-cuanto-pesa-2` |
| 6 | Carrusel 2 |
| 8 | Carrusel 3 |
| 9 | Post en r/playmygame |
| 12 | Repasar qué vídeo funcionó mejor y hacer más de ese tipo |

**Consejos:**
- Publica por la tarde-noche (19:00–22:00), que es cuando más gente mira.
- Contesta a todos los comentarios las primeras horas.
- El mismo vídeo se puede subir a TikTok, Instagram Reels y YouTube Shorts.
- Si un vídeo va bien, se pueden hacer muchos más con los más de 300 objetos del juego (cambiando la semilla en `tools/make-social.cjs`).
