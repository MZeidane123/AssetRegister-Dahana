**_Software Design Document (SDD) AssetRegister_**

# **Sistem Teknologi Informasi**

**2026**

## Lembar Persetujuan

##### **_SOFTWARE DESIGN DOCUMENT (SDD)_**

##### **_AssetRegister (System Management Asset IT)_**

##### **_PT DAHANA_**

##### _Release_

4 Mei 2026

Subang, 4 Mei 2026

Disusun Disetujui

Novian Tiandini Muhamad Reza Okaviana Manajer Pengembangan Aplikasi dan Tata Staff Pengembangan Aplikasi dan Tata Kelola Kelola

Mengetahui

Deni Rakhli Firdaus Senior Manager Sistem Teknologi Informasi

---

## Daftar Isi

| Lembar Persetujuan.................................................................................................................................2 |
|---|
| Daftar Isi..................................................................................................................................................3 |
| 1. Pendahuluan.........................................................................................................................................4 |
| 1.1 Tujuan Software Design Document (SSD)....................................................................................4 |
| 1.2 Ruang Lingkup Software Design Document (SSD).......................................................................4 |
| 2. Rancangan Infrastruktur Aplikasi........................................................................................................5 |
| 2.1 Hardware.......................................................................................................................................5 |
| 2.2 Software.........................................................................................................................................6 |
| 2.3 Database........................................................................................................................................6 |
| 2.4 Environment...................................................................................................................................6 |
| 3. Perancangan Data................................................................................................................................7 |
| 3.1 ERD Diagram................................................................................................................................7 |
| 3.2 Diagram Tabel................................................................................................................................10 |
| 3.3 Relasi Table..................................................................................................................................18 |
| 3.4 Report...........................................................................................................................................22 |
| 4. Perancangan Arsitektur Aplikasi.........................................................................................................23 |
| 4.1 Use Case Diagram..........................................................................................................................23 |
| 4.2 Miss Use Case Diagram...................................................................................................................28 |
| 4.3 Data Flow Diagram (DFD)....................................................................................................................31 |
| 5. Perancangan Antarmuka Aplikasi.........................................................................................................32 |
| 5.1 Spesifikasi Antarmuka....................................................................................................................32 |
| 6. Perancangan Keamanan Aplikasi........................................................................................................36 |
| Role-Based Access Control (RBAC) & Autentikasi....................................................................................36 |
| Multi Factor Authentification (MFA).......................................................................................................37 |
| Input Validation & Pencegahan SQL Injection..................................................................................37 |
| Pencegahan XSS Injection..................................................................................................................38 |
| Implementasi HTTPS...........................................................................................................................38 |
| Pencegahan Session Hijacking..............................................................................................................39 |
| Pencegahan Cookies Theft..................................................................................................................39 |

---

## 1. Pendahuluan

Tujuan Aplikasi **AssetRegister** adalah untuk memfasilitasi pendataan, inventarisasi, dan pelacakan siklus hidup aset Teknologi Informasi (TI) di lingkungan PT DAHANA. Sistem ini mengintegrasikan pengawasan aset fisik (server, perangkat jaringan, rak), perangkat notebook/laptop, lisensi perangkat lunak, hingga inventaris aplikasi digital. Dilengkapi pula dengan fitur pengingat kedaluwarsa otomatis (H-90), pencatatan akun digital (whitelist), serta riwayat pemeliharaan (*maintenance logs*) demi transparansi dan akuntabilitas audit internal.

### 1.1 Tujuan Software Design Document (SSD)

- Tujuan penyusunan _Software Design Document_ (SDD) ini adalah untuk menjelaskan langkah-langkah desain dan proses-proses teknis dalam pembuatan aplikasi _AssetRegister_ serta memberikan panduan teknis yang jelas dan rinci mengenai arsitektur, struktur data, antarmuka, dan sistem keamanan untuk digunakan pengembang, agar dapat mencegah kesalahan dalam tahap implementasi dan pemeliharaan.

### 1.2 Ruang Lingkup Software Design Document (SSD)

- Ruang lingkup _Software Design Document_ (SDD) mencakup penjelasan rinci mengenai arsitektur, komponen, antarmuka, dan interaksi sistem, yang berfungsi sebagai cetak biru bagi tim pengembang untuk menerjemahkan kebutuhan fungsional menjadi teknis. Berikut adalah komponen utama dalam ruang lingkup _Software Design Document_ (SDD):

- a. **Arsitektur Perangkat Lunak**: Gambaran keseluruhan struktur sistem, termasuk komponen utama dan hubungan antar komponen.
- b. **Desain Komponen/Modul**: Spesifikasi rinci untuk setiap unit, modul, fungsi, atau kelas (class scope) yang akan dikoding.
- c. **Antarmuka (Interfaces)**: Desain untuk antarmuka eksternal (pengguna, perangkat keras, sistem lain) dan antarmuka internal antar komponen.
- d. **Struktur Data**: Detail tentang bagaimana data diatur dan disimpan, mencakup kamus data, skema basis data, dan struktur data internal.
- e. **Alur Logika (Sequence Diagram/Flowchart/Use Case)**: Representasi sistem yang menunjukkan interaksi dinamis dan urutan aktivitas antar komponen.
- f. **Kebutuhan Teknis dan Batasan**: Batasan desain yang mencakup performa, keamanan, dan standar teknologi yang digunakan.

---

## 2. Rancangan Infrastruktur Aplikasi

Proses pembangunan fondasi teknis seperti perangkat keras (_Hardware_), perangkat lunak (_Software_), *engine database*, serta *environment* aplikasi, agar aplikasi _AssetRegister_ dapat berjalan dengan performa dan ketersediaan tinggi (*high availability*).

### 2.1 Hardware

Perangkat keras yang diperlukan untuk menjalankan aplikasi _AssetRegister_ sebagai berikut:

| **Sisi Pengguna** | **Sisi Server Aplikasi** |
|---|---|
| **Website:**<br>- PC, monitor, Mouse, keyboard<br>- Notebook | **Server:**<br>CPU: 8 Core (Intel Xeon Silver)<br>RAM: 16 GB RDIMM DDR5<br>Disk: 500 GB Enterprise SSD / SAS |

### 2.2 Software

Perangkat lunak yang diperlukan untuk menjalankan aplikasi _AssetRegister_ sebagai berikut:

| **Sisi Pengguna** | **Sisi Server Aplikasi** |
|---|---|
| **Website:**<br>- Sistem Operasi Windows / Ubuntu / macOS<br>- Web Browser Modern (Chrome, Edge, Firefox) | **Server:**<br>Sistem Operasi Ubuntu minimal 22.04 LTS<br>Web Server (Nginx Reverse Proxy)<br>Bahasa Pemrograman PHP minimal versi 8.2<br>Framework Laravel 11 / React TS |

### 2.3 Database

_Database_ yang diperlukan untuk keperluan menjalankan aplikasi _AssetRegister_ di sisi server adalah database **PostgreSQL 16** dan perantara pencari data cepat serta manajemen *cache* menggunakan **Redis 7**.

