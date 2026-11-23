<?php
declare(strict_types=1);

/* GET /api/admin/session.php?id=<session uuid> — the full anonymous journey */

require __DIR__ . '/_admin.php';
method('GET');
require_admin();

$id = (string) ($_GET['id'] ?? '');
if (!is_uuid($id)) fail('Unknown session.', 404);

$st = db()->prepare('SELECT s.*, l.name lead_name, l.status lead_status FROM sessions s LEFT JOIN leads l ON l.id = s.lead_id WHERE s.session_id = ?');
$st->execute([$id]);
$s = $st->fetch();
if (!$s) fail('Unknown session.', 404);

$ev = db()->prepare('SELECT occurred_at, type, name, path, meta FROM events WHERE session_id = ? ORDER BY occurred_at, id LIMIT 1000');
$ev->execute([$id]);

/* other visits from the same anonymous browser */
$vs = db()->prepare('SELECT session_id, started_at, page_views, lead_id FROM sessions WHERE visitor_id = ? ORDER BY started_at DESC LIMIT 20');
$vs->execute([$s['visitor_id']]);

json_out(['ok' => true,
    'session' => [
        'session_id' => $s['session_id'],
        'started_at' => to_local_iso($s['started_at']),
        'last_seen_at' => to_local_iso($s['last_seen_at']),
        'duration' => max(0, strtotime($s['last_seen_at'] . ' UTC') - strtotime($s['started_at'] . ' UTC')),
        'landing' => $s['landing_page'],
        'referrer' => $s['referrer_host'],
        'utm' => array_filter(['source' => $s['utm_source'], 'medium' => $s['utm_medium'], 'campaign' => $s['utm_campaign']]),
        'device' => $s['device'], 'browser' => $s['browser'], 'os' => $s['os'],
        'page_views' => (int) $s['page_views'],
        'lead' => $s['lead_id'] ? ['id' => (int) $s['lead_id'], 'name' => $s['lead_name'], 'status' => $s['lead_status']] : null,
    ],
    'events' => array_map('event_row', $ev->fetchAll()),
    'visits' => array_map(fn($v) => ['session_id' => $v['session_id'], 'started_at' => to_local_iso($v['started_at']), 'page_views' => (int) $v['page_views'], 'converted' => $v['lead_id'] !== null], $vs->fetchAll()),
]);
