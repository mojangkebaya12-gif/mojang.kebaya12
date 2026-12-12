/* =============================================================
   MOJANG.KEBAYA — ARTIKEL PANDUAN (folder panduan/)
   Isi artikel ada di sini; halaman HTML-nya dibuat oleh
   tools/buat-halaman.mjs. Harga, warna & ukuran diambil langsung dari
   assets/js/data.js, jadi artikel ikut benar saat harga berubah.

   Menambah artikel: salin satu blok { slug, judul, … } di bawah,
   ubah isinya, lalu jalankan  node tools/buat-halaman.mjs
   ============================================================= */

export function daftarArtikel({ ITEMS, SERIES, FAMILIES, esc }) {
  const rp = n => 'Rp' + (n * 1000).toLocaleString('id-ID');
  const prices = ITEMS.map(i => i.price);
  const min = Math.min(...prices), max = Math.max(...prices);
  const link = i => `<a href="../kebaya/${i.key}.html">${esc(i.name)}</a>`;
  const seriesKeys = Object.keys(SERIES);
  const fmtLD = ld => ld.replace(/ max (\d+)/, ' (maks. $1)');   // "LD 94 max 98" → "LD 94 (maks. 98)"

  // tabel harga: satu baris per kebaya, dikelompokkan per series
  const tabelHarga = `<div class="art-table" tabindex="0" role="region" aria-label="Daftar harga sewa kebaya">
      <table>
        <thead><tr><th scope="col">Kebaya</th><th scope="col">Harga / 3 hari</th><th scope="col">Ukuran</th></tr></thead>
        <tbody>
${seriesKeys.flatMap(s => ITEMS.filter(i => i.s === s)).map(i => `          <tr><td>${link(i)}</td><td>${i.priceTxt}</td><td>${esc(i.ld ? fmtLD(i.ld) : 'Tanya via WA')}</td></tr>`).join('\n')}
        </tbody>
      </table>
    </div>`;

  // warna per keluarga warna, dengan link ke filter katalog
  const perWarna = Object.entries(FAMILIES)
    .map(([k, [nama]]) => [k, nama, ITEMS.filter(i => i.fam === k)])
    .filter(([, , list]) => list.length);
  const daftarWarna = `<ul class="art-colors">
${perWarna.map(([k, nama, list]) => `      <li><a class="art-fam" href="../katalog.html?warna=${k}"><i style="background:${FAMILIES[k][1]}"></i>${esc(nama)}</a> — ${list.map(link).join(', ')}</li>`).join('\n')}
    </ul>`;

  const pkg = ITEMS[0].pkg.filter(p => !/^Free /.test(p));
  const ldSeries = seriesKeys.filter(s => SERIES[s].ld).map(s => `${SERIES[s].name}: ${fmtLD(SERIES[s].ld)}`);


  /* ── Ilustrasi cara mengukur (SVG): perempuan berhijab, meteran marun di titik ukur ──
     depan = garis utuh, belakang badan = garis putus-putus. */
  const W = '#5A1426', HIJAU = '#1E7A4C';
  const sosok = (meteran, lengan = '') => `<svg viewBox="0 0 200 270" aria-hidden="true">
        <g stroke="#1C1C1C" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
          <path d="M70 80 Q100 70 130 80 L140 92 Q143 130 135 150 Q129 168 125 182 Q139 212 143 262 L57 262 Q61 212 75 182 Q71 168 65 150 Q57 130 60 92 Z" fill="#F4F3F1"/>
          <path d="M76 46 Q76 14 100 14 Q124 14 124 46 L132 76 Q100 88 68 76 Z" fill="#D9C8BE"/>
          <ellipse cx="100" cy="44" rx="13" ry="16" fill="#EFE0D5"/>
        </g>
        ${meteran}
        <g stroke="#1C1C1C" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" fill="#F4F3F1">
          <path d="M62 86 Q48 128 42 186 L53 188 Q58 140 67 112 Z"/>
          <path d="M138 86 Q152 128 158 186 L147 188 Q142 140 133 112 Z"/>
          <circle cx="47" cy="193" r="6" fill="#EFE0D5"/><circle cx="153" cy="193" r="6" fill="#EFE0D5"/>
        </g>
        ${lengan}
      </svg>`;
  const pita = (y, rx, warna = W, miring = 0) => `<g fill="none" stroke="${warna}" stroke-linecap="round">
          <path d="M${100 - rx} ${y - miring} Q100 ${y - 9 + miring / 2} ${100 + rx} ${y - miring}" stroke-width="2" stroke-dasharray="4 4"/>
          <path d="M${100 - rx} ${y - miring} Q100 ${y + 10 + miring} ${100 + rx} ${y - miring}" stroke-width="4"/>
        </g>`;
  const ILUS = {
    dada: sosok(pita(120, 42)),
    pinggang: sosok(pita(166, 31)),
    pinggul: sosok(pita(214, 36)),
    lengan: sosok('', `<g fill="none" stroke="${W}" stroke-linecap="round"><path d="M50 124 Q57 129 65 125" stroke-width="4"/><path d="M50 124 Q57 119 65 125" stroke-width="2" stroke-dasharray="3 3"/></g>`),
    panjang: sosok('', `<g fill="none" stroke="${W}" stroke-width="2.5" stroke-linecap="round"><path d="M56 80 L35 188"/><path d="M50 78 L62 82 M29 186 L41 190"/></g>`),
    benar: sosok(pita(120, 42, HIJAU)),
    salah: sosok(pita(128, 42, W, 22)),
  };
  const ilus = (k, teks) => `<figure class="art-ilus">${ILUS[k]}<figcaption>${teks}</figcaption></figure>`;
  const banding = (kiri, kanan) => `<div class="art-banding">
      <figure class="art-ilus ok">${kiri[0]}<figcaption><b>✓ Benar</b> ${kiri[1]}</figcaption></figure>
      <figure class="art-ilus no">${kanan[0]}<figcaption><b>✕ Salah</b> ${kanan[1]}</figcaption></figure>
    </div>`;
  const jari = (pas) => `<svg viewBox="0 0 200 150" aria-hidden="true">
        <rect x="10" y="20" width="180" height="110" rx="10" fill="#F4F3F1" stroke="#1C1C1C" stroke-width="1.2"/>
        <path d="M10 ${pas ? 66 : 70} Q100 ${pas ? 66 : 84} 190 ${pas ? 66 : 70}" fill="none" stroke="${pas ? HIJAU : W}" stroke-width="12" stroke-linecap="butt"/>
        ${pas ? '<rect x="88" y="40" width="22" height="62" rx="11" fill="#EFE0D5" stroke="#1C1C1C" stroke-width="1.2"/><path d="M10 66 H86 M112 66 H190" stroke="' + HIJAU + '" stroke-width="12"/>' : '<path d="M60 58 Q66 70 60 82 M140 58 Q134 70 140 82" fill="none" stroke="#1C1C1C" stroke-width="1.2"/>'}
      </svg>`;

  return [
    {
      slug: 'sewa-kebaya-wisuda-sukabumi',
      judul: 'Sewa Kebaya Wisuda di Sukabumi: Harga, Isi Paket & Cara Booking',
      ringkas: `Daftar harga sewa kebaya wisuda di Sukabumi (${rp(min)}–${rp(max)} untuk 3 hari), isi paket, ukuran, cara booking dan pengiriman ke seluruh Pulau Jawa.`,
      foto: 'image/editorial/manekin-geulis-creamy-nude-2.jpg',
      fotoAlt: 'Kebaya Geulis Creamy Nude pada manekin',
      isi: `
    <p class="art-lead">Wisuda cukup sekali, jadi wajar kalau ingin tampil maksimal tanpa harus membeli kebaya baru. Di Mojang.Kebaya, kamu bisa menyewa kebaya full payet lengkap dengan rok songket, hijab dan veil, mulai ${rp(min)} untuk 3 hari. Berikut panduan lengkapnya.</p>

    <h2>Berapa harga sewa kebaya wisuda?</h2>
    <p>Saat ini tersedia ${ITEMS.length} pilihan kebaya dari ${seriesKeys.length} series. Harga sudah termasuk satu paket lengkap untuk masa sewa 3 hari, plus laundry dan resize gratis.</p>
    ${tabelHarga}
    <p class="art-note">Klik nama kebaya untuk melihat foto lengkap dan tanggal yang masih kosong.</p>

    <h2>Apa saja isi paketnya?</h2>
    <p>Setiap kebaya disewakan dalam satu paket, jadi kamu tidak perlu mencari rok atau hijab sendiri:</p>
    <ul>
${pkg.map(p => `      <li>${esc(p)}</li>`).join('\n')}
    </ul>
    <p>Kebaya sudah dicuci sebelum dipakai, dan kamu tidak perlu mencucinya setelah acara.</p>

    <h2>Ukuran & resize gratis</h2>
    <p>Ukuran kebaya mengacu pada lingkar dada (LD) — ${ldSeries.join('; ')}. Untuk series lain, tanyakan ukurannya lewat WhatsApp. Kalau ukurannya perlu disesuaikan, resize gratis; konfirmasikan paling lambat 3 hari sebelum tanggal sewa.</p>
    <p>Fitting sangat disarankan: datang langsung ke Sukabumi dengan janji temu (by appointment), atau fitting jarak jauh dengan mengirim foto dan ukuran LD lewat WhatsApp.</p>

    <h2>Cara booking</h2>
    <ol class="art-steps">
      <li><strong>Pilih kebaya & cek tanggal.</strong> Di halaman tiap kebaya ada kalender yang menunjukkan tanggal yang sudah dipesan.</li>
      <li><strong>Hubungi kami lewat WhatsApp</strong> dengan nama kebaya, tanggal acara, dan apakah akan diambil atau dikirim.</li>
      <li><strong>Bayar DP Rp100.000.</strong> Booking terkonfirmasi setelah DP diterima. DP ini menjadi deposit (jaminan) dan dikembalikan setelah kebaya kembali. Rekening resmi tercantum di <a href="../index.html#syarat">syarat & ketentuan</a> — kami tidak pernah meminta transfer ke rekening lain.</li>
      <li><strong>Pelunasan paling lambat H-3</strong> sebelum acara: harga sewa dibayar penuh, dengan menyertakan foto KTP asli.</li>
      <li><strong>Ambil H-1 di Sukabumi</strong> atau kebaya dikirim dan tiba H-1. Pakai di hari H, lalu kembalikan H+1 (Sukabumi maks. 16.00 WIB, luar kota maks. 12.00 WIB).</li>
    </ol>

    <h2>Sewa dari luar Sukabumi</h2>
    <p>Kami mengirim ke Banten, DKI Jakarta, Jawa Barat, Jawa Tengah, DI Yogyakarta dan Jawa Timur. Kebaya tiba sehari sebelum acara; ongkos kirim ditanggung penyewa. Fitting dilakukan jarak jauh lewat foto dan ukuran LD, paling lambat H-3. Caranya ada di <a href="fitting-kebaya-online.html">panduan fitting kebaya online</a>.</p>

    <h2>Tips supaya tidak kehabisan</h2>
    <ul>
      <li>Booking begitu jadwal wisuda keluar — tanggal wisuda satu kampus biasanya sama, jadi kebaya favorit cepat terisi.</li>
      <li>Ukur lingkar dada sebelum memilih (lihat <a href="cara-mengukur-badan-sewa-kebaya.html">cara mengukur badan sendiri</a>), lalu bandingkan dengan ukuran LD tiap series.</li>
      <li>Lihat semua foto di halaman tiap kebaya untuk melihat detail payet dan potongannya.</li>
      <li>Bingung memilih warna? Baca <a href="tips-memilih-warna-kebaya-wisuda.html">tips memilih warna kebaya wisuda</a>.</li>
    </ul>`,
    },
    {
      slug: 'tips-memilih-warna-kebaya-wisuda',
      judul: 'Tips Memilih Warna Kebaya Wisuda yang Cocok untuk Kulit, Toga & Foto',
      ringkas: 'Cara memilih warna kebaya wisuda: menyesuaikan warna kulit, toga dan selempang, suasana foto, serta acara setelah wisuda — lengkap dengan pilihan warna kebaya sewa di Sukabumi.',
      foto: 'image/editorial/manekin-geulis-burgundy.jpg',
      fotoAlt: 'Kebaya Geulis Burgundy pada manekin',
      isi: `
    <p class="art-lead">Warna kebaya menentukan kesan pertama di foto wisuda yang akan kamu simpan bertahun-tahun. Tidak ada aturan baku, tapi beberapa pertimbangan sederhana ini bisa membantu memilih warna yang paling pas.</p>

    <h2>1. Perhatikan toga dan selempang</h2>
    <p>Toga umumnya berwarna gelap, jadi hampir semua warna kebaya akan terlihat menonjol. Yang perlu diperhatikan justru warna selempang atau samir fakultas: pilih kebaya yang senada atau netral supaya tidak bertabrakan. Warna nude, cream dan abu-abu aman dipadukan dengan hampir semua warna samir.</p>

    <h2>2. Sesuaikan dengan warna kulit</h2>
    <p>Sebagai panduan umum:</p>
    <ul>
      <li><strong>Kulit dengan nada hangat</strong> (urat nadi terlihat kehijauan) biasanya cocok dengan warna hangat seperti nude, creamy, rose gold, butter yellow, maroon dan burgundy.</li>
      <li><strong>Kulit dengan nada dingin</strong> (urat nadi terlihat kebiruan) biasanya cocok dengan ice blue, abu-abu, navy, blush pink dan baby pink.</li>
      <li><strong>Nada netral</strong> umumnya cocok dengan hampir semua warna — tinggal pilih sesuai selera.</li>
    </ul>
    <p>Cara paling pasti tetap mencoba langsung: fitting di Sukabumi dengan janji temu, atau lihat semua foto di halaman tiap kebaya.</p>

    <h2>3. Pikirkan suasana foto</h2>
    <p>Warna lembut seperti pink, nude dan butter yellow memberi kesan ringan dan segar, terutama untuk foto di luar ruangan pada siang hari. Warna yang lebih dalam seperti navy, emerald, maroon dan burgundy memberi kesan elegan dan tetap tegas di dalam gedung atau di bawah lampu.</p>

    <h2>4. Satu kebaya untuk lebih dari satu acara</h2>
    <p>Masa sewa 3 hari bisa dimanfaatkan untuk acara lain di sekitar hari wisuda, misalnya makan bersama keluarga atau foto studio. Warna netral seperti creamy nude dan abu-abu paling mudah dipakai di berbagai suasana.</p>

    <h2>Pilihan warna di Mojang.Kebaya</h2>
    <p>Semua kebaya bisa disaring per warna di katalog. Klik nama warna untuk melihat semua pilihannya:</p>
    ${daftarWarna}
    <p>Sudah menemukan warna yang pas? Lihat juga <a href="sewa-kebaya-wisuda-sukabumi.html">harga, isi paket dan cara booking</a>.</p>`,
    },
    {
      slug: 'tips-memilih-kebaya-lamaran',
      judul: 'Tips Memilih Kebaya Lamaran: Warna, Serasi dengan Pasangan & Persiapan',
      ringkas: `Cara memilih kebaya lamaran yang anggun: warna lembut atau elegan, menyerasikan dengan pasangan dan dekorasi, ukuran, serta kapan sebaiknya booking. Sewa kebaya lamaran di Sukabumi mulai ${rp(min)}.`,
      foto: 'image/editorial/manekin-geulis-baby-pink-2.jpg',
      fotoAlt: 'Kebaya Geulis Baby Pink pada manekin',
      isi: `
    <p class="art-lead">Lamaran adalah momen pertama dua keluarga resmi bertemu, dan foto-fotonya akan dikenang lama. Kebaya yang tepat membuatmu tampil anggun tanpa terlihat berlebihan. Berikut beberapa hal yang bisa membantu memilih.</p>

    <h2>1. Warna lembut untuk kesan manis</h2>
    <p>Warna pastel paling sering dipilih untuk lamaran karena terlihat lembut, segar dan serasi dengan dekorasi bunga. Pilihan warna lembut di Mojang.Kebaya:</p>
    <ul>
${ITEMS.filter(i => ['pink', 'nude', 'kuning'].includes(i.fam) || /Ice Blue/.test(i.color)).map(i => `      <li>${link(i)} — ${i.priceTxt}</li>`).join('\n')}
    </ul>

    <h2>2. Warna dalam untuk kesan elegan</h2>
    <p>Kalau acaranya di malam hari, di dalam gedung, atau kamu ingin kesan yang lebih tegas, warna yang lebih dalam bisa jadi pilihan. Warna ini juga tetap terlihat jelas di bawah lampu:</p>
    <ul>
${ITEMS.filter(i => ['merah', 'hijau', 'netral'].includes(i.fam) || /Navy/.test(i.color)).map(i => `      <li>${link(i)} — ${i.priceTxt}</li>`).join('\n')}
    </ul>

    <h2>3. Serasikan dengan pasangan & keluarga</h2>
    <p>Supaya foto bersama terlihat rapi, sepakati satu warna utama dengan pasangan. Kemeja batik atau beskap pasangan tidak harus sama persis; cukup satu nada, misalnya kebaya nude dengan batik cokelat, atau kebaya ice blue dengan batik biru. Kalau keluarga memakai seragam, pilih kebaya yang senada tapi sedikit berbeda supaya kamu tetap menonjol sebagai calon pengantin.</p>

    <h2>4. Perhatikan dekorasi dan tempat acara</h2>
    <p>Lihat warna dekorasi atau latar foto sebelum memilih. Dekorasi bunga putih dan pink cocok dengan warna pastel; dekorasi kayu atau nuansa cokelat cocok dengan nude, rose gold atau mahogany. Hindari warna yang sama persis dengan latar, supaya kebaya tidak "tenggelam" di foto.</p>

    <h2>5. Paket sudah lengkap</h2>
    <p>Setiap kebaya disewakan dalam satu paket, jadi kamu tidak perlu mencari pelengkap sendiri:</p>
    <ul>
${pkg.map(p => `      <li>${esc(p)}</li>`).join('\n')}
    </ul>
    <p>Laundry dan resize gratis, dan kebaya tidak perlu dicuci setelah dipakai.</p>

    <h2>6. Siapkan ukuran sejak awal</h2>
    <p>Ukuran kebaya mengacu pada lingkar dada (LD) — ${ldSeries.join('; ')}. Untuk series lain, tanyakan ukurannya lewat WhatsApp. Resize gratis, konfirmasikan paling lambat 3 hari sebelum tanggal sewa. Kalau bisa, datang fitting ke Sukabumi; dari luar kota, kirim foto dan ukuran LD lewat WhatsApp (lihat <a href="fitting-kebaya-online.html">cara fitting kebaya online</a>).</p>

    <h2>7. Booking begitu tanggal lamaran disepakati</h2>
    <p>Tanggal lamaran biasanya sudah ditentukan jauh hari, jadi booking secepatnya supaya kebaya pilihanmu belum dipesan orang lain. Masa sewa 3 hari (ambil H-1, pakai hari H, kembali H+1) juga memberi waktu untuk mencoba kebaya di rumah sebelum acara.</p>
    <p>Cara booking, harga lengkap dan pengiriman ke luar kota ada di <a href="sewa-kebaya-wisuda-sukabumi.html">panduan harga & cara booking</a>. Kamu juga bisa melihat semua pilihan di <a href="../katalog.html">katalog</a>.</p>`,
    },
    {
      slug: 'fitting-kebaya-online',
      judul: 'Cara Fitting Kebaya Online dari Luar Kota: Ukur LD, Kirim Foto & Resize Gratis',
      ringkas: `Panduan fitting kebaya online lewat WhatsApp: cara mengukur lingkar dada (LD) sendiri, mencocokkan ukuran tiap kebaya, foto yang perlu dikirim, batas H-3, resize gratis dan pengiriman ke seluruh Pulau Jawa.`,
      foto: 'image/editorial/manekin-kinasih-ice-blue.jpg',
      fotoAlt: 'Kebaya Kinasih Ice Blue pada manekin',
      isi: `
    <p class="art-lead">Tinggal di luar Sukabumi tapi ingin menyewa kebaya di Mojang.Kebaya? Kamu tidak perlu datang untuk mencoba. Fitting bisa dilakukan online lewat WhatsApp: cukup ukur lingkar dada, kirim foto, dan kalau perlu kebaya kami sesuaikan dulu sebelum dikirim, gratis.</p>

    <h2>Kapan perlu fitting online?</h2>
    <p>Fitting online untuk penyewa dari luar Sukabumi, karena kebaya dikirim ke rumah dan baru tiba sehari sebelum acara. Lakukan fitting <strong>paling lambat H-3 sebelum acara</strong>, supaya masih ada waktu untuk resize sebelum kebaya dikirim. Kalau kamu di Sukabumi, kamu juga bisa datang fitting langsung dengan janji temu (by appointment).</p>

    <h2>Langkah 1: Ukur lingkar dada (LD) sendiri</h2>
    <p>Ukuran kebaya kami mengacu pada lingkar dada (LD). Siapkan meteran jahit, dan kalau bisa minta tolong orang lain supaya hasilnya lebih tepat. Panduan lengkap dengan gambar titik ukurnya ada di <a href="cara-mengukur-badan-sewa-kebaya.html">cara mengukur badan sendiri</a>.</p>
    ${ilus('dada', 'Meteran melingkar di bagian dada paling penuh, lurus sampai ke punggung.')}
    <ol class="art-steps">
      <li><strong>Pakai dalaman yang akan dipakai di hari acara</strong>, atau kaus tipis yang pas badan. Jangan mengukur di atas baju tebal.</li>
      <li><strong>Lingkarkan meteran di bagian dada yang paling penuh</strong>, melewati ketiak dan punggung.</li>
      <li><strong>Pastikan meteran lurus sejajar lantai</strong>, termasuk di bagian punggung. Cek di cermin.</li>
      <li><strong>Jangan terlalu kencang:</strong> meteran menempel di badan, tapi satu jari masih bisa masuk.</li>
      <li><strong>Berdiri tegak dan bernapas normal</strong>, lalu catat angkanya dalam cm. Ukur dua kali supaya yakin.</li>
    </ol>

    <h2>Langkah 2: Cocokkan dengan ukuran kebaya</h2>
    <p>Ukuran LD tiap series: ${ldSeries.join('; ')}. Untuk series lain, tanyakan ukurannya lewat WhatsApp. Ukuran tiap kebaya juga tercantum di tabel ini:</p>
    ${tabelHarga}
    <p class="art-note">Kalau lingkar dadamu di luar angka tersebut, atau ukurannya belum tercantum, tanyakan dulu lewat WhatsApp sebelum booking.</p>

    <h2>Langkah 3: Kirim ukuran & foto lewat WhatsApp</h2>
    <p>Kirim pesan ke WhatsApp Mojang.Kebaya berisi:</p>
    <ul>
      <li>Nama kebaya pilihan dan tanggal acara</li>
      <li>Ukuran lingkar dada (LD) dalam cm</li>
      <li>Foto badan berdiri tegak, tampak depan dan samping, memakai baju yang pas badan</li>
    </ul>
    <p>Dari ukuran dan foto itu kami cek apakah kebaya sudah pas atau perlu disesuaikan.</p>

    <h2>Langkah 4: Resize gratis</h2>
    <p>Kalau ukurannya perlu disesuaikan, resize <strong>gratis</strong>. Konfirmasikan paling lambat 3 hari sebelum tanggal sewa, supaya kebaya sudah pas saat tiba di rumahmu.</p>

    <h2>Langkah 5: Booking & pelunasan</h2>
    <ol class="art-steps">
      <li><strong>Cek tanggal & isi form booking.</strong> Pilih kebaya dan tanggal acara di <a href="../katalog.html">katalog</a> (kebaya yang masih kosong langsung ditandai), lalu isi <a href="../booking.html">form booking</a> dan pilih pengambilan <strong>Luar kota</strong>.</li>
      <li><strong>Bayar DP Rp100.000.</strong> Booking terkonfirmasi setelah DP diterima. DP ini menjadi deposit (jaminan) dan dikembalikan setelah kebaya kembali.</li>
      <li><strong>Pelunasan paling lambat H-3 sebelum acara:</strong> harga sewa dibayar penuh, dengan menyertakan foto KTP asli.</li>
    </ol>

    <h2>Langkah 6: Kebaya dikirim, dipakai, lalu dikembalikan</h2>
    <p>Kami mengirim ke Banten, DKI Jakarta, Jawa Barat, Jawa Tengah, DI Yogyakarta dan Jawa Timur. Ongkos kirim ditanggung penyewa.</p>
    <ul>
      <li><strong>H-1:</strong> kebaya tiba di rumahmu, lengkap satu paket. Langsung coba begitu tiba.</li>
      <li><strong>Hari H:</strong> pakai di acaramu.</li>
      <li><strong>H+1:</strong> kirim kembali paling lambat pukul 12.00 WIB. Kebaya tidak perlu dicuci.</li>
    </ul>

    <h2>Tips supaya ukurannya pas</h2>
    <ul>
      <li>Ukur ulang di hari yang berbeda kalau hasilnya ragu-ragu.</li>
      <li>Fitting jangan mepet: kirim ukuran begitu tanggal acara pasti, jangan menunggu H-3.</li>
      <li>Booking begitu jadwal acara keluar, karena kebaya favorit cepat terisi di musim wisuda.</li>
    </ul>
    <p>Harga lengkap dan isi paket ada di <a href="sewa-kebaya-wisuda-sukabumi.html">panduan harga & cara booking</a>.</p>`,
    },
    {
      slug: 'cara-mengukur-badan-sewa-kebaya',
      judul: 'Cara Mengukur Badan Sendiri untuk Sewa Kebaya: Lingkar Dada, Pinggang, Pinggul & Lengan',
      ringkas: `Cara mengukur lingkar dada (LD), pinggang, pinggul dan lengan sendiri di rumah dengan meteran jahit, kesalahan yang sering terjadi, dan cara mencocokkan dengan ukuran kebaya sewa.`,
      foto: 'image/editorial/manekin-kinasih-maroon.jpg',
      fotoAlt: 'Kebaya Kinasih Maroon pada manekin',
      isi: `
    <p class="art-lead">Kebaya full payet terlihat paling cantik kalau ukurannya pas di badan. Kabar baiknya, kamu bisa mengukur badan sendiri di rumah dalam lima menit. Berikut caranya, langkah demi langkah.</p>

    <h2>Yang perlu disiapkan</h2>
    <ul>
      <li><strong>Meteran jahit</strong> (meteran kain yang lentur), bukan meteran besi.</li>
      <li><strong>Cermin</strong>, untuk mengecek meteran tetap lurus di bagian punggung.</li>
      <li><strong>Teman atau keluarga</strong> yang membantu, supaya hasilnya lebih tepat.</li>
      <li>Pakai <strong>dalaman yang akan dipakai di hari acara</strong>, atau kaus tipis yang pas badan.</li>
    </ul>

    <figure class="art-diagram">
      <svg viewBox="0 0 320 360" role="img" aria-labelledby="ukurJudul">
        <title id="ukurJudul">Titik ukur badan: 1 lingkar dada, 2 lingkar pinggang, 3 lingkar pinggul, 4 lingkar lengan atas, 5 panjang lengan</title>
        <g fill="none" stroke="#1C1C1C" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
          <path d="M146 30 V52 Q120 60 96 74 Q84 86 88 118 L92 140 Q100 178 112 212 Q98 248 90 290 L98 330 H222 L230 290 Q222 248 208 212 Q220 178 228 140 L232 118 Q236 86 224 74 Q200 60 174 52 V30"/>
          <path d="M224 74 Q246 84 252 126 L268 300 L254 303 L238 142 Q236 130 232 118"/>
        </g>
        <g fill="none" stroke="#5A1426" stroke-width="1.6" stroke-dasharray="5 4">
          <ellipse cx="160" cy="145" rx="70" ry="9"/>
          <ellipse cx="160" cy="214" rx="49" ry="7"/>
          <ellipse cx="160" cy="292" rx="70" ry="9"/>
          <ellipse cx="245" cy="138" rx="13" ry="5" transform="rotate(-8 245 138)"/>
          <path d="M238 66 L284 300" stroke-dasharray="none"/>
          <path d="M232 70 L244 62 M278 304 L290 296" stroke-dasharray="none"/>
        </g>
        <g font-family="Hanken Grotesk, Arial, sans-serif" font-size="13" text-anchor="middle">
          <g fill="#5A1426"><circle cx="40" cy="145" r="12"/><circle cx="40" cy="214" r="12"/><circle cx="40" cy="292" r="12"/><circle cx="294" cy="138" r="12"/><circle cx="302" cy="214" r="12"/></g>
          <g stroke="#5A1426" stroke-width="1"><path d="M52 145 H88 M52 214 H109 M52 292 H88 M282 138 H260 M290 214 H272"/></g>
          <g fill="#fff"><text x="40" y="149.5">1</text><text x="40" y="218.5">2</text><text x="40" y="296.5">3</text><text x="294" y="142.5">4</text><text x="302" y="218.5">5</text></g>
        </g>
      </svg>
      <figcaption>1 Lingkar dada (LD) · 2 Lingkar pinggang · 3 Lingkar pinggul · 4 Lingkar lengan atas · 5 Panjang lengan</figcaption>
    </figure>

    <h2>1. Lingkar dada (LD): ukuran paling penting</h2>
    <p>Ukuran kebaya kami mengacu pada lingkar dada, jadi ukur bagian ini dengan teliti.</p>
    ${ilus('dada', 'Meteran melingkar di bagian dada paling penuh, lurus sampai ke punggung.')}
    <ol class="art-steps">
      <li><strong>Berdiri tegak</strong> dengan tangan di samping badan.</li>
      <li><strong>Lingkarkan meteran di bagian dada yang paling penuh</strong>, melewati ketiak dan punggung.</li>
      <li><strong>Pastikan meteran lurus sejajar lantai</strong>, jangan naik di punggung.</li>
      <li><strong>Jangan terlalu kencang:</strong> meteran menempel, tapi satu jari masih bisa masuk.</li>
      <li><strong>Bernapas normal</strong>, jangan menahan napas, lalu catat angkanya dalam cm.</li>
    </ol>

    <h2>2. Lingkar pinggang</h2>
    ${ilus('pinggang', 'Meteran di bagian pinggang paling kecil, sedikit di atas pusar.')}
    <p>Ukur bagian pinggang yang paling kecil, biasanya sedikit di atas pusar. Cara mudah menemukannya: tekuk badan sedikit ke samping, lipatan yang muncul adalah garis pinggangmu. Jangan mengempiskan perut.</p>

    <h2>3. Lingkar pinggul</h2>
    ${ilus('pinggul', 'Meteran di bagian pinggul dan bokong paling lebar, kaki rapat.')}
    <p>Berdiri dengan kaki rapat, lalu lingkarkan meteran di bagian pinggul dan bokong yang paling lebar. Cek di cermin dari samping supaya meteran tetap lurus.</p>

    <h2>4. Lingkar lengan atas</h2>
    ${ilus('lengan', 'Meteran di bagian lengan atas paling besar, lengan lemas.')}
    <p>Biarkan lengan lemas di samping badan, lalu ukur bagian lengan atas yang paling besar, biasanya di tengah antara bahu dan siku. Ukuran ini membantu kalau kamu ragu lengan kebaya terlalu ketat.</p>

    <h2>5. Panjang lengan</h2>
    ${ilus('panjang', 'Dari ujung bahu sampai pergelangan tangan.')}
    <p>Ukur dari ujung bahu, melewati siku yang sedikit ditekuk, sampai pergelangan tangan.</p>

    <h2>Kesalahan yang sering terjadi</h2>
    ${banding([ILUS.benar, 'meteran lurus sejajar lantai, depan dan belakang sama tinggi.'], [ILUS.salah, 'meteran turun di depan dan naik di samping/punggung, angkanya jadi lebih besar.'])}
    ${banding([jari(true), 'meteran menempel, satu jari masih bisa masuk.'], [jari(false), 'meteran terlalu kencang sampai menekan badan.'])}
    <ul>
      <li>Meteran <strong>miring</strong> di punggung, sehingga angkanya lebih besar dari aslinya.</li>
      <li>Meteran <strong>terlalu kencang atau terlalu longgar</strong>.</li>
      <li>Mengukur <strong>di atas baju tebal</strong> atau jaket.</li>
      <li><strong>Menahan napas</strong> atau mengempiskan perut saat diukur.</li>
      <li>Memakai <strong>ukuran baju lama</strong> (S/M/L) tanpa mengukur ulang. Ukuran S/M/L tiap toko berbeda, jadi selalu pakai angka cm.</li>
    </ul>

    <h2>Cocokkan dengan ukuran kebaya</h2>
    <p>Ukuran LD tiap series: ${ldSeries.join('; ')}. Untuk series lain, tanyakan ukurannya lewat WhatsApp. Ukuran tiap kebaya juga tercantum di halaman masing-masing di <a href="../katalog.html">katalog</a>.</p>
    <p>Kirim hasil ukuranmu lewat WhatsApp: lingkar dada adalah yang utama, ukuran lain membantu kami mengecek apakah kebaya sudah pas. Kalau perlu disesuaikan, resize <strong>gratis</strong>; konfirmasikan paling lambat 3 hari sebelum tanggal sewa.</p>
    <p>Tinggal di luar Sukabumi? Baca juga <a href="fitting-kebaya-online.html">cara fitting kebaya online dari luar kota</a>.</p>`,
    },
  ];
}
