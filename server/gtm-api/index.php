<?php
/**
 * API de Guess the Mass: guarda puntuaciones y devuelve clasificaciones.
 *
 *   GET  ?action=ping
 *   GET  ?action=stats    (personas y partidas de hoy)
 *   GET  ?action=top&mode=classic|duel&scope=all|daily[&day=YYYY-MM-DD]
 *   POST ?action=submit   (JSON: mode, variant, day, nick, answers) — nick puede ir vacío
 *   POST ?action=claim    (JSON: id, token, nick) — pone apodo a una partida enviada sin él
 *
 * El servidor NO se fía de la puntuación que manda el juego: la recalcula
 * a partir de las respuestas y de los pesos reales (items.php).
 */

declare(strict_types=1);

const ROUNDS = 10;
const TOP_LIMIT = 20;
const MAX_SUBMITS_PER_HOUR = 60;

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

function fail(string $msg, int $status = 400): void
{
    reply(['ok' => false, 'error' => $msg], $status);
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

function score_answers(string $mode, $answers, array $items): int
{
    if (!is_array($answers) || count($answers) !== ROUNDS) fail('Respuestas no válidas');
    $n = count($items);
    $used = [];
    $total = 0;
    foreach ($answers as $a) {
        if (!is_array($a)) fail('Respuestas no válidas');
        if ($mode === 'classic') {
            $i = $a['i'] ?? null;
            $g = $a['g'] ?? null;
            if (!is_int($i) || $i < 0 || $i >= $n || isset($used[$i])) fail('Objeto no válido');
            if (!is_numeric($g) || !is_finite((float) $g) || $g < 0.001 || $g > 5e8) fail('Peso no válido');
            $used[$i] = true;
            $total += classic_points((float) $g, (float) $items[$i]);
        } else {
            $ia = $a['a'] ?? null;
            $ib = $a['b'] ?? null;
            $t = $a['t'] ?? null;
            foreach ([$ia, $ib] as $i) {
                if (!is_int($i) || $i < 0 || $i >= $n || isset($used[$i])) fail('Objeto no válido');
                $used[$i] = true;
            }
            if (!is_numeric($t) || $t < -1 || $t > 1 || (float) $t == 0.0) fail('Respuesta no válida');
            if ((float) $items[$ia] === (float) $items[$ib]) fail('Pareja no válida');
            $total += duel_points((float) $items[$ia], (float) $items[$ib], (float) $t);
        }
    }
    return $total;
}

function clean_nick($nick, bool $allowEmpty = false): string
{
    if ($nick === null) $nick = '';
    if (!is_string($nick)) fail('Apodo no válido');
    $nick = trim(preg_replace('/\s+/u', ' ', $nick));
    if ($nick === '' && $allowEmpty) return '';
    if (!preg_match('/^[\p{L}\p{N} _.\-]{2,16}$/u', $nick)) fail('El apodo debe tener de 2 a 16 letras o números');
    return $nick;
}

function claim_token(int $id, array $config): string
{
    return substr(hash_hmac('sha256', 'claim|' . $id, $config['salt']), 0, 32);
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
    $pdo = db($config);
    if ($scope === 'daily') {
        $day = $_GET['day'] ?? date('Y-m-d');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $day)) fail('Fecha no válida');
        $st = $pdo->prepare("SELECT nick, MAX(score) AS score FROM gtm_scores
            WHERE mode = ? AND variant = 'daily' AND day = ? AND nick <> '' GROUP BY nick ORDER BY score DESC, MIN(id) ASC LIMIT " . TOP_LIMIT);
        $st->execute([$mode, $day]);
        $cnt = $pdo->prepare("SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND variant = 'daily' AND day = ?");
        $cnt->execute([$mode, $day]);
    } else {
        $st = $pdo->prepare("SELECT nick, MAX(score) AS score FROM gtm_scores
            WHERE mode = ? AND nick <> '' GROUP BY nick ORDER BY score DESC, MIN(id) ASC LIMIT " . TOP_LIMIT);
        $st->execute([$mode]);
        $cnt = $pdo->prepare('SELECT COUNT(*) FROM gtm_scores WHERE mode = ?');
        $cnt->execute([$mode]);
    }
    $rows = array_map(fn($r) => ['nick' => $r['nick'], 'score' => (int) $r['score']], $st->fetchAll());
    reply(['ok' => true, 'mode' => $mode, 'scope' => $scope, 'games' => (int) $cnt->fetchColumn(), 'top' => $rows]);
}

if ($action === 'submit') {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('Usa POST', 405);
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 8000) fail('Petición demasiado grande');
    $in = json_decode($raw, true);
    if (!is_array($in)) fail('JSON no válido');

    $mode = ($in['mode'] ?? '') === 'duel' ? 'duel' : 'classic';
    $variant = in_array($in['variant'] ?? '', ['normal', 'daily', 'challenge'], true) ? $in['variant'] : 'normal';
    $nick = clean_nick($in['nick'] ?? '', true);
    $score = score_answers($mode, $in['answers'] ?? null, $items);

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
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $ipHash = hash('sha256', $ip . '|' . $config['salt']);
    $since = date('Y-m-d H:i:s', time() - 3600);
    $q = $pdo->prepare('SELECT COUNT(*) FROM gtm_scores WHERE ip_hash = ? AND created_at > ?');
    $q->execute([$ipHash, $since]);
    if ((int) $q->fetchColumn() >= MAX_SUBMITS_PER_HOUR) fail('Demasiadas partidas seguidas. Prueba dentro de un rato.', 429);

    $ins = $pdo->prepare('INSERT INTO gtm_scores (nick, mode, variant, day, score, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
    $ins->execute([$nick, $mode, $variant, $day, $score, $ipHash, date('Y-m-d H:i:s')]);
    $id = (int) $pdo->lastInsertId();

    // Posición entre todas las partidas de ese modo (y del día, si es el reto)
    $better = $pdo->prepare('SELECT COUNT(*) FROM gtm_scores WHERE mode = ? AND score > ?');
    $better->execute([$mode, $score]);
    $total = $pdo->prepare('SELECT COUNT(*) FROM gtm_scores WHERE mode = ?');
    $total->execute([$mode]);
    $rank = (int) $better->fetchColumn() + 1;
    $games = (int) $total->fetchColumn();

    $out = ['ok' => true, 'id' => $id, 'token' => claim_token($id, $config), 'score' => $score, 'rank' => $rank, 'games' => $games,
        'top_percent' => max(1, (int) ceil($rank / max(1, $games) * 100))];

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
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('Usa POST', 405);
    $in = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($in)) fail('JSON no válido');
    $id = $in['id'] ?? null;
    $token = $in['token'] ?? '';
    if (!is_int($id) || !is_string($token) || !hash_equals(claim_token($id, $config), $token)) fail('Partida no válida', 403);
    $nick = clean_nick($in['nick'] ?? '');
    $up = db($config)->prepare("UPDATE gtm_scores SET nick = ? WHERE id = ? AND nick = ''");
    $up->execute([$nick, $id]);
    reply(['ok' => true]);
}

fail('Acción desconocida', 404);
