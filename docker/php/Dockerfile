FROM php:8.3-fpm-bookworm

RUN apt-get update -o Acquire::Retries=3 -o Acquire::http::Timeout=30

RUN apt-get install -y --no-install-recommends \
    libpng-dev \
    libjpeg62-turbo-dev \
    libfreetype6-dev \
    libzip-dev \
    libpq-dev \
    libicu-dev \
    libexif-dev \
    libwebp-dev \
    libonig-dev \
    libxml2-dev \
    unzip \
    git

RUN docker-php-ext-configure gd \
        --with-freetype=/usr \
        --with-jpeg=/usr \
        --with-webp=/usr \
    && docker-php-ext-install -j$(nproc) \
        pdo_pgsql \
        pgsql \
        gd \
        zip \
        mbstring \
        xml \
        bcmath \
        exif \
        pcntl \
        intl \
        opcache

RUN pecl install redis && docker-php-ext-enable redis

RUN rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

RUN { \
    echo 'upload_max_filesize=64M'; \
    echo 'post_max_size=64M'; \
    echo 'memory_limit=512M'; \
    echo 'max_execution_time=60'; \
    echo 'max_input_time=60'; \
} > /usr/local/etc/php/conf.d/custom.ini

WORKDIR /var/www

RUN chown -R www-data:www-data /var/www
