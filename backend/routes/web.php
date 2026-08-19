<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return response()->json([
        'name' => 'SIM Aset IT - PT DAHANA',
        'version' => '1.0.0',
        'status' => 'running',
    ]);
});
