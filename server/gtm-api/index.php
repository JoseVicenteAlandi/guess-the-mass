<?php
/**
 * API de Guess the Mass: puntuaciones, cuentas sin contraseña y salas privadas.
 *
 * Puntuaciones
 *   GET  ?action=ping
 *   GET  ?action=stats       (personas y partidas de hoy)
 *   GET  ?action=top&mode=classic|duel&scope=all|daily[&day=YYYY-MM-DD][&country=ES]
 *   GET  ?action=dailystats&mode=classic|duel&day=YYYY-MM-DD
 *   POST ?action=submit      (JSON: mode, variant, day, nick, country, answers, code) — code: cuenta (opcional)
 *   POST ?action=claim       (JSON: id, token, nick | code) — pone nombre a una partida enviada sin él
 *
 * Cuentas (sin contraseña: quien tiene el código de cuenta entra)
 *   POST ?action=register    (JSON: nick, country, avatar, xp)  → code, player
 *   POST ?action=login       (JSON: code)                       → player
 *   POST ?action=profile     (JSON: code, nick, country, avatar) → player
 *
 * Salas privadas (todos juegan los mismos objetos; el juego pregunta el estado cada poco)
 *   POST ?action=room_create (JSON: mode, nick, avatar, country, code) → room, token
 *   POST ?action=room_join   (JSON: room, nick, avatar, country, code) → token
 *   GET  ?action=room_state&room=ABCD&token=…
 *   POST ?action=room_start  (JSON: room, token)        — solo el anfitrión
 *   POST ?action=room_timer  (JSON: room, token, seconds) — tiempo por ronda (0 = sin límite), solo el anfitrión
 *   POST ?action=room_progress (JSON: room, token, round, score)
 *   POST ?action=room_finish (JSON: room, token, answers, code)
 *   POST ?action=room_again  (JSON: room, token, mode)  — revancha, solo el anfitrión
 *   POST ?action=room_leave  (JSON: room, token)
 *
 * El servidor NO se fía de la puntuación que manda el juego: la recalcula
 * a partir de las respuestas y de los pesos reales (items.php).
 */

declare(strict_types=1);

const ROUNDS = 10;
const TOP_LIMIT = 20;
const MAX_SUBMITS_PER_HOUR = 60;
const MAX_ACCOUNTS_PER_HOUR = 10;
const GREAT = 850;          // a partir de aquí suma combo (igual que en el juego)
const ROOM_MAX = 8;         // jugadores por sala
const ROOM_GONE = 20;       // segundos sin preguntar el estado = se ha ido (en la sala de espera)

date_default_timezone_set('Europe/Madrid');

$config = require __DIR__ . '/config.php';
$items = require __DIR__ . '/items.php';

// ---------- Cabeceras y CORS ----------
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && in_array($origin, $config['allowed_origins'], true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function reply(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $msg, int $status = 400, string $code = ''): void
{
    reply(['ok' => false, 'error' => $msg] + ($code !== '' ? ['code' => $code] : []), $status);
}

function db(array $config): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;
    try {
        $dsn = $config['dsn'] ?? sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $config['db_host'], $config['db_name']);
        $pdo = new PDO($dsn, $config['db_user'] ?? null, $config['db_pass'] ?? null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (Throwable $e) {
        fail('No se puede conectar con la base de datos', 500);
    }
    return $pdo;
}

function body(): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('Usa POST', 405);
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 8000) fail('Petición demasiado grande');
    $in = json_decode($raw, true);
    if (!is_array($in)) fail('JSON no válido');
    return $in;
}

function ip_hash(array $config): string
{
    return hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . $config['salt']);
}

function now(): string
{
    return date('Y-m-d H:i:s');
}

// ---------- Puntuación (idéntica a la del juego) ----------
function classic_points(float $guess, float $real): int
{
    $err = abs(log10($guess / $real));
    if ($err <= log10(1.02)) return 1000;
    return (int) max(0, round(1000 * pow(max(0, 1 - $err), 1.6)));
}

function duel_points(float $ga, float $gb, float $t): int
{
    $heavyRight = $gb > $ga;
    if (($t > 0) !== $heavyRight) return 0;
    $ratio = max($ga, $gb) / min($ga, $gb);
    $d = abs($t * $t * 3 - log10($ratio));
    if ($d <= log10(1.05)) return 1000;
    return 500 + (int) round(500 * pow(max(0, 1 - $d), 1.6));
}

