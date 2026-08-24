



**_Software Design Document (SDD) E-Ticketing_** 

# **Sistem Teknologi Informasi** 

**2026** 

## Lembar Persetujuan 

##### **_BUSINESS REQUIREMENTS DOCUMENT (BRD)_** 

##### **_E-Ticketing_** 

##### **PT DAHANA** 

##### _Release_ 

4 Mei 2026 

Subang, 4 Mei 2026 

Disusun Disetujui 

Novian Tiandini Muhamad Reza Okaviana Manajer Pengembangan Aplikasi dan Tata Staff Pengembangan Aplikasi dan Tata Kelola Kelola 

Mengetahui 

Deni Rakhli Firdaus Senior Manager Sistem Teknologi Informasi 

## Daftar Isi 

|Lembar Persetujuan.................................................................................................................................2|
|---|
|Daftar Isi..................................................................................................................................................3|
|1. Pendahuluan.........................................................................................................................................3|
|1.1 Tujuan_Software Design Document_(SSD)....................................................................................4|
|2.2 Ruang Lingkup_Software Design Document_(SSD).......................................................................4|
|2. Rancangan Infrastruktur Aplikasi........................................................................................................4|
|2.1_Hardware_.......................................................................................................................................4|
|2.2_Software_.........................................................................................................................................5|
|2.3_Database_........................................................................................................................................5|
|2.4 Environment...................................................................................................................................5|
|3. Perancangan Data................................................................................................................................5|
|3.1 ERD Diagram................................................................................................................................5|
|3.2 Diagram Tabel..............................................................................................................................10|
|3.3 Relasi Table..................................................................................................................................11|
|3.4_Report_...........................................................................................................................................14|
|5. Integrasi.............................................................................................................................................14|
|6. Batasan Sistem...................................................................................................................................15|
|6.1 Batasan Fungsional......................................................................................................................15|
|6.2 Batasan Pengguna........................................................................................................................15|
|6.3Batasan Aplikasi..........................................................................................................................15|



## 1. Pendahuluan 

Tujuan Aplikasi _E-Ticketing_ adalah untuk memfasilitasi pengguna dalam melaporkan permasalahan atau permintaan layanan TI, menyediakan mekanisme pencatatan tiket secara otomatis dan terstandarisasi, mempermudah tim TI dalam melakukan klasifikasi, prioritas, 

dan penugasan tiket serta menyediakan riwayat penanganan masalah sebagai bahan evaluasi dan audit. 

### 1.1 Tujuan _Software Design Document_ (SSD) 

- Tujuan penyusunan _Software Design Document_ (SDD) ini adalah untuk menjelaskan langkah-langkah desain dan proses-proses dalam pembuatan aplikasi _E-Ticketing_ serta memberikan panduan teknis yang jelas dan detail mengenai arsitektur, struktur, dan komponen sistem untuk digunakan pengembang, agar dapat mencegah kesalahan dalam tahap implementasi. 

### 2.2 Ruang Lingkup _Software Design Document_ (SSD) 

- Ruang lingkup _Software Design Document_ (SDD) mencakup penjelasan rinci mengenai arsitektur, komponen, antarmuka, dan interaksi sistem, yang berfungsi sebagai cetak biru bagi tim pengembang untuk menerjemahkan kebutuhan fungsional menjadi teknis. Berikut adalah komponen utama dalam ruang lingkup _Software Design Document_ (SDD): 

- a. **Arsitektur Perangkat Lunak** : Gambaran keseluruhan struktur sistem, termasuk komponen utama dan hubungan antar komponen. 

- b. **Desain Komponen/Modul** : Spesifikasi rinci untuk setiap unit, modul, fungsi, atau kelas (class scope) yang akan dikoding. 

- c. **Antarmuka (Interfaces):** Desain untuk antarmuka eksternal (pengguna, perangkat keras, sistem lain) dan antarmuka internal antar komponen. 

- d. **Struktur Data** : Detail tentang bagaimana data diatur dan disimpan, mencakup kamus data, skema basis data, dan struktur data internal. 

- e. **Alur Logika (Sequence Diagram/Flowchart):** Representasi sistem yang menunjukkan interaksi dinamis dan urutan aktivitas antar komponen. 

- f. **Kebutuhan Teknis dan Batasan:** Batasan desain yang mencakup performa, keamanan, dan standar teknologi yang digunakan 

## 2. Rancangan Infrastruktur Aplikasi 

Proses pembangunan fondasi teknis seperti perangkat keras ( _Hardware_ ), perangkat lunak ( _Software_ ), _engine database_ serta _environment_ aplikasi, agar aplikasi yang dikembangkan dapat berjalan dengan performa dan ketersediaan yang tinggi ( _high availability_ ). 

### 2.1 _Hardware_ 

_Hardware_ atau perangkat keras yang diperlukan untuk keperluan menjalankan aplikasi _E-Ticketing_ sebagai berikut: 

|**Sisi Pengguna**|**Sisi Server Aplikasi**|
|---|---|
|Website:|Server:|
|-<br>PC, monitor, Mouse, keyboard|CPU: 8 Core (Intel Xeon silver)|
|-<br>Notebook|RAM: 16 GB (1 x 16GB RDIMM DDR|
||5, 5600MT/s Single Rank)|
|Mobile:|Disk: 1 x 2.4TB Hard Drive SAS ISE|
|Perangkat Mobile Android|12Gbps 10K 512e 2.5in Hot-Plug|



### 2.2 _Software_ 

_Software_ atau perangkat lunak yang diperlukan untuk keperluan menjalankan aplikasi _E-Ticketing_ sebagai berikut: 

|**Sisi Pengguna**|**Sisi Server Aplikasi**|
|---|---|
|Website:<br>-<br>Sistem Operasi Windows/Ubuntu/IOS<br>-<br>Web Browser<br>Mobile:<br>-<br>Sistem Operasi Android minimal versi<br>Android 10|Server:<br>Sistem Operasi Ubuntu minimal 22.04<br>LTS<br>Web Server (apache/Nginx)<br>Bahasa Pemograman PHP<br>Framework CodeIgniter 4|



### 2.3 _Database_ 

_Database_ yang diperlukan untuk keperluan menjalankan aplikasi _E-Ticketing_ di sisi server adalah database MySQL. 

### 2.4 Environment 

_Environement_ yang diperlukan untuk keperluan menjalankan aplikasi _E-Ticketing_ di sisi server adalah sebagai berikut: 

#### **<mark>Environment Server</mark>** 

- OS Ubuntu 22.04 LTS 

- - Docker - Nginx 

- - MySQL 

- - PhpMyAdmin 

- - PHP minimal versi 8.2 - Framework CodeIgniter 4 

## 3. Perancangan Data 

### 3.1 ERD Diagram 

ERD diagram digunakan untuk memvisualisasikan bagaimana entitas (objek/tabel) terhubung satu sama lain, berikut gambaran diagram ERD dalam aplikasi _E-Ticketing_ : 



<!-- Start of picture text -->
ee ee ee (id_problem) ee<br>( id_km >) ( id_ktm >) (id_vendor) [ [ot id_rca >)<br>Kategori Matrik 4 Matrik Prioritas Vendor RootcauseAnalysis<br>id_kategori > emiliki Skala<br>Prioritas<br>Kategori —_——<br>/id_kategori<br>a——) (sa——tiker > |\ i id_user )|} | Cid_tiketid tke >) —— —— ia<br>Cid tile) -Cid.tiket ) NidvendorJ) ee’? | (id_probiem) —(i_tiket) C(id_problem)<br>Manajemen<br>File Upload <n | tet Problem<br>id_knowledge<br>Knowledge Base <i <i <n <n Ditugaskan<br>(id_user) a (‘id_solution ) (id_workaround)<br>er [now error) al i __<br>User Known Error (id|_problem)) Solution (i|_problem)) Workaround we _7<br><!-- End of picture text -->

||prioritas|Atribut yang digunakan untuk menyimpan<br>data prioritas|
|---|---|---|
||Flag_aktif|<br>Atribut yang digunakan untuk menyimpan<br>data flag aktif|
|4<br>Entitas|Knowledge_base|Entitas yang menyimpan data knowledge base|
|Atribut|Id_knowledge|Atribut yang menjadi id_knowledge unik dan<br>merupakan_primary key_|
||Nama_knowledge|Atribut yang digunakan untuk menyimpan<br>data nama knowledge|
||Id_kategori|Atribut yang menjadi id_kategori dan<br>merupakan_foreign key_dari tabel kategori|
||informasi|Atribut yang digunakan untuk menyimpan<br>data informasi|
||Created_by|Atribut yang digunakan untuk menyimpan<br>data created by|
|5<br>Entitas|File Upload|Entitas yang menyimpan data file upload|
|Atribut|Id_file|Atribut yang menjadi id_file unik dan<br>merupakan_primary key_|
||url_file|Atribut yang digunakan untuk menyimpan<br>data url file|
||Nama_file|Atribut yang digunakan untuk menyimpan<br>data nama file|
||Id_tiket|Atribut yang menjadi id_tiket dan merupakan<br>_foreign key_dari tabel tiket|
|6<br>Entitas|Vendor|Entitas yang menyimpan data vendor|
|Atribut|Vendor_id|<br>Atribut yang menjadi vendor_id unik dan<br>merupakan_primary key_|
||Vendor_nm|<br>Atribut yang digunakan untuk menyimpan<br>data nama vendor|
||sla|Atribut yang digunakan untuk menyimpan<br>data SLA|
||Contact|Atribut yang digunakan untuk menyimpan<br>data kontak|
||email|Atribut yang digunakan untuk menyimpan|
|||data email|
|7<br>Entitas|User|Entitas yang menyimpan data user|
|Atribut|Id_user|Atribut yang menjadi id_user unik dan<br>merupakan_primary key_|
||nip|<br>Atribut yang digunakan untuk menyimpan<br>data nip|
||password|<br>Atribut yang digunakan untuk menyimpan<br>data password|
||nama|<br>Atribut yang digunakan untuk menyimpan<br>data nama|
||email|Atribut yang digunakan untuk menyimpan<br>data email|
||phone|Atribut yang digunakan untuk menyimpan<br>data nomor telepon|
||Unit_kerja|<br>Atribut yang digunakan untuk menyimpan|



|||data unit kerja<br>|
|---|---|---|
||role|Atribut yang digunakan untuk menyimpan<br>data role user|
||Login_failed|Atribut yang digunakan untuk menyimpan<br>data login failed|
||Flag_active|Atribut yang digunakan untuk menyimpan<br>data flag aktif|
|8<br>Entitas|Tiket|Entitas yang menyimpan data tiket|
|Atribut|Id_tiket|Atribut yang menjadi id_tiket unik dan<br>merupakan_primary key_|
||Id_user|Atribut yang menjadi id_user dan merupakan<br>_foreign key_dari tabel user|
||Id_kategori|Atribut yang menjadi id_kateogri dan<br>merupakan_foreign key_dari tabel kategori|
||Tipe_tiket|Atribut yang digunakan untuk menyimpan<br>data tipe tiket|
||Detail_tiket|<br>Atribut yang digunakan untuk menyimpan<br>data detail tiket|
||solusi|Atribut yang digunakan untuk menyimpan<br>data solusi|
||status|Atribut yang digunakan untuk menyimpan<br>data status|
||Tgl_input|Atribut yang digunakan untuk menyimpan<br>data tanggal input|
||Tgl_assign|<br>Atribut yang digunakan untuk menyimpan<br>data tanggal assign|
||Pic_assign|Atribut yang digunakan untuk menyimpan<br>data pic assign|
||Tgl_resolve|Atribut yang digunakan untuk menyimpan<br>data tanggal resolve|
||Pic_resolove|<br>Atribut yang digunakan untuk menyimpan<br>data pic resolve|
||Tgl_selesai|<br>Atribut yang digunakan untuk menyimpan<br>data tanggal selesai|
||Followup_yn|Atribut yang digunakan untuk menyimpan<br>data flag followup|
||Vendor_id|Atribut yang menjadi vendor_id dan<br>merupakan_foreign key_dari tabel vendor|
||Rating|Atribut yang digunakan untuk menyimpan<br>data rating|
||Feedback|<br>Atribut yang digunakan untuk menyimpan<br>data feedback|
||Bobot_user|Atribut yang digunakan untuk menyimpan<br>data perhitungan bobot user|
||Bobot_matrix|<br>Atribut yang digunakan untuk menyimpan<br>data perhitungan bobot matrik|
||Bobot_tipe|<br>Atribut yang digunakan untuk menyimpan<br>data perhitungan bobot tipe|
||Bobot_total|<br>Atribut yang digunakan untuk menyimpan<br>data perhitungan total bobot|
||Severity_critical|<br>Atribut yang digunakan untuk menyimpan<br>data severiti critical|



