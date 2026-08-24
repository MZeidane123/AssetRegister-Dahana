import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for margin_name, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{margin_name}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def set_table_borders(table, color="CCCCCC", sz="4", val="single"):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>\n'
        f'  <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
        f'  <w:left w:val="none"/>\n'
        f'  <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
        f'  <w:right w:val="none"/>\n'
        f'  <w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
        f'  <w:insideV w:val="none"/>\n'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

def build_docx():
    doc = docx.Document()
    
    # Page setup - Margins 1 inch
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        
    # Styles
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Calibri'
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = RGBColor(0x33, 0x33, 0x33)

    # Document Header / Cover Banner
    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_before = Pt(0)
    p_title.paragraph_format.space_after = Pt(4)
    run_title = p_title.add_run("Business Requirements Document (BRD)")
    run_title.font.name = 'Calibri'
    run_title.font.size = Pt(24)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(0x00, 0x33, 0x66)

    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_after = Pt(18)
    run_sub = p_sub.add_run("Assettrack — Sistem Informasi Manajemen Aset IT\nPT DAHANA — 2026")
    run_sub.font.name = 'Calibri'
    run_sub.font.size = Pt(14)
    run_sub.font.bold = True
    run_sub.font.color.rgb = RGBColor(0x55, 0x55, 0x55)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # Lembar Persetujuan Heading
    h_persetujuan = doc.add_heading("Lembar Persetujuan", level=1)
    h_persetujuan.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)
    
    p_info = doc.add_paragraph()
    p_info.add_run("BUSINESS REQUIREMENTS DOCUMENT (BRD)\n").bold = True
    p_info.add_run("Assettrack (Sistem Informasi Manajemen Aset IT)\nPT DAHANA\n")
    p_info.add_run("Release: 28 Juli 2026\nSubang, 28 Juli 2026")

    # Persetujuan Table
    t_approval = doc.add_table(rows=2, cols=3)
    t_approval.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_approval, color="B0C4DE", sz="6")

    headers = ["Disusun", "Disetujui", "Mengetahui"]
    for i, h_text in enumerate(headers):
        cell = t_approval.cell(0, i)
        cell.paragraphs[0].text = h_text
        cell.paragraphs[0].runs[0].font.bold = True
        cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_cell_background(cell, "F0F4F8")
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)

    signers = [
        "Muhamad Reza Okaviana\nStaff Pengembangan Aplikasi & Tata Kelola",
        "Novian Tiandini\nManajer Pengembangan Aplikasi & Tata Kelola",
        "Moch. Surya Nugraha\nGM PPSTI"
    ]
    for i, s_text in enumerate(signers):
        cell = t_approval.cell(1, i)
        cell.paragraphs[0].text = f"\n\n\n{s_text}"
        cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_cell_margins(cell, top=200, bottom=150, left=150, right=150)

    doc.add_page_break()

    # Daftar Isi Heading
    h_toc = doc.add_heading("Daftar Isi", level=1)
    h_toc.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)

    toc_items = [
        "Lembar Persetujuan ............................................................................................................ 2",
        "Daftar Isi ............................................................................................................................ 3",
        "1. Pendahuluan .................................................................................................................. 4",
        "2. Ruang Lingkup ............................................................................................................... 4",
        "    2.1 Pertimbangan ......................................................................................................... 4",
        "    2.2 Tujuan Aplikasi ......................................................................................................... 4",
        "    2.3 Kebutuhan Fungsional ............................................................................................... 5",
        "    2.4 Kebutuhan Non-Fungsional ....................................................................................... 5",
        "3. Perancangan .................................................................................................................. 5",
        "    3.1 Authorization ............................................................................................................ 5",
        "    3.2 User Role & Role Akses Menu ................................................................................... 5",
        "    3.3 Use Case Diagram .................................................................................................... 8",
        "    3.4 Misuse Case .............................................................................................................. 9",
        "4. Proses Bisnis .................................................................................................................... 9",
        "    4.1 Master Data (+ Flowchart Master Data) .................................................................... 9",
        "    4.2 Transaksi Data (+ Flowchart Registrasi, Maintenance, Disposal) ................................. 10",
        "    4.3 Dashboard .............................................................................................................. 10",
        "    4.4 Report ..................................................................................................................... 11",
        "5. Integrasi ............................................................................................................................ 11",
        "6. Batasan Sistem ............................................................................................................... 11",
        "    6.1 Batasan Fungsional ................................................................................................... 11",
        "    6.2 Batasan Pengguna .................................................................................................... 11",
        "    6.3 Batasan Aplikasi ....................................................................................................... 11"
    ]
    for item in toc_items:
        p = doc.add_paragraph(item)
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)

    doc.add_page_break()

    # BAB 1. Pendahuluan
    h1 = doc.add_heading("1. Pendahuluan", level=1)
    h1.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)
    
    p1 = doc.add_paragraph(
        "Saat ini PT Dahana mengelola berbagai macam infrastruktur dan perangkat teknologi informasi (TI) "
        "yang mendukung proses bisnis operasional perusahaan. Aset TI ini mencakup 4 kelompok utama, yaitu "
        "Aset Fisik (Server, Router, Switch, Display), Notebook/Laptop kerja, Lisensi Perangkat Lunak, serta "
        "Sistem Aplikasi & Software Internal. Sebelumnya, pencatatan dan pengelolaan aset IT dilakukan secara "
        "parsial melalui spreadsheet, yang berpotensi menimbulkan kendala dalam pelacakan lokasi fisik, masa berlaku "
        "lisensi, jadwal pemeliharaan, serta evaluasi risiko keamanan informasi."
    )
    p1.paragraph_format.space_after = Pt(6)
    p1.paragraph_format.line_spacing = 1.15

    p2 = doc.add_paragraph(
        "Berdasarkan best practice yang direkomendasikan oleh framework COBIT 2019 (domain BAI09 Manage Assets & DSS01 Manage Operations), "
        "standar ISO 27001 (pengendalian keamanan aset & CIA Triad), serta pedoman keamanan aplikasi OWASP Top 10, "
        "pengembangan aplikasi Assettrack (SIM Aset IT) dilakukan secara terstruktur untuk memastikan seluruh aset TI "
        "terinventarisasi, aman, terukur, dan terkendali secara berkelanjutan."
    )
    p2.paragraph_format.space_after = Pt(6)
    p2.paragraph_format.line_spacing = 1.15

    p3 = doc.add_paragraph(
        "Dengan hadirnya aplikasi Assettrack, pengelolaan siklus hidup aset (Asset Lifecycle Management) mulai dari "
        "perolehan, pencatatan skor risiko kerahasiaan/integritas/ketersediaan (CIA Triad), pemeliharaan berkala "
        "(preventive & corrective maintenance), hingga penghapusan aset (disposal) dapat berjalan secara otomatis, "
        "transparan, dan memenuhi kaidah tata kelola TI perusahaan."
    )
    p3.paragraph_format.space_after = Pt(12)
    p3.paragraph_format.line_spacing = 1.15

    # BAB 2. Ruang Lingkup
    h2 = doc.add_heading("2. Ruang Lingkup", level=1)
    h2.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)
    
    doc.add_paragraph(
        "Business Requirements Document (BRD) ini menggambarkan kebutuhan bisnis dan proses tata kelola inventarisasi aset IT "
        "pada PT Dahana. Dokumen ini bertujuan untuk menentukan scoping pekerjaan pengembangan aplikasi Assettrack."
    )

    # 2.1 Pertimbangan
    h2_1 = doc.add_heading("2.1 Pertimbangan", level=2)
    h2_1.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    
    p_pert = doc.add_paragraph("Penyusunan Business Requirements Document (BRD) dilakukan berdasarkan pertimbangan:\n")
    p_pert.add_run("1. Pengelolaan infrastruktur dan aset TI sesuai framework COBIT 2019.\n")
    p_pert.add_run("2. Pengendalian Keamanan Informasi dan Evaluasi Risiko Aset berbasis ISO 27001 (Matriks Skor CIA Triad: Confidentiality, Integrity, Availability).\n")
    p_pert.add_run("3. Praktik keamanan pengembangan aplikasi web berbasis OWASP.")

    # 2.2 Tujuan Aplikasi
    h2_2 = doc.add_heading("2.2 Tujuan Aplikasi", level=2)
    h2_2.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    
    p_tujuan = doc.add_paragraph()
    p_tujuan.add_run("1. Memfasilitasi unit kerja TI dalam melakukan pencatatan dan kategorisasi seluruh aset IT secara terpusat (Single Source of Truth).\n")
    p_tujuan.add_run("2. Menyediakan mekanisme otomatisasi penilaian tingkat risiko (Risk Level: Low, Medium, High) untuk tiap aset TI.\n")
    p_tujuan.add_run("3. Mengatur jadwal dan riwayat pemeliharaan (Maintenance Schedule & Logs) guna mencegah downtime infrastruktur.\n")
    p_tujuan.add_run("4. Memantau kuota dan tanggal kadaluarsa lisensi software (Seat Capacity & Expired Reminder) guna menghindari penalti hukum maupun risiko pemborosan biaya.\n")
    p_tujuan.add_run("5. Menyediakan dokumen checklist penghapusan aset (Asset Disposal) dan rekam jejak aktivitas (Audit Log) yang akuntabel.")

    # 2.3 Kebutuhan Fungsional
    h2_3 = doc.add_heading("2.3 Kebutuhan Fungsional", level=2)
    h2_3.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    p_kf = doc.add_paragraph()
    p_kf.add_run("• Pencatatan 4 Kategori Aset: Pengelolaan Aset Fisik, Notebook, Lisensi Software, dan Aplikasi Internal.\n")
    p_kf.add_run("• Kalkulasi Risiko CIA Triad: Perhitungan otomatis Risk Level dari skor C, I, A (skala 1-3).\n")
    p_kf.add_run("• Penjadwalan & Log Pemeliharaan: Pencatatan pemeliharaan rutin dan perbaikan teknis.\n")
    p_kf.add_run("• Checklist Disposal Aset: Verifikasi kelayakan penghapusan dan pengubahan status aset ke Disposed.\n")
    p_kf.add_run("• Manajemen Foto Aset: Pengunggahan foto spesifikasi tipe perangkat dan unit fisik berbasis MinIO Object Storage.\n")
    p_kf.add_run("• Bulk Import & Export Excel: Impor masal data aset dan ekspor laporan terfilter format .xlsx.\n")
    p_kf.add_run("• Pusat Notifikasi & Audit Log: Notifikasi lisensi/maintenance dan pelacakan audit trail Spatie.")

    # 2.4 Kebutuhan Non-Fungsional
    h2_4 = doc.add_heading("2.4 Kebutuhan Non-Fungsional", level=2)
    h2_4.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    p_knf = doc.add_paragraph()
    p_knf.add_run("• Keamanan: Autentikasi berbasis token Laravel Sanctum, enkripsi kata sandi Bcrypt, serta proteksi Role Middleware.\n")
    p_knf.add_run("• Performa: Waktu respons API < 1 detik dengan teknik paginasi server-side dan caching TanStack React Query.\n")
    p_knf.add_run("• Infrastruktur: Containerization berbasis Docker, web server Nginx reverse proxy, dan MinIO object storage.")

    doc.add_page_break()

    # BAB 3. Perancangan
    h3 = doc.add_heading("3. Perancangan", level=1)
    h3.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)

    # 3.1 Authorization
    h3_1 = doc.add_heading("3.1 Authorization", level=2)
    h3_1.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "Otorisasi (Authorization) pada sistem Assettrack merupakan pemberian kewenangan kepada setiap pengguna untuk mengakses fitur "
        "dan data aset sesuai dengan peran (Role) dan fungsi kerjanya, sehingga akses terhadap informasi sensitif dapat dikendalikan secara aman dan terstruktur."
    )

    # 3.2 User Role & Role Akses Menu
    h3_2 = doc.add_heading("3.2 User Role & Role Akses Menu", level=2)
    h3_2.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)

    doc.add_paragraph("User Role").runs[0].font.bold = True
    
    t_roles = doc.add_table(rows=4, cols=3)
    t_roles.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_roles, color="B0C4DE", sz="4")

    r_headers = ["No", "Role", "Keterangan"]
    for i, text in enumerate(r_headers):
        cell = t_roles.cell(0, i)
        cell.paragraphs[0].text = text
        cell.paragraphs[0].runs[0].font.bold = True
        set_cell_background(cell, "F0F4F8")

    roles_data = [
        ("1", "Admin IT", "Administrator utama yang memiliki hak akses penuh (Full Access) terhadap seluruh pengelolaan operasional sistem, manajemen pengguna (User Management), pengaturan otorisasi role, konfigurasi master data, persetujuan hapus aset (Delete), hingga pemantauan Audit Log."),
        ("2", "Editor", "Pengguna (IT Staff / Operator) yang berperan dalam pengelolaan inventaris harian. Editor bertanggung jawab untuk mencatat aset baru, mengklasifikasi & menilai skor CIA Triad, mengelola jadwal/log pemeliharaan (maintenance), menginput checklist penghapusan aset (disposal), mengunggah foto aset, serta mengunduh laporan Excel."),
        ("3", "Viewer", "Pengguna akhir (Management / Auditor) yang memiliki hak akses terbatas hanya untuk membaca data (Read-Only). Viewer dapat memantau status aset, memantau Dashboard Analytics, serta melihat Audit Log tanpa dapat menambah, mengubah, atau menghapus data.")
    ]
    for row_idx, data in enumerate(roles_data, start=1):
        for col_idx, text in enumerate(data):
            cell = t_roles.cell(row_idx, col_idx)
            cell.paragraphs[0].text = text

    doc.add_paragraph().paragraph_format.space_after = Pt(6)
    doc.add_paragraph("Role Akses Menu").runs[0].font.bold = True

    t_menu = doc.add_table(rows=17, cols=4)
    t_menu.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_menu, color="B0C4DE", sz="4")

    m_headers = ["No", "Menu / Submenu", "Role", "Keterangan / Deskripsi Akses"]
    for i, text in enumerate(m_headers):
        cell = t_menu.cell(0, i)
        cell.paragraphs[0].text = text
        cell.paragraphs[0].runs[0].font.bold = True
        set_cell_background(cell, "F0F4F8")

    menu_data = [
        ("1", "Dashboard", "Admin IT, Editor, Viewer", "Menampilkan semua data agregat dashboard (Global, Physical, Notebook, License, dan Software Dashboard)."),
        ("2", "Asset Register", "Admin IT, Editor, Viewer", "Menampilkan data terpadu (Unified View) seluruh kategori aset beserta fitur pencarian dan pencetakan."),
        ("3", "Master Data Sub-Klasifikasi", "Admin IT", "Mengelola data master sub-klasifikasi aset (Tambah, Edit, Hapus)."),
        ("4", "Master Data Brand / Merk", "Admin IT", "Mengelola data master brand/merk perangkat (Tambah, Edit, Hapus)."),
        ("5", "Master Data Lokasi", "Admin IT", "Mengelola data master lokasi/gedung/ruangan penyimpanan aset (Tambah, Edit, Hapus)."),
        ("6", "Master Data Vendor", "Admin IT", "Mengelola data master vendor/supplier penyedia aset & lisensi (Tambah, Edit, Hapus)."),
        ("7", "Master Data User & Role", "Admin IT", "Mengelola data akun pengguna, pengaturan role, serta hak akses (authorization)."),
        ("8", "Data Aset Fisik (Physical)", "Admin IT, Editor, Viewer", "Admin IT & Editor: Menampilkan, menambah, dan mengedit. Admin IT: Menghapus data. Viewer: Read Only."),
        ("9", "Data Aset Notebook", "Admin IT, Editor, Viewer", "Admin IT & Editor: Menampilkan, menambah, mengedit spesifikasi & foto. Admin IT: Menghapus data. Viewer: Read Only."),
        ("10", "Data Aset Lisensi", "Admin IT, Editor, Viewer", "Admin IT & Editor: Menampilkan, menambah, mengedit & pantau seat usage. Admin IT: Menghapus data. Viewer: Read Only."),
        ("11", "Data Aset Software & Aplikasi", "Admin IT, Editor, Viewer", "Admin IT & Editor: Menampilkan, menambah, mengedit data aplikasi & nilai perolehan. Admin IT: Menghapus data. Viewer: Read Only."),
        ("12", "Manajemen Pemeliharaan", "Admin IT, Editor", "Mengelola jadwal pemeliharaan rutin (preventive) dan menginput log perbaikan teknis (corrective)."),
        ("13", "Checklist Disposal Aset", "Admin IT, Editor", "Mengisi checklist kelayakan dan memproses pengubahan status aset yang di-disposed/decommissioned."),
        ("14", "Audit Log", "Admin IT, Editor, Viewer", "Menampilkan semua data jejak aktivitas (activity log) perubahan data pengguna pada aplikasi."),
        ("15", "Pusat Notifikasi", "Admin IT, Editor, Viewer", "Menampilkan pemberitahuan in-app terkait jadwal maintenance dan batas kadaluarsa lisensi."),
        ("16", "Ekspor Laporan (Report)", "Admin IT, Editor", "Mengunduh file laporan aset terfilter dalam format Microsoft Excel (.xlsx).")
    ]
    for row_idx, data in enumerate(menu_data, start=1):
        for col_idx, text in enumerate(data):
            cell = t_menu.cell(row_idx, col_idx)
            cell.paragraphs[0].text = text

    # 3.3 Use Case
    h3_3 = doc.add_heading("3.3 Use Case Diagram", level=2)
    h3_3.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    
    doc.add_paragraph(
        "Use Case Diagram menggambarkan interaksi antara aktor (Admin IT, Editor, Viewer) dengan fungsionalitas sistem Assettrack. "
        "Diagram dirancang dengan perimeter line routing di mana garis asosiasi mengelilingi System Boundary Box untuk keterbacaan yang optimal."
    )

    doc.add_paragraph("[Catatan Implementasi: Diagram Use Case PlantUML & Mermaid telah disertakan pada dokumen BRD digital dan dapat di-render ke gambar PNG untuk lampiran cetak.]").runs[0].font.italic = True

    # 3.4 Misuse Case
    h3_4 = doc.add_heading("3.4 Misuse Case", level=2)
    h3_4.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)

    t_misuse = doc.add_table(rows=5, cols=4)
    t_misuse.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_misuse, color="B0C4DE", sz="4")

    mc_headers = ["Misuse Case ID", "Skenario Ancaman / Penyalahgunaan", "Dampak Keamanan", "Penanganan & Mitigasi pada Sistem"]
    for i, text in enumerate(mc_headers):
        cell = t_misuse.cell(0, i)
        cell.paragraphs[0].text = text
        cell.paragraphs[0].runs[0].font.bold = True
        set_cell_background(cell, "F0F4F8")

    misuse_data = [
        ("MC-01", "Akses tanpa otorisasi ke endpoint API penghapusan aset (Bypass Delete Endpoint).", "Kehilangan data aset kritikal secara tidak sah.", "Penerapan middleware backend role:Admin IT pada seluruh rute HTTP DELETE (Sanctum Token Guard)."),
        ("MC-02", "Pengunggahan file berbahaya (Malicious Script Upload) melalui fitur Foto Aset.", "Eksekusi kode secara terlarang pada server (Remote Code Execution).", "Validasi ekstensi mime-type gambar (JPG, PNG, WEBP), pembatasan ukuran file max 5MB, serta isolasi media di MinIO Object Storage."),
        ("MC-03", "Pembacaan / Manipulasi data saat transit melalui jaringan (Eavesdropping / Tampering).", "Kebocoran data kunci lisensi dan spesifikasi server perusahaan.", "Enkripsi wajib HTTPS/TLS pada seluruh lalu lintas data frontend dan backend API."),
        ("MC-04", "Pengubahan data aset tanpa jejak tanggung jawab (Unauthorized Data Mutation).", "Sanggahan atas kesalahan input (Repudiation).", "Integrasi pencatatan otomatis Spatie Activitylog pada modul Audit Log untuk merekam old values, new values, IP, dan User ID.")
    ]
    for row_idx, data in enumerate(misuse_data, start=1):
        for col_idx, text in enumerate(data):
            cell = t_misuse.cell(row_idx, col_idx)
            cell.paragraphs[0].text = text

    doc.add_page_break()

    # BAB 4. Proses Bisnis
    h4 = doc.add_heading("4. Proses Bisnis", level=1)
    h4.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)

    doc.add_paragraph(
        "Sesuai dengan struktur standar Template BRD FIKS PT Dahana, seluruh Flowchart (Diagram Alur Proses Bisnis) "
        "diletakkan secara spesifik pada BAB 4 ini."
    )

    # 4.1 Master Data
    h4_1 = doc.add_heading("4.1 Master Data", level=2)
    h4_1.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "Menu Master Data digunakan oleh Admin IT untuk mengelola data referensi dasar yang digunakan dalam pengisian aset TI "
        "(Sub-Klasifikasi, Brand/Merk, Lokasi, Vendor, User)."
    )

    # 4.2 Transaksi Data
    h4_2 = doc.add_heading("4.2 Transaksi Data", level=2)
    h4_2.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "Transaksi data pada aplikasi Assettrack mencakup proses registrasi aset, penilaian risiko CIA Triad, "
        "pemeliharaan berkala (Maintenance), dan penghapusan aset (Disposal Checklist)."
    )

    # 4.3 Dashboard
    h4_3 = doc.add_heading("4.3 Dashboard", level=2)
    h4_3.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "Fitur Dashboard pada aplikasi Assettrack menyajikan analisis visual dalam bentuk grafik real-time untuk memantau kondisi dan distribusi aset TI:\n"
        "• Global Dashboard: Menampilkan Total Grand Assets, Distribusi per Kategori, Ringkasan Risk Level CIA, Sisa Kuota Lisensi, dan Aktivitas Terkini.\n"
        "• Physical & Notebook Dashboard: Menampilkan grafik kondisi fisik, lokasi penyebaran, serta statistik pemeliharaan.\n"
        "• License & Software Dashboard: Menampilkan masa berlaku lisensi H-30/H-14, seat capacity & usage, serta total valuasi perolehan software."
    )

    # 4.4 Report
    h4_4 = doc.add_heading("4.4 Report", level=2)
    h4_4.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "Fitur Report memungkinkan pengguna (Admin IT & Editor) untuk mengunduh dokumen laporan aset dalam format Microsoft Excel (.xlsx) "
        "berdasarkan kriteria pencarian dan filter yang ditentukan."
    )

    # BAB 5. Integrasi
    h5 = doc.add_heading("5. Integrasi", level=1)
    h5.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)
    doc.add_paragraph(
        "Aplikasi Assettrack terintegrasi secara fungsional dengan subsistem pendukung sebagai berikut:\n"
        "1. MinIO Object Storage (S3 API Compatible): Storage terpusat untuk menyimpan berkas foto spesifikasi tipe perangkat notebook dan foto fisik item aset.\n"
        "2. Email Server PT Dahana / Notification Engine: Pengiriman notifikasi peringatan maintenance dan batas kadaluarsa lisensi.\n"
        "3. Laravel Sanctum Authentication & Spatie Permission: Integrasi otentikasi sesi dan pengujian peran pengguna (RBAC)."
    )

    # BAB 6. Batasan Sistem
    h6 = doc.add_heading("6. Batasan Sistem", level=1)
    h6.style.font.color.rgb = RGBColor(0x00, 0x33, 0x66)

    h6_1 = doc.add_heading("6.1 Batasan Fungsional", level=2)
    h6_1.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "Pengelolaan aset dilaksanakan mengikuti prosedur dan standar operasi TI di PT Dahana:\n"
        "• DHN-3.4-SIM-PR.001 Prosedur Insiden & Pemeliharaan TI.\n"
        "• DHN-3.4-SIM-PR.002 Prosedur Layanan & Lisensi TI.\n"
        "• DHN-3.4-SIM-PR.009 Prosedur Penghapusan Aset TI (Disposal)."
    )

    h6_2 = doc.add_heading("6.2 Batasan Pengguna", level=2)
    h6_2.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "• Pengguna aplikasi Assettrack merupakan karyawan terdaftar PT Dahana yang telah diberikan hak akses oleh Administrator IT.\n"
        "• Hak akses pengguna dibatasi secara ketat berdasarkan perannya (Admin IT, Editor, Viewer)."
    )

    h6_3 = doc.add_heading("6.3 Batasan Aplikasi", level=2)
    h6_3.style.font.color.rgb = RGBColor(0x00, 0x40, 0x80)
    doc.add_paragraph(
        "• Aplikasi berjalan pada platform web berbasis peramban modern (Chrome, Edge, Firefox, Safari) dan memerlukan koneksi jaringan intranet/internet PT Dahana.\n"
        "• Akses sistem wajib melalui mekanisme otentikasi token yang sah.\n"
        "• Sistem tidak bertanggung jawab atas kebocoran akun yang disebabkan oleh kelalaian kerahasiaan kata sandi pengguna."
    )

    output_path = "BRD_Assettrack_PT_Dahana.docx"
    doc.save(output_path)
    print(f"Successfully generated {output_path}")

if __name__ == "__main__":
    build_docx()
