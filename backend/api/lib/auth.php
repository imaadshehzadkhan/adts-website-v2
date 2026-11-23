<?php
declare(strict_types=1);

/* Dashboard authentication: PHP sessions with hardened cookies, idle and
   absolute timeouts, CSRF tokens and brute-force throttling. */

const SESSION_IDLE = 7200;       // 2 h without activity signs you out
const SESSION_ABSOLUTE = 43200;  // 12 h maximum session length

function admin_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.gc_maxlifetime', (string) SESSION_ABSOLUTE);
    session_name('adts_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/api/',
        'secure' => (bool) cfg('cookie_secure', true),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

function public_user(array $u): array
{
    return ['id' => (int) $u['id'], 'name' => $u['name'], 'email' => $u['email'], 'role' => $u['role']];
}

/* Returns the signed-in user or stops with 401. */
function require_admin(?string $role = null): array
{
    admin_session_start();
    $uid = $_SESSION['uid'] ?? null;
    $t = time();
    if (!$uid || ($t - ($_SESSION['seen'] ?? 0)) > SESSION_IDLE || ($t - ($_SESSION['born'] ?? 0)) > SESSION_ABSOLUTE) {
        if ($uid) { $_SESSION = []; session_destroy(); }
        fail('Please sign in.', 401);
    }
    $st = db()->prepare('SELECT id, name, email, role, active FROM admin_users WHERE id = ?');
    $st->execute([$uid]);
    $user = $st->fetch();
    if (!$user || !(int) $user['active']) { $_SESSION = []; session_destroy(); fail('Please sign in.', 401); }
    if ($role === 'admin' && $user['role'] !== 'admin') fail('Only administrators can do this.', 403);
    $_SESSION['seen'] = $t;
    return $user;
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}

/* Every state-changing dashboard request must carry the session's CSRF token
   and come from an allowed origin. */
function require_csrf(): void
{
    require_allowed_origin();
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($sent) || empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $sent)) fail('Your session expired. Please reload the page.', 419);
}

function login_throttled(string $email): bool
{
    $since = gmdate('Y-m-d H:i:s', time() - 900);
    $st = db()->prepare('SELECT COUNT(*) FROM login_attempts WHERE key_hash = ? AND success = 0 AND attempted_at > ?');
    $st->execute([ip_hash(), $since]);
    if ((int) $st->fetchColumn() >= 10) return true;
    $st = db()->prepare('SELECT COUNT(*) FROM login_attempts WHERE email_hash = ? AND success = 0 AND attempted_at > ?');
    $st->execute([email_hash($email), $since]);
    return (int) $st->fetchColumn() >= 5;
}

function email_hash(string $email): string
{
    return hash_hmac('sha256', strtolower(trim($email)), (string) cfg('app_secret'));
}

function record_login(string $email, bool $ok): void
{
    db()->prepare('INSERT INTO login_attempts (key_hash, email_hash, attempted_at, success) VALUES (?, ?, ?, ?)')
        ->execute([ip_hash(), email_hash($email), now(), $ok ? 1 : 0]);
    if (random_int(1, 50) === 1) db()->prepare('DELETE FROM login_attempts WHERE attempted_at < ?')->execute([gmdate('Y-m-d H:i:s', time() - 86400 * 30)]);
}

function validate_password(string $pw): ?string
{
    if (mb_strlen($pw) < 10) return 'Use at least 10 characters for the password.';
    if (mb_strlen($pw) > 200) return 'That password is too long.';
    return null;
}
