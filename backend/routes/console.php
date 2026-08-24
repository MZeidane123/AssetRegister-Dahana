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

use Illuminate\Support\Facades\Artisan;

Artisan::command('asset:audit', function () {
    $this->info("=== AUDIT KONSISTENSI DATA TERHADAP API MASTER DATA ===");

    // 1. Notebook Assets
    $notebooks = \App\Models\NotebookAsset::all();
    $employees = \App\Models\Employee::all()->keyBy(fn($e) => strtolower(trim($e->name)));
    $unmatchedHolders = [];
    $emptyEmails = [];

    foreach ($notebooks as $nb) {
        $rawUser = trim($nb->user_name ?? '');
        $normUser = strtolower($rawUser);

        if (!empty($normUser) && $normUser !== 'gudang sti') {
            if (!$employees->has($normUser)) {
                $unmatchedHolders[] = "ID {$nb->id} ({$nb->asset_no}): '{$rawUser}'";
            }
            if (empty($nb->license_email) || $nb->license_email === '-') {
                $emptyEmails[] = "ID {$nb->id} ({$nb->asset_no}): user '{$rawUser}' belum ada email di DB";
            }
        }
    }

    $this->line("\n[1] ASET NOTEBOOK:");
    $this->line("- Total Data: " . $notebooks->count());
    $this->line("- Pemegang belum terdaftar di Master Data: " . count($unmatchedHolders));
    $this->line("- Kolom license_email kosong di database: " . count($emptyEmails));
    if (count($unmatchedHolders) > 0) {
        $this->warn("  Daftar pemegang yang belum sinkron ke Master Data:");
        foreach (array_slice($unmatchedHolders, 0, 8) as $item) {
            $this->warn("  * $item");
        }
    }

    // 2. Physical Assets
    $physical = \App\Models\PhysicalAsset::all();
    $missingSubclass = \App\Models\PhysicalAsset::whereNull('sub_classification_id')->count();
    $missingLocation = \App\Models\PhysicalAsset::whereNull('location_id')->count();
    $this->line("\n[2] ASET PHYSICAL:");
    $this->line("- Total Data: " . $physical->count());
    $this->line("- Tanpa Sub-Klasifikasi: " . $missingSubclass);
    $this->line("- Tanpa Lokasi: " . $missingLocation);

    // 3. License Assets
    $licenses = \App\Models\LicenseAsset::all();
    $missingVendorLic = \App\Models\LicenseAsset::whereNull('vendor_id')->count();
    $this->line("\n[3] ASET LISENSI:");
    $this->line("- Total Data: " . $licenses->count());
    $this->line("- Tanpa Vendor: " . $missingVendorLic);

    // 4. Software Assets
    $softwares = \App\Models\SoftwareAppAsset::all();
    $missingSubclassSoft = \App\Models\SoftwareAppAsset::whereNull('sub_classification_id')->count();
    $this->line("\n[4] ASET SOFTWARE/APLIKASI:");
    $this->line("- Total Data: " . $softwares->count());
    $this->line("- Tanpa Sub-Klasifikasi: " . $missingSubclassSoft);

    // 5. Virtual Machines & Server
    $vms = \App\Models\VirtualMachine::all();
    $this->line("\n[5] VIRTUAL MACHINES:");
    $this->line("- Total Data VM: " . $vms->count());
});