### 2.4 Environment

Environment yang diperlukan untuk keperluan menjalankan aplikasi _AssetRegister_ di sisi server adalah sebagai berikut:

#### **Environment Server**
- OS Ubuntu 22.04 LTS
- Docker Container:
  - Nginx Reverse Proxy
  - PostgreSQL 16
  - Redis 7
  - PHP 8.2 (Laravel REST API)
  - Node.js 20 (React App)
  - Laravel Scheduler (`php artisan schedule:work`)

---

## 3. Perancangan Data

### 3.1 ERD Diagram

ERD diagram digunakan untuk memvisualisasikan bagaimana entitas (objek/tabel) terhubung satu sama lain, berikut gambaran diagram ERD dalam aplikasi _AssetRegister_:

```mermaid
erDiagram
    USERS ||--o{ ACTIVITY_LOGS : "melakukan transaksi"
    VENDORS ||--o{ NOTEBOOK_ASSETS : "menyuplai sewa/garansi"
    VENDORS ||--o{ LICENSE_ASSETS : "menyuplai lisensi"
    SUB_CLASSIFICATIONS ||--o{ PHYSICAL_ASSETS : "klasifikasi jenis"
    SUB_CLASSIFICATIONS ||--o{ SOFTWARE_APP_ASSETS : "klasifikasi jenis"
    CATEGORIES ||--o{ SOFTWARE_APP_ASSETS : "kategori peruntukan"
    BRANDS ||--o{ PHYSICAL_ASSETS : "pabrikan pembuat"
    LOCATIONS ||--o{ PHYSICAL_ASSETS : "lokasi gedung/ruangan"
    LOCATIONS ||--o{ RACKS : "penempatan gedung"
    RACKS ||--o{ PHYSICAL_ASSETS : "penempatan rak"
    PHYSICAL_ASSETS ||--o{ VIRTUAL_MACHINES : "host penampung"
    PHYSICAL_ASSETS ||--o{ MAINTENANCE_SCHEDULES : "jadwal pemeliharaan"
    PHYSICAL_ASSETS ||--o{ MAINTENANCE_LOGS : "log tindakan"
    PHYSICAL_ASSETS ||--o{ WHITELIST_ACCOUNTS : "akun terdaftar"
    NOTEBOOK_ASSETS ||--o{ WHITELIST_ACCOUNTS : "akun terdaftar"

    USERS {
        bigint id PK
        string name
        string email UK
        string role
    }

    PHYSICAL_ASSETS {
        bigint id PK
        string asset_no UK
        string asset_name
        string status
        string risk_level
        date purchase_date
    }

    NOTEBOOK_ASSETS {
        bigint id PK
        string asset_no UK
        string device_type
        string user_name
        date activation_date
        date contract_end_date
        string status
    }

    LICENSE_ASSETS {
        bigint id PK
        string software_name
        string license_key
        integer seat_count
        date start_date
        date end_date
        string status
    }

    SOFTWARE_APP_ASSETS {
        bigint id PK
        string app_name
        string url
        string asset_status
        string risk_level
    }

    VENDORS {
        bigint id PK
        string name
        string contact
        integer sla
    }

    LOCATIONS {
        bigint id PK
        string building
        string room
    }

    RACKS {
        bigint id PK
        string name
        integer unit_capacity
    }

    SUB_CLASSIFICATIONS {
        bigint id PK
        string name
        string type
    }

    CATEGORIES {
        bigint id PK
        string name
    }

    VIRTUAL_MACHINES {
        bigint id PK
        string vm_name
        string ip_address
        string status
    }

    MAINTENANCE_SCHEDULES {
        bigint id PK
        date scheduled_date
        string maintenance_type
        string status
    }

    MAINTENANCE_LOGS {
        bigint id PK
        string performed_by
        date log_date
    }

    WHITELIST_ACCOUNTS {
        bigint id PK
        string account_type
        string account_name
    }

    ACTIVITY_LOGS {
        bigint id PK
        string action
        string model_type
        timestamp created_at
    }
```

### 3.2 Diagram Tabel

Diagram tabel adalah alat visualisasi data yang menyusun informasi secara terstruktur ke dalam baris dan kolom, memudahkan pembaca memahami, membandingkan, dan menganalisis data, baik berupa angka maupun teks, berikut gambaran diagram tabel dalam aplikasi _AssetRegister_.

#### a. Tabel User
| **No** | **Field Name** | **Attribut** | **Description** |
|---|---|---|---|
| 1 | `id` | BigInt (20) | Primary Key |
| 2 | `name` | Varchar (255) | Nama lengkap |
| 3 | `email` | Varchar (255) | Index Key |
| 4 | `password` | Varchar (255) | Password ter-hash |
| 5 | `role` | Varchar (50) | Role User |
| 6 | `created_at` | Timestamp | Tanggal dibuat |
| 7 | `updated_at` | Timestamp | Tanggal diubah |

#### b. Tabel Physical Asset
| **No** | **Field Name** | **Attribut** | **Description** |
|---|---|---|---|
| 1 | `id` | BigInt (20) | Primary Key |
| 2 | `asset_no` | Varchar (100) | Unique Key |
| 3 | `asset_name` | Varchar (255) | Nama Perangkat |
| 4 | `sub_classification_id` | BigInt (20) | Foreign Key |
| 5 | `brand_id` | BigInt (20) | Foreign Key |
| 6 | `location_id` | BigInt (20) | Foreign Key |
| 7 | `rack_id` | BigInt (20) | Foreign Key |
| 8 | `serial_number` | Varchar (100) | Serial Number |
| 9 | `specifications` | Text | Spesifikasi |
| 10 | `hostname` | Varchar (100) | Hostname |
| 11 | `management_ip` | Varchar (45) | IP Management |
| 12 | `operating_system` | Varchar (100) | Sistem Operasi |
| 13 | `status` | Varchar (50) | Index Key |
| 14 | `risk_level` | Varchar (20) | Risk Level |
| 15 | `purchase_date` | Date | Tanggal Beli |
| 16 | `warranty_expiry` | Date | Tanggal Garansi |

#### c. Tabel Notebook Asset
| **No** | **Field Name** | **Attribut** | **Description** |
|---|---|---|---|
| 1 | `id` | BigInt (20) | Primary Key |
| 2 | `asset_no` | Varchar (100) | Unique Key |
| 3 | `device_type` | Varchar (100) | Index Key |
| 4 | `user_name` | Varchar (255) | Pemegang Laptop |
| 5 | `vendor_id` | BigInt (20) | Foreign Key |
| 6 | `activation_date` | Date | Tanggal Aktivasi |
| 7 | `contract_end_date` | Date | Tanggal Akhir Kontrak |
| 8 | `status` | Varchar (50) | Index Key |

