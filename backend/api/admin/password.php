<?php
declare(strict_types=1);

/* POST /api/admin/password.php {current, new} — change your own password */

require __DIR__ . '/_admin.php';
method('POST');
$me = require_admin();
require_csrf();
$in = read_json(2000);

$st = db()->prepare('SELECT password_hash FROM admin_users WHERE id = ?');
$st->execute([$me['id']]);
if (!password_verify((string) ($in['current'] ?? ''), (string) $st->fetchColumn())) fail('Your current password is incorrect.', 422);
if ($err = validate_password((string) ($in['new'] ?? ''))) fail($err, 422);
db()->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([password_hash((string) $in['new'], PASSWORD_DEFAULT), $me['id']]);
session_regenerate_id(true);
json_out(['ok' => true]);
