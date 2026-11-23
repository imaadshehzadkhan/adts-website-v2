<?php
declare(strict_types=1);

/* GET /api/admin/sessions.php?from&to&device&converted&stage&source&page&limit&offset */

require __DIR__ . '/_admin.php';
method('GET');
require_admin();

[$from, $to, $fromUtc, $toUtc] = date_range(30);
$where = ['s.started_at >= ?', 's.started_at < ?'];
$args = [$fromUtc, $toUtc];

$device = (string) ($_GET['device'] ?? '');
if (in_array($device, ['mobile', 'tablet', 'desktop'], true)) { $where[] = 's.device = ?'; $args[] = $device; }

$converted = (string) ($_GET['converted'] ?? '');
if ($converted === '1') $where[] = 's.lead_id IS NOT NULL';
if ($converted === '0') $where[] = 's.lead_id IS NULL';

/* furthest funnel stage reached */
$stage = (string) ($_GET['stage'] ?? '');
if (in_array($stage, ['form_open', 'form_start', 'consultation_click', 'whatsapp_click', 'service_select', 'assistant_open'], true)) {
    $where[] = 'EXISTS (SELECT 1 FROM events e WHERE e.session_id = s.session_id AND e.type = ?)'; $args[] = $stage;
}
if ($stage === 'abandoned') {
    $where[] = "EXISTS (SELECT 1 FROM events e WHERE e.session_id = s.session_id AND e.type = 'form_start') AND s.lead_id IS NULL";
}

$source = clean_line($_GET['source'] ?? '', 100);
if ($source === 'Direct') { $where[] = "(s.referrer_host IS NULL AND s.utm_source IS NULL)"; }
elseif ($source !== '') { $where[] = '(s.referrer_host LIKE ? OR s.utm_source LIKE ?)'; $args[] = like_escape($source); $args[] = like_escape($source); }

$page = clean_line($_GET['page'] ?? '', 100);
if ($page !== '') { $where[] = 'EXISTS (SELECT 1 FROM events e WHERE e.session_id = s.session_id AND e.type = \'page_view\' AND e.path LIKE ?)'; $args[] = like_escape($page); }

$limit = int_param('limit', 50, 1, 200);
$offset = int_param('offset', 0, 0, 1000000);
$w = 'WHERE ' . implode(' AND ', $where);

$st = db()->prepare("SELECT COUNT(*) FROM sessions s $w");
$st->execute($args);
$total = (int) $st->fetchColumn();

$st = db()->prepare("SELECT s.*, l.name lead_name, l.status lead_status,
        (SELECT GROUP_CONCAT(DISTINCT e.type) FROM events e WHERE e.session_id = s.session_id AND e.type IN
            ('consultation_click','whatsapp_click','service_select','form_open','form_start','form_abandon','assistant_open')) flags,
        (SELECT COUNT(*) FROM sessions v WHERE v.visitor_id = s.visitor_id) visits
    FROM sessions s LEFT JOIN leads l ON l.id = s.lead_id
    $w ORDER BY s.started_at DESC LIMIT $limit OFFSET $offset");
$st->execute($args);

$rows = array_map(fn($s) => [
    'session_id' => $s['session_id'],
    'started_at' => to_local_iso($s['started_at']),
    'duration' => max(0, strtotime($s['last_seen_at'] . ' UTC') - strtotime($s['started_at'] . ' UTC')),
    'landing' => $s['landing_page'],
    'source' => $s['utm_source'] ?: ($s['referrer_host'] ?: 'Direct'),
    'device' => $s['device'], 'browser' => $s['browser'], 'os' => $s['os'],
    'page_views' => (int) $s['page_views'], 'events' => (int) $s['event_count'],
    'visit_number' => (int) $s['visits'],
    'flags' => $s['flags'] ? explode(',', $s['flags']) : [],
    'lead' => $s['lead_id'] ? ['id' => (int) $s['lead_id'], 'name' => $s['lead_name'], 'status' => $s['lead_status']] : null,
], $st->fetchAll());

json_out(['ok' => true, 'range' => ['from' => $from, 'to' => $to], 'total' => $total, 'sessions' => $rows]);
