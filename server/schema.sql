-- Guess the Mass: tablas de puntuaciones, cuentas y salas (instalación nueva).
-- Si ya tenías la tabla gtm_scores, usa en su lugar actualizar-v2.sql.
-- Pégalo en phpMyAdmin (pestaña «SQL») con la base de datos seleccionada y pulsa «Continuar».
CREATE TABLE IF NOT EXISTS gtm_scores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nick VARCHAR(16) NOT NULL,
  mode ENUM('classic','duel') NOT NULL,
  variant ENUM('normal','daily','challenge') NOT NULL DEFAULT 'normal',
  day DATE NULL,
  score SMALLINT UNSIGNED NOT NULL,
  xp SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  player_id INT UNSIGNED NULL,
  country CHAR(2) NOT NULL DEFAULT '',
  ip_hash CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_mode_score (mode, score),
  KEY idx_daily (variant, day, mode, score),
  KEY idx_ip (ip_hash, created_at),
  KEY idx_player (player_id),
  KEY idx_country (country, mode, score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tablas nuevas de cuentas y salas privadas (no tocan las puntuaciones que ya tienes).
CREATE TABLE IF NOT EXISTS gtm_players (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code_hash CHAR(64) NOT NULL,
  nick VARCHAR(16) NOT NULL,
  country CHAR(2) NOT NULL DEFAULT '',
  avatar VARCHAR(40) NOT NULL DEFAULT '0.0.0.0.0.0.0',
  xp INT UNSIGNED NOT NULL DEFAULT 0,
  ip_hash CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_code (code_hash),
  UNIQUE KEY uq_nick (nick),
  KEY idx_ip (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gtm_rooms (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code CHAR(4) NOT NULL,
  mode ENUM('classic','duel') NOT NULL,
  seed INT UNSIGNED NOT NULL,
  gen SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  state ENUM('lobby','playing','done') NOT NULL DEFAULT 'lobby',
  timer TINYINT UNSIGNED NOT NULL DEFAULT 0,
  ip_hash CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL,
  started_at DATETIME NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_code (code),
  KEY idx_updated (updated_at),
  KEY idx_ip (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gtm_room_players (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  room_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  nick VARCHAR(16) NOT NULL,
  avatar VARCHAR(40) NOT NULL DEFAULT '0.0.0.0.0.0.0',
  country CHAR(2) NOT NULL DEFAULT '',
  player_id INT UNSIGNED NULL,
  is_host TINYINT(1) NOT NULL DEFAULT 0,
  progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
  score SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  finished TINYINT(1) NOT NULL DEFAULT 0,
  joined_at DATETIME NOT NULL,
  last_seen DATETIME NOT NULL,
  UNIQUE KEY uq_token (token_hash),
  KEY idx_room (room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