#### d. Tabel License Asset
| **No** | **Field Name** | **Attribut** | **Description** |
|---|---|---|---|
| 1 | `id` | BigInt (20) | Primary Key |
| 2 | `software_name` | Varchar (255) | Nama Produk |
| 3 | `license_key` | Varchar (255) | Kunci Serial |
| 4 | `seat_count` | Integer | Jumlah Seat |
| 5 | `vendor_id` | BigInt (20) | Foreign Key |
| 6 | `start_date` | Date | Tanggal Mulai |
| 7 | `end_date` | Date | Tanggal Kedaluwarsa |
| 8 | `status` | Varchar (50) | Status Lisensi |

#### e. Tabel Software App Asset
| **No** | **Field Name** | **Attribut** | **Description** |
|---|---|---|---|
| 1 | `id` | BigInt (20) | Primary Key |
| 2 | `app_name` | Varchar (255) | Nama Aplikasi |
| 3 | `category_id` | BigInt (20) | Foreign Key |
| 4 | `sub_classification_id` | BigInt (20) | Foreign Key |
| 5 | `url` | Varchar (255) | URL Akses |
| 6 | `asset_status` | Varchar (50) | Status Sistem |

#### f. Tabel Vendor
| **No** | **Field Name** | **Attribut** | **Description** |
|---|---|---|---|
| 1 | `id` | BigInt (20) | Primary Key |
| 2 | `name` | Varchar (255) | Nama Vendor |
| 3 | `contact` | Varchar (100) | Kontak Person |
| 4 | `email` | Varchar (100) | Email Vendor |
| 5 | `sla` | Integer | SLA (Hari) |

### 3.3 Relasi Table

Rincian keterhubungan struktur fisik tabel basis data PostgreSQL beserta Foreign Key:

```mermaid
erDiagram
    users ||--o{ activity_logs : "user_id"
    vendors ||--o{ notebook_assets : "vendor_id"
    vendors ||--o{ license_assets : "vendor_id"
    sub_classifications ||--o{ physical_assets : "sub_classification_id"
    sub_classifications ||--o{ software_app_assets : "sub_classification_id"
    categories ||--o{ software_app_assets : "category_id"
    brands ||--o{ physical_assets : "brand_id"
    locations ||--o{ physical_assets : "location_id"
    locations ||--o{ racks : "location_id"
    racks ||--o{ physical_assets : "rack_id"
    physical_assets ||--o{ virtual_machines : "physical_asset_id"
    physical_assets ||--o{ maintenance_schedules : "physical_asset_id"
    physical_assets ||--o{ maintenance_logs : "physical_asset_id"
    physical_assets ||--o{ whitelist_accounts : "accountable_id (polymorphic)"
    notebook_assets ||--o{ whitelist_accounts : "accountable_id (polymorphic)"
```

### 3.4 Report

Modul pelaporan yang dihasilkan oleh sistem _AssetRegister_ meliputi:
1. **Laporan Inventaris Aset Fisikal**: Rekapitulasi perangkat keras fisik, server, lokasi gedung/rak, serta tingkat risiko.
2. **Laporan Status Notebook & Masa Kontrak**: Rekapitulasi laptop, daftar pemegang (assignee), tanggal aktivasi, dan pengingat kontrak berakhir (H-90).
3. **Laporan Penggunaan Lisensi Software**: Rekapitulasi jumlah lisensi terpakai vs batas seat count, masa berlaku, dan vendor terkait.
4. **Laporan Audit Trail Aktivitas**: Rekapitulasi riwayat mutasi data (siapa, melakukan apa, kapan) untuk kebutuhan audit internal.

---

## 4. Perancangan Arsitektur Aplikasi

Perancangan arsitektur aplikasi adalah proses mendefinisikan struktur, komponen, modul, dan data untuk sistem perangkat lunak guna memenuhi persyaratan teknis dan operasional. Ini merupakan cetak biru (blueprint) atau pondasi yang memandu bagaimana berbagai bagian aplikasi berinteraksi satu sama lain dan dengan pengguna. Perancangan aplikasi _AssetRegister_ terdiri dari perancangan use case diagram, Use Case Skenario dan Data Flow Diagram.

### 4.1 Use Case Diagram

Berikut adalah diagram visual Use Case Diagram untuk sistem _AssetRegister_ PT DAHANA:

```mermaid
graph LR
    subgraph Aktor Kiri
        Admin["👤 Admin IT"]
        Editor["👤 Editor"]
    end

    subgraph "Sistem AssetRegister PT DAHANA"
        Login(("Login"))
        
        Dashboard(("Dashboard"))
        DataMaster(("Data Master"))
        
        %% Sub-Master Data Real Aplikasi
        User(("User"))
        Vendor(("Vendor"))
        Brand(("Brand"))
        Lokasi(("Lokasi"))
        SubKlass(("Sub Klasifikasi"))

        PhysicalAsset(("Physical Asset"))
        NotebookAsset(("Notebook Asset"))
        UpdateTanggal(("Update Tanggal Serentak"))
        LicenseAsset(("License Asset"))
        SoftwareAsset(("Software App Asset"))
        Pemeliharaan(("Pemeliharaan"))
        Notifikasi(("Notifikasi H-90"))
        LogAudit(("Log Audit"))

        %% Relasi Data Master
        DataMaster -. include .-> User
        DataMaster -. include .-> Vendor
        DataMaster -. include .-> Brand
        DataMaster -. include .-> Lokasi
        DataMaster -. include .-> SubKlass

        %% Include ke Login
        Dashboard -. include .-> Login
        DataMaster -. include .-> Login
        PhysicalAsset -. include .-> Login
        NotebookAsset -. include .-> Login
        LicenseAsset -. include .-> Login
        SoftwareAsset -. include .-> Login
        Pemeliharaan -. include .-> Login
        Notifikasi -. include .-> Login
        LogAudit -. include .-> Login

        %% Relasi Spesifik Modul
        Pemeliharaan -. include .-> PhysicalAsset

        %% Extend
        UpdateTanggal -. extend .-> NotebookAsset
    end

    subgraph Aktor Kanan
        Viewer["👤 Viewer"]
    end

    %% Hubungan Admin
    Admin --> Login
    Admin --> Dashboard
    Admin --> DataMaster
    Admin --> PhysicalAsset
    Admin --> NotebookAsset
    Admin --> LicenseAsset
    Admin --> SoftwareAsset
    Admin --> Pemeliharaan
    Admin --> Notifikasi
    Admin --> LogAudit

    %% Hubungan Editor
    Editor --> Login
    Editor --> Dashboard
    Editor --> PhysicalAsset
    Editor --> NotebookAsset
    Editor --> LicenseAsset
    Editor --> SoftwareAsset
    Editor --> Pemeliharaan
    Editor --> Notifikasi

    %% Hubungan Viewer
    Viewer --> Login
    Viewer --> Dashboard
    Viewer --> PhysicalAsset
    Viewer --> NotebookAsset
    Viewer --> LicenseAsset
    Viewer --> SoftwareAsset
```

