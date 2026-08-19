<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Media Library Disk
    |--------------------------------------------------------------------------
    |
    | Here you can specify which disk to use to store the files. By default
    | we use the 'public' disk. The disk will be passed to the Filesystem.
    |
    */

    'disk_name' => env('MEDIA_DISK', 'minio'),

    /*
    |--------------------------------------------------------------------------
    | Media Library Path
    |--------------------------------------------------------------------------
    |
    | Here you can specify the path where to store the media. By default
    | we use the 'media' directory under the disk root. This path will be
    | passed to the Filesystem.
    |
    */

    'media_path' => 'media',

    /*
    |--------------------------------------------------------------------------
    | URL Generator
    |--------------------------------------------------------------------------
    |
    | Here you can specify which URL generator to use. By default we'll use
    | the Laravel URL generator. This will be used to generate URLs.
    |
    */

    'url_generator' => env('MEDIA_URL_GENERATOR', Spatie\MediaLibrary\Support\UrlGenerator\DefaultUrlGenerator::class),

    /*
    |--------------------------------------------------------------------------
    | Media Collection Path
    |--------------------------------------------------------------------------
    |
    | Here you can specify the path where to store the media collections.
    | By default we use the 'media' directory under the disk root.
    |
    */

    'media_collection_path' => 'media',

    /*
    |--------------------------------------------------------------------------
    | Move files on update
    |--------------------------------------------------------------------------
    |
    | By default we will move new versions of a file to the media library
    | disk when updating. Set this to false to keep the files in the same
    | disk.
    |
    */

    'move_files_on_update' => true,

    /*
    |--------------------------------------------------------------------------
    | Enable Vue component
    |--------------------------------------------------------------------------
    |
    | Set to true to enable the Vue component for the media library. This
    | will register a Vue component that can be used to upload files.
    |
    */

    'enable_vapor' => env('MEDIA_ENABLE_VAPOR', false),

];
