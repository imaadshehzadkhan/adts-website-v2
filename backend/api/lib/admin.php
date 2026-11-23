<?php
declare(strict_types=1);

/* Helpers shared by the dashboard endpoints. Dates are entered and shown in
   the business time zone (config `tz_offset`, default India +05:30) and stored in UTC. */

const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost', 'spam'];
const OPEN_STATUSES = ['new', 'contacted', 'qualified', 'proposal'];

function tz_offset(): string
{
    $o = (string) cfg('tz_offset', '+05:30');
    return preg_match('/^[+-]\d{2}:\d{2}$/', $o) ? $o : '+05:30';
}

function tz_seconds(): int
{
    $o = tz_offset();
    $sign = $o[0] === '-' ? -1 : 1;
    return $sign * ((int) substr($o, 1, 2) * 3600 + (int) substr($o, 4, 2) * 60);
}

/* Local Y-m-d range from the query string → [fromLocal, toLocal, fromUtc, toUtcExclusive]. */
function date_range(int $defaultDays = 30): array
{
    $valid = fn($d) => is_string($d) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) && strtotime($d) !== false;
    $todayLocal = gmdate('Y-m-d', time() + tz_seconds());
    $to = $valid($_GET['to'] ?? null) ? $_GET['to'] : $todayLocal;
    $from = $valid($_GET['from'] ?? null) ? $_GET['from'] : gmdate('Y-m-d', strtotime($to . ' UTC') - 86400 * ($defaultDays - 1));
    if ($from > $to) [$from, $to] = [$to, $from];
    if ((strtotime($to) - strtotime($from)) / 86400 > 730) $from = gmdate('Y-m-d', strtotime($to . ' UTC') - 86400 * 730);
    $fromUtc = gmdate('Y-m-d H:i:s', strtotime($from . ' 00:00:00 UTC') - tz_seconds());
    $toUtc = gmdate('Y-m-d H:i:s', strtotime($to . ' 00:00:00 UTC') + 86400 - tz_seconds());
    return [$from, $to, $fromUtc, $toUtc];
}

/* UTC DATETIME → ISO string with the business offset, for display. */
function to_local_iso(?string $utc): ?string
{
    if (!$utc) return null;
    $ts = strtotime(substr($utc, 0, 19) . ' UTC');
    return gmdate('Y-m-d\TH:i:s', $ts + tz_seconds()) . tz_offset();
}

function like_escape(string $s): string
{
    return '%' . addcslashes($s, '%_\\') . '%';
}

function int_param(string $key, int $default, int $min, int $max): int
{
    $v = filter_var($_GET[$key] ?? null, FILTER_VALIDATE_INT);
    return $v === false || $v === null ? $default : max($min, min($max, $v));
}

/* WHERE clause for lead lists and exports. */
function lead_filters(array $user): array
{
    $where = [];
    $args = [];
    $status = (string) ($_GET['status'] ?? '');
    if ($status === 'open') { $where[] = "l.status IN ('" . implode("','", OPEN_STATUSES) . "')"; }
    elseif (in_array($status, LEAD_STATUSES, true)) { $where[] = 'l.status = ?'; $args[] = $status; }
    else { $where[] = "l.status <> 'spam'"; }

    $assigned = (string) ($_GET['assigned'] ?? '');
    if ($assigned === 'me') { $where[] = 'l.assigned_to = ?'; $args[] = (int) $user['id']; }
    elseif ($assigned === 'none') { $where[] = 'l.assigned_to IS NULL'; }
    elseif (ctype_digit($assigned)) { $where[] = 'l.assigned_to = ?'; $args[] = (int) $assigned; }

    $source = (string) ($_GET['source'] ?? '');
    if (in_array($source, ['contact_form', 'assistant', 'services_explorer'], true)) { $where[] = 'l.source = ?'; $args[] = $source; }

    $follow = (string) ($_GET['follow'] ?? '');
    $todayLocal = gmdate('Y-m-d', time() + tz_seconds());
    if ($follow === 'due') { $where[] = 'l.follow_up_at IS NOT NULL AND l.follow_up_at <= ?'; $args[] = $todayLocal; $where[] = "l.status IN ('" . implode("','", OPEN_STATUSES) . "')"; }

    $service = clean_line($_GET['service'] ?? '', 60);
    if ($service !== '') { $where[] = 'l.services LIKE ?'; $args[] = like_escape($service); }

    $q = clean_line($_GET['q'] ?? '', 100);
    if ($q !== '') {
        $where[] = '(l.name LIKE ? OR l.email LIKE ? OR l.phone LIKE ? OR l.organisation LIKE ? OR l.message LIKE ?)';
        array_push($args, ...array_fill(0, 5, like_escape($q)));
    }

    if (!empty($_GET['from']) || !empty($_GET['to'])) {
        [, , $fromUtc, $toUtc] = date_range(3650);
        $where[] = 'l.created_at >= ? AND l.created_at < ?';
        array_push($args, $fromUtc, $toUtc);
    }
    return [$where ? 'WHERE ' . implode(' AND ', $where) : '', $args];
}

function lead_row(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'ref' => sprintf('ADTS-%05d', $r['id']),
        'created_at' => to_local_iso($r['created_at']),
        'updated_at' => to_local_iso($r['updated_at']),
        'name' => $r['name'],
        'email' => $r['email'],
        'phone' => $r['phone'],
        'organisation' => $r['organisation'],
        'audience' => $r['audience'],
        'services' => $r['services'] ? array_map('trim', explode(',', $r['services'])) : [],
        'message' => $r['message'],
        'source' => $r['source'],
        'page' => $r['page'],
        'status' => $r['status'],
        'assigned_to' => $r['assigned_to'] !== null ? (int) $r['assigned_to'] : null,
        'assigned_name' => $r['assigned_name'] ?? null,
        'follow_up_at' => $r['follow_up_at'],
        'spam_score' => (int) $r['spam_score'],
        'has_journey' => !empty($r['session_id']),
    ];
}

function event_row(array $e): array
{
    return [
        'at' => to_local_iso($e['occurred_at']),
        'type' => $e['type'],
        'name' => $e['name'],
        'path' => $e['path'],
        'meta' => $e['meta'] ? (json_decode($e['meta'], true) ?: null) : null,
    ];
}