#### Penjelasan & Skenario Operasional Relasi (`<<include>>`, `<<extend>>`, & Asosiasi Aktor)

Dalam arsitektur Use Case sistem **AssetRegister**, relasi antar Use Case dan Aktor dibagi menjadi 3 kategori utama dengan skenario operasional sebagai berikut:

---

##### 1. Relasi Inklusi (`<<include>>`) - Persyaratan Wajib Sistem

Relasi `<<include>>` menunjukkan bahwa suatu Use Case utama secara **wajib (mandatory)** memanggil atau memerlukan fungsionalitas Use Case lain untuk menyelesaikan alur kerjanya.

* **Skenario Inklusi Autentikasi (`Login`)**:
  - **Daftar Use Case**: *Dashboard, Data Master, Physical Asset, Notebook Asset, License Asset, Software App Asset, Pemeliharaan, Notifikasi H-90, Log Audit*.
  - **Skenario Operasional**: Saat pengguna mengakses modul-modul di atas, middleware API Laravel secara otomatis memeriksa keberadaan token sesi (JWT/Sanctum) yang valid. Jika pengguna belum terautentikasi atau token telah kadaluwarsa, sistem memblokir akses dan mengalihkan alur secara wajib (*include*) ke Use Case **Login**.

* **Skenario Inklusi Referensi Data Master**:
  - **Source**: *Data Master* $\rightarrow$ **Target**: *User, Vendor, Brand, Lokasi, Sub Klasifikasi*.
  - **Skenario Operasional**: Saat Admin IT membuka modul Data Master, sistem secara wajib memanggil entitas-entitas referensi pendukung ini untuk menjalankan fungsi CRUD (Create, Read, Update, Delete) yang menjadi fondasi data relasional (*Foreign Keys*) bagi aset fisik, laptop, dan lisensi.

* **Skenario Inklusi Objek Pemeliharaan**:
  - **Source**: *Pemeliharaan* $\rightarrow$ **Target**: *Physical Asset*.
  - **Skenario Operasional**: Saat pengguna mencatat agenda atau log pemeliharaan, sistem secara wajib memanggil dan mengaitkan data ke perangkat fisik/server yang terdaftar di database.

---

##### 2. Relasi Ekstensi (`<<extend>>`) - Fitur Opsional Berbasis Kondisi

Relasi `<<extend>>` menunjukkan bahwa suatu Use Case memperluas fungsionalitas Use Case dasar secara **opsional** apabila kondisi atau pemicu (*trigger*) tertentu terpenuhi.

* **Skenario Ekstensi Pembaruan Massal (`Update Tanggal Serentak`)**:
  - **Base Use Case**: *Notebook Asset*.
  - **Extension Use Case**: *Update Tanggal Serentak*.
  - **Kondisi Pemicu**: Pengguna ber-role Admin IT / Editor menekan tombol khusus **"Update Tanggal Serentak"** di header halaman Aset Notebook.
  - **Skenario Operasional**: Fitur ini memperluas fungsi pengelolaan laptop standar. Pengguna memilih Tipe Perangkat (misal: *Dell 14 Premium*) dan mengisi tanggal aktivasi serta tanggal akhir kontrak baru. Sistem memperbarui seluruh record notebook terkait secara massal dalam satu transaksi database dan mencatatnya ke Audit Log.

* **Skenario Ekstensi Background Alert (`Notifikasi H-90`)**:
  - **Base Use Case**: *Notifikasi*.
  - **Extension Use Case**: *Pengecekan Otomatis Scheduler*.
  - **Kondisi Pemicu**: `assettrack-scheduler` (`php artisan schedule:work`) mengeksekusi pengecekan otomatis setiap jam 08:00 WIB dan menemukan aset aktif dengan sisa masa berlaku $\le 90$ hari.
  - **Skenario Operasional**: Scheduler memperluas modul notifikasi dengan secara otomatis membuat record peringatan kedaluwarsa baru dan menayangkan indikator lonceng merah pada antarmuka pengguna.

---

##### 3. Relasi Asosiasi Aktor (Otoritas Access Control / RBAC)

* **Skenario Aktor Admin IT**: Memiliki garis asosiasi penuh ke seluruh 12 Use Case. Admin IT berwenang melakukan modifikasi data (CRUD), pembaruan tanggal serentak, konfigurasi role user, serta audit trail.
* **Skenario Aktor Editor**: Memiliki garis asosiasi ke Use Case operasional (*Physical, Notebook, License, Software, Pemeliharaan, Notifikasi*). Editor berwenang menambah dan memperbarui data aset serta mencatat log perbaikan, namun sistem menolak akses jika mencoba mengubah role user atau menghapus master data.
* **Skenario Aktor Viewer**: Memiliki garis asosiasi *Read-Only* ke Login, Dashboard, dan Tabel Inventaris. Seluruh aksi perubahan data (POST, PUT, DELETE) akan ditolak oleh sistem dengan status HTTP `403 Forbidden`.

---

##### Tabel Matriks Skenario Relasi Use Case

| **No** | **Use Case Asal (Source)** | **Jenis Relasi** | **Use Case / Aktor Target** | **Skenario & Kondisi Pemicu** |
|---|---|---|---|---|
| 1 | Dashboard | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk memuat statistik & grafik aset |
| 2 | Data Master | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk mengelola master data |
| 3 | Physical Asset | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk mengelola inventaris server & jaringan |
| 4 | Notebook Asset | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk mengelola inventaris laptop & whitelist |
| 5 | License Asset | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk mengelola lisensi software & seat count |
| 6 | Software App Asset | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk mengelola inventaris aplikasi software |
| 7 | Pemeliharaan | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk mengelola jadwal & log perbaikan |
| 8 | Notifikasi H-90 | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk melihat pesan pengingat |
| 9 | Log Audit | `<<include>>` | Login | Wajib terautentikasi sesi token valid untuk meninjau jejak digital aktivitas |
| 10 | Data Master | `<<include>>` | User, Vendor, Brand, Lokasi, SubKlass | Wajib memanggil modul referensi pendukung untuk menjaga integritas relasi FK |
| 11 | Pemeliharaan | `<<include>>` | Physical Asset | Wajib mengaitkan tindakan perbaikan ke perangkat fisik/server yang terdaftar |
| 12 | Update Tanggal Serentak | `<<extend>>` | Notebook Asset | **Opsional**: Dipicu saat Admin/Editor menekan tombol pembaruan tanggal massal per tipe |
| 13 | Notifikasi H-90 | `<<extend>>` | Background Scheduler | **Opsional**: Dipicu saat scheduler menemukan aset dengan sisa waktu kontrak $\le 90$ hari |
| 14 | Admin IT | `Association` | Seluruh Use Case (UC-01 s/d UC-12) | Otoritas *Full Control* (CRUD Data, Master Data, RBAC User, Bulk Update, Audit Trail) |
| 15 | Editor | `Association` | Operasional Aset & Pemeliharaan | Otoritas Penginputan & Pembaruan Aset (Tanpa hak ubah user role & hapus master) |
| 16 | Viewer | `Association` | Dashboard & Inventaris Data | Otoritas *Read-Only* (Hanya dapat meninjau data tanpa hak modifikasi) |

