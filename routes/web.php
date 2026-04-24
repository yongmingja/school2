<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Teacher;
use App\Http\Controllers\Student;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\NewPasswordController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ─────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────
Route::middleware('guest')->group(function () {
    Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');

    Route::get('/forgot-password', fn () => Inertia::render('Auth/ForgotPassword'))->name('password.request');
    Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])->name('password.email');

    Route::get('/reset-password/{token}', fn (string $token) => Inertia::render('Auth/ResetPassword', ['token' => $token]))->name('password.reset');
    Route::post('/reset-password', [NewPasswordController::class, 'store'])->name('password.store');
});

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

// ─────────────────────────────────────────
// ROOT REDIRECT
// ─────────────────────────────────────────
Route::get('/', function () {
    if (! auth()->check()) {
        return redirect()->route('login');
    }

    return redirect()->route(auth()->user()->getDashboardRoute());
})->middleware('auth');

// ─────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────
Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', Admin\DashboardController::class)->name('dashboard');

        // Students
        Route::resource('students', Admin\StudentController::class)->except('create', 'edit');

        // Teachers
        Route::resource('teachers', Admin\TeacherController::class)->except('create', 'edit');

        // Lessons + Reports
        Route::resource('lessons', Admin\LessonController::class)->except('create', 'edit', 'show');
        Route::get('lessons/{lesson}/report', [Admin\LessonReportController::class, 'create'])->name('lessons.report.create');
        Route::post('lessons/{lesson}/report', [Admin\LessonReportController::class, 'store'])->name('lessons.report.store');

        // Payments & Invoices
        Route::get('payments', [Admin\PaymentController::class, 'index'])->name('payments.index');
        Route::post('payments', [Admin\PaymentController::class, 'store'])->name('payments.store');
        Route::get('payments/{invoice}', [Admin\PaymentController::class, 'show'])->name('payments.show');
        Route::post('payments/{invoice}/record', [Admin\PaymentController::class, 'recordPayment'])->name('payments.record');

        // Instruments & Levels
        Route::resource('instruments', Admin\InstrumentController::class)->except('create', 'edit', 'show');
        Route::resource('levels', Admin\LevelController::class)->except('create', 'edit', 'show');

        // Calendar Events
        Route::resource('calendar', Admin\CalendarEventController::class)->except('create', 'edit', 'show');

        // Semesters / Academic Years
        Route::resource('semesters', Admin\SemesterController::class)->except('create', 'edit', 'show');
        Route::resource('academic-years', Admin\AcademicYearController::class)->except('create', 'edit', 'show');

        // Parents / Guardians
        Route::resource('parents', Admin\GuardianController::class)->except('create', 'edit', 'show');
    });

// ─────────────────────────────────────────
// TEACHER
// ─────────────────────────────────────────
Route::middleware(['auth', 'role:teacher'])
    ->prefix('teacher')
    ->name('teacher.')
    ->group(function () {
        Route::get('/dashboard', Teacher\DashboardController::class)->name('dashboard');
        Route::get('/schedule', [Teacher\ScheduleController::class, 'index'])->name('schedule');
        Route::get('/lessons/{lesson}/report', [Teacher\LessonReportController::class, 'create'])->name('lessons.report.create');
        Route::post('/lessons/{lesson}/report', [Teacher\LessonReportController::class, 'store'])->name('lessons.report.store');
    });

// ─────────────────────────────────────────
// STUDENT
// ─────────────────────────────────────────
Route::middleware(['auth', 'role:student'])
    ->prefix('student')
    ->name('student.')
    ->group(function () {
        Route::get('/dashboard', Student\DashboardController::class)->name('dashboard');
    });

// ─────────────────────────────────────────
// PARENT / GUARDIAN
// Note: 'Parent' is a reserved word in PHP — use full class path
// ─────────────────────────────────────────
Route::middleware(['auth', 'role:parent'])
    ->prefix('parent')
    ->name('parent.')
    ->group(function () {
        Route::get('/dashboard', \App\Http\Controllers\Parent\DashboardController::class)->name('dashboard');
    });

// ─────────────────────────────────────────
// NOTIFICATIONS (all authenticated users)
// ─────────────────────────────────────────
Route::middleware('auth')->prefix('api')->group(function () {
    Route::get('/notifications', function () {
        return response()->json(
            auth()->user()->notifications()->latest()->take(20)->get()
        );
    })->name('notifications.index');

    Route::patch('/notifications/{id}/read', function (string $id) {
        auth()->user()->notifications()->findOrFail($id)->markAsRead();
        return response()->noContent();
    })->name('notifications.read');

    Route::patch('/notifications/read-all', function () {
        auth()->user()->unreadNotifications->markAsRead();
        return response()->noContent();
    })->name('notifications.read-all');
});