|||remark|Atribut yang digunakan untuk menyimpan<br>data remark|
|---|---|---|---|
|9|Entitas|Problem Insiden|Entitas yang menyimpan data problem insiden|
||Atribut|Id_pi|<br>Atribut yang menjadi id_pi unik dan<br>merupakan_primary key_|
|||Id_tiket|Atribut yang menjadi id_tiket dan merupakan<br>_foreign key_dari tabel tiket|
|||Id_problem|Atribut yang menjadi id_problem dan<br>merupakan_foreign key_dari tabel problem|
|10|Entitas|Problem|Entitas yang menyimpan data problem|
||Atribut|Id_problem|Atribut yang menjadi id_problem unik dan<br>merupakan_primary key_|
|||Problem_code|Atribut yang digunakan untuk menyimpan<br>data kode problem|
|||title|Atribut yang digunakan untuk menyimpan<br>data judul|
|||deskripsi|Atribut yang digunakan untuk menyimpan<br>data deskripsi|
|||kategori|Atribut yang digunakan untuk menyimpan<br>data kategori|
|||prioritas|Atribut yang digunakan untuk menyimpan<br>data prioritas|
|||dampak|<br>Atribut yang digunakan untuk menyimpan<br>data dampak|
|||urgensi|<br>Atribut yang digunakan untuk menyimpan<br>data urgensi|
|||status|Atribut yang digunakan untuk menyimpan<br>data status|
|||Assign_to|Atribut yang digunakan untuk menyimpan<br>data assign to|
|||Eskalasi|Atribut yang digunakan untuk menyimpan<br>data eskalasi|
|||Id_vendor|Atribut yang menjadi id_vendor dan<br>merupakan_foreign key_dari tabel vendor|
|||Ticket_related|<br>Atribut yang digunakan untuk menyimpan<br>data relasi tiket|
|||Problem_related|Atribut yang digunakan untuk menyimpan<br>data relasi problem|
|11|Entitas|Rootcause|Entitas yang menyimpan data rootcause|
||Atribut|Id_rca|<br>Atribut yang menjadi id_rca unik dan<br>merupakan_primary key_|
|||Id_problem|<br>Atribut yang menjadi id_problem dan<br>merupakan_foreign key_dari tabel problem|
|||Analysis_method|<br>Atribut yang digunakan untuk menyimpan<br>data metode analisis|
|||Deskripsi|Atribut yang digunakan untuk menyimpan<br>data deskripsi|
|||rootcause|<br>Atribut yang digunakan untuk menyimpan<br>data rootcause|



|12|Entitas|Workaround|Entitas yang menyimpan data workaround|
|---|---|---|---|
||Atribut|Id_workaround|Atribut yang menjadi id_workaround unik dan<br>merupakan_primary key_|
|||Id_problem|Atribut yang menjadi id_problem dan<br>merupakan_foreign key_dari tabel problem|
|||Deskripsi|Atribut yang digunakan untuk menyimpan<br>data deskripsi|
|13|Entitas|Solution|Entitas yang menyimpan data solution|
||Atribut|Id_solution|Atribut yang menjadi id_solution unik dan<br>merupakan_primary key_|
|||Id_problem|Atribut yang menjadi id_problem dan<br>merupakan_foreign key_dari tabel problem|
|||Deskripsi|Atribut yang digunakan untuk menyimpan<br>data deskripsi|
|||Implementation_date|Atribut yang digunakan untuk menyimpan<br>data tanggal implementasi|
|||rootcause|Atribut yang digunakan untuk menyimpan<br>data rootcause|
|14|Entitas|Known_Error|Entitas yang menyimpan data known error|
||Atribut|Id_known_error|Atribut yang menjadi id_known_error unik<br>dan merupakan_primary key_|
|||Id_problem|Atribut yang menjadi id_problem dan<br>merupakan_foreign key_dari tabel problem|
|||Deskripsi|Atribut yang digunakan untuk menyimpan<br>data deskripsi|



### 3.2 Diagram Tabel 

Diagram tabel adalah alat visualisasi data yang menyusun informasi secara terstruktur ke dalam baris dan kolom, memudahkan pembaca memahami, membandingkan, dan menganalisis data, baik berupa angka maupun teks, berikut gambaran diagram tabel dalam aplikasi _E-Ticketing._ 



