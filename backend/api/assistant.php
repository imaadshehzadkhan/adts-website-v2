<?php
declare(strict_types=1);

/* GET  /api/assistant.php           → starter questions for the assistant panel
   POST /api/assistant.php {q}        → answer a free-text question
   POST /api/assistant.php {qa_id}    → answer a suggested question directly */

require __DIR__ . '/_bootstrap.php';
require __DIR__ . '/lib/assistant.php';

const LOG_SOURCES = ['hero_prompt', 'ask_adts', 'services_explorer', 'assistant', 'contact'];

if (method('GET', 'POST') === 'GET') {
    $rows = db()->query('SELECT id, question FROM assistant_qa WHERE active = 1 ORDER BY sort_order, id LIMIT 6')->fetchAll();
    json_out(['ok' => true, 'suggestions' => array_map(fn($r) => ['id' => (int) $r['id'], 'question' => $r['question']], $rows)]);
}

$in = read_json(8000);
if (!rate_limit('assistant', 60, 600)) fail('You are asking very quickly — please wait a moment.', 429);

$context = [];
foreach (array_slice(is_array($in['services'] ?? null) ? $in['services'] : [], 0, 10) as $s) $context[] = clean_line($s, 60);

if (isset($in['qa_id'])) {
    $st = db()->prepare('SELECT id, question, answer, recommend, cta_label, cta_href FROM assistant_qa WHERE id = ? AND active = 1');
    $st->execute([(int) $in['qa_id']]);
    $qa = $st->fetch();
    if (!$qa) fail('That question is no longer available.', 404);
    $q = $qa['question'];
    $res = [
        'answered' => true, 'score' => 100, 'qa_id' => (int) $qa['id'], 'matched_question' => $qa['question'], 'answer' => $qa['answer'],
        'cta' => $qa['cta_href'] ? ['label' => $qa['cta_label'] ?: 'Learn more', 'href' => $qa['cta_href']] : null,
        'recommendations' => recommend_services($qa['question'], $context, $qa['recommend']),
        'related' => [],
    ];
} else {
    $q = clean_line($in['q'] ?? '', 300);
    if (mb_strlen($q) < 2) fail('Type a question to ask the assistant.');
    $res = assistant_answer($q, $context);
}

if ($res['answered']) db()->prepare('UPDATE assistant_qa SET hits = hits + 1 WHERE id = ?')->execute([$res['qa_id']]);

/* The question text is only kept when the visitor accepted analytics. */
if (($in['consent'] ?? false) === true && !is_bot(user_agent())) {
    $sid = is_uuid($in['sid'] ?? null) ? $in['sid'] : null;
    $source = in_array($in['source'] ?? '', LOG_SOURCES, true) ? $in['source'] : 'assistant';
    db()->prepare('INSERT INTO assistant_logs (created_at, session_id, source, query, qa_id, score, answered) VALUES (?, ?, ?, ?, ?, ?, ?)')
        ->execute([now(), $sid, $source, $q, $res['qa_id'], (int) $res['score'], $res['answered'] ? 1 : 0]);
}

unset($res['score']);
json_out(['ok' => true] + $res);
