<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Berita Acara Serah Terima Notebook</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.5;
            margin: 0;
            padding: 0;
        }
        .header-title {
            text-align: center;
            font-size: 16px;
            font-weight: bold;
            text-decoration: underline;
            margin-bottom: 20px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            margin-bottom: 20px;
        }
        th, td {
            border: 1px solid #000;
            padding: 8px;
            vertical-align: top;
        }
        th {
            background-color: #f2f2f2;
            text-align: center;
        }
        .terms {
            margin-top: 20px;
            font-size: 11px;
        }
        .terms h3 {
            font-size: 12px;
            margin-bottom: 5px;
        }
        .terms ol {
            padding-left: 20px;
            margin-top: 0;
        }
        .terms li {
            margin-bottom: 3px;
        }
        .signatures {
            width: 100%;
            margin-top: 40px;
            text-align: center;
        }
        .signatures td {
            border: none;
            width: 50%;
            padding-top: 60px;
        }
    </style>
</head>
<body>

    <div class="header-title">
        {{ !empty($is_return) && $is_return ? 'BERITA ACARA PENGEMBALIAN NOTEBOOK' : 'BERITA ACARA SERAH TERIMA NOTEBOOK' }}
    </div>

    <p>
        Pada hari ini, <strong>{{ \Carbon\Carbon::now()->translatedFormat('l') }}</strong> 
        tanggal <strong>{{ \Carbon\Carbon::now()->translatedFormat('d F Y') }}</strong> 
        telah {{ !empty($is_return) && $is_return ? 'dikembalikan' : 'diserah terimakan' }} Notebook dengan rincian sebagai berikut :
    </p>

    <table>
        <thead>
            <tr>
                <th width="5%">No</th>
                <th width="25%">Item</th>
                <th width="45%">Spesifikasi</th>
                <th width="12%">Jumlah</th>
                <th width="13%">Keterangan</th>
            </tr>
        </thead>
        <tbody>
            @php $itemIndex = 1; @endphp
            <tr>
                <td style="text-align:center; vertical-align: middle;">{{ $itemIndex++ }}</td>
                <td style="font-style: italic; vertical-align: top;">
                    {{ $notebook->device_type }}
                </td>
                <td style="padding: 0; vertical-align: top;">
                    <table style="width: 100%; border-collapse: collapse; margin: 0; border: none;">
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">{{ $notebook->device_type }}</td></tr>
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">{{ $notebook->processor ?: '&nbsp;' }}</td></tr>
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">{{ $notebook->ram ?: '&nbsp;' }}</td></tr>
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">Windows 11 Pro, English</td></tr>
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">{{ $notebook->storage ?: '&nbsp;' }}</td></tr>
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">{!! !empty($spec_display) ? e($spec_display) : '&nbsp;' !!}</td></tr>
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">{!! !empty($spec_battery) ? e($spec_battery) : '&nbsp;' !!}</td></tr>
                        <tr><td style="border: none; border-bottom: 1px solid #000; font-style: italic; padding: 4px 6px;">{!! !empty($spec_keyboard) ? e($spec_keyboard) : '&nbsp;' !!}</td></tr>
                        <tr><td style="border: none; font-style: italic; padding: 4px 6px;">{{ !empty($spec_warranty) ? $spec_warranty : 'ProSupport and Next Business Day Onsite Service for 36 Month(s)' }}</td></tr>
                    </table>
                </td>
                <td style="text-align:center; vertical-align: middle;">1 (Satu)<br>Unit</td>
                <td></td>
            </tr>
            <tr>
                <td style="text-align:center; vertical-align: middle;">{{ $itemIndex++ }}</td>
                <td style="vertical-align: middle;">Charger</td>
                <td style="font-style: italic; vertical-align: middle;">65W AC adapter, USB Type-C</td>
                <td style="text-align:center; vertical-align: middle;">1 (Satu)<br>Unit</td>
                <td></td>
            </tr>
            @if(!empty($include_tas))
            <tr>
                <td style="text-align:center; vertical-align: middle;">{{ $itemIndex++ }}</td>
                <td style="vertical-align: middle;">Tas</td>
                <td></td>
                <td style="text-align:center; vertical-align: middle;">1 (Satu)<br>Unit</td>
                <td></td>
            </tr>
            @endif
            @if(!empty($custom_items) && is_array($custom_items))
                @foreach($custom_items as $extra)
                <tr>
                    <td style="text-align:center; vertical-align: middle;">{{ $itemIndex++ }}</td>
                    <td style="vertical-align: middle;">{{ $extra['name'] ?? '' }}</td>
                    <td style="font-style: italic; vertical-align: middle;">{{ $extra['spec'] ?? '' }}</td>
                    <td style="text-align:center; vertical-align: middle;">{{ $extra['quantity'] ?? '1 (Satu) Unit' }}</td>
                    <td>{{ $extra['keterangan'] ?? '' }}</td>
                </tr>
                @endforeach
            @endif
        </tbody>
    </table>

    <div class="terms">
        <h3>Ketentuan Penggunaan Notebook:</h3>
        <ol>
            <li>Notebook hanya boleh digunakan untuk keperluan operasional perusahaan.</li>
            <li>Dilarang menggunakan notebook untuk aktivitas pribadi yang tidak produktif.</li>
            <li>Setiap pengguna notebook wajib menjaga keamanan data yang ada di notebook.</li>
            <li>Tidak diperbolehkan memberikan akses notebook kepada pihak lain tanpa izin.</li>
            <li>Notebook wajib menggunakan <i>password, PIN, fingerprint,</i> atau kunci keamanan lainnya.</li>
            <li>Dilarang mengubah konfigurasi sistem notebook seperti pengaturan sistem dan antivirus.</li>
            <li>Dilarang menginstall aplikasi/ <i>software</i> ilegal, <i>crack</i>, atau aplikasi lain yang tidak resmi.</li>
            <li>Divisi Sistem Teknologi Informasi berhak untuk memantau penggunaan notebook sesuai dengan pedoman yang berlaku untuk memastikan kepatuhan terhadap regulasi.</li>
            <li>Wajib merawat dan menjaga kebersihan serta kondisi fisik notebook dengan baik.</li>
            <li>Dilarang membuka segel notebook selama berlaku masa sewa.</li>
            <li>Saat terjadi kerusakan, gangguan teknis, atau permintaan layanan seperti instalasi aplikasi, pengguna dapat menghubungi Divisi Teknologi Informasi melalui aplikasi E-Ticketing.</li>
            <li>Saat terjadi kehilangan notebook, pengguna wajib melaporkan kejadian tersebut kepada Divisi Sistem Teknologi Informasi untuk tindakan lebih lanjut.</li>
            <li>Apabila terjadi kehilangan atau kerusakan pada notebook yang disebabkan oleh kelalaian pengguna sehingga berakibat adanya biaya yang harus dikeluarkan, maka pengguna berkewajiban untuk menanggung biaya perbaikan/penggantian tersebut.</li>
            <li>Notebook yang disewa harus dikembalikan dalam kondisi baik dan lengkap pada saat masa kerja atau sewa notebook berakhir.</li>
            <li>Password default Notebook Subang = <strong>Sub4n6#</strong></li>
            <li>User Default Notebook Subang = user</li>
        </ol>
    </div>

    <p style="margin-top: 20px;">
        Demikian Berita Acara {{ !empty($is_return) && $is_return ? 'Pengembalian' : 'Serah Terima' }} Notebook ini dibuat untuk dipergunakan sebagaimana mestinya.
    </p>

    <table class="signatures">
        <tr>
            <td style="padding-top:0;"><strong>Diterima oleh,</strong></td>
            <td style="padding-top:0;"><strong>Diserahkan oleh,</strong></td>
        </tr>
        <tr>
            <td style="padding-top:80px; text-transform: uppercase;">
                <strong>{{ $receiver ?? ($notebook->user_name ?: '(.........................)') }}</strong>
            </td>
            <td style="padding-top:80px; text-transform: uppercase;">
                <strong>{{ $giver ?? 'Sistem Teknologi Informasi' }}</strong>
            </td>
        </tr>
    </table>

</body>
</html>
