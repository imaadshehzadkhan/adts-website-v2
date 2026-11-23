<?php
declare(strict_types=1);

/* GET /api/admin/overview.php?from=YYYY-MM-DD&to=YYYY-MM-DD */

require __DIR__ . '/_admin.php';
method('GET');
require_admin();

[$from, $to, $fromUtc, $toUtc] = date_range(30);
$pdo = db();
$tz = tz_offset();

$one = function (string $sql, array $args) use ($pdo) { $st = $pdo->prepare($sql); $st->execute($args); return $st->fetchColumn(); };
$all = function (string $sql, array $args) use ($pdo) { $st = $pdo->prepare($sql); $st->execute($args); return $st->fetchAll(); };
$r = [$fromUtc, $toUtc];

/* sessions that had a given event type, within sessions started in range */
$sessWith = fn(string $type) => (int) $one(
    'SELECT COUNT(DISTINCT e.session_id) FROM events e JOIN sessions s ON s.session_id = e.session_id
     WHERE s.started_at >= ? AND s.started_at < ? AND e.type = ?', [$fromUtc, $toUtc, $type]);
$eventCount = fn(string $type) => (int) $one('SELECT COUNT(*) FROM events WHERE occurred_at >= ? AND occurred_at < ? AND type = ?', [$fromUtc, $toUtc, $type]);

$sessions = (int) $one('SELECT COUNT(*) FROM sessions WHERE started_at >= ? AND started_at < ?', $r);
$visitors = (int) $one('SELECT COUNT(DISTINCT visitor_id) FROM sessions WHERE started_at >= ? AND started_at < ?', $r);
$pageViews = $eventCount('page_view');
$formOpenSessions = $sessWith('form_open');
$formStartSessions = $sessWith('form_start');
$submitSessions = (int) $one('SELECT COUNT(DISTINCT s.session_id) FROM sessions s JOIN leads l ON l.session_id = s.session_id
                              WHERE s.started_at >= ? AND s.started_at < ? AND l.status <> \'spam\'', $r);
/* abandoned = started a form but never submitted one in the same session */
$abandoned = (int) $one(
    'SELECT COUNT(*) FROM (SELECT e.session_id FROM events e JOIN sessions s ON s.session_id = e.session_id
       WHERE s.started_at >= ? AND s.started_at < ? AND e.type = \'form_start\' GROUP BY e.session_id) st
     WHERE NOT EXISTS (SELECT 1 FROM leads l WHERE l.session_id = st.session_id)', $r);
$engaged = (int) $one(
    'SELECT COUNT(DISTINCT e.session_id) FROM events e JOIN sessions s ON s.session_id = e.session_id
     WHERE s.started_at >= ? AND s.started_at < ? AND e.type IN (\'consultation_click\', \'whatsapp_click\', \'service_select\', \'assistant_open\', \'form_open\')', $r);

$leadsAll = (int) $one('SELECT COUNT(*) FROM leads WHERE created_at >= ? AND created_at < ? AND status <> \'spam\'', $r);
$leadsSpam = (int) $one('SELECT COUNT(*) FROM leads WHERE created_at >= ? AND created_at < ? AND status = \'spam\'', $r);
$todayLocal = gmdate('Y-m-d', time() + tz_seconds());
$followDue = (int) $one('SELECT COUNT(*) FROM leads WHERE follow_up_at IS NOT NULL AND follow_up_at <= ? AND status IN (\'new\',\'contacted\',\'qualified\',\'proposal\')', [$todayLocal]);
$newLeads = (int) $one('SELECT COUNT(*) FROM leads WHERE status = \'new\'', []);

/* daily series in local time */
$days = [];
for ($d = strtotime($from . ' UTC'); $d <= strtotime($to . ' UTC'); $d += 86400) $days[gmdate('Y-m-d', $d)] = ['date' => gmdate('Y-m-d', $d), 'sessions' => 0, 'leads' => 0];
foreach ($all("SELECT DATE(CONVERT_TZ(started_at, '+00:00', '$tz')) d, COUNT(*) c FROM sessions WHERE started_at >= ? AND started_at < ? GROUP BY d", $r) as $row) {
    if (isset($days[$row['d']])) $days[$row['d']]['sessions'] = (int) $row['c'];
}
foreach ($all("SELECT DATE(CONVERT_TZ(created_at, '+00:00', '$tz')) d, COUNT(*) c FROM leads WHERE created_at >= ? AND created_at < ? AND status <> 'spam' GROUP BY d", $r) as $row) {
    if (isset($days[$row['d']])) $days[$row['d']]['leads'] = (int) $row['c'];
}

$topPages = $all('SELECT path, COUNT(*) views, COUNT(DISTINCT session_id) sessions FROM events
                  WHERE occurred_at >= ? AND occurred_at < ? AND type = \'page_view\' GROUP BY path ORDER BY views DESC LIMIT 10', $r);
$topClicks = $all('SELECT type, name, COUNT(*) clicks, COUNT(DISTINCT session_id) sessions FROM events
                   WHERE occurred_at >= ? AND occurred_at < ? AND type IN (\'click\', \'consultation_click\', \'whatsapp_click\', \'phone_click\', \'email_click\', \'outbound_click\') AND name IS NOT NULL
                   GROUP BY type, name ORDER BY clicks DESC LIMIT 12', $r);
$services = $all('SELECT name, COUNT(*) selections, COUNT(DISTINCT session_id) sessions FROM events
                  WHERE occurred_at >= ? AND occurred_at < ? AND type = \'service_select\' AND name IS NOT NULL
                  GROUP BY name ORDER BY selections DESC LIMIT 12', $r);
$sources = $all("SELECT COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, ''), 'Direct') source, COUNT(*) sessions,
                        SUM(lead_id IS NOT NULL) leads
                 FROM sessions WHERE started_at >= ? AND started_at < ? GROUP BY source ORDER BY sessions DESC LIMIT 10", $r);
$devices = $all('SELECT device, COUNT(*) sessions FROM sessions WHERE started_at >= ? AND started_at < ? GROUP BY device ORDER BY sessions DESC', $r);
$pipeline = $all('SELECT status, COUNT(*) c FROM leads GROUP BY status', []);
$leadSources = $all('SELECT source, COUNT(*) c FROM leads WHERE created_at >= ? AND created_at < ? AND status <> \'spam\' GROUP BY source', $r);

$aAsked = (int) $one('SELECT COUNT(*) FROM assistant_logs WHERE created_at >= ? AND created_at < ?', $r);
$aAnswered = (int) $one('SELECT COUNT(*) FROM assistant_logs WHERE created_at >= ? AND created_at < ? AND answered = 1', $r);

$pct = fn(int $a, int $b) => $b > 0 ? round($a / $b * 100, 1) : 0.0;

/* ── the same-length period just before this one, for "up/down vs before" ── */
$len = strtotime($toUtc . ' UTC') - strtotime($fromUtc . ' UTC');
$pFrom = gmdate('Y-m-d H:i:s', strtotime($fromUtc . ' UTC') - $len);
$pr = [$pFrom, $fromUtc];
$pSessions = (int) $one('SELECT COUNT(*) FROM sessions WHERE started_at >= ? AND started_at < ?', $pr);
$pLeadSessions = (int) $one('SELECT COUNT(DISTINCT s.session_id) FROM sessions s JOIN leads l ON l.session_id = s.session_id
                             WHERE s.started_at >= ? AND s.started_at < ? AND l.status <> \'spam\'', $pr);
$pEvents = fn(string $type) => (int) $one('SELECT COUNT(*) FROM events WHERE occurred_at >= ? AND occurred_at < ? AND type = ?', [$pFrom, $fromUtc, $type]);
$previous = [
    'sessions' => $pSessions,
    'visitors' => (int) $one('SELECT COUNT(DISTINCT visitor_id) FROM sessions WHERE started_at >= ? AND started_at < ?', $pr),
    'page_views' => $pEvents('page_view'),
    'leads' => (int) $one('SELECT COUNT(*) FROM leads WHERE created_at >= ? AND created_at < ? AND status <> \'spam\'', $pr),
    'consultation_clicks' => $pEvents('consultation_click'),
    'whatsapp_clicks' => $pEvents('whatsapp_click'),
    'conversion_rate' => $pct($pLeadSessions, $pSessions),
];

/* ── right now: anyone active in the last 5 minutes ── */
$live = (int) $one('SELECT COUNT(*) FROM sessions WHERE last_seen_at >= ?', [gmdate('Y-m-d H:i:s', time() - 300)]);

/* ── engagement: time on page, scroll depth, bounce ── */
$num = fn(string $key) => "CAST(JSON_UNQUOTE(JSON_EXTRACT(meta, '$.$key')) AS UNSIGNED)";
$eng = $all("SELECT AVG(LEAST({$num('seconds')}, 1800)) secs, AVG({$num('depth')}) depth, COUNT(*) n FROM events
             WHERE occurred_at >= ? AND occurred_at < ? AND type = 'page_leave'", $r)[0] ?? [];
$bounced = (int) $one(
    "SELECT COUNT(*) FROM sessions s WHERE s.started_at >= ? AND s.started_at < ? AND s.page_views <= 1
       AND NOT EXISTS (SELECT 1 FROM events e WHERE e.session_id = s.session_id
                       AND e.type IN ('consultation_click','whatsapp_click','phone_click','email_click','service_select','assistant_open','form_open','click'))", $r);
$pageEngagement = $all("SELECT path, COUNT(*) leaves, AVG(LEAST({$num('seconds')}, 1800)) secs, AVG({$num('depth')}) depth FROM events
                        WHERE occurred_at >= ? AND occurred_at < ? AND type = 'page_leave' GROUP BY path ORDER BY leaves DESC LIMIT 8", $r);
$depthReach = [];
foreach ([25, 50, 75, 100] as $d) {
    $depthReach[] = ['depth' => $d, 'pages' => (int) $one("SELECT COUNT(DISTINCT session_id, path) FROM events
        WHERE occurred_at >= ? AND occurred_at < ? AND type = 'scroll_depth' AND {$num('depth')} = ?", [$fromUtc, $toUtc, $d])];
}
$sectionsSeen = $all("SELECT name, COUNT(DISTINCT session_id) sessions FROM events
                      WHERE occurred_at >= ? AND occurred_at < ? AND type = 'section_view' AND path = '/' AND name IS NOT NULL
                      GROUP BY name ORDER BY sessions DESC LIMIT 12", $r);

/* ── every form, step by step ── */
$FORMS = [
    'contact_form' => ['Contact page form', 'contact_form'],
    'assistant_enquiry' => ['Assistant enquiry', 'assistant'],
    'services_explorer' => ['Services planner', 'services_explorer'],
    'whatsapp_chat' => ['WhatsApp chat box', null],
];
$formStat = function (string $type) use ($all, $r) {
    $out = [];
    foreach ($all("SELECT JSON_UNQUOTE(JSON_EXTRACT(meta, '$.form')) f, COUNT(DISTINCT session_id) c FROM events
                   WHERE occurred_at >= ? AND occurred_at < ? AND type = ? GROUP BY f", [...$r, $type]) as $row) {
        if ($row['f'] !== null) $out[$row['f']] = (int) $row['c'];
    }
    return $out;
};
$fOpen = $formStat('form_open'); $fStart = $formStat('form_start'); $fAbandon = $formStat('form_abandon'); $fError = $formStat('form_error');
$fSubmit = array_column($leadSources, 'c', 'source');
$abandonSecs = array_column($all("SELECT JSON_UNQUOTE(JSON_EXTRACT(meta, '$.form')) f, AVG({$num('seconds')}) s FROM events
                                  WHERE occurred_at >= ? AND occurred_at < ? AND type = 'form_abandon' GROUP BY f", $r), 's', 'f');
$forms = [];
foreach ($FORMS as $key => [$label, $leadSource]) {
    $submitted = $leadSource ? (int) ($fSubmit[$leadSource] ?? 0) : null;
    $started = $fStart[$key] ?? 0;
    $forms[] = [
        'key' => $key, 'label' => $label,
        'opened' => $fOpen[$key] ?? 0, 'started' => $started,
        'errors' => $fError[$key] ?? 0, 'abandoned' => $fAbandon[$key] ?? 0,
        'submitted' => $submitted,
        'completion' => $submitted !== null && $started ? round(min($submitted, $started) / $started * 100, 1) : null,
        'abandon_seconds' => isset($abandonSecs[$key]) ? (int) round((float) $abandonSecs[$key]) : null,
    ];
}

/* ── how people get in touch ── */
$contactMethods = [
    ['method' => 'Enquiry forms', 'count' => $leadsAll],
    ['method' => 'WhatsApp', 'count' => $eventCount('whatsapp_click')],
    ['method' => 'Phone call', 'count' => $eventCount('phone_click')],
    ['method' => 'Email', 'count' => $eventCount('email_click')],
    ['method' => 'Consultation buttons', 'count' => $eventCount('consultation_click')],
];

/* ── when visitors come (local hour) ── */
$hours = array_fill(0, 24, 0);
foreach ($all("SELECT HOUR(CONVERT_TZ(started_at, '+00:00', '$tz')) h, COUNT(*) c FROM sessions WHERE started_at >= ? AND started_at < ? GROUP BY h", $r) as $row) {
    $hours[(int) $row['h']] = (int) $row['c'];
}

/* ── latest enquiries ── */
$recentLeads = $all('SELECT id, created_at, name, organisation, services, source, status FROM leads WHERE status <> \'spam\' ORDER BY created_at DESC LIMIT 6', []);

json_out(['ok' => true, 'range' => ['from' => $from, 'to' => $to],
    'kpis' => [
        'sessions' => $sessions,
        'visitors' => $visitors,
        'page_views' => $pageViews,
        'consultation_clicks' => $eventCount('consultation_click'),
        'whatsapp_clicks' => $eventCount('whatsapp_click'),
        'service_selections' => $eventCount('service_select'),
        'forms_opened' => $formOpenSessions,
        'forms_started' => $formStartSessions,
        'forms_abandoned' => $abandoned,
        'leads' => $leadsAll,
        'leads_tracked' => $submitSessions,
        'spam' => $leadsSpam,
        'conversion_rate' => $pct($submitSessions, $sessions),
        'form_completion_rate' => $pct($submitSessions, $formStartSessions),
        'new_leads' => $newLeads,
        'follow_ups_due' => $followDue,
        'assistant_questions' => $aAsked,
        'assistant_answer_rate' => $pct($aAnswered, $aAsked),
    ],
    'series' => array_values($days),
    'funnel' => [
        ['step' => 'Sessions', 'count' => $sessions],
        ['step' => 'Engaged (CTA, service, assistant)', 'count' => $engaged],
        ['step' => 'Opened an enquiry form', 'count' => $formOpenSessions],
        ['step' => 'Started filling it in', 'count' => $formStartSessions],
        ['step' => 'Submitted an enquiry', 'count' => $submitSessions],
    ],
    'top_pages' => array_map(fn($x) => ['path' => $x['path'], 'views' => (int) $x['views'], 'sessions' => (int) $x['sessions']], $topPages),
    'top_clicks' => array_map(fn($x) => ['type' => $x['type'], 'name' => $x['name'], 'clicks' => (int) $x['clicks'], 'sessions' => (int) $x['sessions']], $topClicks),
    'services' => array_map(fn($x) => ['name' => $x['name'], 'selections' => (int) $x['selections'], 'sessions' => (int) $x['sessions']], $services),
    'sources' => array_map(fn($x) => ['source' => $x['source'], 'sessions' => (int) $x['sessions'], 'leads' => (int) $x['leads']], $sources),
    'devices' => array_map(fn($x) => ['device' => $x['device'], 'sessions' => (int) $x['sessions']], $devices),
    'pipeline' => array_column(array_map(fn($x) => ['status' => $x['status'], 'c' => (int) $x['c']], $pipeline), 'c', 'status'),
    'lead_sources' => array_column(array_map(fn($x) => ['source' => $x['source'], 'c' => (int) $x['c']], $leadSources), 'c', 'source'),
    'previous' => $previous,
    'live' => $live,
    'engagement' => [
        'avg_seconds' => (int) round((float) ($eng['secs'] ?? 0)),
        'avg_depth' => (int) round((float) ($eng['depth'] ?? 0)),
        'measured_pages' => (int) ($eng['n'] ?? 0),
        'bounce_rate' => $pct($bounced, $sessions),
        'phone_clicks' => $eventCount('phone_click'),
        'email_clicks' => $eventCount('email_click'),
        'outbound_clicks' => $eventCount('outbound_click'),
    ],
    'page_engagement' => array_map(fn($x) => ['path' => $x['path'], 'leaves' => (int) $x['leaves'], 'seconds' => (int) round((float) $x['secs']), 'depth' => (int) round((float) $x['depth'])], $pageEngagement),
    'depth_reach' => $depthReach,
    'sections_seen' => array_map(fn($x) => ['name' => $x['name'], 'sessions' => (int) $x['sessions']], $sectionsSeen),
    'forms' => $forms,
    'contact_methods' => $contactMethods,
    'hours' => $hours,
    'recent_leads' => array_map(fn($x) => ['id' => (int) $x['id'], 'created_at' => $x['created_at'], 'name' => $x['name'], 'organisation' => $x['organisation'], 'services' => $x['services'], 'source' => $x['source'], 'status' => $x['status']], $recentLeads),
]);
