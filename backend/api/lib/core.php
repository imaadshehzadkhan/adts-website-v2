<?php
declare(strict_types=1);

/* Shared helpers for every endpoint: config, database, JSON I/O, CORS,
   input cleaning, privacy-preserving IP hashing and rate limiting. */

const CONSENT_VERSION = '2026-10';

function cfg(string $key, $default = null)
{
    static $config = null;
    if ($config === null) {
        // Prefer a config file outside the web root (one level above public_html).
        $candidates = [dirname(__DIR__, 3) . '/adts-config.php', dirname(__DIR__) . '/config.php'];
        foreach ($candidates as $file) {
            if (is_file($file)) { $config = require $file; break; }
        }
        if (!is_array($config)) {
            http_response_code(500);
            header('Content-Type: application/json');
            echo '{"ok":false,"error":"Server is not configured."}';
            exit;
        }
    }
    $value = $config;
    foreach (explode('.', $key) as $part) {
        if (!is_array($value) || !array_key_exists($part, $value)) return $default;
        $value = $value[$part];
    }
    return $value;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', cfg('db.host'), (int) cfg('db.port', 3306), cfg('db.name'));
        $pdo = new PDO($dsn, cfg('db.user'), cfg('db.pass'), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $pdo->exec("SET time_zone = '+00:00'");
    }
    return $pdo;
}

function now(): string { return gmdate('Y-m-d H:i:s'); }

/* ───────── HTTP ───────── */

function send_headers(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('X-Frame-Options: DENY');
}

function cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && in_array($origin, (array) cfg('allowed_origins', []), true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Max-Age: 600');
    }
    header('Vary: Origin');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
}

function json_out(array $data, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $code = 400, array $extra = []): never
{
    json_out(['ok' => false, 'error' => $message] + $extra, $code);
}

function method(string ...$allowed): string
{
    $m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($m, $allowed, true)) fail('Method not allowed.', 405);
    return $m;
}

/* Reads a JSON body. Public endpoints accept text/plain so browsers can send
   them without a CORS preflight (and via navigator.sendBeacon). */
function read_json(int $maxBytes = 16384): array
{
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || $raw === '') return [];
    if (strlen($raw) > $maxBytes) fail('Request too large.', 413);
    $data = json_decode($raw, true);
    if (!is_array($data)) fail('Invalid request.', 400);
    return $data;
}

/* Rejects cross-site POSTs for anything that changes data. */
function require_allowed_origin(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') {
        // Same-origin form posts from some browsers omit Origin; fall back to Referer host.
        $ref = $_SERVER['HTTP_REFERER'] ?? '';
        $origin = $ref ? (parse_url($ref, PHP_URL_SCHEME) . '://' . parse_url($ref, PHP_URL_HOST) . (parse_url($ref, PHP_URL_PORT) ? ':' . parse_url($ref, PHP_URL_PORT) : '')) : '';
    }
    if (!in_array($origin, (array) cfg('allowed_origins', []), true)) fail('Request not allowed.', 403);
}

/* ───────── Input ───────── */

function clean_str($value, int $max): string
{
    if (!is_string($value) && !is_numeric($value)) return '';
    $s = (string) $value;
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '';
    $s = trim($s);
    return mb_substr($s, 0, $max);
}

function clean_line($value, int $max): string
{
    return preg_replace('/\s+/u', ' ', clean_str($value, $max)) ?? '';
}

function is_uuid($value): bool
{
    return is_string($value) && (bool) preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/', $value);
}

function clean_path($value): string
{
    $p = clean_str($value, 255);
    $p = (string) (parse_url($p, PHP_URL_PATH) ?? '/');   // never keep query strings or fragments
    if ($p === '' || $p[0] !== '/') $p = '/';
    return preg_replace('#[^A-Za-z0-9/_\-.~%]#', '', $p) ?: '/';
}

/* ───────── Privacy-preserving client fingerprint ───────── */

function client_ip(): string
{
    if (cfg('trust_cloudflare') && !empty($_SERVER['HTTP_CF_CONNECTING_IP'])) return (string) $_SERVER['HTTP_CF_CONNECTING_IP'];
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

/* A keyed hash of the IP that changes every day — usable for rate limiting,
   impossible to turn back into an address, and not linkable across days. */
function ip_hash(): string
{
    return hash_hmac('sha256', client_ip() . '|' . gmdate('Y-m-d'), (string) cfg('app_secret'));
}

function user_agent(): string { return (string) ($_SERVER['HTTP_USER_AGENT'] ?? ''); }

function is_bot(string $ua): bool
{
    if ($ua === '' || strlen($ua) < 20) return true;
    return (bool) preg_match('/bot|crawl|spider|slurp|facebookexternalhit|preview|headless|phantom|puppeteer|playwright|lighthouse|curl|wget|python|httpclient|okhttp|go-http|java\//i', $ua);
}

/* Fixed-window counter. Returns true while the caller is under the limit. */
function rate_limit(string $bucket, int $limit, int $windowSeconds): bool
{
    $window = intdiv(time(), $windowSeconds) * $windowSeconds;
    $key = ip_hash();
    $st = db()->prepare('INSERT INTO rate_limits (bucket, key_hash, window_start, hits) VALUES (?, ?, ?, 1)
                         ON DUPLICATE KEY UPDATE hits = hits + 1');
    $st->execute([$bucket, $key, $window]);
    $st = db()->prepare('SELECT hits FROM rate_limits WHERE bucket = ? AND key_hash = ? AND window_start = ?');
    $st->execute([$bucket, $key, $window]);
    $hits = (int) $st->fetchColumn();
    if (random_int(1, 200) === 1) {
        db()->prepare('DELETE FROM rate_limits WHERE window_start < ?')->execute([time() - 86400]);
    }
    return $hits <= $limit;
}

function boot(): void
{
    send_headers();
    cors();
    set_exception_handler(function (Throwable $e) {
        error_log('[adts-api] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => cfg('debug') ? $e->getMessage() : 'Something went wrong. Please try again.']);
        exit;
    });
}
