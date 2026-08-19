<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use App\Models\Employee;

class SyncEmployees extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'sync:employees';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Fetch and sync employee data from Klola HRIS API';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting employee sync process...');

        $apiUrl = env('KLOLA_API_URL', 'https://api.klola.app/api');
        $apiValidate = env('KLOLA_API_VALIDATE', '/v2/auth/validate');
        $apiEmployees = env('KLOLA_API_EMPLOYEES', '/v2/hr/employees');
        $apiKey = env('KLOLA_API_KEY');
        $defaultUser = env('KLOLA_API_DEFAULT_USER');

        if (!$apiKey || !$defaultUser) {
            $this->error('KLOLA_API_KEY or KLOLA_API_DEFAULT_USER is not set in .env');
            return Command::FAILURE;
        }

        // 1. Validate / Get Token
        $this->info('Authenticating...');
        $response = Http::withHeaders([
            'Accept'   => '*/*',
            'x-uname'  => $defaultUser,
            'x-apikey' => $apiKey,
        ])->post($apiUrl . $apiValidate);

        if (!$response->successful() || $response->json('status') !== 'success') {
            $this->error('Failed to authenticate with Klola API');
            return Command::FAILURE;
        }

        $accessToken = $response->json('data.access_token');
        $this->info('Token acquired. Fetching employees...');

        // 2. Fetch Employees
        $response2 = Http::withHeaders([
            'Accept'        => 'application/json',
            'Connection'    => 'keep-alive',
            'x-scope'       => 'dahana',
            'Authorization' => 'Bearer ' . $accessToken,
        ])->timeout(300)->get($apiUrl . $apiEmployees);

        if (!$response2->successful()) {
            $this->error('Failed to fetch employees from Klola API');
            return Command::FAILURE;
        }

        $employeesData = $response2->json('data');

        if (empty($employeesData) || !is_array($employeesData)) {
            $this->info('No employee data found or empty response.');
            return Command::SUCCESS;
        }

        $this->info('Received ' . count($employeesData) . ' employees. Synchronizing...');

        // 3. Clear existing and Insert
        Employee::truncate();

        $dataToInsert = [];
        $now = now();

        foreach ($employeesData as $row) {
            $dataToInsert[] = [
                'nip'           => $row['nip'] ?? null,
                'nik'           => $row['nik'] ?? null,
                'name'          => $row['name'] ?? null,
                'departement'   => $row['departement'] ?? null,
                'divisi'        => $row['divisi'] ?? null,
                'unit'          => $row['unit'] ?? null,
                'job_position'  => $row['job_position'] ?? null,
                'rank'          => $row['rank'] ?? null,
                'struktural'    => $row['struktural'] ?? null,
                'eselon_name'   => $row['eselon_name'] ?? null,
                'grade_name'    => $row['grade_name'] ?? null,
                'email'         => $row['email'] ?? null,
                'phone'         => $row['phone'] ?? null,
                'last_education'=> $row['last_education'] ?? null,
                'major'         => $row['major'] ?? null,
                'province'      => $row['province'] ?? null,
                'gender'        => $row['gender'] ?? null,
                'tempat_lahir'  => $row['tempat_lahir'] ?? null,
                'tanggal_lahir' => $row['tanggal_lahir'] ?? null,
                'last_updated'  => $now,
                'created_at'    => $now,
                'updated_at'    => $now,
            ];
        }

        // Chunk insert to avoid memory/query size limits
        foreach (array_chunk($dataToInsert, 500) as $chunk) {
            Employee::insert($chunk);
        }

        $this->info('Successfully synchronized ' . count($dataToInsert) . ' employees!');
        
        return Command::SUCCESS;
    }
}
