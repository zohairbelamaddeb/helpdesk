<?php

use App\Jobs\CheckSlaDeadlinesJob;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Section 12: SLA monitoring runs continuously via the Laravel Scheduler.
// Start it locally with: php artisan schedule:work
Schedule::job(new CheckSlaDeadlinesJob)->everyFiveMinutes()->name('check-sla-deadlines')->withoutOverlapping();
