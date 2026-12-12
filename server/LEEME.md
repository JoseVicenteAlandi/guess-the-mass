# Servidor de Guess the Mass (clasificaciones)

El juego sigue en GitHub Pages. Esta carpeta es solo la API que guarda las
puntuaciones, para subirla al hosting de Hostinger sin tocar WordPress.

## Pasos

1. **Copia de seguridad**: en WordPress → UpdraftPlus → «Hacer copia ahora».
2. **Base de datos**: hPanel → Bases de datos → Bases de datos MySQL → crea una
   nueva (nombre `gtm`, usuario `gtm`, contraseña segura). Apunta los tres
   datos completos que te muestra (llevan delante algo como `u123456789_`).
3. **Tablas**: hPanel → phpMyAdmin → entra en esa base de datos → pestaña
   «SQL» → pega el contenido de `schema.sql` → «Continuar».
4. **Subir la API**: descarga `gtm-api.zip`. hPanel → Administrador de
   archivos → `public_html` → sube el zip → clic derecho → «Extraer». Debe
   quedar la carpeta `public_html/gtm-api/`.
5. **Configurar**: dentro de `gtm-api`, cambia el nombre de
   `config.example.php` a `config.php`, ábrelo y rellena `db_name`, `db_user`,
   `db_pass` y una frase cualquiera en `salt`. Guarda.
6. **Comprobar**: abre `https://zonadepicada.es/gtm-api/?action=ping`.
   Si sale `{"ok":true,...}` está funcionando.

## Actualizar a la versión 2 (cuentas, avatar, países y salas)

Si ya tenías la API funcionando:

1. phpMyAdmin → tu base de datos → pestaña «SQL» → pega **una sola vez** el
   contenido de `actualizar-v2.sql` → «Continuar».
2. Administrador de archivos → `public_html/gtm-api/` → sube y reemplaza
   `index.php` e `items.php` (no toques `config.php`).
3. Comprueba `https://zonadepicada.es/gtm-api/?action=ping`.

## Qué hace

- `?action=ping` → comprueba que la API y la base de datos responden.
- `?action=top&mode=classic|duel&scope=all|daily` → los 20 mejores.
- `POST ?action=submit` → guarda una partida. La puntuación se recalcula en el
  servidor a partir de las respuestas, así que no se puede inventar.
- `?action=top&...&country=ES` → ranking de un país.
- `?action=dailystats` → datos de las gráficas del reto del día.
- `POST ?action=register|login|profile` → cuentas sin contraseña (código de
  cuenta; en la base de datos solo se guarda su huella cifrada).
- `POST ?action=room_create|room_join|room_start|room_progress|room_finish|room_again|room_leave`
  y `?action=room_state` → salas privadas. Se borran solas tras 24 h sin uso.

`items.php` tiene los pesos reales en el mismo orden que `ITEMS` en
`index.html`. Si cambias los objetos del juego hay que regenerarlo.
