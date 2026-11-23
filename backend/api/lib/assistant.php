<?php
declare(strict_types=1);

/* ADTS Assistant — answers from the assistant_qa table using plain text
   matching (no paid AI). A question is scored against each entry's main
   question, alternative phrasings and keywords; below the confidence
   threshold the visitor is offered the enquiry form instead. */

const ANSWER_MIN_SCORE = 24;

const SERVICES = [
    'website'   => ['label' => 'Website development', 'href' => '/services/', 'words' => ['website', 'site', 'web', 'webpage', 'landing', 'portal', 'domain', 'online presence', 'redesign']],
    'ecommerce' => ['label' => 'E-commerce store', 'href' => '/services/', 'words' => ['ecommerce', 'e-commerce', 'shop', 'store', 'sell', 'cart', 'checkout', 'payment', 'products online']],
    'app'       => ['label' => 'Mobile app (Android & iOS)', 'href' => '/services/', 'words' => ['app', 'android', 'ios', 'iphone', 'mobile', 'play store', 'app store', 'application']],
    'software'  => ['label' => 'Custom software', 'href' => '/services/', 'words' => ['software', 'custom', 'automation', 'automate', 'dashboard', 'crm', 'system', 'billing', 'booking']],
    'erp'       => ['label' => 'ADTENZ school management & ERP', 'href' => '/products/#adtenz', 'words' => ['erp', 'school management', 'attendance', 'rfid', 'fees', 'fee', 'students', 'student', 'adtenz', 'timetable', 'report card', 'payroll', 'inventory', 'hr']],
    'social'    => ['label' => 'Social media management', 'href' => '/services/', 'words' => ['social', 'instagram', 'facebook', 'reels', 'reel', 'marketing', 'posts', 'branding', 'followers', 'content', 'youtube']],
    'marsiya'   => ['label' => 'Kashmiri Marsiya App', 'href' => '/products/#marsiya', 'words' => ['marsiya', 'noha', 'zakir', 'elegy', 'recitation']],
];

const STOPWORDS = ['a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'to', 'of', 'in', 'on', 'for', 'and', 'or', 'do', 'does', 'did',
    'you', 'your', 'yours', 'we', 'our', 'i', 'me', 'my', 'it', 'its', 'this', 'that', 'can', 'could', 'would', 'will', 'should', 'please',
    'with', 'about', 'what', 'which', 'who', 'how', 'any', 'some', 'have', 'has', 'get', 'want', 'need', 'like', 'just', 'also', 'from',
    'at', 'by', 'us', 'there', 'they', 'them', 'so', 'if', 'hi', 'hello', 'hey', 'adts', 'technologies', 'tell', 'know', 'make', 'build',
    'give', 'show', 'let', 'see', 'kindly', 'sir', 'maam', 'really', 'one', 'am', 'im', 'ok', 'okay', 'thanks', 'thank'];

function normalize_text(string $s): string
{
    $s = mb_strtolower($s);
    $s = str_replace(['e-commerce', "'"], ['ecommerce', ''], $s);
    $s = preg_replace('/[^\p{L}\p{N}]+/u', ' ', $s) ?? '';
    return trim(preg_replace('/\s+/', ' ', $s) ?? '');
}

function stem(string $w): string
{
    if (mb_strlen($w) <= 3) return $w;
    foreach (['ies' => 'y', 'ing' => '', 'ed' => '', 'es' => '', 's' => ''] as $suffix => $rep) {
        if (!str_ends_with($w, $suffix) || mb_strlen($w) - mb_strlen($suffix) < 3) continue;
        // "boxes", "classes" lose "es" but "websites", "services" only lose "s"; "business" keeps its "ss"
        if ($suffix === 'es' && !preg_match('/(s|x|z|ch|sh)es$/u', $w)) continue;
        if ($suffix === 's' && str_ends_with($w, 'ss')) return $w;
        return mb_substr($w, 0, -mb_strlen($suffix)) . $rep;
    }
    return $w;
}

/* @return string[] meaningful stemmed tokens */
function tokens(string $s, bool $keepStop = false): array
{
    $out = [];
    foreach (explode(' ', normalize_text($s)) as $w) {
        if ($w === '' || (!$keepStop && in_array($w, STOPWORDS, true))) continue;
        $out[] = stem($w);
    }
    return $out;
}

function split_list(?string $s, string $sep): array
{
    if ($s === null || $s === '') return [];
    $parts = $sep === "\n" ? preg_split('/\r\n|\r|\n|\\\\n/', $s) : explode($sep, $s);
    return array_values(array_filter(array_map('trim', $parts ?: []), fn($x) => $x !== ''));
}

/* Scores one knowledge-base entry against the visitor's question.
   Returns [score 0–100, coverage 0–1, phraseHit]. Coverage is the share of the
   question's meaningful words this entry knows about — a question that is mostly
   about something else ("weather in Kashmir") must not borrow a single keyword's match. */