<!-- Start of picture text -->
Matrik Prioritas User<br>—_ootcause<br>PK id ktm PK id user -<br>= level_urgensi - PK tca id<br>level_dampak LPr niP id_problem<br>a password -<br>skala_prioritas analysis_method<br>nama<br>deskripsi email description<br>flag_aktif rootcause<br>phone<br>unit_kerja<br>role<br>Kategori_Matrik login_failed PREEL<br>PK id km flag_active PK id problem<br>;ipe problem_code.<br>level Problem_insiden title<br>labeldeskripsi PK idpi deskripsikategori<br>P id_tiket prioritas<br>id_problem ——— dampak<br>urgensi<br>Kategori status<br>PK id_kategori . Tiket assign_to<br>; \, — eskalasi<br>nama_kategori \ PK id tiket .<br>flag_aktitp rioritasont ‘INH\ te4<q Fid_userid_kategori /f/j < tiket_relatedid_vendorproblem_related<br>| tipe_tiket /<br>|<br>|| detail_tiket Worka d<br>Knowledge_Base solusi orkaroun<br>;<br>PK ae—eeeooaseid knowledge || statustgl_input. PK id_workaroundid_problem<br>nama_knowledge tgl_assign deskripsi<br>id_kategori 5 pic_assign<br>informasi | tgl_resolve<br>created_by nl pic_resolve Known_Error<br>|| tgl_selesai .<br>PK id known error<br>| follopup_yn<br>Fileile.UpUpl oa d | pic_follawup iid_problem<br>PK idfile | —< vendor_id description<br>url_file | | rating<br>nama_file { | | feedback<br>id_tiket | fe bobot_user Solution<br>//<br>|;iof - bobot_matrix; PK .id solution.<br>Vendor | /| / bobot_tipebobot_total id_problem<br>PK ; lf severity_critical description<br>vendor id r— remark implementation_date<br>vendor_nm rootcause<br>sla<br>contact<br>email<br><!-- End of picture text -->

#### a. Tabel Matrik Prioritas 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_ktm|Int (11)|Primary Key|
|2|Level_urgensi|Int (11)|Index Key|
|3|Level_dampak|Int (11)|Index Key|
|4|Skala_prioritas|Int (11)||
|5|deskripsi|Varchar (100)||
|6|Flag_aktif|Varchar (1)|Index Key|



- b. Tabel Kategori Matrik 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_km|Int (11)|Primary Key|
|2|tipe|<br>Int (11)|<br>Index Key|
|3|level|<br>Int (11)|<br>Index Key|
|4|label|Int (11)|Index Key|
|5|deskripsi|Varchar (100)||



#### c. Tabel Kategori 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_kategori|Int (11)|Primary Key|
|2|Nama_kategori|Varchar (50)||
|3|prioritas|Varchar (3)||
|4|Flag_aktif|Varchar (1)|Index Key|



- d. Tabel Knowledge Base 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_knowledge|Int (11)|Primary Key|
|2|Nama_knowledge|Varchar (100)||
|3|Id_kategori|Int (11)|Foreign Key|
|4|informasi|text||
|5|Created_by|Int (11)||



#### e. Tabel File Upload 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_file|Int (11)|Primary Key|
|2|url_file|Varchar (250)||
|3|Nama_file|Varchar (200)||
|4|Id_tiket|Int (11)|Foreign Key|



#### f. Tabel Vendor 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Vendor_id|Int (11)|Primary Key|
|2|Vendor_nm|Varchar (100)||
|3|sla|Int (11)||
|4|Contact|Varchar (30)||
|5|email|Varchar (100)||



#### g. Tabel User 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_user|Int (11)|Primary Key|
|2|nip|Varchar (10)|Index Key|
|3|password|Varchar (255)||
|4|nama|Varchar (50)||
|5|email|Varchar (50)|Index Key|
|6|phone|Varchar (15)||
|7|Unit_kerja|Varchar (50)||
|8|role|Varchar (3)||
|9|Login_failed|Int (11)|Index Key|
|10|Flag_active|Varchar (1)||



- h. Table Tiket 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_tiket|Int (11)|Primary Key|
|2|Id_user|Int (11)|Foreign Key|
|3|Id_kategori|Int (11)|Foreign Key|
|4|Tipe_tiket|Varchar (1)|Index Key|
|5|Detail_tiket|Varchar (1000)||
|6|solusi|Varchar (200)||
|7|status|Varchar (3)|Index Key|
|8|Tgl_input|datetime|Index Key|
|9|Tgl_assign|datetime|Index Key|
|10|Pic_assign|Int (11)||
|11|Tgl_resolve|datetime|Index Key|
|12|Pic_resolove|Int (11)|Index Key|
|13|Tgl_selesai|datetime||
|14|Followup_yn|Varchar (1)||
|15|Vendor_id|Int (11)|Foreign Key|
|16|Rating|Int (11)||
|17|Feedback|Varchar (250)||
|18|Bobot_user|Int (11)||
|19|Bobot_matrix|Int (11)||
|20|Bobot_tipe|Int (11)||
|21|Bobot_total|Int (11)||
|22|Severity_critical|Varchar (20)||
|23|remark|Varchar (500)||



#### i. Tabel Problem Insiden 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_pi|Int (11)|Primary Key|
|2|Id_tiket|Int (11)|Foreign Key|
|3|Id_problem|Int (11)|Foreign Key|



- j. Tabel Problem 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_problem|Int (11)|Primary Key|
|2|Problemcode|Varchar (10)|Index Key|
|3|_<br>title|<br>Varchar (50)||
|4|deskripsi|<br>Varchar (200)||
|5|kategori|Varchar (50)|Index Key|
|6|prioritas|Varchar (30)|Index Key|
|7|dampak|Varchar (200)||
|8|urgensi|Varchar (200)||
|9|status|<br>Varchar (10)|Index Key|
|10|Assign_to|<br>Int (11)|<br>Index Key|
|11|Eskalasi|<br>Varchar (1)|<br>Index Key|
|12|Id_vendor|Int (11)|Foreign Key|
|13|Ticket_related|Int (11)||
|14|Problem_related|Int (11)|Foreign Key|



- k. Tabel Rootcause 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_rca|Int (11)|Primary Key|
|2|Id_problem|Int (11)|Foreign Key|
|3|Analysis_method|Varchar (50)||
|4|Deskripsi|Varchar (200)||
|5|rootcause|Varchar (200)||



#### l. Tabel Workaround 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_workaround|Int (11)|Primary Key|
|2|Id_problem|Int (11)|Foreign Key|
|3|Deskripsi|Varchar (200)||



#### m. Tabel Solution 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_solution|Int (11)|Primary Key|
|2|Id_problem|Int (11)|Foreign Key|
|3|Deskripsi|Varchar (200)||
|4|Implementation_date|datetime||
|5|rootcause|Varchar (200)||



- n. Tabel Known Error 

|**No**|**Field Name**|**Attribut**|**Description**|
|---|---|---|---|
|1|Id_known_error|Int (11)|Primary Key|
|2|Id_problem|Int (11)|Foreign Key|
|3|Deskripsi|Varchar (200)||



## 4. Perancangan Arsitektur Aplikasi 

Perancangan arsitektur aplikasi adalah proses mendefinisikan struktur, komponen, modul, dan data untuk sistem perangkat lunak guna memenuhi persyaratan teknis dan operasional. 



<!-- Start of picture text -->
<<include>= 1<br>Admin Data Master }----- Kode Data<br>Dashboard <includes>ssinclude=> (" prigritas Tiket }) <“incuds<br>Matrik. Kategori=<include>=. C toon“s<include>><<include>> Knowledge a QO<br><<include>> Base<br>=<includes><br>Lupa Password } User<br>Matrik Prioritas <include>»’ Email Reset<br>O Password<br>s<include>> <<jncludes><br>Service Desk<br>; <<jnclude>><br><<include>> ¥ -<br>r---{ Data Tiket Data Problem Known Error<br>' <<include>> r F<br>‘ <<include>=<br>'' s<includes> '{ rootcause Log Audit-<br>4. Open Tiket )  ccinclude>> 1<br>' =<include>= <<include>><br>'I<br>'<<include>> mF<br>(Resolved Tiket C Resor: -4 ‘(Solution<br>Auto Close<br><!-- End of picture text -->

|||solution, known error serta dapat melakukan asign problem ke<br>service desk.|
|---|---|---|
|2|Service Desk|Service desk merupakan aktor yang berperan untuk mengelola<br>tiket yang diinput oleh user, dan mengelola data problem, root<br>cause, work around, solution known error, serta dapat<br>melakukan proses follow up tiket.|
|3|User|User merupakan aktor yang berperan untuk melakukan input<br>tiket terkait layanan dan insiden, serta dapat melakukan<br>pemberian rating, close tiket, melihat historis tiket.|



Berikut adalah penjelasan definisi dari setiap user case: 

|**No**|**Use Case**|**Keterangan**|
|---|---|---|
|1|Login|Proses dimana user melakukan login ke aplikasi|
|2|Dashboard|Proses dimana sistem menampilkan dashboard aplikasi|
|3|Kode Data|Proses manajemen master data|
|4|User|Proses manajemen master data user|
|5|Karyawan|Proses dimana sistem menampilkan data karyawan|
|6|Kategori|<br>Proses manajemen master data kategori|
|7|vendor|Proses manajemen master data vendor|
|8|Matrik kategori|Proses manajemen master data matrik kategori|
|9|Matrik prioritas|Proses manajemen master data matrik prioritas|
|10|Input Tiket|Proses dimana user melakukan input tiket|
|11|Prioritas Tiket|Proses dimana sistem menentukan prioritas tiket|
|12|Open Tiket|Proses dimana sistem menampilkan tiket dengan status open|
|13|Asign Tiket|Proses dimana sistem menampilkan tiket dengan status asign|
|14|Resolved Tiket|Proses dimana sistem menampilkan tiket dengan status resolve|
|15|Close Tiket|Proses dimana sistem menampilkan tiket dengan status close|
|16|Auto Close|Proses dimana sistem melakukan close tiket secara otomatis|
|17|Report|Proses dimana sistem menampilkan laporan tiket|
|18|Followup|Proses dimana service desk melakukan proses follow up|
|19|Notifikasi|Proses dimana sistem mengirim notifikasi ke aplikasi mobile|
|20|Data Problem|Proses manajemen data problem|
|21|Rootcause|Proses manajemen data rootcause|
|22|Work Around|Proses manajemen data work around|
|23|Solution|Proses manajemen data solution|
|24|Known Error|Proses manajemen data known error|
|25|Historis Tiket|<br>Proses dimana sistem menampilkan historis tiket|
|26|Knowledge<br>Base|<br>Proses manajemen data knowledge base|
|27|Lupa Password|Proses dimana user melakukan lupa password|
|28|Email<br>Reset<br>Password|Proses dimana sistem mengirimkan email untuk reset password|
|29|Log Audit|Proses manajemen data log audit|



Berikut adalah skenario use case yang telah didefinisikan: 

 Use Case Login 

|Aktor|:|Admin,Service Desk,User|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan login ke aplikasi|
|Pre-Condition|:|Pengguna belum masuk ke aplikasi|



|Post-Condition|:<br>Pengguna sudah masuk ke aplikasi|
|---|---|
|Alur Utama|:<br>1. Pengguna mengakses halaman login aplikasi|
||2. Pengguna mengisi username, password, recaptcha lalu klik tombol login<br>3. Sistem melakukan verifikasi data login|
||4. Jika sesuai sistem akan mengarahkan ke halaman beranda, jika tidak|
||sesuai sistem akan menampilkan pesan gagal login|



####  Use Case Dashboard 

|Aktor|:<br>Admin,Service Desk|
|---|---|
|Deskripsi|:<br>Proses dimana pengguna melakukan akses ke halaman dashboard|
|Pre-Condition|:<br>Pengguna belum mengakses halaman dashboard|
|Post-Condition|:<br>Pengguna dapat melihat data dashboard|
|Alur Utama|:<br>1. Pengguna mengakses halaman dashboard<br>2. Sistem menampilkan data dashboard sesuai filter default<br>3. Pengguna dapat melihat data dashboard|



####  Use Case Kode Data 

|Aktor<br>:|Admin,|
|---|---|
|Deskripsi<br>:|Proses dimana pengguna melakukan akses ke halaman kode data|
|Pre-Condition<br>:|Pengguna belum mengakses halaman kode data|
|Post-Condition<br>:|Pengguna dapat melihat data kode|
|Alur Utama<br>:|Tambah Data|
||1. Pengguna mengakses halaman kode data<br>2. Pengguna menekan tombol tambah data|
||3. Sistem menampilkan form untuk tambah data kode<br>4. Pengguna mengisi data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Edit Data|
||1. Pengguna mengakses halaman kode data<br>2. Pengguna memilih data yang akan di edit lalu menekan tombol edit data<br>3. Sistem menampilkan form perubahan data|
||4. Pengguna melakukan perubahan data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Hapus Data|
||1.<br>Pengguna mengakses halaman kode data<br>2.<br>Pengguna memilih data yang akan di hapus lalu menekan tombol hapus<br>data|
||3.<br>Sistem menampilkan pesan peringatan apakah yakin data akan dihapus<br>4.<br>Pengguna menekan tombol hapus<br>5.<br>Data yang dipilih terhapus pada database|
||Lihat Data|
||1.<br>Pengguna mengakses halaman kode data<br>2.<br>Pengguna memilih filter data lalu menekan tombol cari<br>3.<br>Sistem menampilkan data sesuai form pencarian yang sudah ditentukan<br>pengguna|



- Use Case User 

|Aktor<br>:|Admin|
|---|---|
|Deskripsi<br>:|Proses dimana pengguna melakukan akses ke halaman user|
|Pre-Condition<br>:|Pengguna belum mengakses halaman user|
|Post-Condition<br>:|Pengguna dapat melihat data user|
|Alur Utama<br>:|Tambah Data<br>1. Pengguna mengakses halaman user|
||2. Pengguna menekan tombol tambah data<br>3. Sistem menampilkan form untuk tambah data user|
||4. Pengguna mengisi data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Edit Data|
||1. Pengguna mengakses halaman user<br>2. Pengguna memilih data yang akan di edit lalu menekan tombol edit data<br>3. Sistem menampilkan form perubahan data|
||4. Pengguna melakukan perubahan data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Hapus Data|
||1.<br>Pengguna mengakses halaman user|
||2.<br>Pengguna memilih data yang akan di hapus lalu menekan tombol hapus<br>data|
||3.<br>Sistem menampilkan pesan peringatan apakah yakin data akan dihapus<br>4.<br>Pengguna menekan tombol hapus<br>5.<br>Data yang dipilih terhapus pada database|
||Lihat Data|
||1.<br>Pengguna mengakses halaman user|
||2.<br>Pengguna memilih filter data lalu menekan tombol cari|
||3.<br>Sistem menampilkan data sesuai form pencarian yang sudah ditentukan<br>pengguna|



####  Use Case Karyawan 

|Aktor|:|Admin|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan akses ke halaman karyawan|
|Pre-Condition|:|Pengguna belum mengakses halaman karyawan|
|Post-Condition|:|Pengguna dapat melihat data karyawan|
|Alur Utama|:|Lihat Data<br>1.<br>Pengguna mengakses halaman karyawan<br>2.<br>Sistem menampilkan data sesuai form pencarian yang sudah ditentukan<br>pengguna|



####  Use Case Kategori 

|Aktor<br>:|Admin|
|---|---|
|Deskripsi<br>:|Proses dimana pengguna melakukan akses ke halaman kategori|
|Pre-Condition<br>:|Pengguna belum mengakses halaman kategori|
|Post-Condition<br>:|Pengguna dapat melihat data kategori|
|Alur Utama<br>:|Tambah Data|
||1. Pengguna mengakses halaman kategori|
||2. Pengguna menekan tombol tambah data<br>3. Sistem menampilkan form untuk tambah data kategori|



4. Pengguna mengisi data lalu menekan tombol simpan 5. Data tersimpan pada database 

Edit Data 

   1. Pengguna mengakses halaman kategori 

2. Pengguna memilih data yang akan di edit lalu menekan tombol edit data 3. Sistem menampilkan form perubahan data 

4. Pengguna melakukan perubahan data lalu menekan tombol simpan 5. Data tersimpan pada database 

- Hapus Data 1. Pengguna mengakses halaman kategori 2. Pengguna memilih data yang akan di hapus lalu menekan tombol hapus data 

- 3. Sistem menampilkan pesan peringatan apakah yakin data akan dihapus 4. Pengguna menekan tombol hapus 5. Data yang dipilih terhapus pada database 

##### Lihat Data 

1. Pengguna mengakses halaman kategori 

2. Pengguna memilih filter data lalu menekan tombol cari 3. Sistem menampilkan data sesuai form pencarian yang sudah ditentukan <u>pengguna</u> 

####  Use Case vendor 

|Aktor<br>:|Admin|
|---|---|
|Deskripsi<br>:|Proses dimana pengguna melakukan akses ke halaman vendor|
|Pre-Condition<br>:|Pengguna belum mengakses halaman vendor|
|Post-Condition<br>:|Pengguna dapat melihat data vendor|
|Alur Utama<br>:|Tambah Data<br>1. Pengguna mengakses halaman vendor<br>2. Pengguna menekan tombol tambah data<br>3. Sistem menampilkan form untuk tambah data vendor|
||4. Pengguna mengisi data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Edit Data<br>1. Pengguna mengakses halaman vendor<br>2. Pengguna memilih data yang akan di edit lalu menekan tombol edit data<br>3. Sistem menampilkan form perubahan data<br>4. Pengguna melakukan perubahan data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Hapus Data|
||1.<br>Pengguna mengakses halaman vendor|
||2.<br>Pengguna memilih data yang akan di hapus lalu menekan tombol hapus<br>data|
||3.<br>Sistem menampilkan pesan peringatan apakah yakin data akan dihapus<br>4.<br>Pengguna menekan tombol hapus<br>5.<br>Data yang dipilih terhapus pada database|



Lihat Data 

1. Pengguna mengakses halaman vendor 2. Pengguna memilih filter data lalu menekan tombol cari 3. Sistem menampilkan data sesuai form pencarian yang sudah ditentukan <u>pengguna</u> 

####  Use Case Matrik kategori 

|Aktor<br>:|Admin|
|---|---|
|Deskripsi<br>:|Proses dimana pengguna melakukan akses ke halaman matrik kategori|
|Pre-Condition<br>:|Pengguna belum mengakses halaman matrik kategori|
|Post-Condition<br>:|Pengguna dapat melihat data matrik kategori|
|Alur Utama<br>:|Tambah Data<br>1. Pengguna mengakses halaman matrik kategori<br>2. Pengguna menekan tombol tambah data|
||3. Sistem menampilkan form untuk tambah data matrik kategori<br>4. Pengguna mengisi data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Edit Data<br>1. Pengguna mengakses halaman matrik kategori<br>2. Pengguna memilih data yang akan di edit lalu menekan tombol edit data<br>3. Sistem menampilkan form perubahan data|
||4. Pengguna melakukan perubahan data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Hapus Data|
||1.<br>Pengguna mengakses halaman matrik kategori|
||2.<br>Pengguna memilih data yang akan di hapus lalu menekan tombol hapus<br>data|
||3.<br>Sistem menampilkan pesan peringatan apakah yakin data akan dihapus<br>4.<br>Pengguna menekan tombol hapus<br>5.<br>Data yang dipilih terhapus pada database|
||Lihat Data|
||1.<br>Pengguna mengakses halaman matrik kategori<br>2.<br>Pengguna memilih filter data lalu menekan tombol cari|
||3.<br>Sistem menampilkan data sesuai form pencarian yang sudah ditentukan<br>pengguna|



- Use Case Matrik prioritas 

|Aktor|:|Admin|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan akses ke halaman matrik prioritas|
|Pre-Condition|:|Pengguna belum mengakses halaman matrik prioritas|
|Post-Condition|:|Pengguna dapat melihat data matrik prioritas|
|Alur Utama|:|Tambah Data|
|||1. Pengguna mengakses halaman matrik prioritas|
|||2. Pengguna menekan tombol tambah data|
|||3. Sistem menampilkan form untuk tambah data matrik prioritas<br>4. Pengguna mengisi data lalu menekan tombol simpan<br>5. Data tersimpan pada database|



- Edit Data 1. Pengguna mengakses halaman matrik prioritas 2. Pengguna memilih data yang akan di edit lalu menekan tombol edit data 3. Sistem menampilkan form perubahan data 4. Pengguna melakukan perubahan data lalu menekan tombol simpan 5. Data tersimpan pada database 

|Ha|pus Data|
|---|---|
|1.|Pengguna mengakses halaman matrik prioritas|
|2.|Pengguna memilih data yang akan di hapus lalu menekan tombol hapus<br>data|
|3.|Sistem menampilkan pesan peringatan apakah yakin data akan dihapus|
|4.<br>5.|Pengguna menekan tombol hapus<br>Data yang dipilih terhapus pada database|
|Lih|at Data|
|4.|Pengguna mengakses halaman matrik prioritas|
|5.<br>6.|Pengguna memilih filter data lalu menekan tombol cari<br>Sistem menampilkan data sesuai form pencarian yang sudah ditentukan<br>pengguna|



####  Use Case Input Tiket 

|Aktor|:|User|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan akses ke halaman input tiket|
|Pre-|:|Pengguna belum mengakses halaman input tiket|
|Condition|||
|Post-|:|Pengguna dapat melihat pesan data tiket yang sudah disimpan|
|Condition|||
|Alur Utama|:|Tambah Data<br>1. Pengguna mengakses halaman input tiket<br>2. Pengguna mengisi form input data menekan tombol simpan<br>3. Data tersimpan pada database<br>4. Sistem menampilkan pesan data berhasil disimpan|



####  Use Case Prioritas Tiket 

|Aktor|:|Sistem|
|---|---|---|
|Deskripsi|:|Proses dimana sistem menentukan prioritas urutan tiket yang harus dikerjakan<br>oleh service desk|
|Pre-|:|Data tiket belum diurutkan|
|Condition|||
|Post-|:|Data tiket sudah diurutkan sesuai matrik prioritas|
|Condition|||
|Alur Utama|:|Sort Data<br>1. Sistem membaca data tiket dan melakukan perhitungan bobot user, bobot<br>matrik dan total bobot nya.|
|||2. Sistem menentukan prioritas tiket sesuai nilai total bobot<br>3. Sistem menampilkan tiket pada halaman Open Tiket sesuai urutan prioritas|



####  Use Case Open Tiket 

|Aktor<br>:<br>Service Desk|
|---|



|Deskripsi|:<br>Proses dimana pengguna memilih data tiket untuk dilakukan assign tiket|
|---|---|
|Pre-Condition|:<br>Data tiket belum di assign|
|Post-Condition|:<br>Data tiket statusnya sudah berubah menjadi assign|
|Alur Utama|:<br>Assign Tiket|
||1. Pengguna memilih data tiket untuk di assign sesuai urutan prioritas<br>dengan menekan tombol Lihat Tiket|



2. Pengguna melihat deskripsi tiket lalu menekan tombol assign <u>3. Sistem menampilkan pesan bahwa tiket sudah di assign oleh service desk</u> 

####  Use Case Asign Tiket 

|Aktor|:<br>Service Desk|
|---|---|
|Deskripsi|:<br>Proses dimana pengguna memilih data tiket untuk dilakukan resolve tiket|
|Pre-Condition|:<br>Data tiket belum di resolve|
|Post-Condition|:<br>Data tiket statusnya sudah berubah menjadi resolve|
|Alur Utama|:<br>Resolve Tiket|
||1. Pengguna memilih data tiket untuk di resolve dengan menekan tombol<br>Lihat Tiket|



2. Pengguna melihat deskripsi tiket lalu mengisi form isian yang sudah disediakan lalu menekan tombol assign 

<u>3. Sistem menampilkan pesan bahwa tiket sudah di resolve oleh service desk</u> 

####  Use Case Resolved Tiket 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melihat list resolve tiket|
|Pre-Condition|:|Data tiket resolve belum ditampilkan|
|Post-Condition|:|Data tiket resolve sudah ditampilkan|
|Alur Utama|:|Resolve Tiket<br>1. Pengguna memilih menu resolve tiket<br>2. Sistem menampilkan list data resolve tiket|



####  Use Case Close Tiket 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melihat list close tiket|
|Pre-Condition|:|Data tiket close belum ditampilkan|
|Post-Condition|:|Data tiket close sudah ditampilkan|
|Alur Utama|:|Close Tiket<br>1. Pengguna memilih menu close tiket|
|||2. Sistem menampilkan list data close tiket|



####  Use Case Auto Close 

|Aktor|:|Sistem|
|---|---|---|
|Deskripsi|:|Proses dimana sistem melakukan proses close tiket secara otomatis|
|Pre-Condition|:|Data tiket status nya masih resolve|
|Post-Condition|:|Data tiket statusnya sudah close|
|Alur Utama|:|Close Tiket|
|||1. Pengguna melakukan resolve tiket<br>2. Sistem menentukan tenggat waktu kapan tiket akan dilakukan close<br>secara otomatis|
|||3. Sistem membaca field tenggat waktu, jika sudah waktunya maka status|



tiket akan diubah menjadi close, jika belum maka status tiket tidak akan <u>diubah</u> 

####  Use Case Report 

|Aktor|:<br>Service Desk|
|---|---|
|Deskripsi|:<br>Proses dimana pengguna melihat list laporan tiket|
|Pre-Condition|:<br>Data laporan tiket belum ditampilkan|
|Post-Condition|:<br>Data laporan tiket sudah ditampilkan|
|Alur Utama|:<br>Close Tiket|
||1. Pengguna memilih menu report tiket|
||2. Sistem menampilkan list data report tiket|



####  Use Case Followup 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan followup ke pihak ketiga|
|Pre-Condition|:|Data tiket status nya masih open|
|Post-Condition|:|Data tiket statusnya sudah follow up|
|Alur Utama|:|Follow Up Tiket<br>1. Pengguna membuka list data tiket dengan status open<br>2. Pengguna klik tombol followup<br>3. Tiket menunggu untuk di approve oleh atasan pengguna|
|||Approve Tiket Follow Up<br>1.<br>Atasan membuka list data follow up<br>2.<br>Atasan klik tombol approve untuk melakukan approve proses follow up<br>ke pihak ke 3<br>3.<br>Tiket berubah status menjadi follow up|
|||Close Follow up<br>1.<br>Pengguna membuka list data follow up<br>2.<br>Pengguna klik tombol close follow up<br>3.<br>Tiket berubah status menjadi close|



####  Use Case Notifikasi 

|Aktor|:|Sistem|
|---|---|---|
|Deskripsi|:|Proses dimana sistem mengirimkan notifikasi|
|Pre-Condition|:|Notifikasi belum dikirimkan|
|Post-Condition|:|Notifikasi sudah dikirimkan|
|Alur Utama|:|Kirim Notifikasi<br>1. Pengguna klik melakukan proses assign tiket, resolve tiket, close tiket,<br>request followup, approve followup, close followup<br>2. Sistem mengirim notifikasi tiket|



####  Use Case Data Problem 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melihat daftar tiket yang terindikasi sebagai<br>problem|
|Pre-Condition|:|Data problem belum ditambah|
|Post-Condition|:|Data problem sudah ditambah|



Alur Utama : Data Problem 

1. Pengguna melihat daftar tiket 

2. Pengguna melakukan analisa terkait tiket insiden yang berulang, lalu menambahkan data problem terkait isu yang berulang tersebut 

3. Pengguna melakukan input sesuai form yang disediakan, lalu klik simpan <u>4. Data problem sudah disimpan</u> 

####  Use Case Rootcause 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan input data rootcause problem|
|Pre-Condition|:|Data rootcause belum ditambah|
|Post-Condition|:|Data rootcause sudah ditambah|
|Alur Utama|:|Data rootcause<br>1. Pengguna melihat daftar problem<br>2. Pengguna memilih data problem yang akan diinput data rootcause nya<br>3. Pengguna melakukan input sesuai form yang disediakan, lalu klik simpan<br>4. Data rootcause sudah disimpan|



####  Use Case Work Around 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan input data work around problem|
|Pre-Condition|:|Data work around belum ditambah|
|Post-Condition|:|Data work around sudah ditambah|
|Alur Utama|:|Data work around<br>1. Pengguna melihat daftar problem|
|||2. Pengguna memilih data problem yang akan diinput data work around nya<br>3. Pengguna melakukan input sesuai form yang disediakan, lalu klik simpan<br>4. Data work around sudah disimpan|



####  Use Case Solution 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan input data solution problem|
|Pre-Condition|:|Data solution belum ditambah|
|Post-Condition|:|Data solution sudah ditambah|
|Alur Utama|:|Data solution|
|||1. Pengguna melihat daftar problem<br>2. Pengguna memilih data problem yang akan diinput data solution nya<br>3. Pengguna melakukan input sesuai form yang disediakan, lalu klik simpan<br>4. Data solution sudah disimpan|



####  Use Case Known Error 

|Aktor|:|Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan input data known error|
|Pre-Condition|:|Data known error belum ditambah|
|Post-Condition|:|Data known error sudah ditambah|
|Alur Utama|:|Data known error<br>1. Pengguna melihat daftar problem<br>2. Pengguna memilih data problem yang akan di assign ke known error<br>3. Pengguna melihat data known error yang baru di assign, lalu memilih|



- untuk melengkapi data 

- 4. Pengguna melakukan input sesuai form yang disediakan, lalu klik simpan <u>5. Data known error sudah disimpan</u> 

####  Use Case Historis Tiket 

|Aktor|:|User|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan lihat data historis tiket|
|Pre-Condition|:|Data historis tiket belum ditampilkan|
|Post-Condition|:|Data historis tiket sudah ditampilkan|
|Alur Utama|:|Data Historis tiket<br>1. Pengguna melihat daftar historis tiket<br>2. Sistem menampilkan data historis tiket pengguna|
|||Close Tiket Pengguna<br>1. Pengguna melihat daftar historis tiket<br>2. Pengguna memilih tiket yang akan di close dan klik tombol close<br>3. Pengguna melakukan input data rating dan feedback, lalu klik tombol<br>save|
|||4. Sistem menampilkan data berhasil disave|



####  Use Case Knowledge Base 

|Aktor<br>:|Service Desk|
|---|---|
|Deskripsi<br>:|Proses dimana pengguna melakukan akses ke halaman Knowledge Base|
|Pre-Condition<br>:|Pengguna belum mengakses halaman knowledge base|
|Post-Condition<br>:|Pengguna dapat melihat data knowledge base|
|Alur Utama<br>:|Tambah Data<br>1. Pengguna mengakses halaman knowledge base<br>2. Pengguna menekan tombol tambah data<br>3. Sistem menampilkan form untuk tambah data knowledge base<br>4. Pengguna mengisi data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Edit Data<br>1. Pengguna mengakses halaman knowledge base<br>2. Pengguna memilih data yang akan di edit lalu menekan tombol edit data<br>3. Sistem menampilkan form perubahan data<br>4. Pengguna melakukan perubahan data lalu menekan tombol simpan<br>5. Data tersimpan pada database|
||Hapus Data<br>1.<br>Pengguna mengakses halaman knowledge base<br>2.<br>Pengguna memilih data yang akan di hapus lalu menekan tombol hapus<br>data<br>3.<br>Sistem menampilkan pesan peringatan apakah yakin data akan dihapus<br>4.<br>Pengguna menekan tombol hapus<br>5.<br>Data yang dipilih terhapus pada database|
||Lihat Data|
||1.<br>Pengguna mengakses halaman knowledge base<br>2.<br>Pengguna memilih filter data lalu menekan tombol cari|



   3. Sistem menampilkan data sesuai form pencarian yang sudah ditentukan <u>pengguna</u> 

- Use Case Lupa Password 

|Aktor|:|User,Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan reset password|
|Pre-Condition|:|Halaman lupa password belum ditampilkan|
|Post-Condition|:|Halaman sudah password sudah ditampilkan|
|Alur Utama|:|Lupa Password|
|||1. Pada halaman login pengguna melakukan klik tombol lupa password<br>2. Sistem menampilkan halaman lupa password|



####  Use Case Email Reset Password 

|Aktor|:|User,Service Desk|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melakukan reset password|
|Pre-Condition|:|Password belum direset|
|Post-Condition|:|Password sudah direset|
|Alur Utama|:|Reset Password|
|||1. Pada halaman lupa password pengguna input data email lalu klik tombol<br>reset password|
|||2. Sistem mengirim email untuk tata cara reset password pengguna|
|||3. Pengguna membuka email masuk dan melakukan klik link reset password<br>pada email tersebut|
|||4. Sistem akan mengarahkan pengguna ke halaman reset password<br>5. Pengguna melakukan isi form reset password yang disediakan lalu klik<br>tombol reset password|
|||6. Sistem melakukan update password pengguna|



####  Use Case Log Audit 

|Aktor|:|Admin|
|---|---|---|
|Deskripsi|:|Proses dimana pengguna melihat data log audit|
|Pre-Condition|:|Halaman log audit belum ditampilkan|
|Post-Condition|:|Halaman log audit sudah ditampilkan|
|Alur Utama|:|Log Audit<br>1. Pengguna mengakses halaman log audit<br>2. Sistem menampilkan data log audit|



 



<!-- Start of picture text -->
<<Prevent>><br>Brute Force<br><<include>><br><<Prevent>><br>sincute{ WEA) SQL Injection<br>O <<Prevent>> hae<br><<include>: <<Prevent>> [Ss<br>input Validation XSS Injection<br><<include>> Attacker<br>User <<Prevent>><br><<Prevent>> Session<br>Hijacking<br><<include>> <<Prevent>><br>Seosion <<Prevent>> Cookies Theft<br>Regeneration<br><<Prevent>><br>Secure Logout<br><!-- End of picture text -->

||Hijacking|yang sah secara ilegal|
|---|---|---|
|11|Cookies Theft|Proses dimana attacker mencuri file_session cookies_aktif dari|
|||_browser_korban untuk mengambil alih akun secara ilegal|



Berikut adalah skenario miss use case yang telah didefinisikan: 

- Use Case Captcha 

|Aktor|:|User|
|---|---|---|
|Deskripsi|:|Proses dimana sistem menampilkan validasi captcha|
|Pre-Condition|:|Login menampilkan captcha|
|Post-Condition|:|Login berhasil dilakukan jika captcha sudah terisi|
|Alur Utama|:|Captcha|
|||1. Pengguna mengisi username dan password<br>2. Pengguna mengisi captcha|
|||3. Sistem melakukan validasi apakah pengguna mengisi captcha secara valid|
|||4. Jika sesuai maka sistem menampilkan status captcha sudah valid<br>5. Pengguna klik tombol login<br>6. Pengguna berhasil login|



####  Use Case MFA 

|Aktor|:|User|
|---|---|---|
|Deskripsi|:|Proses dimana sistem menampilkan validasi multi factor authitentification|
|Pre-Condition|:|Halaman MFA belum ditampilkan|
|Post-Condition|:|Sistem melakukan validasi MFA untuk akun admin|
|Alur Utama|:|MFA|
|||1. Pengguna mengisi username dan password<br>2. Pengguna mengisi captcha|
|||3. Pengguna klik tombol login|
|||4. Sistem melakukan pengecekan role pengguna|
|||5. Jika role sebagai admin, sistem menampilkan halaman validasi MFA<br>6. Pengguna melakukan proses validasi MFA<br>7. Jika sudah sesuai pengguna dialihkan ke halaman beranda|



####  Use Case Input Validation 

|Aktor|:|User|
|---|---|---|
|Deskripsi|:|Proses dimana sistem menambahkan validasi/sanitasi pada inputan form pada<br>aplikasi|
|Pre-Condition|:|Halaman MFA belum ditampilkan|
|Post-Condition|:|Sistem melakukan validasi MFA untuk akun admin|
|Alur Utama|:|Input Validation<br>1. Pengguna mengisi username dan password<br>2. Pengguna mengisi captcha<br>3. Pengguna klik tombol login<br>4. Sistem melakukan pengecekan role pengguna<br>5. Jika role sebagai admin, sistem menampilkan halaman validasi MFA<br>6. Pengguna melakukan proses validasi MFA<br>7. Jika sudah sesuai pengguna dialihkan ke halaman beranda|



 Use Case HTTPS 

|Aktor|:|User|
|---|---|---|
|Deskripsi|:|Proses dimana user menggunakan koneksi yang aman SSL dalam mengakses<br>sebuah website|
|Pre-Condition|:|User belum mengakses koneksi aman SSL|
|Post-Condition|:|User sudah dapat mengakses koneksi aman SSL|
|Alur Utama|:|HTTPS (SSL)<br>1. Pengguna melakukan request untuk mengakses koneksi aman SSL<br>2. Sistem merespon dengan sertifikat SSL yang valid<br>3. Koneksi yang aman sudah dibangun, transfer data sudah dienkripsi|



####  Use Case Session Regeneration 

|Aktor|:|User|
|---|---|---|
|Deskripsi|:|Proses dimana sistem melakukan pembuatan session baru untuk<br>menyamarkan session id yang digunakan user|
|Pre-Condition|:|Session id belum disamarkan|
|Post-Condition|:|Sessin id dilakukan pembuatan ulang untuk menyamarkan session id yang<br>aktif|
|Alur Utama|:|Session regeneratrion<br>1. Pengguna mengisi username dan password<br>2. Pengguna mengisi captcha<br>3. Pengguna klik tombol login<br>4. Jika kredensial sesuai maka sistem menampilkan halaman beranda<br>5. Sistem akan melakukan pembuatan session baru agar menyamarkan<br>session id yang aktif|



####  Use Case Brute Force 

|Aktor|:<br>Attacker|
|---|---|
|Deskripsi|:<br>Proses percobaan untuk input semua kemungkinan kata sandi satu per satu<br>secara berurutan sampai menemukan yang benar|
|Pre-Condition|:<br>Attacker belum berhasil login|
|Post-Condition|:<br>Attacker berhasil login|
|Alur Utama|:<br>Brute Force<br>1. Attacker mengisi username dan password<br>2. Sistem akan melakukan verifikasi username dan password<br>3. Attacker terus melakukan percobaan login sampai berhasil|



####  Use Case SQL Injection 

|Aktor|:|Attacker|
|---|---|---|
|Deskripsi|:|Proses memasukkan perintah SQL berbahaya ke dalam kolom input agar<br>dieksekusi langsung oleh_database_server|
|Pre-Condition|:|Tidak ada perintah yang dieksekusi|
|Post-Condition|:|Perinta berhasil dieksekusi melalui SQL Injection|
|Alur Utama|:|SQL Injection<br>1. Attacker mengisi inputan username atau password<br>2. Atacker menyisipkan perintah SQL berbahaya pada kolom inputan<br>3. Database melakukan eksekusi pada perintah berbahaya tersebut|



- Use Case XSS Injection 

|Aktor|:|Attacker|
|---|---|---|
|Deskripsi|:|Proses menyisipkan skrip visual berbahaya (biasanya JavaScript) ke dalam<br>aplikasi|
|Pre-Condition|:|Tidak ada perintah yang dieksekusi|
|Post-Condition|:|Perinta berhasil dieksekusi melalui XSS Injection|
|Alur Utama|:|XSS Injection<br>1. Attacker mengisi inputan username atau password<br>2. Atacker menyisipkan perintah XSS berbahaya pada kolom inputan<br>3. Sistem melakukan eksekusi pada perintah berbahaya tersebut|



####  Use Case Session Hijacking 

|Aktor|:|Attacker|
|---|---|---|
|Deskripsi|:|Proses dimana attacker mengambil alih sesi internet pengguna yang sah<br>secara ilegal|
|Pre-Condition|:|Attacker belum berhasil login|
|Post-Condition|:|Attacker berhasil login|
|Alur Utama|:|Session Hijacking<br>1. Attacker melakukan pengecekan session id yang aktif<br>2. Atacker melakukan eksekusi script pada session id tersebut agar dapat<br>login menggunakan session id tersebut<br>3. Attacker berhasil login kedalam sistem|



####  Use Case Cookies Theft 

|Aktor|:|Attacker|
|---|---|---|
|Deskripsi|:|Proses dimana attacker mencuri file_session cookies_aktif dari_browser_korban<br>untuk mengambil alih akun secara ilegal|
|Pre-Condition|:|Attacker belum berhasil login|
|Post-Condition|:|Attacker berhasil login|
|Alur Utama|:|Session Hijacking<br>1. Attacker melakukan pengecekan data cookies yang bersifat sensitif<br>2. Atacker mengambil data sensitif tersebut (password)<br>3. Attacker mencoba login menggunakan data cookies tersebut<br>4. Attacker berhasil login kedalam sistem|



### 4.4 Data Flow Diagram (DFD) 

Data Flow Diagram (DFD) adalah representasi grafik yang menggambarkan aliran informasi dan transformasi informasi yang diaplikasikan sebagai data yang mengalir dari masukan (input) dan keluaran (output). 



<!-- Start of picture text -->
Login, reset password, knowledge base, tiket<br>Login, reset password, Data User, kategori, vendor, matrik kategori, Login, reset password, knowledge base, tiket, laporan tiket,<br>matrik prioritas, knowledge base, tiket, laporan tiket, dashboard, problem, known error, root cause,<br>dashboard, problem, known error, root cause, work around, solution<br>work around, solution, audit log<br>— “<br><!-- End of picture text -->



<!-- Start of picture text -->
i —— | __ | tT — ——s | l Vendor<br>el &) eh<br>|<br>Et eH |<br><!-- End of picture text -->

|**Login**|Email, Password|Data User Login|Untuk dapat mengakses aplikasi<br>semua pengguna harus melakukan<br>proses login terlebih dahulu|
|---|---|---|---|
|**Lupa Password**|Email|Data User|Untuk melakukan reset password<br>akun|
|**Dashboard**|Tanggal Tiket|Data Tiket|Menampilkan dashboard tiket|
|**User**|Data User|Data User|Pengelolaan Data User (CRUD)|
|**Karyawan**|Data Karyawan|Data Karyawan|Pengelolaan Data Karyawan<br>(CRUD)|
|**Kategori**|Data kategori|Data kategori|Pengelolaan Data kategori (CRUD)|
|**Kode Data**|Data Kode Data|Data Kode Data|Pengelolaan Data Kode Data<br>(CRUD)|
|**Vendor**|Data Vendor|Data Vendor|Pengelolaan Data Vendor (CRUD)|
|**Matrix**<br>**Kategori**|Data Matrix Kategori|Data<br>Matrix<br>Kategori|Pengelolaan Data Matrix Kategori<br>(CRUD)|
|**Matrix**<br>**Prioritas**|Data Matrix Prioritas|Data<br>Matrix<br>Prioritas|Pengelolaan Data Matrix Prioritas<br>(CRUD)|
|**Tiket**|Data Tiket|Data Tiket|Pengelolaan Data Tiket (CRUD)|
|**Laporan Tiket**|Data Laporan Tiket|Data<br>Laporan<br>Tiket|Pengelolaan data laporan tiket|
|**Input Tiket**|Data Input Tiket|Data Input Tiket|Pengelolaan Input User|
|**Historis Tiket**|Data Historis Tiket|Data Historis Tiket|Pengelolaan Historis Tiket|
|**Knowledge**<br>**Base**|Data<br>Knowledge<br>Base|Data Knowledge<br>Base|Pengelolaan Data Knowledge Base<br>(CRUD)|
|**Problem**|Data Problem|Data Problem|Pengelolaan<br>Data<br>Problem<br>(CRUD)|
|**Rootcause**|Data Rootcause|Data Rootcause|Pengelolaan Data Rootcause<br>(CRUD)|
|**Work Around**|Data Work Around|Data Work Around|Pengelolaan Data Work Around<br>(CRUD)|
|**Solution**|Data Solution|Data Solution|Pengelolaan<br>Data<br>Solution<br>(CRUD)|
|**Known Error**|Data Known Error|Data Known Error|Pengelolaan Data Known Error<br>(CRUD)|



## 5. Perancangan Antarmuka Aplikasi 

### 5.1 Spesifikasi Antarmuka 

- Menu Login 

Fasilitas bagi pengguna untuk masuk ke dalam sistem menggunakan kredensial berupa nama pengguna (username) dan kata sandi (password) yang valid. 



<!-- Start of picture text -->
es<br>Dahana<br>memberot @3 DEFEND IO<br>Selamat Datang Kembali<br>‘ Alamat Email<br>r | Masukkan Email Anda<br>Password Lupa Password?<br>E-Ticketing System cee 2<br>Login<br>ATAU<br>G Login dengan Google<br>kh<br><!-- End of picture text -->



<!-- Start of picture text -->
Pies><br>‘Rmemberof 3DEFEND1D<br>Lupa Password<br>\\ Silahkan Masukan email anda<br>3) Alamat Email<br>ms - Masukkan Email Anda.<br>E-Ticketing System<br>Serving Dahana Better.<br>Kembali ke Halaman Login<br>© 2026 PT Dahana<br><!-- End of picture text -->



