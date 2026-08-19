# 🏢 SIM Aset IT - PT DAHANA (Assettrack)

[![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-5.x-0170FE?style=for-the-badge&logo=antdesign&logoColor=white)](https://ant.design/)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

**SIM Aset IT (Assettrack)** adalah sistem manajemen aset teknologi informasi (IT Asset Management) terpadu yang dirancang khusus untuk mengelola, melacak, memelihara, dan mengaudit seluruh siklus hidup aset TI (Hardware, Software, License, Server, Virtual Machine, dan Notebook) di lingkungan **PT DAHANA**.

---

## 📑 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Struktur Proyek](#-struktur-proyek)
- [Panduan Instalasi & Menjalankan](#-panduan-instalasi--menjalankan)
  - [Prasyarat](#prasyarat)
  - [Opsi 1: Menjalankan Secara Lokal (Manual)](#opsi-1-menjalankan-secara-lokal-manual)
  - [Opsi 2: Menggunakan Docker Compose](#opsi-2-menggunakan-docker-compose)
- [Konfigurasi Environment (.env)](#-konfigurasi-environment-env)
- [Fitur Otomasi & Background Jobs](#-fitur-otomasi--background-jobs)
- [Hak Akses & Role Management](#-hak-akses--role-management)
- [Lisensi](#-lisensi)

---

## ✨ Fitur Utama

### 💻 1. Manajemen Multi-Kategori Aset
- **Physical Assets**: Manajemen perangkat keras (Workstation, PC, Printer, Scanner, Switch, Router, dll.) lengkap dengan nomor seri, lokasi penempatan, status kondisi, dan riwayat mutasi.
- **Notebook Assets**: Pencatatan spesifikasi laptop/notebook, nomor seri, foto fisik perangkat, riwayat pemegang aset (user history), serta **Cetak Berita Acara Serah Terima (BAST)** otomatis format PDF.
- **Software & Application Assets**: Pelacakan aplikasi internal/eksternal, tech stack, environment (Prod/Staging/Dev), status operasional, dan relasi server/VM.
- **License Assets**: Manajemen lisensi perangkat lunak, pelacakan masa berlaku (expiry date), jumlah seat/kapasitas, dan kalkulasi biaya.
- **Server & Virtual Machines (VM)**: Manajemen fisik server (On-Premise) dan VM di Hypervisor (vCenter/Proxmox/Nutanix), monitoring health check, IP address, OS version, serta vCPU/RAM/Disk.

### 🛠️ 2. Maintenance & Pemeliharaan
- Penjadwalan perawatan berkala (Preventive & Corrective Maintenance).
- Pencatatan log perbaikan, biaya servis, teknisi, dan riwayat status penyelesaian.
- Checklist proses *disposal* (penghapusan aset yang sudah habis masa pakai).

### 🔔 3. Sistem Notifikasi & Peringatan Otomatis
- Peringatan otomatis sebelum lisensi perangkat lunak kedaluwarsa.
- Peringatan otomatis sebelum masa kontrak/sewa notebook berakhir.
- Pengingat jadwal maintenance yang akan datang.

### 👥 4. Master Data & Karyawan Terpusat
- Master data Brand/Merk, Vendor/Penyedia, Lokasi/Ruangan, dan Sub-klasifikasi.
- Direktori Karyawan/Pegawai terintegrasi untuk riwayat kepemilikan dan peminjaman aset.
- Manajemen Whitelist Accounts untuk akun perangkat.

### 📊 5. Audit Trail & Laporan
- **Activity Log**: Pencatatan riwayat setiap aksi tambah, ubah, dan hapus aset secara detail.
- **Export Data**: Ekspor rekapitulasi data aset ke format **Excel (.xlsx)**.
- **BAST Generator**: Pembuatan dokumen Berita Acara Serah Terima aset ke format **PDF**.

---

## 🛠️ Teknologi yang Digunakan

### Backend
- **Framework**: Laravel 11.x (PHP 8.2+)
- **Authentication**: Laravel Sanctum (Token-based API authentication)
- **Role & Permissions**: Spatie Laravel Permission
- **Activity Logging**: Spatie Activitylog
- **Media / Photo Handler**: Spatie MediaLibrary
- **PDF Generation**: Barryvdh Laravel DomPDF
- **Excel Export/Import**: Maatwebsite Excel

### Frontend
- **Framework**: React 19.x with TypeScript & Vite
- **UI Component Library**: Ant Design (AntD) 5.x / 6.x
- **State Management**: Zustand
- **Data Fetching & Cache**: TanStack React Query v5
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios
- **Icon Set**: Ant Design Icons

### Infrastructure & Services
- **Database**: PostgreSQL 16 / MySQL 8
- **Cache & Queue**: Redis 7
- **Object Storage**: MinIO / S3 Compatible
- **Web Server / Reverse Proxy**: Nginx
- **Containerization**: Docker Compose

---

## 📁 Struktur Proyek

```plaintext
Assettrack/
├── backend/                  # REST API Backend (Laravel 11)
│   ├── app/                  # Controller, Models, Services, Jobs, Requests
│   ├── config/               # Konfigurasi aplikasi
│   ├── database/             # Migrasi & Seeder Database
│   ├── routes/               # Rute API (routes/api.php)
│   └── storage/              # File upload & log aplikasi
├── frontend/                 # Single Page Application (React + Vite)
│   ├── src/
│   │   ├── api/              # React Query hooks & Axios client
│   │   ├── components/       # Reusable components & Tabs
│   │   ├── pages/            # Halaman (Dashboard, Aset, User, dll.)
│   │   ├── stores/           # Zustand state store
│   │   └── types/            # TypeScript Interface & Type definitions
│   └── public/               # Static assets & icons
├── docker/                   # Konfigurasi Docker & Container
│   ├── nginx/                # Konfigurasi Nginx
│   ├── php/                  # Dockerfile PHP-FPM
│   └── docker-compose.yml    # Docker Compose multi-service
└── .gitignore                # Aturan ignore file git
```

---

## 🚀 Panduan Instalasi & Menjalankan

### Prasyarat
- **PHP** >= 8.2 & **Composer**
- **Node.js** >= 18.x & **npm**
- **Database**: PostgreSQL 16+ atau MySQL 8+
- *(Opsional)* **Docker & Docker Compose**

---

### Opsi 1: Menjalankan Secara Lokal (Manual)

#### 1. Setup Backend (Laravel)
```powershell
# Masuk ke direktori backend
cd backend

# Salin file environment
cp .env.example .env

# Install dependensi PHP
composer install

# Generate application key
php artisan key:generate

# Konfigurasi database di file .env, lalu jalankan migrasi & seeder:
php artisan migrate --seed

# Buat symlink storage untuk upload file/gambar:
php artisan storage:link

# Jalankan backend development server
php artisan serve --port=8000
```
> Backend API akan berjalan di: `http://127.0.0.1:8000`

#### 2. Setup Frontend (React + Vite)
```powershell
# Buka terminal baru, masuk ke direktori frontend
cd frontend

# Install dependensi Node.js
npm install

# Jalankan Vite development server
npm run dev
```
> Frontend akan berjalan di: `http://localhost:5173`

---

### Opsi 2: Menggunakan Docker Compose

Jika menggunakan Docker, seluruh stack (Nginx, PHP, Postgres, Redis, MinIO, Frontend) dapat dijalankan dalam 1 perintah:

```powershell
cd docker
docker-compose up -d --build
```

- **Frontend App**: `http://localhost:5173`
- **Backend API**: `http://localhost/api`
- **MinIO Console**: `http://localhost:9001` (User: `minioadmin`, Pass: `minioadmin`)

---

## ⚙️ Konfigurasi Environment (.env)

Pastikan variabel environment di file `backend/.env` telah disesuaikan:

```env
APP_NAME="SIM Aset IT - PT DAHANA"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=assettrack_db
DB_USERNAME=postgres
DB_PASSWORD=your_password

CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis

REDIS_CLIENT=phpredis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

---

## ⏰ Fitur Otomasi & Background Jobs

Untuk menjalankan pengecekan otomatis (notifikasi expired lisensi, kontrak notebook, jadwal maintenance), jalankan Laravel Queue & Scheduler:

```powershell
# Menjalankan worker antrean
php artisan queue:work

# Menjalankan scheduler (Cron)
php artisan schedule:work
```

---

## 🔐 Hak Akses & Role Management

Sistem mendukung manajemen otorisasi berbasis Role:
1. **Superadmin / Admin**: Akses penuh ke seluruh menu manajemen aset, approval, user management, audit logs, dan master data.
2. **Staff / Operator**: Akses pengelolaan aset harian, pencatatan maintenance, dan cetak BAST.
3. **Viewer / Readonly**: Akses monitoring dashboard dan pembacaan data aset tanpa izin manipulasi.

---


## 📄 Lisensi
Hak Cipta © 2026 **PT DAHANA**. Seluruh hak cipta dilindungi undang-undang. Sistem ini dikembangkan untuk kebutuhan internal pengelolaan aset teknologi informasi PT DAHANA.