/** Devuelve [puntos, xp] de una partida a partir de sus respuestas. */
function score_answers(string $mode, $answers, array $items): array
{
    if (!is_array($answers) || count($answers) !== ROUNDS) fail('Respuestas no válidas');
    $n = count($items);
    $used = [];
    $total = 0; $xp = 0; $combo = 0;
    foreach ($answers as $a) {
        if (!is_array($a)) fail('Respuestas no válidas');
        if ($mode === 'classic') {
            $i = $a['i'] ?? null;
            $g = $a['g'] ?? null;
            if (!is_int($i) || $i < 0 || $i >= $n || isset($used[$i])) fail('Objeto no válido');
            if (!empty($a['x'])) { $used[$i] = true; $pts = 0; goto counted; }   // se acabó el tiempo sin responder
            if (!is_numeric($g) || !is_finite((float) $g) || $g < 0.001 || $g > 5e8) fail('Peso no válido');
            $used[$i] = true;
            $pts = classic_points((float) $g, (float) $items[$i]);
        } else {
            $ia = $a['a'] ?? null;
            $ib = $a['b'] ?? null;
            $t = $a['t'] ?? null;
            foreach ([$ia, $ib] as $i) {
                if (!is_int($i) || $i < 0 || $i >= $n || isset($used[$i])) fail('Objeto no válido');
                $used[$i] = true;
            }
            if (!empty($a['x'])) { $pts = 0; goto counted; }   // se acabó el tiempo sin responder
            if (!is_numeric($t) || $t < -1 || $t > 1 || (float) $t == 0.0) fail('Respuesta no válida');
            if ((float) $items[$ia] === (float) $items[$ib]) fail('Pareja no válida');
            $pts = duel_points((float) $items[$ia], (float) $items[$ib], (float) $t);
        }
        counted:
        $total += $pts;
        $combo = $pts >= GREAT ? $combo + 1 : 0;
        $xp += (int) round($pts / 10) + ($combo >= 2 ? $combo * 10 : 0);
    }
    return [$total, $xp];
}

// ---------- Datos de los jugadores ----------
function clean_nick($nick, bool $allowEmpty = false): string
{
    if ($nick === null) $nick = '';
    if (!is_string($nick)) fail('Apodo no válido');
    $nick = trim(preg_replace('/\s+/u', ' ', $nick));
    if ($nick === '' && $allowEmpty) return '';
    if (!preg_match('/^[\p{L}\p{N} _.\-]{2,16}$/u', $nick)) fail('El apodo debe tener de 2 a 16 letras o números', 400, 'nick_invalid');
    return $nick;
}

function clean_country($c): string
{
    return is_string($c) && preg_match('/^[A-Z]{2}$/', $c) ? $c : '';
}

function clean_avatar($a): string
{
    return is_string($a) && preg_match('/^\d{1,2}(\.\d{1,2}){6}$/', $a) ? $a : '0.0.0.0.0.0.0';
}

function claim_token(int $id, array $config): string
{
    return substr(hash_hmac('sha256', 'claim|' . $id, $config['salt']), 0, 32);
}

function code_hash(string $code, array $config): string
{
    return hash_hmac('sha256', 'acct|' . strtoupper(str_replace(['-', ' '], '', $code)), $config['salt']);
}