<!-- Start of picture text -->
a><br>‘Amemberof 43) DEFEND1D<br>Silahkan Masukan password baru anda<br>'@» 6 Password Baru (MinimalReset 8 Password Karakter):<br>E-Ticketing System<br>Konfirmasi Password Baru:<br>Serving Dahana Better. eoccccce @®<br>© 2026 PT Dahana<br><!-- End of picture text -->



<!-- Start of picture text -->
Pa’oy<br>memberof ©3 DEFEND1D<br>Verifikasi Kode OTP<br>Kami telah mengirimkan kode verifikasi 6-digit ke email Anda.<br>Silakan masukkan kode di bawah ini<br>' r | @ Kode OTP telah dikirim ke email Anda.<br>wm)<br>Kode OTP<br>E-Ticketing System<br>Layanan Sistem E-TicketingPT Dahana.<br>Serving Dahana Better.<br>Tidak menerima kode? Kirim Ulang<br>Kembali ke Halaman Login<br>2026 PT Dahana<br><!-- End of picture text -->



<!-- Start of picture text -->
4 ESCKESING —a OM) Pengembangan Produk danMuhamadSistem Teknologi Reza OkavianaInformasi gaya<br>@ Dashboard Dashboard (Jul 2026)<br>Ringkasan matriks kinerja operasional, alokasi penugasan PIC, dan statistik penanganantiket masuk.<br>Manajemen User > Tanggal Mulai Tanggal Selesai Petugas PIC<br>Master Data > @ ddmmiyyvy | {@  darmmyyyy ao -- AIL PIC / Service Desk - a f Search Data |<br>Matrix Prioritas ><br>RESOLVED TICKET<br>ry<br>Manajemen Tiket ><br>Identifikasi Masalah > on ae ERVICE<br>00:58:04 é 00:17:00 We 00:24:08 5 01:03:21 z<br>Manajemen Problem ><br>Rrowiedde Base lx Trend Ticket (Jul 2026)<br>Input New Ticket 6 6 6<br>My Ticket History<br>8 nm<br><!-- End of picture text -->



<!-- Start of picture text -->
a E-TICKETING eae|} ‘ADM Pengembangan Produk dan SistemMuhamadTeknologiReza OkavianaInformasi ponya<br>® Dashboard Manajemen. Pengguna © Refresh Data Tambah User Baru<br>Menu untuk mengelola data akun user, hak akses, dan status user<br>Manajemen User > Excel Search<br>Master Data ><br>Noy, NIP/ID INFORMAS! USER UNIT KERJA AKSES & STATUS AKSI<br>Matrix Prioritas > 1 D: #1 iuhamed Heme Chevinnn; Sistem Informasi ree e @<br>Manajemen Tiket > a<br>IdentifikasiMasalah ><br>3 D: #15 ee USR User @ @<br>Manajemen Problem<br>: a servicex a Service Desk ie<br>Knowledge Base<br>5 780469 ceniedine ; Auditor Muda User 7 oO<br>Input New Ticket<br>My Ticket History 6 D: #23 demeayieee oaere Auditor Muda User ec o<br>< 7 D: #24 Cee: oa Auditor Muda User 2 o |<br><!-- End of picture text -->



