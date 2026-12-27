-- Guess the Mass: actualización 3 (tiempo por ronda en las salas).
-- Pégalo UNA vez en phpMyAdmin (pestaña «SQL») con la base de datos seleccionada y pulsa «Continuar».
ALTER TABLE gtm_rooms ADD COLUMN timer TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER state;