function new_code(int $len, string $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'): string
{
    $s = '';
    for ($i = 0; $i < $len; $i++) $s .= $alphabet[random_int(0, strlen($alphabet) - 1)];
    return $s;
}

/** La cuenta de este código, o null si no hay código o no existe. */
function player_by_code($code, array $config): ?array
{
    if (!is_string($code) || !preg_match('/^[A-Z0-9-]{16,19}$/', strtoupper($code))) return null;
    $st = db($config)->prepare('SELECT * FROM gtm_players WHERE code_hash = ?');
    $st->execute([code_hash($code, $config)]);
    $p = $st->fetch();
    return $p ?: null;
}

function public_player(array $p): array
{
    return ['nick' => $p['nick'], 'country' => $p['country'], 'avatar' => $p['avatar'], 'xp' => (int) $p['xp']];
}

function nick_taken(string $nick, int $exceptId, array $config): bool
{
    $st = db($config)->prepare('SELECT id FROM gtm_players WHERE nick = ? AND id <> ?');
    $st->execute([$nick, $exceptId]);
    return (bool) $st->fetch();
}

// ---------- Acciones ----------
$action = $_GET['action'] ?? '';

if ($action === 'ping') {
    db($config)->query('SELECT 1');
    reply(['ok' => true, 'time' => date('c')]);
}

if ($action === 'stats') {
    $pdo = db($config);
    $st = $pdo->prepare('SELECT COUNT(DISTINCT ip_hash) AS players, COUNT(*) AS games FROM gtm_scores WHERE created_at >= ?');
    $st->execute([date('Y-m-d 00:00:00')]);
    $r = $st->fetch();
    reply(['ok' => true, 'today_players' => (int) $r['players'], 'today_games' => (int) $r['games']]);
}

if ($action === 'top') {
    $mode = ($_GET['mode'] ?? 'classic') === 'duel' ? 'duel' : 'classic';
    $scope = ($_GET['scope'] ?? 'all') === 'daily' ? 'daily' : 'all';
    $country = clean_country($_GET['country'] ?? '');
    $pdo = db($config);
    $where = 's.mode = ?';
    $args = [$mode];
    if ($scope === 'daily') {
        $day = $_GET['day'] ?? date('Y-m-d');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $day)) fail('Fecha no válida');
        $where .= " AND s.variant = 'daily' AND s.day = ?";
        $args[] = $day;
    } else {
        // El ranking global solo cuenta partidas normales: el reto diario y los retos entre amigos
        // repiten siempre los mismos objetos y se podrían jugar una y otra vez hasta sacar 10.000
        $where .= " AND s.variant = 'normal'";
    }
    if ($country !== '') {
        $where .= ' AND COALESCE(p.country, s.country) = ?';
        $args[] = $country;
    }
    // Una fila por jugador: las cuentas por su id; las partidas antiguas sin cuenta, por apodo
    $st = $pdo->prepare("SELECT MAX(COALESCE(p.nick, s.nick)) AS nick, MAX(s.score) AS score, MAX(p.avatar) AS avatar,
            MAX(COALESCE(p.country, s.country)) AS country
        FROM gtm_scores s LEFT JOIN gtm_players p ON p.id = s.player_id
        WHERE $where AND (s.player_id IS NOT NULL OR s.nick <> '')
        GROUP BY IF(s.player_id IS NULL, CONCAT('n:', s.nick), CONCAT('p:', s.player_id))
        ORDER BY score DESC, MIN(s.id) ASC LIMIT " . TOP_LIMIT);
    $st->execute($args);
    $cnt = $pdo->prepare("SELECT COUNT(*) FROM gtm_scores s LEFT JOIN gtm_players p ON p.id = s.player_id WHERE $where");
    $cnt->execute($args);
    $rows = array_map(fn($r) => ['nick' => $r['nick'], 'score' => (int) $r['score'], 'avatar' => $r['avatar'] ?? '', 'country' => $r['country'] ?? ''], $st->fetchAll());
    reply(['ok' => true, 'mode' => $mode, 'scope' => $scope, 'country' => $country, 'games' => (int) $cnt->fetchColumn(), 'top' => $rows]);
}

