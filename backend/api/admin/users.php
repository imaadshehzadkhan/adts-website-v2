<?php
declare(strict_types=1);

/* GET  /api/admin/users.php — team members (for assignment)
   POST /api/admin/users.php {action:'create', name, email, password, role}
                             {action:'update', id, name?, role?, active?, password?}   (admins only) */

require __DIR__ . '/_admin.php';
$m = method('GET', 'POST');
$me = require_admin();

function list_users(): array
{
    $rows = db()->query('SELECT u.id, u.name, u.email, u.role, u.active, u.last_login_at,
        (SELECT COUNT(*) FROM leads l WHERE l.assigned_to = u.id AND l.status IN (\'new\',\'contacted\',\'qualified\',\'proposal\')) open_leads
        FROM admin_users u ORDER BY u.active DESC, u.name')->fetchAll();
    return array_map(fn($u) => ['id' => (int) $u['id'], 'name' => $u['name'], 'email' => $u['email'], 'role' => $u['role'],
        'active' => (bool) $u['active'], 'last_login_at' => to_local_iso($u['last_login_at']), 'open_leads' => (int) $u['open_leads']], $rows);
}

if ($m === 'GET') json_out(['ok' => true, 'users' => list_users()]);

require_csrf();
if ($me['role'] !== 'admin') fail('Only administrators can manage the team.', 403);
$in = read_json(4000);
$action = $in['action'] ?? '';

if ($action === 'create') {
    $name = clean_line($in['name'] ?? '', 100);
    $email = strtolower(clean_line($in['email'] ?? '', 190));
    $role = ($in['role'] ?? '') === 'admin' ? 'admin' : 'member';
    $pw = is_string($in['password'] ?? null) ? $in['password'] : '';
    if (mb_strlen($name) < 2) fail('Add a name.', 422);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Add a valid email.', 422);
    if ($err = validate_password($pw)) fail($err, 422);
    $st = db()->prepare('SELECT 1 FROM admin_users WHERE email = ?');
    $st->execute([$email]);
    if ($st->fetchColumn()) fail('Someone with that email is already on the team.', 422);
    db()->prepare('INSERT INTO admin_users (name, email, password_hash, role, active, created_at) VALUES (?, ?, ?, ?, 1, ?)')
        ->execute([$name, $email, password_hash($pw, PASSWORD_DEFAULT), $role, now()]);
    json_out(['ok' => true, 'users' => list_users()]);
}

if ($action === 'update') {
    $id = (int) ($in['id'] ?? 0);
    $st = db()->prepare('SELECT * FROM admin_users WHERE id = ?');
    $st->execute([$id]);
    $u = $st->fetch();
    if (!$u) fail('Team member not found.', 404);
    $sets = [];
    $args = [];
    if (isset($in['name'])) { $n = clean_line($in['name'], 100); if (mb_strlen($n) < 2) fail('Add a name.', 422); $sets[] = 'name = ?'; $args[] = $n; }
    if (isset($in['role'])) { $sets[] = 'role = ?'; $args[] = $in['role'] === 'admin' ? 'admin' : 'member'; }
    if (isset($in['active'])) { $sets[] = 'active = ?'; $args[] = $in['active'] ? 1 : 0; }
    if (!empty($in['password'])) { if ($err = validate_password((string) $in['password'])) fail($err, 422); $sets[] = 'password_hash = ?'; $args[] = password_hash((string) $in['password'], PASSWORD_DEFAULT); }
    if ($id === (int) $me['id'] && ((isset($in['active']) && !$in['active']) || (isset($in['role']) && $in['role'] !== 'admin'))) fail('You can\'t remove your own admin access.', 422);
    if (!$sets) json_out(['ok' => true, 'users' => list_users()]);
    $args[] = $id;
    db()->prepare('UPDATE admin_users SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($args);
    json_out(['ok' => true, 'users' => list_users()]);
}

fail('Unknown action.', 400);
