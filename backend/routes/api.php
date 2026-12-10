<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PortfolioController;
use Illuminate\Support\Facades\Route;

// Public Portfolio API
Route::get('/portfolio', [PortfolioController::class, 'index']);
Route::get('/projects', [PortfolioController::class, 'projects']);
Route::get('/projects/{slug}', [PortfolioController::class, 'project']);
Route::post('/contact', [PortfolioController::class, 'contact'])->middleware('throttle:contact');

// Authentication
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::put('/auth/password', [AuthController::class, 'updatePassword']);

    Route::prefix('admin')->group(function () {
        Route::get('/overview', [AdminController::class, 'overview']);
        Route::get('/profile', [AdminController::class, 'getProfile']);
        Route::put('/profile', [AdminController::class, 'updateProfile']);
        Route::post('/upload', [AdminController::class, 'upload']);

        Route::get('/projects', [AdminController::class, 'projects']);
        Route::post('/projects', [AdminController::class, 'storeProject']);
        Route::put('/projects/{project}', [AdminController::class, 'updateProject']);
        Route::delete('/projects/{project}', [AdminController::class, 'destroyProject']);

        Route::get('/experiences', [AdminController::class, 'experiences']);
        Route::post('/experiences', [AdminController::class, 'storeExperience']);
        Route::put('/experiences/{experience}', [AdminController::class, 'updateExperience']);
        Route::delete('/experiences/{experience}', [AdminController::class, 'destroyExperience']);

        Route::get('/skills', [AdminController::class, 'skills']);
        Route::post('/skills', [AdminController::class, 'storeSkill']);
        Route::put('/skills/{skill}', [AdminController::class, 'updateSkill']);
        Route::delete('/skills/{skill}', [AdminController::class, 'destroySkill']);

        Route::get('/messages', [AdminController::class, 'messages']);
        Route::patch('/messages/{message}/read', [AdminController::class, 'toggleMessageRead']);
        Route::delete('/messages/{message}', [AdminController::class, 'destroyMessage']);
    });
});
