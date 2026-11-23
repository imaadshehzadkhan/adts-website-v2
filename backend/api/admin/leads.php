<?php
declare(strict_types=1);

/* GET /api/admin/leads.php?status&assigned&source&service&follow&q&from&to&limit&offset */

require __DIR__ . '/_admin.php';
method('GET');
$user = require_admin();

[$w, $args] = lead_filters($user);
$limit = int_param('limit', 50, 1, 200);
$offset = int_param('offset', 0, 0, 1000000);
$sort = ($_GET['sort'] ?? '') === 'follow' ? 'l.follow_up_at IS NULL, l.follow_up_at ASC, l.created_at DESC' : 'l.created_at DESC';

$st = db()->prepare("SELECT COUNT(*) FROM leads l $w");
$st->execute($args);
$total = (int) $st->fetchColumn();

$st = db()->prepare("SELECT l.*, u.name assigned_name FROM leads l LEFT JOIN admin_users u ON u.id = l.assigned_to $w ORDER BY $sort LIMIT $limit OFFSET $offset");
$st->execute($args);
$rows = array_map('lead_row', $st->fetchAll());

$counts = db()->query('SELECT status, COUNT(*) c FROM leads GROUP BY status')->fetchAll();

json_out(['ok' => true, 'total' => $total, 'leads' => $rows, 'status_counts' => array_column($counts, 'c', 'status')]);
