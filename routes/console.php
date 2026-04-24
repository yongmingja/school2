<?php

use Illuminate\Support\Facades\Schedule;

// Send 24-hour lesson reminders every day at 8am
Schedule::command('harmony:send-lesson-reminders')
    ->dailyAt('08:00')
    ->withoutOverlapping()
    ->runInBackground();

// Flag overdue invoices every day at 9am
Schedule::command('harmony:flag-overdue-invoices')
    ->dailyAt('09:00')
    ->withoutOverlapping()
    ->runInBackground();