<!-- Start of picture text -->
4a E-TICKETING BahagaDahanar MuhamadleanedAOM SistemRezaRaza OkavianaInformasiOraveana' gya<br>Ueto List Akun Terkunci © Refresh Data<br>Menu untuk mengelola data akun user yang sedang terkunci<br>Manajemen User ><br>NO NIP / ID INFORMASI USER UNIT KERJA AKSES & STATUS AKSI<br>Master Data<br>1 c ee USR User &<br>Matrix Prioritas<br>Manajemen Tiket<br>Identifikasi Masalah<br>Manajemen Problem<br>Knowledge Base<br>Input New Ticket<br>My Ticket History<br><!-- End of picture text -->



<!-- Start of picture text -->
a F TICKETING —2. MuhamadADM  Reza OkavianaSistem Informasi gya<br>@ Dashboard Data Karyawan © Refresh Data Sync Data Karyawan<br>Menu data pegawai perusahaan dari aplikasi HCMIS.<br>Manajemen User ><br>Excel Search<br>Master Data ><br>DEPARTEMEN & UNIT<br>NO ; NIP. EMAIL NAMA PEGAWAI KERJA STRUKTUR LOKASI LAST UPDATE<br>Matrix Prioritas ><br>a 830288 arif jamhari@dahana.id ArifPy Jamhari+ RPergudangancoinagete Pasok Inbound Area2 ERDEeGrade:— 4 BanjarmasinKalimantan (GudangSelatan 0615:29MayetaWIB2026<br>Manajemen Tiket Inbound)<br>Identifikasi Masalah 5 sae wendisaputra@dahanaii“eisai 5 ST.Wendi Faujan Saputra, ee5 perasional aeWilayahsR 1 Area GunsEselon: 7 | BatuKalimantanLicin (CK-ATA)Selatana 0615:29 Maybie  WIB 2026is<br>Manajemen Problem 3 870580 aulia.halim@dahana.id Aulia Halim, ST. RPergudanganpatty PasokResa Inbound Area 2 Grade:Ems— 8 |Inbound)BanjarmasinKalimantan (GudangSelatan 0615:29May iheWIB2026<br>Knowledge Base 4 860528 ardiasfebriananda@dahana.._ Ardias Febriananda,ST — ManusiaManajemen Sumber Daya Eselon:Grade: 132 SumurbarangJawa Barat | 0615:295:29May WIBW2026<br>Input New Ticket<br>: — syourbarshmmanc RISKY RAHMAN Tambang Umum , Eanselon: Kalimantannr Timur | 06 May 2026<br>My Ticket History nmskypurBarahman@gmal\c~  BURBA i psional Witayah Area Gea Samarinda/Tenggarong 15:29 WIB<br>e 6 010348 Cakra Wisnu Murthy Minyak,OnerasionalGas danSektarMiliter Minvak Eselon: 7 DKI Jakarta | Jakarta 06hisMay 2026aaa |<br>a E-TICKETING DahanaEd MuhamadeeReza Ok: g<br>cettowd ManajemenJ} Kategori9 & Refresh Data Tambah Kategori<br>Kelola master data kategori tiket<br>Manajemen User > Excel Search<br>Master Data<br>NO + 1D KATEGORI NAMA KATEGORI PRIORITAS STATUS AKSI<br>Matrix Prioritas 1 #1 Hardware Normal Akctif ¢ 8<br>Manajemen Tiket 2 #2 Software Normal Aktif e 68<br>=) #8 Printer Normal Aktif @<br>Identifikasi Masalah<br>4 #9 Jaringan Normal Aktif eo<br>Manajemen Problem<br>5 #10 Telepon Normat Aktif rg a<br>Knowledge Base 6 #14 Email Normal Atif 2 6 «8<br>Ldn ELs Le Ce 7 #15 SAP Normat Akctif eo<br>My Ticket History 8 #17 Lain-lain (Pendampingan rapat) Low Aktif eo<br>< 9 #18 Keamanan Informasi High Alcif e @ E<br><!-- End of picture text -->



