<?php

namespace App\Services;

use App\Models\Employee;

class EmployeeResolverService
{
    private static ?array $cachedEmployees = null;

    /**
     * Resolves the real employee record from the Master Employee table (synced from Klola HRIS API).
     */
    public static function resolveEmployee(?string $userName): ?Employee
    {
        if (empty($userName)) {
            return null;
        }

        $raw = trim($userName);
        if (empty($raw) || strtolower($raw) === 'gudang sti' || $raw === '-') {
            return null;
        }

        if (self::$cachedEmployees === null) {
            self::$cachedEmployees = Employee::all()->all();
        }

        // 1. Clean titles, commas, and slash designations
        // e.g. "MUHAMMAD ILYAS LOLO, ST." -> "MUHAMMAD ILYAS LOLO"
        // e.g. "YUYUN / IRMA" -> "YUYUN"
        $clean = preg_replace('/\s*\/.*$/', '', $raw);
        $clean = preg_replace('/,.*$/', '', $clean);
        $clean = preg_replace('/\b(ST|SE|MM|MT|S\.Kom|S\.Sos|S\.Si|S\.IP|A\.Md|M\.Psi|S\.Ak|S\.T|S\.E)\b\.?/i', '', $clean);
        $clean = trim(preg_replace('/\s+/', ' ', $clean));

        $lowerClean = strtolower($clean);

        // 2. Exact match with cleaned name
        foreach (self::$cachedEmployees as $emp) {
            $empClean = preg_replace('/,.*$/', '', $emp->name);
            $empClean = preg_replace('/\b(ST|SE|MM|MT|S\.Kom|S\.Sos|S\.Si|S\.IP|A\.Md|M\.Psi|S\.Ak|S\.T|S\.E)\b\.?/i', '', $empClean);
            $empClean = strtolower(trim(preg_replace('/\s+/', ' ', $empClean)));

            if ($empClean === $lowerClean) {
                return $emp;
            }
        }

        // 3. Contains match (full word matching)
        if (strlen($lowerClean) >= 4) {
            foreach (self::$cachedEmployees as $emp) {
                $empLower = strtolower($emp->name);
                if (str_contains($empLower, $lowerClean)) {
                    return $emp;
                }
            }
        }

        // 4. Match by individual words (at least 2 words matching)
        $words = array_filter(explode(' ', $lowerClean), fn($w) => strlen($w) >= 3);
        if (count($words) >= 2) {
            foreach (self::$cachedEmployees as $emp) {
                $empLower = strtolower($emp->name);
                $allMatch = true;
                foreach ($words as $w) {
                    if (!str_contains($empLower, $w)) {
                        $allMatch = false;
                        break;
                    }
                }
                if ($allMatch) {
                    return $emp;
                }
            }
        }

        return null;
    }

    /**
     * Resolves the official email from Klola HRIS API data.
     */
    public static function resolveEmail(?string $userName): ?string
    {
        $emp = self::resolveEmployee($userName);
        if (!$emp) {
            return null;
        }

        if (!empty($emp->email)) {
            return trim($emp->email);
        }

        if (!empty($emp->accounts) && is_array($emp->accounts)) {
            foreach ($emp->accounts as $acc) {
                $accName = trim($acc['account_name'] ?? '');
                if (str_contains(strtolower($accName), '@dahana.id') || str_contains($accName, '@')) {
                    return $accName;
                }
            }
        }

        return null;
    }

    /**
     * Automatically synchronizes whitelist accounts for an asset if matched with a real employee.
     */
    public static function syncWhitelistForNotebook(\App\Models\NotebookAsset $notebook, ?Employee $emp = null): void
    {
        if (!$emp && !empty($notebook->user_name)) {
            $emp = self::resolveEmployee($notebook->user_name);
        }

        if ($emp && (!empty($emp->email) || !empty($emp->accounts))) {
            $accountsToSync = [];
            
            if (!empty($emp->email)) {
                $accountsToSync[] = [
                    'account_type' => 'Email / SSO Dahana',
                    'account_name' => trim($emp->email),
                    'notes' => 'Otomatis dari Master Karyawan Klola HRIS API' . ($emp->job_position ? " ({$emp->job_position})" : ''),
                    'is_active' => true,
                ];
            }

            if (!empty($emp->accounts) && is_array($emp->accounts)) {
                foreach ($emp->accounts as $acc) {
                    $accName = trim($acc['account_name'] ?? '');
                    if (!empty($accName) && $accName !== $emp->email) {
                        $accountsToSync[] = [
                            'account_type' => $acc['account_type'] ?? 'Aplikasi / Akun',
                            'account_name' => $accName,
                            'notes' => 'Sinkronisasi Akun Master Data Karyawan',
                            'is_active' => true,
                        ];
                    }
                }
            }

            foreach ($accountsToSync as $accData) {
                $notebook->whitelistAccounts()->updateOrCreate(
                    [
                        'account_name' => $accData['account_name'],
                    ],
                    $accData
                );
            }
        }
    }

    public static function clearCache(): void
    {
        self::$cachedEmployees = null;
    }
}
