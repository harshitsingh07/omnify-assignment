<?php

// php artisan route:clear && php artisan config:clear && php artisan view:clear

use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\RegistrationController;
use Illuminate\Support\Facades\Route;

Route::get('/events', [EventController::class, 'index']);
Route::post('/events', [EventController::class, 'store']);
Route::post('/events/{event}/register', [RegistrationController::class, 'register']);
Route::get('/events/{event}/attendees', [RegistrationController::class, 'attendees']);
