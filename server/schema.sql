-- Guess the Mass: tabla de puntuaciones.
-- Pégalo en phpMyAdmin (pestaña «SQL») con la base de datos seleccionada y pulsa «Continuar».
CREATE TABLE IF NOT EXISTS gtm_scores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nick VARCHAR(16) NOT NULL,
  mode ENUM('classic','duel') NOT NULL,
  variant ENUM('normal','daily','challenge') NOT NULL DEFAULT 'normal',
  day DATE NULL,
  score SMALLINT UNSIGNED NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_mode_score (mode, score),
  KEY idx_daily (variant, day, mode, score),
  KEY idx_ip (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
