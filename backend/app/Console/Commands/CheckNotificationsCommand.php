<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Jobs\CheckLicenseExpiryJob;
use App\Jobs\CheckNotebookContractJob;
use App\Jobs\CheckMaintenanceScheduleJob;

class CheckNotificationsCommand extends Command
{
    protected $signature = 'app:check-notifications {--cron : Run in scheduled cron mode respecting milestone cadence}';
    protected $description = 'Trigger notification checks for license expiry, notebook contracts, and maintenance schedules';

    public function handle(): void
    {
        $isCron = $this->option('cron');
        $force = !$isCron; // Default manual CLI execution is force testing mode

        if ($force) {
            $this->info('[Testing Mode] Forcing instant notification dispatch for all assets within threshold...');
        } else {
            $this->info('[Scheduled Cron Mode] Running standard milestone check...');
        }

        $this->info('Checking license expiration...');
        CheckLicenseExpiryJob::dispatchSync($force);

        $this->info('Checking notebook contract expiration...');
        CheckNotebookContractJob::dispatchSync($force);

        $this->info('Checking maintenance schedules...');
        CheckMaintenanceScheduleJob::dispatchSync();

        $this->info('All notification checks completed successfully.');
    }
}