---

Berikut adalah definisi aktor dan use case pada aplikasi _AssetRegister_:

| **No** | **Aktor** | **Keterangan** |
|---|---|---|
| 1 | Admin IT | Aktor yang berperan untuk mengelola seluruh data master, aset fisik, notebook, lisensi, software, hak akses user, pembaruan tanggal serentak, serta audit trail. |
| 2 | Editor | Aktor yang berperan menginput dan memperbarui data aset serta mencatat log pemeliharaan tanpa memiliki wewenang mengonfigurasi role user. |
| 3 | Viewer | Aktor yang berperan meninjau dan melihat seluruh data dashboard serta tabel inventaris secara read-only tanpa hak melakukan modifikasi. |

Berikut adalah penjelasan definisi dari setiap use case:

| **No** | **Use Case** | **Keterangan** |
|---|---|---|
| 1 | Login | Proses dimana user melakukan login ke aplikasi |
| 2 | Dashboard | Proses dimana sistem menampilkan dashboard aplikasi |
| 3 | Physical Asset | Proses manajemen data aset fisik |
| 4 | Notebook Asset | Proses manajemen data notebook asset |
| 5 | Update Tanggal Serentak | Proses pembaruan tanggal aktivasi & kontrak notebook secara massal per tipe |
| 6 | License Asset | Proses manajemen data lisensi software |
| 7 | Software App Asset | Proses manajemen data aplikasi software |
| 8 | User | Proses manajemen master data user |
| 9 | Vendor | Proses manajemen master data vendor |
| 10 | Brand | Proses manajemen master data brand |
| 11 | Lokasi | Proses manajemen master data lokasi gedung/ruang |
| 12 | Sub Klasifikasi | Proses manajemen master data sub klasifikasi |
| 13 | Jadwal Pemeliharaan | Proses perancangan agenda pemeliharaan rutin aset fisik |
| 14 | Log Pemeliharaan | Proses pencatatan tindakan pemeliharaan aset fisik |
| 15 | Notifikasi | Proses sistem mengecek dan mengirim notifikasi kedaluwarsa H-90 |
| 16 | Log Audit | Proses manajemen data log audit aktivitas |

Berikut adalah skenario use case yang telah didefinisikan:

####  Use Case Login

| Aktor | : | Admin IT, Editor, Viewer |
|---|---|---|
| Deskripsi | : | Proses dimana pengguna melakukan login ke aplikasi |
| Pre-Condition | : | Pengguna belum masuk ke aplikasi |
| Post-Condition | : | Pengguna sudah masuk ke aplikasi |
| Alur Utama | : | 1. Pengguna mengakses halaman login aplikasi |
| | | 2. Pengguna mengisi email, password, lalu klik tombol login |
| | | 3. Sistem melakukan verifikasi data login |
| | | 4. Jika sesuai sistem akan mengarahkan ke halaman beranda, jika tidak sesuai sistem akan menampilkan pesan gagal login |

####  Use Case Dashboard

| Aktor | : | Admin IT, Editor, Viewer |
|---|---|---|
| Deskripsi | : | Proses dimana pengguna melakukan akses ke halaman dashboard |
| Pre-Condition | : | Pengguna belum mengakses halaman dashboard |
| Post-Condition | : | Pengguna dapat melihat data dashboard |
| Alur Utama | : | 1. Pengguna mengakses halaman dashboard |
| | | 2. Sistem menampilkan data dashboard sesuai filter default |
| | | 3. Pengguna dapat melihat data dashboard |

####  Use Case Data Master

| Aktor | : | Admin IT |
|---|---|---|
| Deskripsi | : | Proses dimana pengguna mengelola data master referensi (User, Vendor, Brand, Lokasi, Sub Klasifikasi) |
| Pre-Condition | : | Pengguna belum mengakses halaman data master |
| Post-Condition | : | Data master berhasil dikelola di database |
| Alur Utama | : | **Tambah Data Master** |
| | | 1. Pengguna mengakses halaman data master yang dipilih |
| | | 2. Pengguna menekan tombol Tambah Data |
| | | 3. Sistem menampilkan form untuk tambah data |
| | | 4. Pengguna mengisi data lalu menekan tombol simpan |
| | | 5. Data tersimpan pada database |
| | | **Edit Data Master** |
| | | 1. Pengguna memilih data yang akan di-edit lalu menekan tombol edit |
| | | 2. Sistem menampilkan form perubahan data |
| | | 3. Pengguna mengubah data lalu menekan tombol simpan |
| | | 4. Data tersimpan pada database |
| | | **Hapus Data Master** |
| | | 1. Pengguna memilih data yang akan dihapus lalu menekan tombol hapus |
| | | 2. Sistem menampilkan dialog konfirmasi hapus |
| | | 3. Pengguna menekan konfirmasi Ya, Hapus |
| | | 4. Data terhapus dari database |
| | | **Lihat Data Master** |
| | | 1. Pengguna membuka halaman master data |
| | | 2. Sistem menampilkan tabel data sesuai pencarian/filter |

####  Use Case Physical Asset

| Aktor | : | Admin IT, Editor, Viewer |
|---|---|---|
| Deskripsi | : | Proses dimana pengguna mengelola inventaris perangkat fisik (server, jaringan, fasilitas) |
| Pre-Condition | : | Pengguna belum mengakses halaman Physical Asset |
| Post-Condition | : | Data aset fisik berhasil dikelola |
| Alur Utama | : | 1. Pengguna mengakses halaman Physical Asset |
| | | 2. Pengguna dapat menambah, mengedit, menghapus (Admin/Editor), atau melihat data (Viewer) |
| | | 3. Sistem menyimpan perubahan data dan mencatat audit log |

####  Use Case Notebook Asset & Update Tanggal Serentak

| Aktor | : | Admin IT, Editor, Viewer |
|---|---|---|
| Deskripsi | : | Proses pembaruan tanggal aktivasi & kontrak notebook secara massal per tipe perangkat dan pengelolaan laptop |
| Pre-Condition | : | Pengguna belum mengakses halaman notebook asset |
| Post-Condition | : | Data laptop dan tanggal aktivasi/kontrak berhasil diperbarui |
| Alur Utama | : | **Kelola Data Notebook** |
| | | 1. Pengguna mengakses halaman notebook asset |
| | | 2. Pengguna menginput/mengubah data pemegang laptop dan kontrak sewa |
| | | **Update Tanggal Serentak** |
| | | 1. Pengguna menekan tombol Update Tanggal Serentak |
| | | 2. Sistem menampilkan form modal pilihan tipe perangkat dan tanggal baru |
| | | 3. Pengguna mengisi tanggal aktivasi & kontrak lalu menekan tombol simpan |
| | | 4. Sistem memperbarui seluruh data laptop tipe terkait di database |

####  Use Case License Asset

