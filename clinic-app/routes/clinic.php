<?php

use App\Http\Controllers\QueueControlController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'module:clinic-queue-control,read'])
    ->prefix('clinic')
    ->name('clinic.')
    ->group(function () {
        Route::get('queue-control', [QueueControlController::class, 'index'])->name('queue-control.index');
        Route::post('queue-control/serve-next', [QueueControlController::class, 'serveNext'])->name('queue-control.serve-next');
        Route::post('queue-control/{queueTicket}/serve', [QueueControlController::class, 'serve'])->name('queue-control.serve');
        Route::post('queue-control/{queueTicket}/complete', [QueueControlController::class, 'complete'])->name('queue-control.complete');
        Route::post('queue-control/{queueTicket}/assign-doctor', [QueueControlController::class, 'assignDoctor'])->name('queue-control.assign-doctor');
        Route::post('queue-control/pause', [QueueControlController::class, 'pause'])->name('queue-control.pause');
        Route::post('queue-control/reset', [QueueControlController::class, 'reset'])->name('queue-control.reset');
    });
