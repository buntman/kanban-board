<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectCardController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (auth()->check()) {
        return to_route('projects.index');
    }

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
});

Route::get('/dashboard', function () {
    return to_route('projects.index');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/photo', [ProfileController::class, 'updatePhoto'])->name('profile.photo.update');
    Route::delete('/profile/photo', [ProfileController::class, 'destroyPhoto'])->name('profile.photo.destroy');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::controller(ProjectController::class)->group(function () {
        Route::get('/projects', 'index')->name('projects.index');
        Route::post('/projects', 'store')->name('projects.store');
        Route::get('/projects/{project}', 'show')->name('projects.show');
        Route::patch('/projects/{project}', 'update')->name('projects.update');
        Route::delete('/projects/{project}', 'destroy')->name('projects.destroy');
    });

    Route::controller(ProjectCardController::class)->group(function () {
        Route::post('/projects/{project}/cards', 'store')->name('project-cards.store');
        Route::patch('/cards/{projectCard}', 'update')->name('project-cards.update');
        Route::delete('/cards/{projectCard}', 'destroy')->name('project-cards.destroy');
        Route::patch('/cards/{projectCard}/move', 'move')->name('project-cards.move');
    });

    Route::controller(TaskController::class)->group(function () {
        Route::post('/cards/{projectCard}/tasks', 'store')->name('tasks.store');
        Route::patch('/tasks/{task}', 'update')->name('tasks.update');
        Route::delete('/tasks/{task}', 'destroy')->name('tasks.destroy');
        Route::patch('/tasks/{task}/move', 'move')->name('tasks.move');
    });
});

require __DIR__.'/auth.php';
