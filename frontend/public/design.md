# DESIGN DOCUMENT

## Sistem Informasi Manajemen Aset IT — PT DAHANA (Persero)
### Fase 1: Modul Operasional Inventaris, Lisensi & Infrastruktur Server

| | |
|---|---|
| **Sumber** | BRD_DOCUMENT.docx (v1.0, 08 Juli 2026) |
| **Versi Desain** | 0.1 (Draft) |
| **Status** | Draft for Review |

---

## 1. Ringkasan & Tujuan Desain

Dokumen ini menerjemahkan kebutuhan bisnis pada BRD SIM Aset IT Fase 1 menjadi rancangan teknis awal. Sistem menggantikan pencatatan manual di spreadsheet Excel dengan satu Asset Register terpadu untuk 4 kategori aset, yang masing-masing memiliki skema data dan siklus hidup berbeda:

- **Physical** — infrastruktur milik PT Dahana (server, storage, jaringan): beli → milik → pelihara → disposal internal.
- **Lisence** — lisensi software berbasis sewa/subscription: aktivasi → pantau kuota/kedaluwarsa → perpanjang/nonaktivasi.
- **Notebook** — perangkat kerja sewa batch 3 tahun: kontrak → alokasi user → retur ke vendor.
- **Software-Aplikasi** — aplikasi hasil pengembangan internal, dimiliki BPO: kembangkan → pelihara → decommission internal.

Prinsip desain utama: **satu basis data, empat skema berbeda** — bukan satu formulir generik (lih. REQ-LOGIC-12) — dengan audit trail penuh dan RBAC 3 peran.

---

## 2. Arsitektur Solusi (High-Level)

```
┌─────────────────────────────────────────────────────────────┐
│                      Web Application (SIM Aset)               │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐    │
│  │  Modul     │ │  Modul     │ │  Modul     │ │  Modul     │    │
│  │  Physical  │ │  Lisence   │ │  Notebook  │ │  Software- │    │
│  │            │ │            │ │            │ │  Aplikasi  │    │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └─────┬──────┘    │
│        └──────────────┴──────────────┴──────────────┘         │
│                          │                                     │
│              ┌───────────▼────────────┐                        │
│              │  Modul 5: Asset Register│                        │
│              │  Terpadu & Dashboard    │                        │
│              └───────────┬────────────┘                        │
│  ┌───────────┐ ┌─────────▼────────┐ ┌──────────────────┐      │
│  │  Auth/RBAC │ │  Audit Trail     │ │  Notifikasi       │      │
│  │  (2FA)     │ │  Engine          │ │  Engine           │      │
│  └───────────┘ └──────────────────┘ └──────────────────┘      │
└─────────────────────────────────────────────────────────────┘
                          │
              ┌───────────▼────────────┐
              │   Database (RDBMS)      │
              │  + File Storage (upload)│
              └─────────────────────────┘
```

**Catatan lingkup (out of scope Fase 1):** modul akuntansi/penyusutan aset, proses tender/kontrak vendor detail, dan e-sign tidak dirancang di fase ini. Sistem hanya mencatat *hasil dan status* dari aktivitas fisik (instalasi, wiping, retur fisik) — bukan mengeksekusinya.

---

## 3. Aktor & Model Akses (RBAC)

| Role | Deskripsi | Hak Akses Umum |
|---|---|---|
| **Editor** (Staff/Pengelola Aset TI) | Satu-satunya pihak yang input/update data ke sistem, berdasarkan koordinasi manual dengan pihak non-sistem | Create/Update pada seluruh modul operasional |
| **Viewer** (Manager/Senior Manager TI) | Monitoring saja | Read-only: dashboard, status, riwayat |
| **Admin IT** | Administrator sistem | CRUD User Management & Master Data; Delete pada Asset Register |

