<?php
declare(strict_types=1);

/* GET /api/admin/me.php — current user + CSRF token (401 when signed out) */

require __DIR__ . '/_admin.php';
method('GET');
$user = require_admin();
json_out(['ok' => true, 'user' => public_user($user), 'csrf' => csrf_token(), 'tz' => tz_offset()]);
