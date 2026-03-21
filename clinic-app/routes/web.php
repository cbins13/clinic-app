<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', 'login')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard')->middleware('module:dashboard,read');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