**Aktor Non-Sistem** (tidak punya akun): Departemen Terkait, Tim Capex/Opex, Direksi, Tim Pengadaan, BPO, Vendor/Pihak Ketiga, Divisi GA — keterlibatan mereka manual/offline dan didokumentasikan oleh Editor ke dalam sistem.

**Keamanan Login:** akses dibatasi domain email internal PT Dahana; otentikasi email+password terenkripsi; 2FA/MFA wajib untuk semua akun (REQ-AUTH-01–07).

### Matriks Hak Akses Ringkas

| Fitur | Viewer | Editor | Admin IT |
|---|---|---|---|
| Input/Update data operasional (4 modul) | ❌ | ✅ C/U | ❌ |
| Melihat status, riwayat, dashboard | ✅ R | ✅ R | ✅ R |
| Export ke Excel | ❌ | ✅ | ✅ |
| Delete data aset | ❌ | ❌ | ✅ D |
| User Management & Master Data | ❌ | ❌ | ✅ CRUD |

*(Detail lengkap per modul mengikuti Bab V BRD.)*

---

## 4. Desain Modul & Alur Proses

### 4.1 Modul 1 — Manajemen Aset Physical

**Alur (5 tahap):** Departemen Terkait ajukan (ref. RSTI) → Capex/Opex→Direksi tinjau anggaran (offline, dicatat Editor sbg Disetujui/Ditolak/Backlog) → Tim Pengadaan putuskan (dicatat Editor) → Pengelola Aset catat aset + klasifikasi CIA + generate label + BAST → Direksi keputusan akhir (dicatat Editor).

**Fitur inti:**
- Formulir pengajuan & persetujuan berjenjang, dengan backlog otomatis jika ditolak
- Pencatatan & klasifikasi aset (Sub-Klasifikasi, OS, Brand, Model, Serial Number, Owner, Lokasi, CIA, Nomor Aset)
- Generate label unik (barcode/QR) & status BAST
- Penjadwalan & log pemeliharaan (checklist berkala, log perbaikan, verifikasi garansi)
- Checklist disposal bertahap: backup → secure wipe → serah terima Divisi GA → status *Decommissioned*

**Validasi kunci:** real-time reject jika Nomor Aset/Serial Number duplikat (REQ-LOGIC-02).

### 4.2 Modul 2 — Manajemen Aset Lisence

**Alur (6 tahap):** Departemen Terkait ajukan kebutuhan (manual) → Capex/Opex→Direksi setujui anggaran sewa (dicatat Editor) → Pengelola Aset catat aktivasi (jenis, vendor, nomor lisensi, seat, lokasi, status) → Sistem pantau kuota & tanggal kedaluwarsa → Pengelola Aset putuskan perpanjang/nonaktivasi menjelang kedaluwarsa → Sistem ubah status *Nonaktif* otomatis jika tidak diperpanjang.

**Fitur inti:** formulir pengajuan, pencatatan aktivasi, dashboard kuota seat (terpakai vs tersedia), notifikasi kedaluwarsa (default H-30, dapat dikonfigurasi), status perpanjangan/nonaktivasi otomatis.

### 4.3 Modul 3 — Manajemen Aset Notebook

**Alur (8 tahap):** ajukan kebutuhan batch 3 tahun → Capex/Opex→Direksi setujui kontrak vendor (mis. PT PINS) → catat detail unit (tipe, nomor aset, serial, MAC, tgl aktif, no. kerdus) → alokasi ke user + BAST → sistem pantau sisa masa kontrak + notifikasi H-90 → user backup & hapus data sensitif (dicentang Editor setelah verifikasi Pengelola Aset) → Pengelola Aset verifikasi fisik & catat "Dikembalikan ke Vendor" → sistem tutup record sebagai "Retur Vendor - Kontrak Selesai".

**Catatan desain:** status akhir siklus Notebook (*Retur Vendor*) harus dibedakan tegas dari status akhir Physical (*Decommissioned*) — REQ-LOGIC-09.