function score_qa(array $qa, string $qNorm, array $qTok): array
{
    $phrases = array_merge([$qa['question']], split_list($qa['alternatives'], "\n"));
    foreach ($phrases as $p) if (normalize_text($p) === $qNorm) return [100, 1.0, true];
    if (!$qTok) return [0, 0.0, false];

    $score = 0;
    $phraseHit = false;
    $vocab = [];
    $qUnique = array_unique($qTok);
    foreach ($phrases as $p) {
        $pn = normalize_text($p);
        $pTok = tokens($p);
        foreach ($pTok as $t) $vocab[$t] = true;
        if (str_contains($pn, ' ') && str_contains(' ' . $qNorm . ' ', ' ' . $pn . ' ')) { $score = max($score, substr_count($pn, ' ') >= 2 ? 60 : 50); $phraseHit = true; }
        if ($pTok) {
            $common = count(array_intersect($qUnique, array_unique($pTok)));
            // overlap measured against both sides so short and long questions both work
            $overlap = $common / max(count($qUnique), 1) * 0.6 + $common / max(count(array_unique($pTok)), 1) * 0.4;
            $score = max($score, (int) round($overlap * 50));
        }
    }

    $qSet = array_flip($qTok);
    $covered = [];
    $decisive = false;
    foreach (split_list($qa['keywords'], ',') as $kw) {
        // "!price" marks a decisive keyword: it names what the visitor wants, so it outranks the service mentioned
        $isDecisive = str_starts_with($kw, '!');
        $kTok = array_values(array_filter(tokens(ltrim($kw, '!'), true), fn($t) => !in_array($t, STOPWORDS, true)));
        if (!$kTok) continue;
        foreach ($kTok as $t) $vocab[$t] = true;
        $all = true;
        foreach ($kTok as $t) { if (!isset($qSet[$t])) { $all = false; break; } }
        if ($all) {
            $score += count($kTok) > 1 ? 18 : 11;
            foreach ($kTok as $t) $covered[$t] = true;
            if ($isDecisive) $decisive = true;
        }
    }
    if ($decisive) $score += 45;
    $known = count(array_filter($qUnique, fn($t) => isset($vocab[$t])));
    $coverage = $known / count($qUnique);
    // a short question fully explained by keywords ("are you in srinagar") is a confident match
    $score += (int) round(count($covered) / count($qUnique) * 16);
    return [min($score, 100) + ($decisive ? 50 : 0), $coverage, $phraseHit || $decisive];
}

/* Services the question (or the visitor's selections) point to. */
function recommend_services(string $question, array $contextServices, string $qaRecommend = ''): array
{
    $qNorm = ' ' . normalize_text($question) . ' ';
    $keys = [];
    foreach (SERVICES as $key => $svc) {
        foreach ($svc['words'] as $w) {
            if (str_contains($qNorm, ' ' . normalize_text($w) . ' ') || str_contains($qNorm, ' ' . normalize_text($w) . 's ')) { $keys[$key] = true; break; }
        }
    }
    foreach (split_list($qaRecommend, ',') as $k) if (isset(SERVICES[$k])) $keys[$k] = true;
    foreach ($contextServices as $c) {
        $c = normalize_text((string) $c);
        foreach (SERVICES as $key => $svc) {
            foreach ($svc['words'] as $w) if (str_contains(' ' . $c . ' ', ' ' . normalize_text($w) . ' ')) { $keys[$key] = true; break; }
        }
    }
    $out = [];
    foreach (array_keys($keys) as $k) $out[] = ['key' => $k, 'label' => SERVICES[$k]['label'], 'href' => SERVICES[$k]['href']];
    return array_slice($out, 0, 3);
}

function assistant_answer(string $question, array $contextServices = []): array
{
    $qNorm = normalize_text($question);
    $qTok = tokens($question);
    $rows = db()->query('SELECT id, question, answer, keywords, alternatives, recommend, cta_label, cta_href FROM assistant_qa WHERE active = 1 ORDER BY sort_order, id')->fetchAll();

    $scored = [];
    foreach ($rows as $r) {
        [$score, $coverage, $phrase] = score_qa($r, $qNorm, $qTok);
        $scored[] = ['qa' => $r, 'score' => $score, 'coverage' => $coverage, 'phrase' => $phrase];
    }
    // entries that actually cover the question come first: "how much does a mobile app cost"
    // is a pricing question that mentions apps, not an apps question
    foreach ($scored as &$x) $x['eligible'] = $x['phrase'] || $x['coverage'] >= 0.6;
    unset($x);
    usort($scored, fn($a, $b) => [$b['eligible'], $b['score']] <=> [$a['eligible'], $a['score']]);

    $best = $scored[0] ?? null;
    $second = ($scored[1] ?? null) && $scored[1]['eligible'] ? $scored[1]['score'] : 0;
    $answered = $best && $best['eligible'] && $best['score'] >= ANSWER_MIN_SCORE && ($best['score'] >= 40 || $best['score'] - $second >= 4);

    $related = [];
    foreach (array_slice($scored, $answered ? 1 : 0, 6) as $s) {
        if ($s['score'] >= 12 && count($related) < 3) $related[] = ['id' => (int) $s['qa']['id'], 'question' => $s['qa']['question']];
    }

    $recs = recommend_services($question, $contextServices, $answered ? $best['qa']['recommend'] : '');

    if (!$answered) {
        return [
            'answered' => false,
            'score' => $best['score'] ?? 0,
            'qa_id' => null,
            'answer' => "I'm not sure I have the right answer to that. Send us a quick enquiry and someone from ADTS will reply to you personally.",
            'recommendations' => $recs,
            'related' => $related,
        ];
    }
    $qa = $best['qa'];
    return [
        'answered' => true,
        'score' => $best['score'],
        'qa_id' => (int) $qa['id'],
        'matched_question' => $qa['question'],
        'answer' => $qa['answer'],
        'cta' => $qa['cta_href'] ? ['label' => $qa['cta_label'] ?: 'Learn more', 'href' => $qa['cta_href']] : null,
        'recommendations' => $recs,
        'related' => $related,
    ];
}