| Aktor | : | Admin IT, Editor, Viewer |
|---|---|---|
| Deskripsi | : | Proses manajemen lisensi perangkat lunak, serial key, batas seat count, dan masa berlaku |
| Pre-Condition | : | Pengguna belum mengakses halaman License Asset |
| Post-Condition | : | Data lisensi software berhasil dikelola |
| Alur Utama | : | 1. Pengguna mengakses halaman License Asset |
| | | 2. Pengguna menginput software name, license key, jumlah seat, vendor, dan tanggal kedaluwarsa |
| | | 3. Sistem menyimpan data dan memantau pemakaian seat count |

####  Use Case Software App Asset

| Aktor | : | Admin IT, Editor, Viewer |
|---|---|---|
| Deskripsi | : | Proses inventarisasi aplikasi digital, URL sistem, kategori peruntukan, dan status operasional |
| Pre-Condition | : | Pengguna belum mengakses halaman Software App Asset |
| Post-Condition | : | Data aplikasi software berhasil dikelola |
| Alur Utama | : | 1. Pengguna mengakses halaman Software App Asset |
| | | 2. Pengguna menginput nama aplikasi, URL akses, kategori, dan status sistem |
| | | 3. Data tersimpan pada database |

####  Use Case Pemeliharaan (Jadwal & Log)

| Aktor | : | Admin IT, Editor |
|---|---|---|
| Deskripsi | : | Proses perancangan agenda preventive maintenance dan pencatatan log tindakan perbaikan aset fisik |
| Pre-Condition | : | Pengguna belum membuat jadwal atau log pemeliharaan |
| Post-Condition | : | Agenda dan riwayat tindakan perbaikan tersimpan di database |
| Alur Utama | : | 1. Pengguna mengakses modul Pemeliharaan |
| | | 2. Pengguna memilih perangkat fisik sasaran (`physical_asset_id`) |
| | | 3. Pengguna menginput tanggal jadwal/tindakan, jenis perbaikan, dan pelaksana |
| | | 4. Pengguna menekan tombol Simpan |

####  Use Case Notifikasi Kedaluwarsa

| Aktor | : | Sistem (Background Worker), Admin IT, Editor |
|---|---|---|
| Deskripsi | : | Proses dimana sistem mengecek dan mengirimkan notifikasi kedaluwarsa H-90 |
| Pre-Condition | : | Background scheduler berjalan otomatis |
| Post-Condition | : | Notifikasi sudah terbuat dan dikirimkan ke pengguna |
| Alur Utama | : | 1. Background worker (`assettrack-scheduler`) memicu proses pengecekan otomatis |
| | | 2. Sistem membaca sisa hari kontrak notebook dan lisensi |
| | | 3. Jika sisa hari <= 90, sistem membuat data notifikasi baru |
| | | 4. Sistem menampilkan penanda lonceng notifikasi dan pesan pada aplikasi web |

####  Use Case Log Audit

| Aktor | : | Admin IT |
|---|---|---|
| Deskripsi | : | Proses peninjauan jejak digital aktivitas sistem (siapa, melakukan apa, kapan, dan di mana) |
| Pre-Condition | : | Admin IT terautentikasi |
| Post-Condition | : | Log audit aktivitas berhasil ditinjau |
| Alur Utama | : | 1. Admin IT mengakses menu Log Audit |
| | | 2. Sistem menampilkan tabel kronologis mutasi data (CREATE, UPDATE, DELETE) |
| | | 3. Admin IT dapat memfilter log berdasarkan rentang tanggal atau nama user |

### 4.2 Miss Use Case Diagram

Pada sistem aplikasi *AssetRegister* saat ini, tidak diterapkan diagram *Miss Use Case* khusus. Seluruh rancangan keamanan dan pencegahan celah kerentanan (seperti *Input Validation, PDO Prepared Statements, React Auto-Escaping XSS, RBAC, dan Session Security*) dijelaskan dan diimplementasikan secara langsung pada **Bab 6 (Perancangan Keamanan Aplikasi)**.

### 4.3 Data Flow Diagram (DFD)

Data Flow Diagram (DFD) adalah representasi grafik yang menggambarkan aliran informasi dan transformasi informasi yang diaplikasikan sebagai data yang mengalir dari masukan (input) dan keluaran (output).

```mermaid
flowchart LR
    Admin["Admin IT"]
    Editor["Editor"]
    Viewer["Viewer"]
    System(("Level 0<br>AssetRegister"))

    Admin <-->|"Input: Data User, Vendor, Brand, Lokasi, SubKlass, Aset Fisik, Notebook, Lisensi, Software App, Pemeliharaan<br>Output: Dashboard, Rekap Aset, Log Pemeliharaan, Notifikasi H-90, Log Audit"| System
    Editor <-->|"Input: Data Aset Fisik, Notebook, Lisensi, Software App, Pemeliharaan<br>Output: Dashboard, Rekap Aset, Log Pemeliharaan, Notifikasi H-90"| System
    Viewer <-->|"Input: Credential Login<br>Output: Dashboard, Read-Only Data Aset"| System
```

Gambar DFD Level 0 menunjukan hubungan antara proses dan data yang ada dalam aplikasi AssetRegister. Keterangan dari masing-masing proses dan aliran data adalah sebagai berikut:

| **Entitas** | **Keterangan** |
|---|---|
| **Admin IT** | Admin IT dapat melakukan Login, melihat Dashboard, Log Audit serta dapat melakukan input/kelola data ke dalam aplikasi berupa:<br>- User<br>- Vendor<br>- Brand<br>- Lokasi<br>- Sub Klasifikasi<br>- Data Aset Fisik<br>- Data Notebook & Update Tanggal Serentak<br>- Data Lisensi Software<br>- Data Software App<br>- Data Pemeliharaan (Jadwal & Log)<br><br>Untuk aliran data output berupa:<br>- Dashboard Analitik<br>- Data Aset Fisik<br>- Data Notebook & Status Kontrak<br>- Data Lisensi Software & Seat Count<br>- Data Software App<br>- Master Data (User, Vendor, Brand, Lokasi, Sub Klasifikasi)<br>- Log Pemeliharaan<br>- Notifikasi Kedaluwarsa H-90<br>- Log Audit Aktivitas |
| **Editor** | Editor dapat melakukan Login, melihat Dashboard, serta dapat melakukan input/kelola data ke dalam aplikasi berupa:<br>- Data Aset Fisik<br>- Data Notebook & Update Tanggal Serentak<br>- Data Lisensi Software<br>- Data Software App<br>- Data Pemeliharaan (Jadwal & Log)<br><br>Untuk aliran data output berupa:<br>- Dashboard Analitik<br>- Data Aset Fisik<br>- Data Notebook<br>- Data Lisensi Software<br>- Data Software App<br>- Log Pemeliharaan<br>- Notifikasi Kedaluwarsa H-90 |
| **Viewer** | Viewer dapat melakukan Login serta melihat data (Read-Only) ke dalam aplikasi berupa:<br>- Login Kredensial<br><br>Untuk aliran data output berupa:<br>- Dashboard Analitik<br>- Data Aset Fisik<br>- Data Notebook<br>- Data Lisensi Software<br>- Data Software App |