### 4.4 Modul 4 — Manajemen Aset Software-Aplikasi

**Alur (7 tahap):** BPO/Departemen Terkait usulkan pengembangan (manual) → Capex/Opex→Direksi setujui anggaran → Divisi TI kembangkan & deploy, catat CIA/Value/Asset Status → Editor catat field BPO (BPO sendiri tidak punya akses sistem) → Divisi TI maintenance berkala (log riwayat, bukan overwrite) → usulan decommission manual → sistem ubah status *Decommissioned* & arsipkan riwayat.

### 4.5 Modul 5 — Asset Register Terpadu & Dashboard Monitoring

- Basis data tunggal (Single Source of Truth) dengan skema adaptif per kategori
- Validasi keunikan lintas kategori (Nomor Aset/Serial/Nomor Lisensi)
- Audit trail otomatis untuk setiap perubahan data
- Export ke Excel (.xlsx) per kategori maupun gabungan, termasuk log audit
- Dashboard grafik: status & jumlah aset per kategori, tren pengadaan, sebaran lokasi (untuk Viewer/Manager)

**Prinsip lintas modul:** setiap perubahan status direkam otomatis sebagai audit trail; manajemen (Viewer) hanya punya akses monitoring, tanpa hak ubah data operasional.

---

## 5. Desain Data (Skema per Kategori Aset)

Setiap kategori memiliki struktur data berbeda (bukan formulir generik):

**Physical** (`REQ-DATA-01`): No, Asset Name, Sub-Klasifikasi, Operating System, Brand, Model, Serial Number, Owner, Location, Confidentiality, Integrity, Availability, Asset No.

**Lisence** (`REQ-DATA-02`): No, Nama Software/Lisensi, Jenis Lisensi, Vendor/Provider, Nomor Lisensi/Serial, Jumlah Lisensi/Seat, Lokasi Instalasi/Penggunaan, Status, Tanggal Mulai & Berakhir Sewa.

**Notebook** (`REQ-DATA-03`): No, Tipe Perangkat, Jenis MS Office, Email Lisensi, Nomor Aset, Serial Number, Nomor Kerdus, User, Tanggal Layanan Aktif, MAC Address, Penyedia Layanan/Vendor, Tanggal Akhir Kontrak.

**Software-Aplikasi** (`REQ-DATA-04`): No, Asset Name, IP, Sub-Classification, Owner, Location, Confidentiality, Integrity, Availability, Value, Asset Status, No Asset, Tanggal Update, BPO.

**Turunan/Cross-cutting:**
- Perhitungan otomatis nilai risiko (Low/Medium/High) dari kombinasi skor CIA — untuk Physical & Software-Aplikasi (`REQ-DATA-05`)
- Kolom upload dokumen pendukung (PDF/gambar): BAST, kontrak sewa, sertifikat data wiping, bukti serah terima (`REQ-DATA-06`)
- Export per kategori/gabungan + log audit (`REQ-DATA-07`)
- Data agregat untuk modul analitik/dashboard (`REQ-DATA-08`)

### Karakteristik Pembeda per Kategori (ringkasan)

| Aspek | Physical | Lisence | Notebook | Software-Aplikasi |
|---|---|---|---|---|
| Kepemilikan | PT Dahana | Vendor (sewa) | Vendor (sewa 3 th) | PT Dahana (internal) |
| Pemilik Proses | Pengelola Aset | Pengelola Aset/Divisi TI | Pengelola Aset/Divisi TI | BPO |
| Akhir Siklus | Disposal internal | Nonaktivasi/revoke | Retur ke vendor | Decommission internal |
| Klasifikasi CIA | Ya | Tidak eksplisit | Tidak eksplisit | Ya (+Value, Asset Status) |

---

## 6. Desain Notifikasi

