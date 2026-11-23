<?php
/* ADTS API configuration.
   Copy to config.php in this folder — or, better, to ../../adts-config.php
   (outside public_html) — and fill in the values. Never commit the real file. */

return [
    // Hostinger → Databases → MySQL Databases
    'db' => ['host' => 'localhost', 'port' => 3306, 'name' => 'u000000000_adts', 'user' => 'u000000000_adts', 'pass' => 'CHANGE-ME'],

    // 64 random hex characters, e.g. from `openssl rand -hex 32`. Used to hash IPs and sign form tokens.
    'app_secret' => 'CHANGE-ME',

    // Exact origins allowed to call the API (scheme + host, no trailing slash).
    'allowed_origins' => ['https://adtstechnologies.com', 'https://www.adtstechnologies.com'],

    // Keep true on HTTPS sites (the dashboard cookie is only sent over HTTPS).
    'cookie_secure' => true,

    // Set true only if the site sits behind Cloudflare.
    'trust_cloudflare' => false,

    // Business time zone used for dashboard dates.
    'tz_offset' => '+05:30',

    // To create the first admin without SSH: set a long random token, POST to /api/setup.php, then clear it.
    'setup_token' => '',

    // Email the team when an enquiry arrives (uses PHP mail(); "from" should be a mailbox on your domain).
    'notify' => ['enabled' => true, 'to' => 'info@adtstechnologies.com', 'from' => 'no-reply@adtstechnologies.com'],

    // Anonymous analytics are deleted after this many days. Enquiries are kept until you delete them.
    'retention_days' => 395,

    'debug' => false,
];