Diagram level 0 atau context diagram diuraikan kedalam DFD level 1 atau yang disebut dengan diagram nol atau overview diagram. Dalam diagram nol, proses pada diagram konteks diuraikan menjadi beberapa proses seperti digambarkan pada gambar berikut:

```mermaid
flowchart TD
    %% Styling Warna
    classDef entitasStyle fill:#ffe0b2,stroke:#e65100,stroke-width:2px,color:#000,font-weight:bold;
    classDef dataStoreStyle fill:#fff9c4,stroke:#fbc02d,stroke-width:1.5px,color:#000;
    classDef processStyle fill:#ffffff,stroke:#0288d1,stroke-width:1.5px,color:#000,font-weight:bold;

    %% 1. AKTOR LUAR (ENTITAS)
    subgraph AKTOR ["👤 ENTITAS LUAR (AKTOR)"]
        direction LR
        Admin["👤 Admin IT"]:::entitasStyle
        Editor["👤 Editor"]:::entitasStyle
        Viewer["👤 Viewer"]:::entitasStyle
    end

    %% 2. KELOMPOK DATA MASTER
    subgraph MODUL_MASTER ["📂 MODUL DATA MASTER"]
        direction LR
        subgraph M_USER ["Master User"]
            P7["7.0 Master User"]:::processStyle <--> D1[("D1 | users")]:::dataStoreStyle
        end
        subgraph M_VENDOR ["Master Vendor"]
            P8["8.0 Master Vendor"]:::processStyle <--> D6[("D6 | vendors")]:::dataStoreStyle
        end
        subgraph M_BRAND ["Master Brand"]
            P9["9.0 Master Brand"]:::processStyle <--> D7[("D7 | brands")]:::dataStoreStyle
        end
        subgraph M_LOKASI ["Master Lokasi"]
            P10["10.0 Master Lokasi"]:::processStyle <--> D8[("D8 | locations")]:::dataStoreStyle
        end
        subgraph M_SUBKlass ["Master SubKlass"]
            P11["11.0 Master SubKlass"]:::processStyle <--> D9[("D9 | sub_classifications")]:::dataStoreStyle
        end
    end

    %% 3. KELOMPOK INVENTARIS ASET
    subgraph MODUL_ASET ["💻 MODUL INVENTARIS ASET TI"]
        direction LR
        subgraph A_PHYSICAL ["Physical Asset"]
            P3["3.0 Physical Asset"]:::processStyle <--> D2[("D2 | physical_assets")]:::dataStoreStyle
        end
        subgraph A_NOTEBOOK ["Notebook Asset"]
            P4["4.0 Notebook Asset"]:::processStyle <--> D3[("D3 | notebook_assets")]:::dataStoreStyle
        end
        subgraph A_LICENSE ["License Asset"]
            P5["5.0 License Asset"]:::processStyle <--> D4[("D4 | license_assets")]:::dataStoreStyle
        end
        subgraph A_SOFTWARE ["Software App"]
            P6["6.0 Software App"]:::processStyle <--> D5[("D5 | software_app_assets")]:::dataStoreStyle
        end
    end

    %% 4. KELOMPOK UTILITY & AUDIT
    subgraph MODUL_UTILITY ["⚙️ MODUL UTILITY & LAYANAN"]
        direction LR
        P1["1.0 Login"]:::processStyle
        P2["2.0 Dashboard"]:::processStyle
        P12["12.0 Pemeliharaan"]:::processStyle <--> D10[("D10 | maintenance_logs")]:::dataStoreStyle
        P13["13.0 Notifikasi H-90"]:::processStyle <--> D11[("D11 | notifications")]:::dataStoreStyle
        P14["14.0 Log Audit"]:::processStyle <-- D12[("D12 | activity_log")]:::dataStoreStyle
    end

    %% ALIRAN INTERAKSI AKTOR -> MODUL
    Admin --> P1
    Admin --> P2
    Admin --> MODUL_MASTER
    Admin --> MODUL_ASET
    Admin --> P12
    Admin --> P14

    Editor --> P1
    Editor --> P2
    Editor --> MODUL_ASET
    Editor --> P12

    Viewer --> P1
    Viewer --> P2
    Viewer --> MODUL_ASET

    %% ALIRAN DATA INTERNAL
    D2 --> P2
    D3 --> P2
    D4 --> P2
    D5 --> P2

    D3 --> P13
    D4 --> P13
    P13 --> Admin
    P13 --> Editor
```

Proses-proses yang terlibat dalam sistem antara lain:

| **Nama Proses** | **Aliran Data Masuk (Input)** | **Aliran Data Keluar (Output)** | **Keterangan** |
|---|---|---|---|
| **Login** | Email, Password | Data User Login / Token Session | Untuk dapat mengakses aplikasi semua pengguna harus melakukan proses login terlebih dahulu |
| **Dashboard** | Token Session, Filter Tanggal | Data Statistik Aset | Menampilkan dashboard analitik aset terpadu |
| **Physical Asset** | Data Aset Fisik | Data Aset Fisik | Pengelolaan Data Aset Fisik (CRUD) |
| **Notebook Asset** | Data Notebook, Tipe Perangkat, Tanggal Aktivasi & Kontrak | Data Notebook Asset & Status Kontrak | Pengelolaan Data Notebook Asset & Bulk Update Tanggal Serentak (CRUD) |
| **License Asset** | Data Lisensi | Data Lisensi & Status Seat Count | Pengelolaan Data Lisensi Software (CRUD) |
| **Software Asset** | Data Aplikasi | Data Aplikasi Software | Pengelolaan Data Aplikasi Software (CRUD) |
| **User** | Data User | Data User | Pengelolaan Data User (CRUD) |
| **Vendor** | Data Vendor | Data Vendor | Pengelolaan Data Vendor (CRUD) |
| **Brand** | Data Brand | Data Brand | Pengelolaan Data Brand (CRUD) |
| **Lokasi** | Data Lokasi | Data Lokasi | Pengelolaan Data Lokasi (CRUD) |
| **Sub Klasifikasi** | Data Sub Klasifikasi | Data Sub Klasifikasi | Pengelolaan Data Sub Klasifikasi (CRUD) |
| **Pemeliharaan** | Data Perbaikan | Log Pemeliharaan Aset Fisik | Pengelolaan Agenda & Log Pemeliharaan Aset Fisik (CRUD) |
| **Notifikasi** | Alert Job Scheduler (Pengecekan H-90) | Data Notifikasi Kedaluwarsa | Pengiriman notifikasi kedaluwarsa H-90 |
| **Log Audit** | Mutasi Data Aktivitas | Data Log Audit | Pengelolaan data log audit aktivitas sistem |

---

## 5. Perancangan Antarmuka Aplikasi

