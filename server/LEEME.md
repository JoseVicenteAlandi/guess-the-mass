# Servidor de Guess the Mass (clasificaciones)

El juego sigue en GitHub Pages. Esta carpeta es solo la API que guarda las
puntuaciones, para subirla al hosting de Hostinger sin tocar WordPress.

## Pasos

1. **Copia de seguridad**: en WordPress → UpdraftPlus → «Hacer copia ahora».
2. **Base de datos**: hPanel → Bases de datos → Bases de datos MySQL → crea una
   nueva (nombre `gtm`, usuario `gtm`, contraseña segura). Apunta los tres
   datos completos que te muestra (llevan delante algo como `u123456789_`).
3. **Tabla**: hPanel → phpMyAdmin → entra en esa base de datos → pestaña
   «SQL» → pega el contenido de `schema.sql` → «Continuar».
4. **Subir la API**: descarga `gtm-api.zip`. hPanel → Administrador de
   archivos → `public_html` → sube el zip → clic derecho → «Extraer». Debe
   quedar la carpeta `public_html/gtm-api/`.
5. **Configurar**: dentro de `gtm-api`, cambia el nombre de
   `config.example.php` a `config.php`, ábrelo y rellena `db_name`, `db_user`,
   `db_pass` y una frase cualquiera en `salt`. Guarda.
6. **Comprobar**: abre `https://zonadepicada.es/gtm-api/?action=ping`.
   Si sale `{"ok":true,...}` está funcionando.

## Qué hace

- `?action=ping` → comprueba que la API y la base de datos responden.
- `?action=top&mode=classic|duel&scope=all|daily` → los 20 mejores.
- `POST ?action=submit` → guarda una partida. La puntuación se recalcula en el
  servidor a partir de las respuestas, así que no se puede inventar.

`items.php` tiene los pesos reales en el mismo orden que `ITEMS` en
`index.html`. Si cambias los objetos del juego hay que regenerarlo.