| Kode | Trigger | Penerima | Prioritas |
|---|---|---|---|
| REQ-NOTIF-01 | Perubahan status permintaan aset Physical | Editor | High |
| REQ-NOTIF-02 | Jadwal pemeliharaan akan datang/terlewat | Editor | Medium |
| REQ-NOTIF-03 | Kuota seat lisensi mendekati/melebihi batas | Editor | High |
| REQ-NOTIF-04 | H-30 hari (konfigurasi) sebelum kedaluwarsa lisensi | Editor | High |
| REQ-NOTIF-05 | H-90 hari (konfigurasi) sebelum akhir kontrak notebook | Editor | High |
| REQ-NOTIF-06 | Usulan decommission aplikasi masuk | Editor | Medium |

Desain: notifikasi in-app (dan/atau email) berbasis job scheduler harian yang mengecek tanggal ambang batas per record; ambang (H-30, H-90) disimpan sebagai parameter konfigurasi, bukan hardcode.

---

## 7. Keamanan & Audit

- **RBAC** 3 peran (Editor/Viewer/Admin IT), dengan pembatasan akses detail aset berklasifikasi kerahasiaan tinggi (Physical/Software-Aplikasi) sesuai lingkup data role.
- **Otentikasi**: email domain internal PT Dahana + password terenkripsi + 2FA/MFA wajib.
- **Audit Trail**: mencatat siapa, kapan, perubahan apa pada setiap transisi status di seluruh kategori aset — termasuk penanda bahwa data berasal dari koordinasi manual pihak eksternal — selaras ISO/IEC 27001:2022.
- **User Management**: dikelola eksklusif oleh Admin IT (tambah/nonaktifkan akun, ubah peran); hanya personel Divisi TI yang punya akses sistem.

---

## 8. Ketertelusuran Requirement → Modul (Traceability)

| Modul | Req. Terkait |
|---|---|
| Physical | REQ-LOGIC-01–03, REQ-DATA-01/05/06/07, REQ-NOTIF-01/02 |
| Lisence | REQ-LOGIC-04–05, REQ-DATA-02/06/07, REQ-NOTIF-03/04 |
| Notebook | REQ-LOGIC-06–09, REQ-DATA-03/06/07, REQ-NOTIF-05 |
| Software-Aplikasi | REQ-LOGIC-10–11, REQ-DATA-04/05/06/07, REQ-NOTIF-06 |
| Asset Register & Dashboard | REQ-LOGIC-12, REQ-DATA-06/07/08 |
| Keamanan (lintas modul) | REQ-AUTH-01–07 |

---

## 9. Batasan & Asumsi Desain

- Aktivitas eksekusi fisik (instalasi, pelabelan, pemeriksaan kondisi, secure data wiping, retur fisik) **tidak** dieksekusi oleh sistem — sistem hanya mencatat status/hasilnya.
- Persetujuan berjenjang (Capex/Opex, Direksi, Tim Pengadaan) berlangsung manual di luar sistem; sistem hanya merekam keputusan yang disampaikan Editor.
- Kategori aset non-TI dan kategori Asset Register lain (Server sbg sheet terpisah, Network & Utilities, People, Services, Cable Management, Intangible) di luar lingkup Fase 1 — dipertimbangkan untuk fase berikutnya.
- Modul akuntansi/penyusutan, tender/kontrak vendor detail, dan e-sign tidak termasuk Fase 1.

---

## 10. Referensi

- BRD SIM Aset IT PT Dahana (Persero) — Fase 1, v1.0, 08 Juli 2026
- Prosedur Manajemen Aset DHN-3.4-SIM-PR.021
- IT Asset Register Rev. 2
- ISO/IEC 27001:2022

---

*Dokumen ini adalah rancangan desain awal (draft) yang diturunkan langsung dari BRD. Diperlukan review lebih lanjut dari tim teknis (arsitektur database detail, pemilihan stack teknologi, desain API, dan wireframe UI) sebelum masuk tahap implementasi.*
