<?php

use Illuminate\Http\Request;

define('LARAVEL_START', time());

if (file_exists($maintenance = __DIR__.'/../bootstrap/cache/maintenance.php')) {
    require $maintenance;
}

require __DIR__.'/../vendor/autoload.php';

(require_once __DIR__.'/../bootstrap/app.php')
    ->handleRequest(Request::capture());
