<?php
declare(strict_types=1);

/* GET /api/admin/export.php?<same filters as leads.php> — CSV download */

require __DIR__ . '/_admin.php';
method('GET');
$user = require_admin();

[$w, $args] = lead_filters($user);
$st = db()->prepare("SELECT l.*, u.name assigned_name FROM leads l LEFT JOIN admin_users u ON u.id = l.assigned_to $w ORDER BY l.created_at DESC LIMIT 10000");
$st->execute($args);

/* stop spreadsheet apps from treating visitor text as formulas */
$safe = function ($v): string {
    $s = (string) ($v ?? '');
    return preg_match('/^[=+\-@\t\r]/', $s) ? "'" . $s : $s;
};

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="adts-leads-' . gmdate('Y-m-d') . '.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM for Excel
fputcsv($out, ['Ref', 'Received', 'Status', 'Assigned to', 'Follow-up', 'Name', 'Email', 'Phone', 'Organisation', 'I am a', 'Services', 'Source', 'Message'], ',', '"', '\\');
foreach ($st->fetchAll() as $r) {
    $l = lead_row($r);
    fputcsv($out, array_map($safe, [$l['ref'], $l['created_at'], $l['status'], $l['assigned_name'], $l['follow_up_at'], $l['name'], $l['email'], $l['phone'],
        $l['organisation'], $l['audience'], implode(', ', $l['services']), $l['source'], $l['message']]), ',', '"', '\\');
}
fclose($out);
exit;