<!-- Start of picture text -->
a E-TICKETING Dahanaoe3 Muh:pa cllrdeaADM) id SistemReeaten Ok:Informasile o>2<br>@ Dashboard Parameter & Kode Sistem: & Refresh Data Tambah Data Kode<br>Kelola master parameter global, kelas data referensi, urutan indeks, dan status konfigurasi.<br>Manajemen User > Excel Search<br>Master Data ><br>NO ; ID SYSTEM KELAS / GROUPING ID KODE NAMA KETERANGAN KODE URUTAN STATUS AKSI<br>Matrix Prioritas > 1 ID: #3 APP_FU 161 novian.t@dahana.idP 30 Aktif i o<br>Manajemen Tiket 2 1: #39 APP_FU 208 fajar.akbar@dahana.id 40 Axtif 2<br>3 ID: #36 APP_FU1 1 rezaokaviana@dahana.id 10 Aktif “4 o<br>Identifikasi Masalah<br>4 1D: #1 APP_VERSION 7 147 1 Axtif 20 «8<br>Manajemen Problem<br>5 1D: #34 BOBOT_TIPE INSIDEN s 10 Aktif tg Go<br>Knowledge Base 6 1D: #31 BOBOT_TIPE LAYANAN 1 20 Aktif eo<br>MBuE NewisTicket 7 1D: #61 BOBOT_TIPE KEAMANAN 4 30 Aktif e @<br>hy TECHS, 8 1D:#41 BOBOT_USR 0 5 10 Aktif e<br>< 9 1D: #42 BOBOT_USR 18 4 20 Axtif eog<br>4 E-TICKETING ——os MuhamadADM Sistem Reza OkavianaInformasi apa<br>Raval Manajemen Vendor<br>J © Refresh Data Tambah Vendor<br>Kelola informasi mitra penyedia layanan, komitmen SLA, serta kontak narahubung resmi.<br>Manajemen User ><br>NO 1D VENDOR NAMA PERUSAHAAN / VENDOR SLA INFORMASI KONTAK AKSI<br>Master Data ><br>1 ID: #1 Telkom o1 Telp/HP: 08001835566 2 8<br>Email c4@telkom.co.id<br>Matrix Prioritas<br>2 ID: #2 Synotech @2 EmailTelp/HP: 082111007717synotech@synotech-mandiri.com e @<br>Manajemen Tiket<br>3 ID: #3 Indorentat S2 Telp/HP:Email -indorental@gmail.com eo<br>Identifikasi Masalah<br>4 ID: #4 Palapa @2 Email:TelpHP: -- eo<br>Manajemen Problem<br>5 ID: #6 Solitius7 @2 EmailTelp/HP: 021-29345-900sapsupport@soltius.co.id 4 o<br>Knowledge Base<br>6 ID: #7 Khotib S2 Telp/HP- a a)<br>Input New Ticket<br>My Ticket History .7 ID: #8 SISI -Elda o3 EmailTelp/HP: 0813-2271-5586- 2. o<br>8 = Telp/HP: 021 538-8528<br>< ID: #9 Telkom Sigma a1 Email ¢3@sigma.co.id eo |<br><!-- End of picture text -->



<!-- Start of picture text -->
a E-TICKETING ——Dahanaaa Muh:iy aADM id SistemReibe Okavi:InformasiAlt coe2<br>@ Dashboard Kategori. Matrix. & Refresh Data Tambah Kategori Matrix<br>Manajemen User<br>Excel Search<br>Master Data NO + 1D MATRIX KLASIFIKASI TINGKAT URGENSI DESKRIPSI ATURAN STATUS AKSI<br>Matrix Prioritas 1 1D: #4 URGENSI Lv. 1- RENDAH Masih dapat digunakan, hanya mengganggu kenyamanan Atif ea<br>Manajemen Tiket 2 ID: #2 URGENSI Lv. 2 - SEDANG Fungsi pekerjaan terganggu, terdapat solusi sementara Atif 2 @<br>3 1D: #3 URGENSI Lv.3- TINGGI Tidak dapat menjalankan fungsi kerja utama Atif ea<br>Identifikasi Masalah<br>4 ID: #4 DAMPAK Lv. 1 - RENDAH Satu pengguna (Pengguna tunggal) Aktif Uf o<br>Manajemen Problem<br>5 1D: #5 DAMPAK Lv. 2 - SEDANG Banyak pengguna (Jumiah pengguna) Atif o<br>Knowledge Base 6 ID: #6 DAMPAK Ly. 3 - TINGG! Seluruh Sistem (Unit Bisnis, Departemen, Lokasi) Aktif C fn<br>ou New icret Showing 1 to 6 of 6 entries<br>My Ticket History<br><!-- End of picture text -->



