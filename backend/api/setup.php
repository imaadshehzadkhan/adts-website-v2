<?php
declare(strict_types=1);

/* One-time creation of the first dashboard administrator, for hosting without SSH.
   Works only while (a) `setup_token` is set in the config and (b) no admin exists yet.
   POST /api/setup.php {token, name, email, password}
   Remove the token from the config afterwards. */

require __DIR__ . '/_bootstrap.php';
method('POST');
require_allowed_origin();
if (!rate_limit('setup', 10, 3600)) fail('Too many attempts.', 429);

$token = (string) cfg('setup_token', '');
if (strlen($token) < 24) fail('Setup is disabled.', 404);
$exists = (int) db()->query("SELECT COUNT(*) FROM admin_users WHERE role = 'admin'")->fetchColumn();
if ($exists > 0) fail('Setup is already complete.', 404);

$in = read_json(4000);
if (!hash_equals($token, (string) ($in['token'] ?? ''))) fail('Invalid setup token.', 403);
$name = clean_line($in['name'] ?? '', 100);
$email = strtolower(clean_line($in['email'] ?? '', 190));
$pw = (string) ($in['password'] ?? '');
if (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Add a name and a valid email.', 422);
if ($err = validate_password($pw)) fail($err, 422);

db()->prepare('INSERT INTO admin_users (name, email, password_hash, role, active, created_at) VALUES (?, ?, ?, \'admin\', 1, ?)')
    ->execute([$name, $email, password_hash($pw, PASSWORD_DEFAULT), now()]);
json_out(['ok' => true, 'message' => 'Administrator created. Remove setup_token from the config now.']);
