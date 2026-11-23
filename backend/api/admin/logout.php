<?php
declare(strict_types=1);

/* POST /api/admin/logout.php */

require __DIR__ . '/_admin.php';
method('POST');
admin_session_start();
if (!empty($_SESSION['uid'])) require_csrf();
$_SESSION = [];
$p = session_get_cookie_params();
setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Strict']);
session_destroy();
json_out(['ok' => true]);