<!-- Start of picture text -->
4 EACKETING ==oa MuhamadADM) SistemReza OkavianaInformasi a<br>@ Dashboard Matriatrix Prioritasqeen © Refresh Data Tambah MatrixCaePrioritas<br>Kelola pemetaan kombinasi tingkat urgensi dan dampak untuk menentukan skala prioritas otomatis.<br>Manajemen User > ———<br>Excel Search:<br>Master Data ><br>LEVEL LEVEL SKALA<br>NO ; 1D KTM URGENSI DAMPAK PRIORITAS DESKRIPSI ATURAN STATUS AKSI<br>Matrix Prioritas ><br>‘ ee maton an z Masih dapat digunakan, hanya mengganggu kenyamanan; Satu — ae<br>pengguna (Pengguna tunggal)<br>Manajemen Tiket<br>F ID: #2 RENDAH SEDANG 1 MasihBanyakdapatpenggunacae digunakan,(Jumlahhanyapengguna)¥ menggangguones kenyamanan: Axtif e<br>IGerunkast Masalah 3 ID: #3 RENDAH TINGGI 2 MasihSeluruhdapatSistemdigunakan,(Unit Bisnis,hanyaDepartemen,mengganggusia Lokasi)kenyamananaia Aleit ZNi<br>ersemenpristen 4 “me on ee x Fungsipenggunapekerjaan(Penggunaterganggu,tunggal)terdapat solusi sement; Satu — aie<br>Knowledgeae Basease 5 ID: #5 SEDANG SEDANG 2 Fungsipenggunapekerjaan(Jumlahterganggu,pengguna)terdapat solusi sement; Banyak Akt. re =<br>Inputa New Ticketae 6 ID: #6 SEDANG TINGGI 3 FungsiSistem pekerjaan(Unit Bisnis,terganggu,Departemen,terdapatLokasi)solusi sement; Seluruh Atif eo<br>RieseM icket  HistoryHistory .7 1D: #7 TINGGI RENDAH 2 Tidak(Penggunapgsdapattunggal)menjalankanacafungsi kerja utama; Satu = penggunaae Aktif 2. a<br>< 5 een es bikie 5 Tidak dapat menjatentan fungsi kerja utama; Banyak pengguna — = |<br><!-- End of picture text -->



<!-- Start of picture text -->
4a E-TICKETING DahanaSekane2 Muh:aesOM id SistemReeae OkInformasicy, | apGe<br>ee esters Semua Data Tiket f 07/01/2026 ® 07/31/2026 © Refresh Data<br>Menu monitoring komprehensif untuk melacak pembobotan, keparahan, dan status seluruh tiket.<br>Manajemen User > Excel Search-<br>Master Data > KLASIFIKASI SEVERITY &<br>NO 7+ INFO TIKET PELAPOR & UNIT KERJA KENDALA STATUS BOBOT DETAIL KENDALA AKSI<br>Matrix Prioritas<br>1 Taofik Ajril Muharom ® Layanan ona ; jk . ; 7<br>Manajemen Tiket ><br>7 #6594 Syifai K ® Insiden ee verity: Low tolong whatsapp keluar terus di browse a<br>Identifikasi Masalah 3 #6593 peice: il ® Layanan Resolved verity: Low Dear; team IT, ;Telah dilakukan peng-install-an nitro Z<br>Manajemen Problem #6592 Dwi W.i Sudibyoi we. ayananM essa Severity: aMedium _ een es @<br>Knowledgeis Base Layanan we \Méemohon Bantuan berupa aiipporting terhadap:i<br>: #6591 Salma Afifah Oia ' Severity: Hight perishpain bnetninig Sacerd “Fiybicr nkiscVegiatan =<br>gree TN Ee te isl Lain-Lain (Pendampingan fesolved Total Bobot:3 Meeting Sektor Militer pada Ruang Meeting Dabex<br>Input New Ticket ray MTH pada pukul 14.00.<br>My Ticket History 6 ©#65902026-07-07 AfaKuaricriesRi dan Konstruksita ®SoftwareLayanani Resolved Severity:Total BobotMedium2 nitro tiak bisa diakses re<br>Mohon bantuannya kepada tim IT Dahana 2 Jaringan a<br>a E-TICKETING Dahanaoa Muh:nilnepdamereralansid Re Okavi: 2<br>@ Dashboard . *<br>M enuanajemenuntuk memantau, Tiketmencari data, (Open)dan menindaklanjuti antrean open tiket masuk. ® 07/01/2026 ® 07/31/2026 f caripata | © Refresh Data<br>Manajemen User<br>Evel Search’<br>Master Data<br>NO ;+ INFORMASI TIKET PELAPOR / UNIT KERJA STATUS DETAIL KENDALA AKSI<br>Matrix Prioritas 1. ©#65952026-07-0; TaofikLogistik Ajril Muharom 5 pen Mohonpersonilbantuanmaganguntukdi pengadaan,memberikanterimaakseskasih jaringan kepada =<br>peporerenManajemen TiketTh Showing 1 to 1 of 1 entries<br>Identifikasi Masalah<br>Manajemen Problem<br>Knowledge Base<br>Input New Ticket<br>My Ticket History<br><!-- End of picture text -->



<!-- Start of picture text -->
E-TICKETING ——sDahanaa3 MuhamadADM SistemReza OkavianaInformasi ae3<br>@ Dashboard My Resolved Tiket. 8 07/01/2026 = 8 07/31/2026 © Refresh Data<br>Manajemen User > —<br>| exc Search<br>Master Data ><br>INFORMASI<br>NO ; TIKET PELAPOR & UNIT KERJA SERVICE DESK STATUS DETAIL KENDALA AKSI<br>Matrix Prioritas 2<br>1 #6394 (Guliai SyitesAninditha|i ‘indit Muhamad Reza Resolved Asmar Afilsa asmar.afilsa@dahana.id Daftar e-ticketing @<br>© 2026-06-04 EMC Okaviana<br>Manajemen Tiket ><br>IdentifikasiMasalah > 2 202#63478.08;22 HiersaTemperaAmeta Mince. 7 OkavianaMuhamad: Reza Resales .atmojoridho.onando@dahanahandoko@dahana.idid sriandini@dahana.idDitambahkan: @<br>Manajemen# Problem > 3 ©#63032026-04-29 AkhryanTeknologiPengembanganformasEka Putra,Produkf STdan Sistem OkavianaMuhamad‘ Reza Resolved PerubahankomunikasiueESSlainnyadari Alat Komunikasi 1 pindah ke Alat @<br>Knowledge Base 4 ©#62612026-04-21 AfrizaliSekperNaufal Ghani OkavianaMuhamad Reza Resolved SayamendapatianafrizaLng@dahana.id sudah mengajukanbutdi perjalanandinas didinesESSdinamun emailbetum i<br>Input New Ticket<br>«geen Gratifkasi (UPG) PT Dahana, Email tersebut akan digunakan<br>4a E-TICKETING ——Dahana<5 MuhamadADM =  Reza OkavianazSistem Informasi eyb<br>eeipesteverd ManajemenJ) Penugasan9g (Assign)9 fc] 07/01/2026 a 07/31/2026 © Refresh Data<br>Manajemen User<br>— Search:<br>Master Data NO ; INFORMASI TIKET PELAPOR & UNIT KERJA SERVICE DESK STATUS. DETAIL KENDALA AKSI<br>Matrix Prioritas TSI Mikisnad Res OLS Muhamad Reza<br>| © 2026-07-04 Sistorn informa Okaviana Assign xxvex ®<br>Manajemen— Tiket Showing 1 to 1 of 1 entries<br>Identifikasi Masalah<br>Manajemen Problem<br>Knowledge Base<br>Input New Ticket<br>My Ticket History<br>r4 Convriaht © 2076 PT Dahana « All Riahts Reserved. ro<br><!-- End of picture text -->



<!-- Start of picture text -->
E-TICKETING Dahanaes<3 MuhamadADM) SistemReza OkavianaInformasi o>3<br>@ Dashboard Resolved Tiket. @ 07/01/2026 & 07/31/2026 Cari Data © Refresh Data<br>Menu monitoring untuk memantau data rekapitulasi seluruh tiket kendala yang telah berhasil diperbaiki<br>Manajemen User > Excel Search:<br>Master Data ><br>NO ; INFORMASI TIKET PELAPOR & UNIT KERJA SERVICE DESK STATUS DETAIL KENDALA<br>Matrix Prioritas 1 ©#65942026-07-07 evitaLogistik. Herman Resolved tolong whatsapp keluar terus di browser<br>Manajemen Tiket 2 ©#65932026-07-07 Lee!io ProduksiAdi na Ono Resolved denganDear teamPakIT, Ono; Telahharidilakukanini Terimakasihnoepeng-install-anPak Ono nitro POF<br>Identifikasi Masalah 3 ©#6592 2026-07-07 DwiGudangW. Sudibyo Gnd Ruilea ga bisa printdi kantor gudangi<br>ManajemenManajemen ProblemProbler ‘a #6591 Salma Afifah Herman Resolved Memohonmeeting secarabantuan"Hybrid"berupauntuksupportingkegiatanterhadap persiapan<br>@ 2026-07-07 gloat! Militer padaRuang Meeting Dabex MTH padaMeetingpukulSektor14.00,<br>Knowledgejowledge Ba:Base 5 #6590 Afa Ranggitai Herman Resolved nitro tiak bisa diakse<br>© 2026-07-07 Kuari dan Konstruk<br>Input New Ticket Mohon bantuannya kepada tim IT Dahana 2 Jaringan Laptop<br>#6589 ,i untuk Akses internet milik Mba Dinda dan Pak Yuga TISL<br>My Ticket History @ 2026-07-07 eS internet/komunikasi by WA di Laptop Tlg dibantu,<br>terimakasih<br>a E-TICKETING Dahana=——<3 MuhamadADM  RezaSistem OkavianaInformasi obt<br>laa Close Tiket 4 07/01/2026 @ 07/31/2026 © Refresh Data<br>Menu arsip monitoring untuk melihat data rekapitulasi seluruh tiket kendala yang telah ditutup formal<br>Manajemen User > caps) Search:<br>Master Data ><br>NO ; INFORMASI TIKET PELAPOR & UNIT KERJA SERVICE DESK STATUS DETAIL KENDALA<br>Matrix Prioritas 7 #6588 Intan Ratnasari,, SE., MM ans ase Sean<br>© 2026-07-06 Audit Internat<br>Manajemen Tiket 2 #6585 Ira Herawatii ous eta<br>© 2026-07-06 Rantai Pasok<br>Identifikasi Masatah 3 #6582 Hendy Pradana am er<br>© 2026-07-02 SDM<br>Manajemen Problem 4 seer Renata Ramadhani Ono as permohonan install Nitro<br>© 2026-07-02 Humas<br>Knowledge Base 5 ©#65792026-07-02 DwiGudangWeSuciby:W. Sudibyo Ono Closed omkomputerom ‘ omm,,yangmauada mintadi gudangtolong iinstalasi (gudang migas)Lilesperangkat<br>Input New Ticket 6 aa Shahibudin Maruf, ST Tidakbisa melakukan partisi hardisk dilaptop. Partisi saya<br>© 2026-07-02 periPerencanaan Perusahaan dan Manajeme Ono Closed iiksgeutuhkan diaaeuntuk menjaga data dan memisahkan adat<br>My Ticket History<br>7 ©#65752026-07-01 MegaRantai9 Pasok Ono Closed TolongSebastian. instaldansoftwareKangEien,BagjaNitro PDF di Lapotopice Bapaka  Erwin<br>< a<br><!-- End of picture text -->



<!-- Start of picture text -->
4 E-TICKETING f--—_|peas MuhamadZAOM)  Reza OkavianaSistem informasi apa<br>@® Dashboard Laporan Data Tiket. @ 07/01/2026 & 07/31/2026 © Refresh Data<br>Menu rekapitulasi data, performa respon, rating, dan riwayat seluruh tiket kendala.<br>Manajemen User > Excet Search:<br>Master Data ><br>PELAPOR LAYANAN PENIL<br>& UNIT SERVICE DETAIL RESPON / & é<br>Matrix PrioritasA >. NO, INFOTIKET KERIA DESK KENDALA ., PRIORITAS RECOVERY SOLUS! & KATEGORI INSIDEN STATUS |, FEED<br>Yth Tim IT<br>Manajemens Tiket x> bantuanMohon<br>untuk<br>maintain<br>Identifikasi Masalah > kalender<br>2026 di<br>SAP. Hal ini<br>Manajemen Zak ditunggu SEaADOEN Sudah di update master data<br> Problem 1 © 2026-01-02 10:18:57 SyifaLogistik K Zahrani~~ untuklaporan Normat Recover:. 00:00:41.000000 costSAP planningnya Insiden<br>penjualan<br>Knowledge Base periode<br>Desember<br>karena untuk<br>Input New Ticket SO ZKE<br>tidak bisa<br>terbuka.<br>My Ticket History Terima kasih<br>Dear Tim IT<br>a E-TICKETING Dahanaome“3 MuhGE)ADM) id SistemRi Sistem OkavisInformasiinforme | oGR<br>aoe Follow Up Tiket<br>p ® 07/01/2026 ® 07/31/2026 © Refresh Data<br>Menu pelacakan proses tindak lanjut, eskalasi vendor, perhitungan SLA, dan persetujuan status tiket.<br>Manajemen User<br>Excel Search:<br>Master Data<br>PELAPOR /<br>NO ; INFORMASI TIKET VENDOR DETAIL TIKET STATUS FU SLA TINDAKAN<br>Matrix Prioritas<br>i :6574 Nelsonion Install Printer OFpen zg<br>Manajemen Tiket 2 es SjahmagriPriatama _Tidak dapat menggunakan wireless display di TV<br>© Sukma sudah menggunakan Windows K namun tidak Open g 7<br>Identifikasi Masalah PINS muncul pilihannya<br>Fijria Rahmawati,<br>" 6559 Healy ; wel ae Dear Reza Boleh d bantu TQ untuk Rifky;  Nuraza éspen i<br>Mansemeniproblem lo) 2a Putra .. TQ 14417 dan TQ-14354.. Trima Kasih<br>4 6554 Deni Mulyadi, A.Md. —_Tolong dibantu install Nitro PDF di PC pak Cecep 5 en 7<br>Knowledge Base (o) PINS RJ (SM PPA). Terima kasih .<br>Input New Ticket 5 ns6533 AnggaPurbo,inggaPINS  ST.PangasjiPangas}! Mohon dapat diperbaiki; ; laptop basah terkena air Open :g<br>My Ticket History<br>6 ©6517 2026-06-25 FijriaMSM.aldaRahmawati,abdaahi lat: Dear14405, Reza.. UangBolehhariannya d bantu;  TQ-14379,ga muncul..14577,trima kasih. Closed Zo -<br><!-- End of picture text -->



