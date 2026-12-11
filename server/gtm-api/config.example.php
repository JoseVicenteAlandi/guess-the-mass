<?php
// 1) Cambia el nombre de este archivo a config.php
// 2) Rellena los cuatro datos de la base de datos (los ves en hPanel → Bases de datos)
// 3) Cambia «salt» por cualquier frase larga inventada
return [
    'db_host' => 'localhost',
    'db_name' => 'u000000000_gtm',   // nombre de la base de datos
    'db_user' => 'u000000000_gtm',   // usuario de la base de datos
    'db_pass' => 'PON_AQUI_LA_CONTRASEÑA',

    // Webs que pueden usar la API (no hace falta tocarlo)
    'allowed_origins' => [
        'https://josevicentealandi.github.io',
        'https://guessthemass.com',
        'https://www.guessthemass.com',
    ],

    // Frase secreta para anonimizar las IP (escribe cualquier cosa larga)
    'salt' => 'cambia-esto-por-una-frase-larga-y-rara',
];
