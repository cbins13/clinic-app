<?php

use App\Http\Controllers\Admin\ModuleCategoryController;
use App\Http\Controllers\Admin\ModuleController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:Administrator'])->prefix('admin')->name('admin.')->group(function () {

    Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('roles', RoleController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::put('roles/{role}/modules', [RoleController::class, 'syncModules'])->name('roles.sync-modules');
    Route::apiResource('module-categories', ModuleCategoryController::class);
    Route::apiResource('modules', ModuleController::class);
});
