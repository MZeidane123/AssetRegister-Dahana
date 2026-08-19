<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Spatie\Activitylog\CauserResolver;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * Override Spatie Activitylog's CauserResolver to use the Sanctum guard,
     * ensuring API token authenticated users are recorded as the activity causer.
     */
    public function boot(): void
    {
        // Override Spatie's causer resolver to use Sanctum guard (API token auth)
        app(CauserResolver::class)->resolveUsing(function () {
            // Try Sanctum guard first (API token auth)
            $user = auth('sanctum')->user();

            // Fallback to default guard (session/web)
            if (! $user) {
                $user = auth()->user();
            }

            return $user;
        });
    }
}
