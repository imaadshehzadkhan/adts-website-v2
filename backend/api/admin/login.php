<?php
declare(strict_types=1);

/* POST /api/admin/login.php {email, password} */

require __DIR__ . '/_admin.php';
method('POST');
require_allowed_origin();
if (!rate_limit('login', 30, 900)) fail('Too many sign-in attempts. Please wait 15 minutes.', 429);

$in = read_json(4000);
$email = strtolower(clean_line($in['email'] ?? '', 190));
$password = is_string($in['password'] ?? null) ? $in['password'] : '';
if ($email === '' || $password === '') fail('Enter your email and password.', 422);
if (login_throttled($email)) fail('Too many failed attempts. Please wait 15 minutes and try again.', 429);

$st = db()->prepare('SELECT * FROM admin_users WHERE email = ?');
$st->execute([$email]);
$user = $st->fetch();

// verify against a dummy hash when the account doesn't exist so timing doesn't reveal valid emails
$hash = $user['password_hash'] ?? password_hash(bin2hex(random_bytes(8)), PASSWORD_DEFAULT);
$ok = password_verify($password, $hash) && $user && (int) $user['active'] === 1;
record_login($email, $ok);
if (!$ok) fail('Email or password is incorrect.', 401);

if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
    db()->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([password_hash($password, PASSWORD_DEFAULT), $user['id']]);
}
db()->prepare('UPDATE admin_users SET last_login_at = ? WHERE id = ?')->execute([now(), $user['id']]);

admin_session_start();
session_regenerate_id(true);
$_SESSION = ['uid' => (int) $user['id'], 'born' => time(), 'seen' => time(), 'csrf' => bin2hex(random_bytes(32))];

json_out(['ok' => true, 'user' => public_user($user), 'csrf' => $_SESSION['csrf']]);
