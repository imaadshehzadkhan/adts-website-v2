<?php
declare(strict_types=1);

/* GET  /api/admin/assistant.php — knowledge base + questions it couldn't answer
   POST /api/admin/assistant.php {action:'save', id?, question, answer, keywords, alternatives, recommend, cta_label, cta_href, active, sort_order}
                                 {action:'delete', id}   {action:'test', q} */

require __DIR__ . '/_admin.php';
require dirname(__DIR__) . '/lib/assistant.php';
$m = method('GET', 'POST');
$me = require_admin();

function kb(): array
{
    $rows = db()->query('SELECT * FROM assistant_qa ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['id' => (int) $r['id'], 'question' => $r['question'], 'answer' => $r['answer'], 'keywords' => $r['keywords'],
        'alternatives' => implode("\n", split_list($r['alternatives'], "\n")), 'recommend' => $r['recommend'], 'cta_label' => $r['cta_label'],
        'cta_href' => $r['cta_href'], 'active' => (bool) $r['active'], 'sort_order' => (int) $r['sort_order'], 'hits' => (int) $r['hits']], $rows);
}

if ($m === 'GET') {
    [$from, $to, $fromUtc, $toUtc] = date_range(30);
    $st = db()->prepare('SELECT query, COUNT(*) times, MAX(created_at) last_at FROM assistant_logs
                         WHERE answered = 0 AND created_at >= ? AND created_at < ? GROUP BY query ORDER BY times DESC, last_at DESC LIMIT 50');
    $st->execute([$fromUtc, $toUtc]);
    $unanswered = array_map(fn($r) => ['query' => $r['query'], 'times' => (int) $r['times'], 'last_at' => to_local_iso($r['last_at'])], $st->fetchAll());
    $st = db()->prepare('SELECT COUNT(*) asked, COALESCE(SUM(answered), 0) answered FROM assistant_logs WHERE created_at >= ? AND created_at < ?');
    $st->execute([$fromUtc, $toUtc]);
    $stats = $st->fetch();
    json_out(['ok' => true, 'items' => kb(), 'unanswered' => $unanswered, 'stats' => ['asked' => (int) $stats['asked'], 'answered' => (int) $stats['answered']],
        'services' => array_map(fn($k, $v) => ['key' => $k, 'label' => $v['label']], array_keys(SERVICES), SERVICES)]);
}

require_csrf();
$in = read_json(20000);
$action = $in['action'] ?? '';

if ($action === 'test') {
    $q = clean_line($in['q'] ?? '', 300);
    if ($q === '') fail('Type a question to test.', 422);
    json_out(['ok' => true, 'result' => assistant_answer($q)]);
}

if ($me['role'] !== 'admin') fail('Only administrators can edit the assistant.', 403);

if ($action === 'delete') {
    db()->prepare('DELETE FROM assistant_qa WHERE id = ?')->execute([(int) ($in['id'] ?? 0)]);
    json_out(['ok' => true, 'items' => kb()]);
}

if ($action === 'save') {
    $question = clean_line($in['question'] ?? '', 255);
    $answer = clean_str($in['answer'] ?? '', 3000);
    if (mb_strlen($question) < 5) fail('Write the question.', 422);
    if (mb_strlen($answer) < 5) fail('Write the answer.', 422);
    $keywords = implode(',', array_filter(array_map(fn($k) => clean_line($k, 60), explode(',', (string) ($in['keywords'] ?? ''))), fn($k) => $k !== ''));
    $alts = implode("\n", array_slice(array_filter(array_map(fn($a) => clean_line($a, 200), split_list((string) ($in['alternatives'] ?? ''), "\n")), fn($a) => $a !== ''), 0, 30));
    $recommend = implode(',', array_filter(explode(',', (string) ($in['recommend'] ?? '')), fn($k) => isset(SERVICES[trim($k)])));
    $ctaHref = clean_line($in['cta_href'] ?? '', 190);
    if ($ctaHref !== '' && !preg_match('#^(/[A-Za-z0-9/_\-.\#]*|https://[^\s]+)$#', $ctaHref)) fail('The link must start with / or https://', 422);
    $vals = [$question, $answer, mb_substr($keywords, 0, 500), $alts, $recommend, clean_line($in['cta_label'] ?? '', 60) ?: null, $ctaHref ?: null,
        !empty($in['active']) ? 1 : 0, (int) ($in['sort_order'] ?? 100), now()];
    if (!empty($in['id'])) {
        $vals[] = (int) $in['id'];
        db()->prepare('UPDATE assistant_qa SET question=?, answer=?, keywords=?, alternatives=?, recommend=?, cta_label=?, cta_href=?, active=?, sort_order=?, updated_at=? WHERE id=?')->execute($vals);
    } else {
        db()->prepare('INSERT INTO assistant_qa (question, answer, keywords, alternatives, recommend, cta_label, cta_href, active, sort_order, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)')->execute($vals);
    }
    json_out(['ok' => true, 'items' => kb()]);
}

fail('Unknown action.', 400);
