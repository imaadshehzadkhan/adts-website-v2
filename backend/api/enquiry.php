<?php
declare(strict_types=1);

/* GET  /api/enquiry.php  → a signed form token (bot time-trap)
   POST /api/enquiry.php  → store an enquiry the visitor chose to send */

require __DIR__ . '/_bootstrap.php';

const AUDIENCES = ['School', 'Business', 'Startup', 'NGO', 'Something else'];
const SOURCES = ['contact_form', 'assistant', 'services_explorer'];
const MIN_FILL_SECONDS = 3;
const MAX_TOKEN_AGE = 4 * 3600;

function sign_token(int $ts): string
{
    $payload = $ts . '.' . bin2hex(random_bytes(8));
    return $payload . '.' . substr(hash_hmac('sha256', 'enq|' . $payload, (string) cfg('app_secret')), 0, 32);
}

function token_age(string $token): ?int
{
    $parts = explode('.', $token);
    if (count($parts) !== 3 || !ctype_digit($parts[0])) return null;
    $expected = substr(hash_hmac('sha256', 'enq|' . $parts[0] . '.' . $parts[1], (string) cfg('app_secret')), 0, 32);
    if (!hash_equals($expected, $parts[2])) return null;
    return time() - (int) $parts[0];
}

if (method('GET', 'POST') === 'GET') {
    json_out(['ok' => true, 'token' => sign_token(time())]);
}

require_allowed_origin();
$in = read_json(20000);

/* Bot traps. A filled honeypot gets a normal-looking reply and nothing is stored. */
if (clean_str($in['website'] ?? '', 200) !== '') json_out(['ok' => true, 'ref' => 'ADTS-' . random_int(100000, 999999)]);
$age = token_age(clean_str($in['token'] ?? '', 200));
if ($age === null || $age > MAX_TOKEN_AGE) fail('This form expired — please reload the page and try again.', 400, ['code' => 'token']);
if ($age < MIN_FILL_SECONDS) fail('That was quick! Please check your details and send again.', 400, ['code' => 'too_fast']);
if (!rate_limit('enquiry', 6, 3600)) fail('You have sent several enquiries already. Please email info@adtstechnologies.com or try again later.', 429);

/* Validation */
$errors = [];
$name = clean_line($in['name'] ?? '', 100);
$email = strtolower(clean_line($in['email'] ?? '', 190));
$phoneRaw = clean_line($in['phone'] ?? '', 32);
$phone = preg_replace('/[^\d+]/', '', $phoneRaw) ?? '';
$org = clean_line($in['organisation'] ?? '', 150);
$audience = clean_line($in['audience'] ?? '', 40);
$message = clean_str($in['message'] ?? '', 4000);
$source = in_array($in['source'] ?? '', SOURCES, true) ? $in['source'] : 'contact_form';
$page = clean_path($in['page'] ?? '/contact/');
$services = [];
foreach (array_slice(is_array($in['services'] ?? null) ? $in['services'] : [], 0, 10) as $s) {
    $s = clean_line($s, 60);
    if ($s !== '' && !in_array($s, $services, true)) $services[] = $s;
}

if (mb_strlen($name) < 2) $errors['name'] = 'Please tell us your name.';
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'That email address doesn\'t look right.';
if ($phone !== '' && !preg_match('/^\+?\d{7,15}$/', $phone)) $errors['phone'] = 'Please enter a valid phone number.';
if ($email === '' && $phone === '') $errors['email'] = 'Add an email or phone number so we can reply.';
if (mb_strlen($message) < 5) $errors['message'] = 'Please add a short message.';
if ($audience !== '' && !in_array($audience, AUDIENCES, true)) $audience = '';
if (($in['consent'] ?? false) !== true) $errors['consent'] = 'Please confirm we may use these details to reply to you.';
if ($errors) fail('Please check the highlighted fields.', 422, ['fields' => $errors]);

/* Spam heuristics — suspicious enquiries are kept but filed under "spam" for review. */
$spam = 0;
$links = preg_match_all('#https?://|www\.#i', $message);
if ($links >= 3) $spam += 2;
if (preg_match('/<a\s|\[url|\[link/i', $message)) $spam += 3;
if (preg_match('/\b(viagra|casino|crypto|bitcoin|loan offer|seo services|backlinks|guest post)\b/i', $message)) $spam += 2;
if (mb_strlen($message) > 40 && mb_strtoupper($message) === $message && preg_match('/\p{Lu}/u', $message)) $spam += 1;
$status = $spam >= 3 ? 'spam' : 'new';

/* Link to the anonymous journey only if the visitor accepted analytics. */
$sid = (($in['analytics'] ?? false) === true && is_uuid($in['sid'] ?? null)) ? $in['sid'] : null;

$pdo = db();
$pdo->beginTransaction();
$t = now();
$pdo->prepare('INSERT INTO leads (created_at, updated_at, name, email, phone, organisation, audience, services, message, source, page, session_id, status, spam_score, consent_version, ip_hash)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    ->execute([$t, $t, $name, $email ?: null, $phone ?: null, $org ?: null, $audience ?: null, $services ? implode(', ', $services) : null,
        $message, $source, $page, $sid, $status, $spam, CONSENT_VERSION, ip_hash()]);
$leadId = (int) $pdo->lastInsertId();
$pdo->prepare('INSERT INTO lead_activity (lead_id, admin_id, created_at, kind, body) VALUES (?, NULL, ?, ?, ?)')
    ->execute([$leadId, $t, 'created', 'Enquiry received via ' . str_replace('_', ' ', $source)]);
if ($sid) {
    $pdo->prepare('UPDATE sessions SET lead_id = ? WHERE session_id = ?')->execute([$leadId, $sid]);
    $pdo->prepare('INSERT INTO events (session_id, occurred_at, type, name, path, meta) VALUES (?, ?, ?, ?, ?, ?)')
        ->execute([$sid, $t . '.000', 'form_submit', 'Enquiry submitted', $page, json_encode(['form' => $source, 'lead' => $leadId])]);
}
$pdo->commit();

$ref = sprintf('ADTS-%05d', $leadId);

/* Email notification to the team (plain text; visitor data never goes into headers except a validated Reply-To). */
if (cfg('notify.enabled') && $status !== 'spam') {
    $lines = [
        "New enquiry $ref", '',
        "Name: $name",
        $org ? "Organisation: $org" : null,
        $email ? "Email: $email" : null,
        $phone ? "Phone: $phone" : null,
        $audience ? "I am a: $audience" : null,
        $services ? 'Interested in: ' . implode(', ', $services) : null,
        "Source: " . str_replace('_', ' ', $source), '',
        $message,
    ];
    $headers = ['From: ADTS Website <' . cfg('notify.from') . '>', 'Content-Type: text/plain; charset=UTF-8'];
    if ($email) $headers[] = 'Reply-To: ' . $email;
    @mail((string) cfg('notify.to'), "New enquiry $ref — " . mb_substr($name, 0, 60), implode("\n", array_filter($lines, fn($l) => $l !== null)), implode("\r\n", $headers));
}

json_out(['ok' => true, 'ref' => $ref]);
