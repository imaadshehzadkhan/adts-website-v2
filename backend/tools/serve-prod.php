<?php
/* Local production preview — serves the static export (out/) and the PHP API
   from ONE origin, exactly like Hostinger does:
     npx next build && php -S localhost:8090 backend/tools/serve-prod.php
   Not for real hosting. */

$root = dirname(__DIR__, 2);
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');

if (str_starts_with($path, '/api/')) {
    if (preg_match('#^/api/(lib/|config|_bootstrap|admin/_admin|\.)#', $path) || !str_ends_with($path, '.php')) { http_response_code(404); exit; }
    $file = $root . '/backend' . $path;
    if (!is_file($file)) { http_response_code(404); exit; }
    chdir(dirname($file));
    require $file;
    return;
}

$out = $root . '/out';
$candidates = [$out . $path, rtrim($out . $path, '/') . '/index.html', $out . rtrim($path, '/') . '.html'];
foreach ($candidates as $f) {
    $real = realpath($f);
    if ($real && str_starts_with($real, $out) && is_file($real)) {
        if (is_dir($out . $path) && !str_ends_with($path, '/')) { header('Location: ' . $path . '/', true, 301); exit; } // Apache DirectorySlash
        $types = ['html' => 'text/html; charset=utf-8', 'js' => 'application/javascript', 'css' => 'text/css', 'json' => 'application/json', 'svg' => 'image/svg+xml',
            'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'webp' => 'image/webp', 'mp4' => 'video/mp4', 'woff2' => 'font/woff2', 'ico' => 'image/x-icon', 'txt' => 'text/plain'];
        $ext = strtolower(pathinfo($real, PATHINFO_EXTENSION));
        header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
        if ($ext === 'mp4') return false; // let the built-in server handle range requests
        readfile($real);
        return;
    }
}
http_response_code(404);
readfile($out . '/404.html');
