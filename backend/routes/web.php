<?php

use Illuminate\Support\Facades\Route;

// Backend-only project: no Blade frontend. Kept for health checks / Sanctum
// CSRF cookie endpoint only.
Route::get('/', fn () => response()->json([
    'name' => 'HelpDesk SaaS API',
    'status' => 'ok',
    'docs' => '/api/documentation',
]));
