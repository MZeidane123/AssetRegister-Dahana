<?php

use App\Http\Controllers\Api\Auth\LoginController;
use App\Http\Controllers\Api\Auth\LogoutController;
use App\Http\Controllers\Api\MasterDataController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PhysicalAssetController;
use App\Http\Controllers\Api\LicenseAssetController;
use App\Http\Controllers\Api\NotebookAssetController;
use App\Http\Controllers\Api\SoftwareAppAssetController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AssetRegisterController;
use App\Http\Controllers\Api\AssetImportController;
use App\Http\Controllers\Api\AssetPhotoController;
use App\Http\Controllers\Api\AssetLicenseController;
use App\Http\Controllers\Api\WhitelistAccountController;
use App\Http\Controllers\Api\ServerAssetController;
use App\Http\Controllers\Api\AssetHistoryController;
use App\Http\Controllers\Api\VirtualMachineController;
use App\Http\Controllers\Api\SoftwareTechStackController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:6,1');

Route::middleware(['auth:sanctum', 'throttle:120,1'])->group(function () {
    Route::post('/logout', [LogoutController::class, 'destroy']);
    Route::get('/user', fn (Request $request) => $request->user()->load('roles'));

    // Dashboard & Export Master Asset
    Route::post('/assets/import', [AssetImportController::class, 'import']);
    Route::get('/assets/import-template', [AssetImportController::class, 'downloadTemplate']);
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/dashboard/export-all', [DashboardController::class, 'exportAll']);
    Route::get('/export-all-assets', [DashboardController::class, 'exportAll']);

    // Asset Register (unified view)
    Route::get('/asset-register', [AssetRegisterController::class, 'index']);

    // Asset Histories
    Route::prefix('asset-histories')->group(function () {
        Route::get('/', [AssetHistoryController::class, 'index']);
        Route::post('/', [AssetHistoryController::class, 'store']);
    });

    // Physical Assets
    Route::prefix('physical-assets')->group(function () {
        Route::get('/', [PhysicalAssetController::class, 'index']);
        Route::post('/', [PhysicalAssetController::class, 'store']);
        Route::get('/unique-check', [PhysicalAssetController::class, 'uniqueCheck']);
        Route::get('/export', [PhysicalAssetController::class, 'export']);
        Route::get('/{id}', [PhysicalAssetController::class, 'show']);
        Route::put('/{id}', [PhysicalAssetController::class, 'update']);
        Route::post('/{id}/transfer', [PhysicalAssetController::class, 'transfer']);
        Route::middleware('role:Admin IT')->delete('/{id}', [PhysicalAssetController::class, 'destroy']);
        Route::get('/{id}/maintenance-schedules', [PhysicalAssetController::class, 'maintenanceSchedules']);
        Route::post('/{id}/maintenance-schedules', [PhysicalAssetController::class, 'storeMaintenanceSchedule']);
        Route::put('/{id}/maintenance-schedules/{scheduleId}', [PhysicalAssetController::class, 'updateMaintenanceSchedule']);
        Route::delete('/{id}/maintenance-schedules/{scheduleId}', [PhysicalAssetController::class, 'destroyMaintenanceSchedule']);
        Route::get('/{id}/maintenance-logs', [PhysicalAssetController::class, 'maintenanceLogs']);
        Route::post('/{id}/maintenance-logs', [PhysicalAssetController::class, 'storeMaintenanceLog']);
        Route::post('/{id}/disposal', [PhysicalAssetController::class, 'disposal']);

        // Per-item photo
        Route::get('/{id}/photos', [AssetPhotoController::class, 'getPhysicalItemPhoto']);
        Route::post('/{id}/photos', [AssetPhotoController::class, 'uploadPhysicalItemPhoto']);

        // Licenses & Whitelist
        Route::get('/{id}/licenses', [AssetLicenseController::class, 'index']);
        Route::post('/{id}/licenses', [AssetLicenseController::class, 'store']);
        Route::delete('/{id}/licenses/{licenseId}', [AssetLicenseController::class, 'destroy']);
        
        Route::get('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'index']);
        Route::post('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'store']);
        Route::put('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'update']);
        Route::delete('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'destroy']);
    });

    // Server Assets
    Route::prefix('server-assets')->group(function () {
        Route::get('/export', [ServerAssetController::class, 'export']);
        Route::get('/', [ServerAssetController::class, 'index']);
        Route::post('/', [ServerAssetController::class, 'store']);
        Route::get('/{id}', [ServerAssetController::class, 'show']);
        Route::put('/{id}', [ServerAssetController::class, 'update']);
        Route::middleware('role:Admin IT')->delete('/{id}', [ServerAssetController::class, 'destroy']);
        
        Route::get('/{id}/maintenance-schedules', [ServerAssetController::class, 'maintenanceSchedules']);
        Route::post('/{id}/maintenance-schedules', [ServerAssetController::class, 'storeMaintenanceSchedule']);
        Route::get('/{id}/maintenance-logs', [ServerAssetController::class, 'maintenanceLogs']);
        Route::post('/{id}/maintenance-logs', [ServerAssetController::class, 'storeMaintenanceLog']);
        
        // Licenses & Whitelist
        Route::get('/{id}/licenses', [AssetLicenseController::class, 'index']);
        Route::post('/{id}/licenses', [AssetLicenseController::class, 'store']);
        Route::delete('/{id}/licenses/{licenseId}', [AssetLicenseController::class, 'destroy']);

        Route::get('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'index']);
        Route::post('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'store']);
        Route::put('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'update']);
        Route::delete('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'destroy']);

        // Virtual Machines
        Route::get('/{hostId}/virtual-machines', [VirtualMachineController::class, 'index']);
        Route::post('/{hostId}/virtual-machines', [VirtualMachineController::class, 'store']);
        Route::put('/virtual-machines/{id}', [VirtualMachineController::class, 'update']);
        Route::delete('/virtual-machines/{id}', [VirtualMachineController::class, 'destroy']);
    });

    // License Assets
    Route::prefix('license-assets')->group(function () {
        Route::get('/', [LicenseAssetController::class, 'index']);
        Route::post('/', [LicenseAssetController::class, 'store']);
        Route::get('/export', [LicenseAssetController::class, 'export']);
        Route::get('/{id}', [LicenseAssetController::class, 'show']);
        Route::put('/{id}', [LicenseAssetController::class, 'update']);
        Route::middleware('role:Admin IT')->delete('/{id}', [LicenseAssetController::class, 'destroy']);
        Route::get('/{id}/seat-usage', [LicenseAssetController::class, 'seatUsage']);
    });

    // Notebook Assets
    Route::prefix('notebook-assets')->group(function () {
        Route::get('/', [NotebookAssetController::class, 'index']);
        Route::post('/', [NotebookAssetController::class, 'store']);
        Route::get('/export', [NotebookAssetController::class, 'export']);
        Route::match(['get', 'post'], '/{id}/bast', [NotebookAssetController::class, 'generateBast']);
        
        Route::get('/device-types', [NotebookAssetController::class, 'deviceTypes']);
        Route::post('/bulk-update-dates', [NotebookAssetController::class, 'bulkUpdateDates']);
        Route::post('/sync-employees', [NotebookAssetController::class, 'syncEmployees']);

        // Photo management
        Route::post('/photos/device-type', [AssetPhotoController::class, 'uploadDeviceTypePhoto']);
        Route::get('/photos/device-type/{deviceType}', [AssetPhotoController::class, 'getDeviceTypePhoto']);
        Route::delete('/photos/{photoId}', [AssetPhotoController::class, 'destroy']);

        Route::get('/{id}', [NotebookAssetController::class, 'show']);
        Route::put('/{id}', [NotebookAssetController::class, 'update']);
        Route::post('/{id}/transfer', [NotebookAssetController::class, 'transfer']);
        Route::middleware('role:Admin IT')->delete('/{id}', [NotebookAssetController::class, 'destroy']);

        // Per-item photo
        Route::get('/{id}/photos', [AssetPhotoController::class, 'getItemPhoto']);
        Route::post('/{id}/photos', [AssetPhotoController::class, 'uploadItemPhoto']);

        // Licenses & Whitelist
        Route::get('/{id}/licenses', [AssetLicenseController::class, 'index']);
        Route::post('/{id}/licenses', [AssetLicenseController::class, 'store']);
        Route::delete('/{id}/licenses/{licenseId}', [AssetLicenseController::class, 'destroy']);
        
        Route::get('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'index']);
        Route::post('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'store']);
        Route::put('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'update']);
        Route::delete('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'destroy']);
    });

    // Software App Assets
    Route::prefix('software-app-assets')->group(function () {
        Route::get('/', [SoftwareAppAssetController::class, 'index']);
        Route::post('/', [SoftwareAppAssetController::class, 'store']);
        Route::get('/export', [SoftwareAppAssetController::class, 'export']);
        Route::get('/{id}', [SoftwareAppAssetController::class, 'show']);
        Route::put('/{id}', [SoftwareAppAssetController::class, 'update']);
        Route::middleware('role:Admin IT')->delete('/{id}', [SoftwareAppAssetController::class, 'destroy']);

        // Licenses & Whitelist
        Route::get('/{id}/licenses', [AssetLicenseController::class, 'index']);
        Route::post('/{id}/licenses', [AssetLicenseController::class, 'store']);
        Route::delete('/{id}/licenses/{licenseId}', [AssetLicenseController::class, 'destroy']);

        Route::get('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'index']);
        Route::post('/{id}/whitelist-accounts', [WhitelistAccountController::class, 'store']);
        Route::put('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'update']);
        Route::delete('/{id}/whitelist-accounts/{accountId}', [WhitelistAccountController::class, 'destroy']);

        // Tech Stacks (current state - CRUD with auto-logging)
        Route::get('/{id}/tech-stacks', [SoftwareTechStackController::class, 'index']);
        Route::post('/{id}/tech-stacks', [SoftwareTechStackController::class, 'store']);
        Route::put('/{id}/tech-stacks/{techId}', [SoftwareTechStackController::class, 'update']);
        Route::delete('/{id}/tech-stacks/{techId}', [SoftwareTechStackController::class, 'destroy']);

        // Tech Stack Logs (immutable - read only)
        Route::get('/{id}/tech-stack-logs', [SoftwareTechStackController::class, 'logs']);
    });

    // Master Data
    Route::prefix('master-data')->group(function () {
        Route::get('/sub-classifications', [MasterDataController::class, 'getSubClassifications']);
        Route::post('/sub-classifications', [MasterDataController::class, 'storeSubClassification']);
        Route::put('/sub-classifications/{id}', [MasterDataController::class, 'updateSubClassification']);
        Route::delete('/sub-classifications/{id}', [MasterDataController::class, 'destroySubClassification']);

        Route::get('/brands', [MasterDataController::class, 'getBrands']);
        Route::post('/brands', [MasterDataController::class, 'storeBrand']);
        Route::put('/brands/{id}', [MasterDataController::class, 'updateBrand']);
        Route::delete('/brands/{id}', [MasterDataController::class, 'destroyBrand']);

        Route::get('/locations', [MasterDataController::class, 'getLocations']);
        Route::post('/locations', [MasterDataController::class, 'storeLocation']);
        Route::put('/locations/{id}', [MasterDataController::class, 'updateLocation']);
        Route::delete('/locations/{id}', [MasterDataController::class, 'destroyLocation']);

        Route::get('/vendors', [MasterDataController::class, 'getVendors']);
        Route::post('/vendors', [MasterDataController::class, 'storeVendor']);
        Route::put('/vendors/{id}', [MasterDataController::class, 'updateVendor']);
        Route::delete('/vendors/{id}', [MasterDataController::class, 'destroyVendor']);
    });

    // User Management (Admin IT only)
    Route::middleware('role:Admin IT')->prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index']);
        Route::post('/', [UserController::class, 'store']);
        Route::put('/{id}', [UserController::class, 'update']);
        Route::delete('/{id}', [UserController::class, 'destroy']);
        Route::get('/roles', [UserController::class, 'getRoles']);
    });

    // Audit Log
    Route::get('/audit-log', [AuditLogController::class, 'index']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::middleware('role:Admin IT')->delete('/notifications/bulk-delete', [NotificationController::class, 'bulkDestroy']);
    Route::middleware('role:Admin IT')->delete('/notifications/clean', [NotificationController::class, 'cleanup']);
    Route::middleware('role:Admin IT')->delete('/notifications/{id}', [NotificationController::class, 'destroy']);
    // Employees & Accounts Master Data
    Route::prefix('employees')->group(function () {
        Route::get('/', [\App\Http\Controllers\Api\EmployeeController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\EmployeeController::class, 'store']);
        Route::get('/{id}', [\App\Http\Controllers\Api\EmployeeController::class, 'show']);
        Route::put('/{id}', [\App\Http\Controllers\Api\EmployeeController::class, 'update']);
        Route::delete('/{id}', [\App\Http\Controllers\Api\EmployeeController::class, 'destroy']);
    });
});
