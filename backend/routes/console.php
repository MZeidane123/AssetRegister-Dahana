<?php

use App\Jobs\CheckLicenseExpiryJob;
use App\Jobs\CheckNotebookContractJob;
use App\Jobs\CheckMaintenanceScheduleJob;
use Illuminate\Support\Facades\Schedule;

// Check license expiry daily at 8 AM
Schedule::job(new CheckLicenseExpiryJob)->dailyAt('08:00');

// Check notebook contract expiry daily at 8 AM
Schedule::job(new CheckNotebookContractJob)->dailyAt('08:00');

// Check maintenance schedules daily at 8 AM
Schedule::job(new CheckMaintenanceScheduleJob)->dailyAt('08:00');
