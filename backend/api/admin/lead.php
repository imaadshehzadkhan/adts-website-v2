<?php
declare(strict_types=1);

/* GET  /api/admin/lead.php?id=  — enquiry, activity history and the visitor's journey
   POST /api/admin/lead.php {id, status?, assigned_to?, follow_up_at?, note?} */

require __DIR__ . '/_admin.php';
$m = method('GET', 'POST');
$user = require_admin();

function load_lead(int $id): array
{
    $st = db()->prepare('SELECT l.*, u.name assigned_name FROM leads l LEFT JOIN admin_users u ON u.id = l.assigned_to WHERE l.id = ?');
    $st->execute([$id]);
    $lead = $st->fetch();
    if (!$lead) fail('Lead not found.', 404);
    return $lead;
}

function lead_payload(array $lead): array
{
    $act = db()->prepare('SELECT a.created_at, a.kind, a.body, u.name admin_name FROM lead_activity a LEFT JOIN admin_users u ON u.id = a.admin_id WHERE a.lead_id = ? ORDER BY a.created_at DESC, a.id DESC');
    $act->execute([$lead['id']]);
    $out = ['ok' => true, 'lead' => lead_row($lead),
        'activity' => array_map(fn($a) => ['at' => to_local_iso($a['created_at']), 'kind' => $a['kind'], 'body' => $a['body'], 'by' => $a['admin_name']], $act->fetchAll()),
        'journey' => null];
    if ($lead['session_id']) {
        $s = db()->prepare('SELECT * FROM sessions WHERE session_id = ?');
        $s->execute([$lead['session_id']]);
        if ($sess = $s->fetch()) {
            // the whole anonymous history of that browser, up to the enquiry
            $ev = db()->prepare('SELECT e.occurred_at, e.type, e.name, e.path, e.meta, e.session_id FROM events e JOIN sessions s ON s.session_id = e.session_id
                                 WHERE s.visitor_id = ? AND e.occurred_at <= DATE_ADD(?, INTERVAL 5 MINUTE) ORDER BY e.occurred_at, e.id LIMIT 600');
            $ev->execute([$sess['visitor_id'], $lead['created_at']]);
            $visits = db()->prepare('SELECT COUNT(*) FROM sessions WHERE visitor_id = ? AND started_at <= ?');
            $visits->execute([$sess['visitor_id'], $lead['created_at']]);
            $out['journey'] = [
                'session_id' => $sess['session_id'],
                'first_seen' => null,
                'visits' => (int) $visits->fetchColumn(),
                'landing' => $sess['landing_page'],
                'source' => $sess['utm_source'] ?: ($sess['referrer_host'] ?: 'Direct'),
                'device' => $sess['device'], 'browser' => $sess['browser'], 'os' => $sess['os'],
                'events' => array_map(fn($e) => event_row($e) + ['session_id' => $e['session_id']], $ev->fetchAll()),
            ];
            $out['journey']['first_seen'] = $out['journey']['events'][0]['at'] ?? to_local_iso($sess['started_at']);
        }
    }
    return $out;
}

if ($m === 'GET') {
    $id = (int) ($_GET['id'] ?? 0);
    json_out(lead_payload(load_lead($id)));
}

require_csrf();
$in = read_json(8000);
$lead = load_lead((int) ($in['id'] ?? 0));
$pdo = db();
$t = now();
$log = $pdo->prepare('INSERT INTO lead_activity (lead_id, admin_id, created_at, kind, body) VALUES (?, ?, ?, ?, ?)');
$changed = false;

if (array_key_exists('status', $in)) {
    $status = (string) $in['status'];
    if (!in_array($status, LEAD_STATUSES, true)) fail('Unknown status.', 422);
    if ($status !== $lead['status']) {
        $pdo->prepare('UPDATE leads SET status = ? WHERE id = ?')->execute([$status, $lead['id']]);
        $log->execute([$lead['id'], $user['id'], $t, 'status', ucfirst($lead['status']) . ' → ' . ucfirst($status)]);
        $changed = true;
    }
}

if (array_key_exists('assigned_to', $in)) {
    $to = $in['assigned_to'] === null || $in['assigned_to'] === '' ? null : (int) $in['assigned_to'];
    $name = 'Unassigned';
    if ($to !== null) {
        $st = $pdo->prepare('SELECT name FROM admin_users WHERE id = ? AND active = 1');
        $st->execute([$to]);
        $name = $st->fetchColumn();
        if ($name === false) fail('That team member is not available.', 422);
    }
    if ($to !== ($lead['assigned_to'] !== null ? (int) $lead['assigned_to'] : null)) {
        $pdo->prepare('UPDATE leads SET assigned_to = ? WHERE id = ?')->execute([$to, $lead['id']]);
        $log->execute([$lead['id'], $user['id'], $t, 'assign', $to === null ? 'Unassigned' : 'Assigned to ' . $name]);
        $changed = true;
    }
}

if (array_key_exists('follow_up_at', $in)) {
    $date = $in['follow_up_at'];
    if ($date !== null && $date !== '' && !(is_string($date) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) && strtotime($date))) fail('Use a valid follow-up date.', 422);
    $date = $date ?: null;
    if ($date !== $lead['follow_up_at']) {
        $pdo->prepare('UPDATE leads SET follow_up_at = ? WHERE id = ?')->execute([$date, $lead['id']]);
        $log->execute([$lead['id'], $user['id'], $t, 'follow_up', $date ? 'Follow-up set for ' . $date : 'Follow-up cleared']);
        $changed = true;
    }
}

$note = clean_str($in['note'] ?? '', 4000);
if ($note !== '') {
    $log->execute([$lead['id'], $user['id'], $t, 'note', $note]);
    $changed = true;
}

if ($changed) $pdo->prepare('UPDATE leads SET updated_at = ? WHERE id = ?')->execute([$t, $lead['id']]);
json_out(lead_payload(load_lead((int) $lead['id'])));