if ($action === 'submit') {
    $in = body();
    $mode = ($in['mode'] ?? '') === 'duel' ? 'duel' : 'classic';
    $variant = in_array($in['variant'] ?? '', ['normal', 'daily', 'challenge'], true) ? $in['variant'] : 'normal';
    [$score, $xp] = score_answers($mode, $in['answers'] ?? null, $items);
    $player = player_by_code($in['code'] ?? null, $config);
    $nick = $player ? $player['nick'] : clean_nick($in['nick'] ?? '', true);
    $country = $player ? $player['country'] : clean_country($in['country'] ?? '');

    // El reto del día se guarda con la fecha del jugador (admite ±1 día por las zonas horarias)
    $day = null;
    if ($variant === 'daily') {
        $day = $in['day'] ?? '';
        $ok = false;
        foreach (['-1 day', 'today', '+1 day'] as $off) {
            if ($day === date('Y-m-d', strtotime($off))) $ok = true;
        }
        if (!$ok) fail('Fecha del reto no válida');
    }

    $pdo = db($config);
    $ipHash = ip_hash($config);
    $since = date('Y-m-d H:i:s', time() - 3600);
    $q = $pdo->prepare('SELECT COUNT(*) FROM gtm_scores WHERE ip_hash = ? AND created_at > ?');
    $q->execute([$ipHash, $since]);
    if ((int) $q->fetchColumn() >= MAX_SUBMITS_PER_HOUR) fail('Demasiadas partidas seguidas. Prueba dentro de un rato.', 429);

    // Solo cuenta el primer reto del día de cada jugador; si lo repite, la partida se guarda como no clasificada
    $dailyRepeat = false;
    if ($variant === 'daily') {
        $q = $player
            ? $pdo->prepare("SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND variant = 'daily' AND day = ? AND player_id = ?")
            : $pdo->prepare("SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND variant = 'daily' AND day = ? AND ip_hash = ?");
        $q->execute([$mode, $day, $player ? (int) $player['id'] : $ipHash]);
        if ((int) $q->fetchColumn() > 0) { $dailyRepeat = true; $variant = 'challenge'; }
    }
    $saveDay = $dailyRepeat ? null : $day;

    $ins = $pdo->prepare('INSERT INTO gtm_scores (nick, mode, variant, day, score, xp, player_id, country, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $ins->execute([$nick, $mode, $variant, $saveDay, $score, min($xp, 65535), $player ? (int) $player['id'] : null, $country, $ipHash, now()]);
    $id = (int) $pdo->lastInsertId();
    if ($player) {
        $pdo->prepare('UPDATE gtm_players SET xp = xp + ?, updated_at = ? WHERE id = ?')->execute([$xp, now(), $player['id']]);
        $player['xp'] = (int) $player['xp'] + $xp;
    }

    // Posición entre todas las partidas normales de ese modo (y del día, si es el reto)
    $better = $pdo->prepare("SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND variant = 'normal' AND score > ?");
    $better->execute([$mode, $score]);
    $total = $pdo->prepare("SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND variant = 'normal'");
    $total->execute([$mode]);
    $rank = (int) $better->fetchColumn() + 1;
    $games = (int) $total->fetchColumn();

    $out = ['ok' => true, 'id' => $id, 'token' => claim_token($id, $config), 'score' => $score, 'xp' => $xp, 'rank' => $rank, 'games' => $games,
        'top_percent' => max(1, (int) ceil($rank / max(1, $games) * 100))];
    if ($player) $out['player'] = public_player($player);
    $out['ranked'] = $variant === 'normal';
    if ($dailyRepeat) $out['daily_repeat'] = true;

    if ($variant === 'daily') {
        $b = $pdo->prepare("SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND variant = 'daily' AND day = ? AND score > ?");
        $b->execute([$mode, $day, $score]);
        $c = $pdo->prepare("SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND variant = 'daily' AND day = ?");
        $c->execute([$mode, $day]);
        $out['daily_rank'] = (int) $b->fetchColumn() + 1;
        $out['daily_games'] = (int) $c->fetchColumn();
    }
    reply($out);
}

if ($action === 'claim') {
    $in = body();
    $id = $in['id'] ?? null;
    $token = $in['token'] ?? '';
    if (!is_int($id) || !is_string($token) || !hash_equals(claim_token($id, $config), $token)) fail('Partida no válida', 403);
    $pdo = db($config);
    $player = player_by_code($in['code'] ?? null, $config);
    if ($player) {
        // La partida pasa a la cuenta (y suma su experiencia, solo la primera vez)
        $up = $pdo->prepare('UPDATE gtm_scores SET nick = ?, player_id = ?, country = ? WHERE id = ? AND player_id IS NULL');
        $up->execute([$player['nick'], $player['id'], $player['country'], $id]);
        if ($up->rowCount()) {
            $pdo->prepare('UPDATE gtm_players p JOIN gtm_scores s ON s.id = ? SET p.xp = p.xp + s.xp WHERE p.id = ?')->execute([$id, $player['id']]);
        }
    } else {
        $nick = clean_nick($in['nick'] ?? '');
        $up = $pdo->prepare("UPDATE gtm_scores SET nick = ? WHERE id = ? AND nick = '' AND player_id IS NULL");
        $up->execute([$nick, $id]);
    }
    reply(['ok' => true]);
}

// Estadísticas del reto del día: reparto de puntos de ese día y media de los últimos 30 días
if ($action === 'dailystats') {
    $mode = ($_GET['mode'] ?? 'classic') === 'duel' ? 'duel' : 'classic';
    $day = $_GET['day'] ?? date('Y-m-d');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $day)) fail('Fecha no válida');
    $pdo = db($config);
    // 20 tramos de 500 puntos (0-499, 500-999 ... 9500-10000)
    $st = $pdo->prepare("SELECT LEAST(19, FLOOR(score / 500)) AS b, COUNT(*) AS n, SUM(score) AS s
        FROM gtm_scores WHERE mode = ? AND variant = 'daily' AND day = ? GROUP BY b");
    $st->execute([$mode, $day]);
    $buckets = array_fill(0, 20, 0);
    $n = 0; $sum = 0;
    foreach ($st->fetchAll() as $r) {
        $buckets[(int) $r['b']] = (int) $r['n'];
        $n += (int) $r['n'];
        $sum += (int) $r['s'];
    }
    $from = date('Y-m-d', strtotime($day . ' -29 days'));
    $st = $pdo->prepare("SELECT day, ROUND(AVG(score)) AS avg, COUNT(*) AS n FROM gtm_scores
        WHERE mode = ? AND variant = 'daily' AND day BETWEEN ? AND ? GROUP BY day ORDER BY day");
    $st->execute([$mode, $from, $day]);
    $days = array_map(fn($r) => ['day' => $r['day'], 'avg' => (int) $r['avg'], 'n' => (int) $r['n']], $st->fetchAll());
    reply(['ok' => true, 'mode' => $mode, 'day' => $day, 'n' => $n, 'avg' => $n ? (int) round($sum / $n) : 0,
        'buckets' => $buckets, 'days' => $days]);
}

// ================= Cuentas =================
if ($action === 'register') {
    $in = body();
    $nick = clean_nick($in['nick'] ?? '');
    $country = clean_country($in['country'] ?? '');
    $avatar = clean_avatar($in['avatar'] ?? '');
    $xp = max(0, min(10000000, (int) ($in['xp'] ?? 0)));  // la experiencia que ya tenía en este dispositivo
    $pdo = db($config);
    $ipHash = ip_hash($config);
    $q = $pdo->prepare('SELECT COUNT(*) FROM gtm_players WHERE ip_hash = ? AND created_at > ?');
    $q->execute([$ipHash, date('Y-m-d H:i:s', time() - 3600)]);
    if ((int) $q->fetchColumn() >= MAX_ACCOUNTS_PER_HOUR) fail('Demasiadas cuentas nuevas. Prueba dentro de un rato.', 429);
    if (nick_taken($nick, 0, $config)) fail('Ese apodo ya lo tiene otra persona', 409, 'nick_taken');
    $code = '';
    for ($try = 0; $try < 5 && $code === ''; $try++) {
        $c = implode('-', str_split(new_code(16), 4));
        try {
            $ins = $pdo->prepare('INSERT INTO gtm_players (code_hash, nick, country, avatar, xp, ip_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
            $ins->execute([code_hash($c, $config), $nick, $country, $avatar, $xp, $ipHash, now(), now()]);
            $code = $c;
        } catch (PDOException $e) {
            if (nick_taken($nick, 0, $config)) fail('Ese apodo ya lo tiene otra persona', 409, 'nick_taken');
        }
    }
    if ($code === '') fail('No se ha podido crear la cuenta', 500);
    $id = (int) $pdo->lastInsertId();
    // Las partidas que ya tenía con ese apodo (sin cuenta) pasan a ser suyas
    $pdo->prepare("UPDATE gtm_scores SET player_id = ?, country = IF(country = '', ?, country) WHERE player_id IS NULL AND nick = ?")->execute([$id, $country, $nick]);
    reply(['ok' => true, 'code' => $code, 'player' => ['nick' => $nick, 'country' => $country, 'avatar' => $avatar, 'xp' => $xp]]);
}

if ($action === 'login') {
    $in = body();
    $p = player_by_code($in['code'] ?? null, $config);
    if (!$p) {
        usleep(300000);  // frena a quien pruebe códigos a ciegas
        fail('Ese código de cuenta no existe', 404, 'bad_code');
    }
    reply(['ok' => true, 'player' => public_player($p)]);
}

if ($action === 'profile') {
    $in = body();
    $p = player_by_code($in['code'] ?? null, $config);
    if (!$p) fail('Ese código de cuenta no existe', 404, 'bad_code');
    $nick = isset($in['nick']) ? clean_nick($in['nick']) : $p['nick'];
    if ($nick !== $p['nick'] && nick_taken($nick, (int) $p['id'], $config)) fail('Ese apodo ya lo tiene otra persona', 409, 'nick_taken');
    $country = isset($in['country']) ? clean_country($in['country']) : $p['country'];
    $avatar = isset($in['avatar']) ? clean_avatar($in['avatar']) : $p['avatar'];
    // Si en este dispositivo tiene más experiencia (partidas jugadas antes de tener cuenta), se queda con la mayor
    $xp = max((int) $p['xp'], min(10000000, (int) ($in['xp'] ?? 0)));
    $pdo = db($config);
    $pdo->prepare('UPDATE gtm_players SET nick = ?, country = ?, avatar = ?, xp = ?, updated_at = ? WHERE id = ?')
        ->execute([$nick, $country, $avatar, $xp, now(), $p['id']]);
    $pdo->prepare('UPDATE gtm_scores SET nick = ?, country = ? WHERE player_id = ?')->execute([$nick, $country, $p['id']]);
    reply(['ok' => true, 'player' => ['nick' => $nick, 'country' => $country, 'avatar' => $avatar, 'xp' => $xp]]);
}

// ================= Salas privadas =================
function room_by_code($code, array $config): array
{
    if (!is_string($code) || !preg_match('/^[A-Z]{4}$/', strtoupper($code))) fail('Código de sala no válido', 400, 'bad_room');
    $st = db($config)->prepare('SELECT * FROM gtm_rooms WHERE code = ?');
    $st->execute([strtoupper($code)]);
    $r = $st->fetch();
    if (!$r) fail('Esa sala no existe o ya se ha cerrado', 404, 'bad_room');
    return $r;
}

function room_member(array $room, $token, array $config): array
{
    if (!is_string($token) || strlen($token) < 20) fail('No estás en esta sala', 403, 'not_member');
    $st = db($config)->prepare('SELECT * FROM gtm_room_players WHERE room_id = ? AND token_hash = ?');
    $st->execute([$room['id'], hash('sha256', $token)]);
    $m = $st->fetch();
    if (!$m) fail('No estás en esta sala', 403, 'not_member');
    return $m;
}

/** Añade a alguien a la sala y devuelve su token secreto. */
function room_add(array $room, array $in, bool $host, array $config): string
{
    $pdo = db($config);
    $player = player_by_code($in['code'] ?? null, $config);
    $nick = $player ? $player['nick'] : clean_nick($in['nick'] ?? '');
    $avatar = $player ? $player['avatar'] : clean_avatar($in['avatar'] ?? '');
    $country = $player ? $player['country'] : clean_country($in['country'] ?? '');
    // Apodos repetidos dentro de la sala: «Ana», «Ana 2»…
    $st = $pdo->prepare('SELECT nick FROM gtm_room_players WHERE room_id = ?');
    $st->execute([$room['id']]);
    $taken = array_map('mb_strtolower', array_column($st->fetchAll(), 'nick'));
    $base = $nick;
    for ($i = 2; in_array(mb_strtolower($nick), $taken, true); $i++) $nick = mb_substr($base, 0, 13) . ' ' . $i;
    $token = bin2hex(random_bytes(16));
    $pdo->prepare('INSERT INTO gtm_room_players (room_id, token_hash, nick, avatar, country, player_id, is_host, joined_at, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$room['id'], hash('sha256', $token), $nick, $avatar, $country, $player ? $player['id'] : null, $host ? 1 : 0, now(), now()]);
    return $token;
}

function room_touch(array $room, array $config): void
{
    db($config)->prepare('UPDATE gtm_rooms SET updated_at = ? WHERE id = ?')->execute([now(), $room['id']]);
}

if ($action === 'room_create') {
    $in = body();
    $mode = ($in['mode'] ?? '') === 'duel' ? 'duel' : 'classic';
    $pdo = db($config);
    // Limpieza: salas sin actividad en un día
    $pdo->prepare('DELETE rp FROM gtm_room_players rp JOIN gtm_rooms r ON r.id = rp.room_id WHERE r.updated_at < ?')->execute([date('Y-m-d H:i:s', time() - 86400)]);
    $pdo->prepare('DELETE FROM gtm_rooms WHERE updated_at < ?')->execute([date('Y-m-d H:i:s', time() - 86400)]);
    $ipHash = ip_hash($config);
    $q = $pdo->prepare('SELECT COUNT(*) FROM gtm_rooms WHERE ip_hash = ? AND created_at > ?');
    $q->execute([$ipHash, date('Y-m-d H:i:s', time() - 3600)]);
    if ((int) $q->fetchColumn() >= 30) fail('Demasiadas salas nuevas. Prueba dentro de un rato.', 429);
    $code = '';
    for ($try = 0; $try < 10 && $code === ''; $try++) {
        $c = new_code(4, 'ABCDEFGHJKLMNPQRSTUVWXYZ');
        try {
            $pdo->prepare("INSERT INTO gtm_rooms (code, mode, seed, gen, state, ip_hash, created_at, updated_at) VALUES (?, ?, ?, 1, 'lobby', ?, ?, ?)")
                ->execute([$c, $mode, random_int(1, 4294967295), $ipHash, now(), now()]);
            $code = $c;
        } catch (PDOException $e) {
        }
    }
    if ($code === '') fail('No se ha podido crear la sala', 500);
    $room = room_by_code($code, $config);
    $token = room_add($room, $in, true, $config);
    reply(['ok' => true, 'room' => $code, 'token' => $token]);
}

if ($action === 'room_join') {
    $in = body();
    $room = room_by_code($in['room'] ?? '', $config);
    if ($room['state'] !== 'lobby') fail('La partida de esta sala ya ha empezado', 409, 'started');
    $pdo = db($config);
    // Quien no pregunta por la sala desde hace rato ya no cuenta
    $pdo->prepare('DELETE FROM gtm_room_players WHERE room_id = ? AND is_host = 0 AND last_seen < ?')->execute([$room['id'], date('Y-m-d H:i:s', time() - ROOM_GONE)]);
    $st = $pdo->prepare('SELECT COUNT(*) FROM gtm_room_players WHERE room_id = ?');
    $st->execute([$room['id']]);
    if ((int) $st->fetchColumn() >= ROOM_MAX) fail('La sala está llena', 409, 'full');
    $token = room_add($room, $in, false, $config);
    room_touch($room, $config);
    reply(['ok' => true, 'room' => $room['code'], 'token' => $token]);
}

if ($action === 'room_state') {
    $room = room_by_code($_GET['room'] ?? '', $config);
    $me = room_member($room, $_GET['token'] ?? '', $config);
    $pdo = db($config);
    $pdo->prepare('UPDATE gtm_room_players SET last_seen = ? WHERE id = ?')->execute([now(), $me['id']]);
    if ($room['state'] === 'lobby') {
        $pdo->prepare('DELETE FROM gtm_room_players WHERE room_id = ? AND is_host = 0 AND last_seen < ?')->execute([$room['id'], date('Y-m-d H:i:s', time() - ROOM_GONE)]);
    }
    $st = $pdo->prepare('SELECT id, nick, avatar, country, is_host, progress, score, finished, last_seen FROM gtm_room_players WHERE room_id = ? ORDER BY id');
    $st->execute([$room['id']]);
    $players = array_map(fn($p) => [
        'nick' => $p['nick'], 'avatar' => $p['avatar'], 'country' => $p['country'], 'host' => (bool) $p['is_host'],
        'progress' => (int) $p['progress'], 'score' => (int) $p['score'], 'finished' => (bool) $p['finished'],
        'away' => strtotime($p['last_seen']) < time() - ROOM_GONE, 'me' => (int) $p['id'] === (int) $me['id'],
    ], $st->fetchAll());
    $startsIn = $room['started_at'] ? max(0, strtotime($room['started_at']) - time()) : null;
    reply(['ok' => true, 'room' => $room['code'], 'mode' => $room['mode'], 'state' => $room['state'], 'gen' => (int) $room['gen'],
        'seed' => $room['state'] === 'lobby' ? null : (int) $room['seed'], 'starts_in' => $startsIn, 'players' => $players,
        'limit' => (int) ($room['timer'] ?? 0)]);
}

if ($action === 'room_start') {
    $in = body();
    $room = room_by_code($in['room'] ?? '', $config);
    $me = room_member($room, $in['token'] ?? '', $config);
    if (!$me['is_host']) fail('Solo quien ha creado la sala puede empezar', 403);
    if ($room['state'] !== 'lobby') reply(['ok' => true]);
    $pdo = db($config);
    $pdo->prepare('DELETE FROM gtm_room_players WHERE room_id = ? AND is_host = 0 AND last_seen < ?')->execute([$room['id'], date('Y-m-d H:i:s', time() - ROOM_GONE)]);
    // 3 segundos de cuenta atrás para que a todos les dé tiempo a enterarse
    $pdo->prepare("UPDATE gtm_rooms SET state = 'playing', started_at = ?, updated_at = ? WHERE id = ?")->execute([date('Y-m-d H:i:s', time() + 3), now(), $room['id']]);
    reply(['ok' => true]);
}

if ($action === 'room_timer') {
    $in = body();
    $room = room_by_code($in['room'] ?? '', $config);
    $me = room_member($room, $in['token'] ?? '', $config);
    if (!$me['is_host']) fail('Solo quien ha creado la sala puede cambiar el tiempo', 403);
    if ($room['state'] !== 'lobby') fail('La partida ya ha empezado', 409, 'started');
    $s = (int) ($in['seconds'] ?? 0);
    if (!in_array($s, [0, 10, 15, 20, 30], true)) fail('Tiempo no válido');
    try {
        db($config)->prepare('UPDATE gtm_rooms SET timer = ?, updated_at = ? WHERE id = ?')->execute([$s, now(), $room['id']]);
    } catch (PDOException $e) {
        fail('Falta actualizar la base de datos (server/actualizar-v3.sql)', 500, 'db_update');
    }
    reply(['ok' => true]);
}

if ($action === 'room_progress') {
    $in = body();
    $room = room_by_code($in['room'] ?? '', $config);
    $me = room_member($room, $in['token'] ?? '', $config);
    $round = (int) ($in['round'] ?? 0);
    $score = (int) ($in['score'] ?? 0);
    if ($round < 0 || $round > ROUNDS || $score < 0 || $score > $round * 1000) fail('Progreso no válido');
    if (!$me['finished']) {
        db($config)->prepare('UPDATE gtm_room_players SET progress = ?, score = ?, last_seen = ? WHERE id = ?')->execute([$round, $score, now(), $me['id']]);
    }
    reply(['ok' => true]);
}

if ($action === 'room_finish') {
    $in = body();
    $room = room_by_code($in['room'] ?? '', $config);
    $me = room_member($room, $in['token'] ?? '', $config);
    [$score, $xp] = score_answers($room['mode'], $in['answers'] ?? null, $items);
    $pdo = db($config);
    if (!$me['finished']) {
        $pdo->prepare('UPDATE gtm_room_players SET progress = ?, score = ?, finished = 1, last_seen = ? WHERE id = ?')->execute([ROUNDS, $score, now(), $me['id']]);
        // La experiencia de la partida también cuenta para la cuenta
        $player = player_by_code($in['code'] ?? null, $config);
        if ($player) $pdo->prepare('UPDATE gtm_players SET xp = xp + ?, updated_at = ? WHERE id = ?')->execute([$xp, now(), $player['id']]);
    }
    $st = $pdo->prepare('SELECT COUNT(*) FROM gtm_room_players WHERE room_id = ? AND finished = 0');
    $st->execute([$room['id']]);
    if ((int) $st->fetchColumn() === 0) $pdo->prepare("UPDATE gtm_rooms SET state = 'done', updated_at = ? WHERE id = ?")->execute([now(), $room['id']]);
    else room_touch($room, $config);
    reply(['ok' => true, 'score' => $score]);
}

if ($action === 'room_again') {
    $in = body();
    $room = room_by_code($in['room'] ?? '', $config);
    $me = room_member($room, $in['token'] ?? '', $config);
    if (!$me['is_host']) fail('Solo quien ha creado la sala puede pedir la revancha', 403);
    $mode = ($in['mode'] ?? $room['mode']) === 'duel' ? 'duel' : 'classic';
    $pdo = db($config);
    $pdo->prepare("UPDATE gtm_rooms SET state = 'lobby', mode = ?, seed = ?, gen = gen + 1, started_at = NULL, updated_at = ? WHERE id = ?")
        ->execute([$mode, random_int(1, 4294967295), now(), $room['id']]);
    $pdo->prepare('UPDATE gtm_room_players SET progress = 0, score = 0, finished = 0 WHERE room_id = ?')->execute([$room['id']]);
    reply(['ok' => true]);
}

if ($action === 'room_leave') {
    $in = body();
    $room = room_by_code($in['room'] ?? '', $config);
    $me = room_member($room, $in['token'] ?? '', $config);
    $pdo = db($config);
    if ($room['state'] === 'playing') {
        // A mitad de partida no se borra: así los demás ven su puntuación hasta donde llegó
        $pdo->prepare('UPDATE gtm_room_players SET finished = 1, last_seen = ? WHERE id = ?')->execute([date('Y-m-d H:i:s', time() - 3600), $me['id']]);
    } else {
        $pdo->prepare('DELETE FROM gtm_room_players WHERE id = ?')->execute([$me['id']]);
    }
    if ($me['is_host']) {
        // El anfitrión pasa a ser quien entró antes
        $pdo->prepare('UPDATE gtm_room_players SET is_host = 1 WHERE room_id = ? AND id <> ? ORDER BY id LIMIT 1')->execute([$room['id'], $me['id']]);
        $pdo->prepare('UPDATE gtm_room_players SET is_host = 0 WHERE id = ?')->execute([$me['id']]);
    }
    $st = $pdo->prepare('SELECT COUNT(*) FROM gtm_room_players WHERE room_id = ? AND finished = 0');
    $st->execute([$room['id']]);
    if ($room['state'] === 'playing' && (int) $st->fetchColumn() === 0) $pdo->prepare("UPDATE gtm_rooms SET state = 'done' WHERE id = ?")->execute([$room['id']]);
    reply(['ok' => true]);
}

fail('Acción desconocida', 404);