<!-- Start of picture text -->
B emccernc ESa3 Muhi‘excid Re Ok |@<br>@ Dashboard Parameter & Kode Sistem. © Refresh Data Tambah Data Kode<br>Manajemen User > :<br>Sel Search<br>Master Data ><br>NO ; ID SYSTEM KELAS / GROUPING ID KODE NAMA KETERANGAN KODE URUTAN STATUS AKSI<br>Matrix Prioritas 1 10: #78 T_IDEN_ERROR TILERROR_001 Authentification 100 Axtif eg<br>Manajemen Tiket 7] 10: #79 TIDEN_ERROR TILERROR_002 Submit Fail 101 Axtif @<br>3 1D: #88 TIDEN_ERROR TILERROR_009 Not Send 102 Aktif a<br>Identifikasi Masalah<br>4 1D: #90 TLIDEN_ERROR TILERROR_010 Not Open 103 Axtif @<br>Manajemen Problem<br>5 10:91 TIDEN_ERROR TILERROR_011 Wrong Procedure 104 Aktif eg<br>Knowledge Base 6 1D: #93 T_IDEN_ERROR TILERROR_012 Incorrect 105 Aktif Us<br>Input New Ticket 7 ID: #94 T_IDEN_ERROR TILERROR_013 Incomplete data 106 Aktif 4<br>Euyalsckes Ciistory 8 10: #95 T.IDEN_ERROR TILERROR_014 IP Blocked 107 Axtif @<br>. a nan + INEN ERROR TI FRRAR ANI Riceannect 20n une om<br>4 E-TICKETING Dahana<3 Muhi. aid aoeRe Ok a vii 3<br>@ Dashboard M anajemen. Identifikasi: eyTiket & 07/01/2026 — @ 07/31/2026 Cari5 Data © Refresh Data<br>Menu untuk memantau, mencari data, dan menindaklanjuti tiket yang belum teridentikasi secara jelas.<br>Manajemen User > Eves) Search<br>Master Data ><br>NO ; INFORMASI TIKET PELAPOR & UNIT KERJA SERVICE DESK STATUS DETAIL KENDALA AKSI<br>Matrix Prioritas > 1 a594 noes" Herman Resolved tolong whatsapp keluar terus di browser °<br>Manajemen: Tiket > 2 #6586 Ferry Hidayatic Herman Resolved laptop sering mati/ restart tiba tiba ®<br>Identifikasi Masalah 5 #6584 Muhamad Reza Okaviana Muhamad Reza ree aii B<br>© 2026-07-04 Sistem Informasi Okaviana 7<br>Manajemen Problem 4 aaa Renata Ramadhani Ono permohonan install Nitro @<br>© 2026-07-02 Humas<br>Knowledge Base 5 aan#6572 oei Herman anal rricrosoft office tidak bisa buka @<br>i}Ae t NewotheTicket 6 ©#65522026-06-29 MetreKorporasi Herman Resolved tidak bisa print dan scan mesin foto copy @<br>MyTicket History 7 ©#65462026-06-29 peiHCi Herman tidak bisa buka excel °<br>< =<br><!-- End of picture text -->



<!-- Start of picture text -->
4a E-TICKETING Dahana<i Muhiian id Re Ok:ake 3<br>@ Dashboard M anajemeni. Knowledge9 Base © Refresh Data Tambah Knowledge<br>Manajemen User ><br>eA Search<br>Master Data NO ; ID KNOWLEDGE NAMA KNOWLEDGE KATEGORI TINDAKAN<br>Matrix Prioritas > 1 #12 Cara Login Sophos © Software eva<br>Manajemen Tiket 2 #5 Install Aplikasi E-Ticketing © Software e°e¢a<br>3 #9 Penggunaan Aplikasi Contact Remender © Software ego<br>Identifikasi Masalah<br>4 #10 Penggunakan Aplikasi Contact Remender (mobile) © Software @® ge o<br>Manajemen Problem<br>5 #7 Penggunakan Aplikasi E-Ticketing © Software eee<br>Knowledge Base 6 #8 Penggunakan Aplikasi SIP(Sistem Informasi Persediaan) © Software “ea<br>Input New Ticket 7 #6 Update Aplikasi E-Ticketing © Software o°e¢o<br>My Ticket History 8 #11 Mengatasi Kendala Printer/Fotokopi © Printer ©ea<br>< 9 #3 Cara melihat no IP Komputer C3 Jaringan oe a Zz<br><3 Muhamad Reza Okaviana<br>@ Dashboard Input Tiket7<br>Laporkan insiden gangguan atau ajukan permintaan layanan Tl.<br>ianaremeni  User > @ _ Petunjuk Pengisian:<br>Silahkan pilih opsi jawaban di bawah ini yang paling menggambarkan kondisi riil terkait kendala atau kebutuhan TI yang Anda alami saat ini.<br>Master Data ><br>Matrix Prioritas ><br>Matriks Prioritas 1. Sejauh mana kebutuhan/gangguan TI mempengaruhi kelancaran proses bisnis?<br>Manajemen Tiket KombinasiHelpdesk TIjawabandalam menganalisaAnda menentukanpermasalahan.tingkat kecepatan tim Path ting eeedraenst Lvranan e<br>2. Sejauh mana cakupan pengguna yang terdampak oleh kendala/layanan TI tersebut?<br>Identifikasi Masalah<br>Pilih cakupan dampak kendala. v<br>Manajemen Problem<br>3. Jenis solusi atau kategori tiket yang Anda harapkan:<br>Pilih jenis kategori tiket v<br>Knowledge Base<br>Input New Ticket<br>My Ticket History Kronologir Kendala Detail Informasi/ Isi Tiket<br>Tuliskan penjelasan detail Langkah-langkah terjadinya error<br>% beserta tangkapan layar pendukung. Tuliskan kronologi error, pesan galat yang muncul, atau detail komponen yang diminta m=<br><!-- End of picture text -->



<!-- Start of picture text -->
a E-TICKETING Dahana—o—pat Muhijuhamad‘ADMidSistemReReza OkaviiInformasiOkaviana Eea<br>@ Dashboard . .<br>MenuHistory Tiketuntuk metihat riwayat tiket, status penanganan, dan detail pelacakan tiket. 07/01/2026 ® 07/31/2026 fcoridatDat a  | © Refresh Data<br>Manajemen User > Excel Searcha<br>Master Data ><br>INFORMASI<br>NO + TIKET PELAPOR & UNIT KATEGORI STATUS DETAIL REMARK AKSI<br>Matrix Prioritas<br>1 ©poe 963 OkavianaMuhamad Reza Assign XXVCX<br>Manajemen Tiket Sistem Informa:<br>2 poe Muhamad Reza Lain-lain<br>Identifikasi Masalah © 2026-06-31 OkavianaSistem ; Informa rapat)(Pendampingan Closed tes<br>peace ree a 3 ®per OkavianaMuhamad Reza Hardware Closed oke oke<br>Knowledge Base 4 ‘Gio6443 OkavianaMuhamad Reza Software Closed adadsfczscfsfvsvds sds<br>Input New Ticket<br>Pave Muhamad Reza<br>My Ticket History 5 © 2026-06-14 Okavianaieee Jaringan Closed oke oke<br>é 6 —ee Ee OkavianaMuhamad Reza Jaringan Closed oke oke | |<br><!-- End of picture text -->

### 6.3. Input Validation & Pencegahan SQL Injection 

Memastikan integritas data yang masuk dan mencegah manipulasi kueri database. Mekanismenya antara lain: 

- a. **_Input Validation_** : Memanfaatkan pustaka komprehensif CodeIgniter\Validation\Validation. Semua data masuk wajib melalui aturan (rules) ketat seperti required, alpha_numeric_space, max_length, dll. 

- b. **_SQL Injection Prevention_** : Larangan keras menggunakan kueri mentah ( _raw query string_ ). Semua interaksi database wajib menggunakan Query Builder atau CodeIgniter\Model. Fitur ini secara otomatis mengimplementasikan _Prepared Statements_ dan _Parameter Binding_ menggunakan PDO. 

### 6.4. Pencegahan XSS Injection 

- Mencegah peretas menyuntikkan skrip berbahaya (HTML/JavaScript) ke dalam aplikasi yang dapat dieksekusi oleh peramban pengguna lain. Mekanismenya antara lain: 

- a. **_Output Escaping_** : Menggunakan fungsi global bawaan esc() pada setiap data dinamis yang direndering di dalam _View_ . 

- b. **_Global XSS Filter_** : Mengaktifkan pustaka escaper atau memanfaatkan pustaka pihak ketiga pada data input (jika diperlukan pembersihan tag HTML tertentu menggunakan HTMLPurifier). Contoh Context Escaping: esc($pilihan, 'html'), esc($pilihan, 'js'), atau esc($pilihan, 'attr'). 

### 6.5. Implementasi HTTPS 

Enkripsi _end-to-end_ jalur komunikasi data antara peramban pengguna dan peladen untuk mencegah _Eavesdropping_ dan _Man-in-the-Middle_ (MitM) _attacks_ . Mekanismenya antara lain: 

- a. Memaksa pengalihan semua lalu lintas HTTP ke HTTPS. 

- b. Mengatur $baseURL wajib menggunakan skema https://. 

- c. Mengaktifkan _Force HTTPS_ di tingkat aplikasi atau peladen (Nginx/.htaccess). 

### 6.6. Pencegahan Session Hijacking 

Melindungi token sesi pengguna agar tidak dicuri, diprediksi, atau digunakan oleh pihak tidak berwenang. Mekanismenya antara lain: 

- a. **_Session Regeneration_** : Aplikasi secara otomatis memperbarui ID Sesi secara berkala ( _rolling session ID)_ dan secara instan sesaat setelah proses login sukses dilakukan _($session->regenerate())._ Hal ini mematahkan skenario _Session Fixation_ . 

- b. **_Pencegahan Session Hijacking_** : Sistem mencocokkan sidik jari ( _fingerprint_ ) pengguna yang mencakup elemen _User-Agent_ (tipe peramban) dan rentang IP Address. Jika terjadi perubahan drastis di tengah jalan, sesi langsung dihancurkan ( _destroy_ ). 

### 6.7. Pencegahan Cookies Theft 

Memastikan kuki ( _cookie_ ) yang menyimpan ID Sesi tidak dapat diakses oleh skrip berbahaya atau dicuri melalui jaringan internet terbuka. Adapun Konfigurasi CI4 (app/Config/Cookie.php & app/Config/Session.php) yang disarankan antara lain: 

- a. _cookieHttpOnly_ = true: Melarang _script_ sisi klien (seperti JavaScript/XSS) untuk membaca kuki sesi. 

- b. _cookieSecure_ = true: Menjamin _cookies_ hanya dikirimkan melalui jalur terenkripsi HTTPS. 

- c. _cookieSameSite_ = 'Lax' atau 'Strict': Melindungi aplikasi dari serangan _Cross-Site Request Forgery (CSRF)_ dan membatasi pengiriman cookies dari situs eksternal. 

