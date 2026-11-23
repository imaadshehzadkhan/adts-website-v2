# ADTS website + Leads Dashboard — deployment & development

The website is a **static Next.js export** (`out/`) and the backend is **plain PHP 8.1+ with MySQL/MariaDB**
in `backend/api/`. On Hostinger shared hosting both live in `public_html`:

```
public_html/
├── index.html, about/, contact/, admin/, _next/ …   ← contents of out/ (incl. .htaccess)
└── api/                                             ← contents of backend/api/
    ├── track.php  enquiry.php  assistant.php  setup.php
    ├── admin/ …                                     ← dashboard API (sign-in required)
    └── lib/                                         ← blocked from the web by .htaccess
adts-config.php                                      ← one level ABOVE public_html (recommended)
```

## What it does

| Piece | Where |
|---|---|
| Consent banner + privacy notice | `components/privacy/`, `/privacy/` |
| Anonymous journey analytics (only after opt-in) | `lib/analytics.ts` → `api/track.php` |
| Enquiries from the contact page, the ADTS Assistant and the Services Explorer | `components/contact/useEnquiry.ts` → `api/enquiry.php` |
| ADTS Assistant (20 FAQ answers in MySQL, no paid AI) | `components/assistant/` → `api/assistant.php`, `api/lib/assistant.php` |
| Leads Dashboard | `/admin/` → `api/admin/*.php` |

**Privacy by design.** Nothing is tracked until the visitor clicks *Allow analytics* (Global Privacy Control is
honoured). Visitors are identified only by random IDs in their browser. Form *values* are never sent while typing —
only that a form was opened, started or abandoned. An enquiry is linked to its anonymous journey only if analytics
was allowed. IP addresses are never stored: a keyed hash that changes daily is used for rate limiting.

**Bot & abuse protection.** Signed time-trap token (≥3 s, ≤4 h), hidden honeypot field, per-IP-hash rate limits
(enquiries 6/h, assistant 60/10 min, tracking 300/5 min), bot user-agent filtering, payload size limits, spam scoring
(suspicious enquiries are filed under *Spam*, not lost), origin checks on every POST.

**Dashboard security.** bcrypt password hashes, HttpOnly + Secure + SameSite=Strict session cookie scoped to `/api/`,
session ID regenerated on sign-in, 2 h idle / 12 h absolute timeout, CSRF token on every change, sign-in throttling
(5 failures per email or 10 per IP in 15 min), constant-time sign-in, admin/member roles, `noindex` everywhere,
CSV export protected against formula injection, all SQL via prepared statements.

## Deploy to Hostinger

1. **Database** — hPanel → *Databases → MySQL Databases*: create a database and user. Open phpMyAdmin and import
   `backend/sql/schema.sql`, then `backend/sql/seed_assistant.sql`, then `backend/sql/assistant_update_2026_10.sql`
   (already live? import just the update file — it is safe to run more than once).
2. **Config** — copy `backend/api/config.sample.php` to `adts-config.php` **in the folder that contains
   `public_html`** (on Hostinger: `/home/uXXXXXXXXX/domains/your-domain/adts-config.php`) (or to `public_html/api/config.php`, which `.htaccess` blocks). Fill in the database details,
   a random `app_secret` (`openssl rand -hex 32`), your real domain(s) in `allowed_origins`, and the notification
   mailbox. Keep `cookie_secure => true` (the site must use HTTPS — enable SSL in hPanel first).
3. **Build the website** locally: `npm ci && npm run build` → this writes `out/`.
   (If the domain isn't `adtstechnologies.com`, set `NEXT_PUBLIC_SITE_URL=https://your-domain` before building.)
4. **Upload** — File Manager or FTP: the *contents* of `out/` into `public_html/` (make sure `.htaccess` comes
   along — it is a hidden file), and the *contents* of `backend/api/` into `public_html/api/`
   (do **not** upload `config.php` from your computer).
5. **First administrator** — either over SSH: `php backend/tools/create-admin.php "Your Name" you@domain.com`
   (upload `backend/tools/` outside `public_html` first), **or** without SSH: put a long random `setup_token`
   in the config and run
   ```bash
   curl -X POST https://your-domain/api/setup.php -H "Origin: https://your-domain" -H "Content-Type: text/plain" --data '{"token":"YOUR-SETUP-TOKEN","name":"Your Name","email":"you@domain.com","password":"a-long-password"}'
   ```
   then **remove `setup_token` from the config**. Setup refuses to run once an admin exists.
6. **Check** — open `https://your-domain/admin/`, sign in, add team members under *Team*. Send a test enquiry from
   `/contact/` and confirm it appears under *Leads* and arrives by email.

Notification emails use PHP `mail()`. On Hostinger the `from` address must be a mailbox on your domain
(create e.g. `no-reply@your-domain` in hPanel → Emails), otherwise messages may be rejected.

## Local development

```bash
# 1. database (MySQL 8 / MariaDB) — create a db + user, then:
mysql -u root adts_leads < backend/sql/schema.sql
mysql -u root adts_leads < backend/sql/seed_assistant.sql
mysql -u root adts_leads < backend/sql/assistant_update_2026_10.sql
# 2. config: copy backend/api/config.sample.php → backend/api/config.php, set cookie_secure => false and
#    allowed_origins => ['http://localhost:3001', 'http://localhost:8090']
php backend/tools/create-admin.php "Dev Admin" dev@adts.test
# 3. run the API and the site
php -S localhost:8080 -t backend backend/dev-router.php
npm run dev -- -p 3001          # uses NEXT_PUBLIC_API_BASE from .env.development
```

Production preview (static export + API on one origin, like Hostinger):

```bash
npm run build && php -S localhost:8090 backend/tools/serve-prod.php
```

## Tests

```bash
php backend/tests/assistant-cases.php     # 61 phrasings → expected answer or fallback
node backend/tests/api-journeys.mjs       # 58 end-to-end API checks (resets the LOCAL analytics/lead tables)
```

## Editing the assistant

Dashboard → *Assistant*. Each answer has a main question, alternative phrasings (one per line) and keywords.
Start a keyword with `!` to make it **decisive** (e.g. `!price`, `!demo`): it then wins over services the visitor
merely mentions ("how much does a mobile app cost" → pricing answer, recommending *Mobile app*).
Use *Try the assistant* to check a phrasing, and *Questions it couldn't answer* to find gaps.
