<?php
declare(strict_types=1);

/* POST /api/track.php — anonymous analytics events.
   Only accepted when analytics is on for the visitor (`consent: true`). Nothing typed
   into forms is ever accepted here: event metadata is limited to a small,
   fixed set of non-personal keys. */

require __DIR__ . '/_bootstrap.php';
method('POST');

const EVENT_TYPES = [
    'page_view', 'click', 'consultation_click', 'whatsapp_click', 'service_select',
    'form_open', 'form_start', 'form_abandon', 'form_submit',
    'assistant_open', 'assistant_query', 'assistant_fallback',
    'form_error', 'phone_click', 'email_click', 'outbound_click',
    'scroll_depth', 'section_view', 'page_leave',
];
const META_KEYS = ['form' => 40, 'label' => 80, 'href' => 190, 'service' => 80, 'audience' => 40, 'source' => 30, 'fields' => 0, 'answered' => 0, 'qa' => 0, 'seconds' => 0, 'depth' => 0, 'section' => 60];

$in = read_json(24000);
if (($in['consent'] ?? false) !== true) json_out(['ok' => true, 'stored' => 0]);   // analytics turned off → nothing stored
$ua = user_agent();
if (is_bot($ua)) json_out(['ok' => true, 'stored' => 0]);
if (!is_uuid($in['sid'] ?? null) || !is_uuid($in['vid'] ?? null)) fail('Invalid session.');
if (!rate_limit('track', 300, 300)) fail('Too many requests.', 429);

$events = is_array($in['events'] ?? null) ? array_slice($in['events'], 0, 40) : [];
if (!$events) json_out(['ok' => true, 'stored' => 0]);

$sid = $in['sid'];
$ctx = is_array($in['ctx'] ?? null) ? $in['ctx'] : [];
$clientNow = is_numeric($ctx['now'] ?? null) ? (float) $ctx['now'] : null;
$serverNow = microtime(true);

$rows = [];
$pageViews = 0;
foreach ($events as $e) {
    if (!is_array($e)) continue;
    $type = (string) ($e['t'] ?? '');
    if (!in_array($type, EVENT_TYPES, true)) continue;
    // place the event on the server clock using the client's relative offset (max 1 h back)
    $ago = ($clientNow !== null && is_numeric($e['ts'] ?? null)) ? max(0, min(3600, ($clientNow - (float) $e['ts']) / 1000)) : 0;
    $meta = [];
    foreach (META_KEYS as $k => $max) {
        if (!array_key_exists($k, $e['m'] ?? [])) continue;
        $v = $e['m'][$k];
        if ($max === 0) {
            if (is_bool($v)) $meta[$k] = $v;
            elseif (is_numeric($v)) $meta[$k] = (int) $v;
        } else {
            $s = $k === 'href' ? clean_href($v) : clean_line($v, $max);
            if ($s !== '') $meta[$k] = $s;
        }
    }
    if ($type === 'page_view') $pageViews++;
    $rows[] = [
        gmdate('Y-m-d H:i:s', (int) ($serverNow - $ago)) . sprintf('.%03d', (int) (fmod($serverNow - $ago, 1) * 1000)),
        $type,
        clean_line($e['n'] ?? '', 160) ?: null,
        clean_path($e['p'] ?? '/'),
        $meta ? json_encode($meta, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) : null,
    ];
}
if (!$rows) json_out(['ok' => true, 'stored' => 0]);

/* links: keep internal paths and the host of external links, never query strings */
function clean_href($v): string
{
    $s = clean_str($v, 400);
    if ($s === '') return '';
    if (str_starts_with($s, 'mailto:')) return 'mailto';
    if (str_starts_with($s, 'tel:')) return 'tel';
    $host = parse_url($s, PHP_URL_HOST);
    if ($host) return mb_substr(strtolower($host), 0, 190);
    return clean_path($s);
}

function device_of(string $ua, int $width): string
{
    if (preg_match('/iPad|Tablet|Nexus 7|Nexus 10|SM-T|Kindle/i', $ua)) return 'tablet';
    if (preg_match('/Mobi|Android|iPhone|iPod/i', $ua)) return 'mobile';
    if ($width > 0 && $width < 768) return 'mobile';
    return 'desktop';
}

function browser_of(string $ua): string
{
    foreach (['Edg/' => 'Edge', 'OPR/' => 'Opera', 'SamsungBrowser' => 'Samsung', 'Firefox/' => 'Firefox', 'CriOS' => 'Chrome', 'Chrome/' => 'Chrome', 'Safari/' => 'Safari'] as $needle => $name) {
        if (str_contains($ua, $needle)) return $name;
    }
    return 'Other';
}

function os_of(string $ua): string
{
    foreach (['iPhone' => 'iOS', 'iPad' => 'iPadOS', 'Android' => 'Android', 'Windows' => 'Windows', 'Mac OS X' => 'macOS', 'CrOS' => 'ChromeOS', 'Linux' => 'Linux'] as $needle => $name) {
        if (str_contains($ua, $needle)) return $name;
    }
    return 'Other';
}

$pdo = db();
$pdo->beginTransaction();

$ref = clean_str($ctx['ref'] ?? '', 500);
$refHost = $ref ? strtolower((string) parse_url($ref, PHP_URL_HOST)) : '';
$ownHosts = array_map(fn($o) => (string) parse_url($o, PHP_URL_HOST), (array) cfg('allowed_origins', []));
if (in_array($refHost, $ownHosts, true)) $refHost = '';

$t = now();
$st = $pdo->prepare('INSERT INTO sessions (session_id, visitor_id, started_at, last_seen_at, landing_page, referrer_host, utm_source, utm_medium, utm_campaign, device, browser, os, page_views, event_count)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                     ON DUPLICATE KEY UPDATE last_seen_at = VALUES(last_seen_at), page_views = page_views + VALUES(page_views), event_count = event_count + VALUES(event_count)');
$st->execute([
    $sid, $in['vid'], $t, $t, clean_path($ctx['landing'] ?? ($rows[0][3] ?? '/')),
    $refHost !== '' ? mb_substr($refHost, 0, 190) : null,
    clean_line($ctx['utm_source'] ?? '', 100) ?: null,
    clean_line($ctx['utm_medium'] ?? '', 100) ?: null,
    clean_line($ctx['utm_campaign'] ?? '', 100) ?: null,
    device_of($ua, (int) ($ctx['w'] ?? 0)), browser_of($ua), os_of($ua),
    $pageViews, count($rows),
]);

$ins = $pdo->prepare('INSERT INTO events (session_id, occurred_at, type, name, path, meta) VALUES (?, ?, ?, ?, ?, ?)');
foreach ($rows as $r) $ins->execute([$sid, ...$r]);
$pdo->commit();

// keep the analytics tables within the retention period
if (random_int(1, 500) === 1) {
    $cut = gmdate('Y-m-d H:i:s', time() - 86400 * (int) cfg('retention_days', 395));
    $pdo->prepare('DELETE FROM events WHERE occurred_at < ?')->execute([$cut]);
    $pdo->prepare('DELETE FROM sessions WHERE last_seen_at < ? AND lead_id IS NULL')->execute([$cut]);
    $pdo->prepare('DELETE FROM assistant_logs WHERE created_at < ?')->execute([$cut]);
}

json_out(['ok' => true, 'stored' => count($rows)]);
