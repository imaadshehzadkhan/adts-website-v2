<?php
declare(strict_types=1);

/* CLI: php backend/tools/create-admin.php "Full Name" email@example.com [admin|member]
   Prompts for the password (not echoed). Updates the password if the email exists. */

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require dirname(__DIR__) . '/api/lib/core.php';
require dirname(__DIR__) . '/api/lib/auth.php';

[$_, $name, $email, $role] = array_pad($argv, 4, null);
$role = $role === 'member' ? 'member' : 'admin';
if (!$name || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Usage: php create-admin.php \"Full Name\" email@example.com [admin|member]\n");
    exit(1);
}
$pw = getenv('ADTS_ADMIN_PASSWORD') ?: '';
if ($pw === '') {
    fwrite(STDOUT, 'Password (min 10 chars): ');
    if (DIRECTORY_SEPARATOR === '/') system('stty -echo');
    $pw = trim((string) fgets(STDIN));
    if (DIRECTORY_SEPARATOR === '/') system('stty echo');
    fwrite(STDOUT, "\n");
}
if ($err = validate_password($pw)) { fwrite(STDERR, $err . "\n"); exit(1); }

$email = strtolower($email);
$st = db()->prepare('SELECT id FROM admin_users WHERE email = ?');
$st->execute([$email]);
if ($id = $st->fetchColumn()) {
    db()->prepare('UPDATE admin_users SET name = ?, password_hash = ?, role = ?, active = 1 WHERE id = ?')->execute([$name, password_hash($pw, PASSWORD_DEFAULT), $role, $id]);
    echo "Updated $email ($role)\n";
} else {
    db()->prepare('INSERT INTO admin_users (name, email, password_hash, role, active, created_at) VALUES (?, ?, ?, ?, 1, ?)')
        ->execute([$name, $email, password_hash($pw, PASSWORD_DEFAULT), $role, now()]);
    echo "Created $email ($role)\n";
}
