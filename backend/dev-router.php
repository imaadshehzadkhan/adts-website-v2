<?php
/* Local development only: php -S localhost:8080 -t backend backend/dev-router.php
   Mirrors the .htaccess rules (blocks config and lib files) for PHP's built-in server. */
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
if (preg_match('#^/api/(lib/|config|_bootstrap|admin/_admin|\.)#', $path) || !str_starts_with($path, '/api/') || !str_ends_with($path, '.php')) {
    http_response_code(404);
    exit;
}
$file = __DIR__ . $path;
if (!is_file($file)) { http_response_code(404); exit; }
chdir(dirname($file));
require $file;
