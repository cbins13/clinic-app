<?php

use App\Http\Controllers\QueueTicketController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', 'login')->name('home');

Route::get('medical-clinic-queue', [QueueTicketController::class, 'create'])->name('queue.create');
Route::post('medical-clinic-queue', [QueueTicketController::class, 'store'])->name('queue.store');
Route::delete('medical-clinic-queue/{queueTicket}', [QueueTicketController::class, 'destroy'])->name('queue.destroy');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard')->middleware('module:dashboard,read');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
