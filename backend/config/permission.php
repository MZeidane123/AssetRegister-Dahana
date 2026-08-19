<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Multi Tenancy
    |--------------------------------------------------------------------------
    |
    | When set to true, the package will consider every database table as
    | tenant. This is not a behavior you'd want to have in production since
    | it will make the package look for permissions in all the teams.
    |
    */

    'multi_tenant_on' => false,

    /*
    |--------------------------------------------------------------------------
    | Models
    |--------------------------------------------------------------------------
    |
    | When using the "hasRoles" trait from this package, we need to know which
    | Eloquent model should be used to retrieve your permissions. Of course, it
    | is often just the "App\Models\User" model but you may use any you like.
    |
    */

    'models' => [
        'permission' => Spatie\Permission\Models\Permission::class,
        'role' => Spatie\Permission\Models\Role::class,
    ],

    /*
    |--------------------------------------------------------------------------
    | Table Names
    |--------------------------------------------------------------------------
    |
    | When using the "hasRoles" trait from this package, we need to know which
    | Eloquent model should be used to retrieve your permissions. Of course, it
    | is often just the "App\Models\User" model but you may use any you like.
    |
    */

    'table_names' => [
        'roles' => 'roles',
        'permissions' => 'permissions',
        'model_has_roles' => 'model_has_roles',
        'model_has_permissions' => 'model_has_permissions',
        'role_has_permissions' => 'role_has_permissions',
    ],

    /*
    |--------------------------------------------------------------------------
    | Column Names
    |--------------------------------------------------------------------------
    |
    | Here you will specify the column names for the tables that this package
    | uses. Of course, you are free to use any column names that are valid
    | database connections and you are free to use any column names that you
    | like.
    |
    */

    'column_names' => [
        'model_morph_key' => 'model_id',
        'role_key' => 'role_id',
        'permission_key' => 'permission_id',
    ],

    /*
    |--------------------------------------------------------------------------
    | teams
    |--------------------------------------------------------------------------
    |
    | When this is set to true the package will consider every database table
    | as a team. If you want this package not to consider the table names as
    | teams, set this to false.
    |
    */

    'teams' => false,

    /*
    |--------------------------------------------------------------------------
    | Check Date
    |--------------------------------------------------------------------------
    |
    | Under extreme circumstances it may be necessary to add a date check
    | to a permission's "updatedAt" column. Set this to true to enable
    | the date check.
    |
    */

    'check_date' => true,

    /*
    |--------------------------------------------------------------------------
    | Cache
    |--------------------------------------------------------------------------
    |
    | By default all permissions are cached for 24 hours to improve performance.
    | If you want to clear the cache just run:
    |
    | php artisan cache:clear
    |
    | Set to null to disable caching.
    |
    */

    'cache_expiration_time' => 60 * 24,

    /*
    |--------------------------------------------------------------------------
    | Indicator
    |--------------------------------------------------------------------------
    |
    | Determine which is considered as a "wildcard" permission.
    |
    */

    'wildcard_permission' => '*',

];