### 5.1 Spesifikasi Antarmuka

Menu Login
Fasilitas bagi pengguna untuk masuk ke dalam sistem menggunakan kredensial berupa nama pengguna (email) dan kata sandi (password) yang valid.

Menu Dashboard Global
Halaman visualisasi data analitik yang menampilkan ringkasan komposisi seluruh aset, status ketersediaan, serta tingkat risiko secara keseluruhan maupun secara spesifik per kategori.

Menu Aset Fisikal
Modul untuk mencatat, melacak, dan mengelola perangkat keras fisik seperti server, perangkat jaringan, hingga fasilitas pendukung dengan informasi lengkap beserta status pemeliharaannya.

Menu Aset Lisensi
Basis data untuk memantau penggunaan lisensi perangkat lunak, mencakup informasi batas pengguna (seat count), kunci aktivasi, serta peringatan masa tenggang sebelum lisensi kedaluwarsa.

Menu Aset Aplikasi
Modul untuk menginventarisasi aplikasi dan sistem internal maupun eksternal yang digunakan perusahaan, beserta status operasional, kategori, dan detail teknis aksesnya.

Menu Aset Notebook
Halaman khusus untuk pengelolaan perangkat laptop yang mencakup penugasan ke pengguna (assignee), spesifikasi, pencatatan akun digital yang terhubung, serta masa berlaku kontrak.

Menu Master Tipe Perangkat
Fasilitas untuk mengatur daftar standar tipe perangkat keras atau model aset yang digunakan sebagai acuan validasi dan konsistensi pendataan aset.

Menu Master Brand
Halaman untuk mengelola daftar merek pabrikan (brand) dari berbagai aset dan perangkat lunak guna memudahkan pelaporan dan standardisasi.

Menu Master Vendor
Fasilitas untuk mengatur data pemasok, prinsipal, atau penyedia layanan pihak ketiga yang menyuplai aset maupun lisensi perusahaan.

Menu Master Sub Klasifikasi
Modul untuk mendefinisikan dan mengelompokkan kategori spesifik (turunan) dari suatu jenis aset, yang memudahkan pencarian dan pemfilteran data analitik.

Menu Master Lokasi
Halaman untuk mendata struktur lokasi fisik penempatan aset, mulai dari gedung hingga rincian ruang atau area penempatan perangkat.

Menu Jadwal Pemeliharaan
Fitur untuk merencanakan dan mengatur agenda pemeliharaan rutin (preventive maintenance) pada setiap aset fisik agar kondisi aset tetap optimal.

Menu Log Pemeliharaan
Catatan historis dari setiap tindakan perbaikan, pemeriksaan, atau perawatan yang sudah dilakukan pada suatu aset fisik di masa lampau.

Menu Notifikasi Kedaluwarsa
Modul sistem peringatan dini yang berjalan di latar belakang (background job) dan mengirimkan notifikasi kepada Admin jika ada aset notebook atau lisensi yang kedaluwarsa dalam 90 hari.

Menu Hak Akses (Role)
Halaman pengaturan akun pengguna dengan pembagian peran otoritas yang ketat (seperti Admin IT, Editor, dan Viewer) guna membatasi interaksi pada data sensitif.

Menu Log Aktivitas (Audit Trail)
Modul yang mencatat jejak digital setiap aksi CRUD (Create, Read, Update, Delete) di dalam sistem (siapa, melakukan apa, kapan, dan di mana) demi kebutuhan audit keamanan data.

---

## 6. Perancangan Keamanan Aplikasi

Perancangan Keamanan Aplikasi

Role-Based Access Control (RBAC) & Autentikasi
Mengelola otorisasi akses API secara ketat berdasarkan tingkatan peran. Pengguna dengan hak akses Viewer hanya dapat melakukan peninjauan, sedangkan modifikasi dibatasi untuk Admin IT dan Editor. Mekanismenya antara lain:
- Autentikasi dikelola menggunakan token sesi tersandi.
- Setiap endpoint API memvalidasi Role pengguna sebelum memproses perintah.

Input Validation & Pencegahan SQL Injection
Memastikan integritas data yang masuk dan mencegah manipulasi kueri database. Mekanismenya antara lain:
- Input Validation: Memanfaatkan pustaka komprehensif Laravel Form Request. Semua data masuk wajib melalui aturan (rules) ketat seperti required, string, max_length, dll.
- SQL Injection Prevention: Larangan keras menggunakan kueri mentah (raw query string). Semua interaksi database wajib menggunakan Eloquent ORM atau Query Builder yang secara otomatis mengimplementasikan Prepared Statements dan Parameter Binding menggunakan PDO.

Pencegahan XSS Injection
Mencegah peretas menyuntikkan skrip berbahaya (HTML/JavaScript) ke dalam aplikasi yang dapat dieksekusi oleh peramban pengguna lain. Mekanismenya antara lain:
- Output Escaping: Menggunakan fitur auto-escaping bawaan React Virtual DOM pada setiap data dinamis yang direndering di dalam antarmuka.
- Global XSS Filter: Mengaktifkan sanitasi data input pada antarmuka frontend sebelum dikirimkan ke server.

Implementasi HTTPS
Enkripsi end-to-end jalur komunikasi data antara peramban pengguna dan peladen untuk mencegah Eavesdropping dan Man-in-the-Middle (MitM) attacks. Mekanismenya antara lain:
- Memaksa pengalihan semua lalu lintas HTTP ke HTTPS.
- Mengatur $baseURL wajib menggunakan skema https://.
- Mengaktifkan Force HTTPS di tingkat peladen Nginx Reverse Proxy.

Pencegahan Session Hijacking
Melindungi token sesi pengguna agar tidak dicuri, diprediksi, atau digunakan oleh pihak tidak berwenang. Mekanismenya antara lain:
- Session Regeneration: Aplikasi secara otomatis memperbarui ID Sesi secara berkala (rolling session ID) dan secara instan sesaat setelah proses login sukses dilakukan. Hal ini mematahkan skenario Session Fixation.
- Pencegahan Session Hijacking: Sistem mencocokkan sidik jari (fingerprint) pengguna yang mencakup elemen User-Agent (tipe peramban) dan rentang IP Address. Jika terjadi perubahan drastis di tengah jalan, sesi langsung dihancurkan (destroy).

Pencegahan Cookies Theft
Memastikan kuki (cookie) yang menyimpan ID Sesi tidak dapat diakses oleh skrip berbahaya atau dicuri melalui jaringan internet terbuka. Adapun Konfigurasi yang disarankan antara lain:
- cookieHttpOnly = true: Melarang script sisi klien (seperti JavaScript/XSS) untuk membaca kuki sesi.
- cookieSecure = true: Menjamin cookies hanya dikirimkan melalui jalur terenkripsi HTTPS.
- cookieSameSite = 'Lax' atau 'Strict': Melindungi aplikasi dari serangan Cross-Site Request Forgery (CSRF) dan membatasi pengiriman cookies dari situs eksternal.
