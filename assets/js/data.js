/* =============================================================
   MOJANG.KEBAYA — DATA
   Satu-satunya file yang perlu diubah untuk menambah / mengubah kebaya,
   harga, foto, ulasan, atau kalender ketersediaan.

   SETELAH MENGUBAH FILE INI, jalankan sekali di folder proyek:
       node tools/buat-halaman.mjs
   supaya halaman tiap kebaya (folder kebaya/), sitemap.xml, daftar katalog
   untuk Google dan halaman 404 ikut diperbarui.
   ============================================================= */
(function () {
'use strict';

/* ── KONTAK ─────────────────────────────────────────────────── */
const KONTAK = {
  wa: '628985555506',           // WhatsApp 0898 5555 506 (format 62…)
  waTxt: '0898 5555 506',
  ig: 'mojang.kebaya',
  tiktok: 'mojang.kebaya',
  maps: 'https://maps.app.goo.gl/3HWTA4Q6ufHqqMdx5', // lokasi toko di Google Maps
  ulasan: 'https://g.page/r/CUJq0MAbz5cqEAE/review', // link "tulis ulasan" di Google (Business Profile → Get more reviews)
};

/* ── SERIES ─────────────────────────────────────────────────────
   Urutan di sini = urutan tombol filter di katalog.
   ld   : ukuran Lingkar Dada (kosongkan jika belum ada)
   veil : jenis veil di paket
   desc : satu kalimat penjelasan series
   unggulan: true → series ini tampil paling awal di katalog, filter & menu (✦)
             (pilih SATU series saja) */
const SERIES = {
  ligar:   { name: 'Ligar',   ld: '',              veil: 'Veil/Ceruti Lepas Pasang', desc: 'Payet dan sulaman bunga warna-warni yang manis dan segar.', unggulan: true },
  geulis:  { name: 'Geulis',  ld: 'LD 94 max 98',  veil: 'Veil Lepas Pasang',        desc: 'Series terlengkap, dari baby pink dan butter yellow hingga burgundy.' },
  aruni:   { name: 'Aruni',   ld: 'LD 98 max 105', veil: 'Veil/Ceruti Lepas Pasang', desc: 'Siluet klasik dengan payet rapat dan veil/ceruti lepas pasang.' },
  kinasih: { name: 'Kinasih', ld: 'LD 98 max 105', veil: 'Veil/Ceruti Lepas Pasang', desc: 'Palet kalem: grey, ice blue dan maroon. Cocok untuk wisuda dan lamaran.' },
  niskala: { name: 'Niskala', ld: '',              veil: 'Veil Lepas Pasang',        desc: 'Detail payet berlapis dalam warna ice blue yang lembut.' },
  kirana:  { name: 'Kirana',  ld: '',              veil: 'Veil/Ceruti Lepas Pasang', desc: 'Payet permata di leher dengan untaian payet menjuntai di pinggang.' },
  puspa:   { name: 'Puspa',   ld: '',              veil: 'Veil Lepas Pasang',        desc: 'Satu warna mahogany yang dalam dan berkarakter.' },
};

/* ── KELUARGA WARNA (filter "Warna") ────────────────────────── */
const FAMILIES = {
  pink: ['Pink', '#EBB9C2'], nude: ['Nude & Cream', '#E5D0B9'], merah: ['Merah', '#6B1E2B'],
  biru: ['Biru', '#9DBFD6'], hijau: ['Hijau', '#11605E'], kuning: ['Kuning', '#EFD98F'],
  netral: ['Coklat & Abu', '#8E7A70'],
};

/* ── KEBAYA ─────────────────────────────────────────────────────
   Satu baris = satu kebaya:
   ['series', 'Nama Warna', harga (ribu), '#kodeWarna', 'keluarga', { opsi }]

   opsi (boleh dikosongkan):
     new: true  → label "Baru", tampil paling atas
     extra: n   → jumlah foto tambahan di detail
     cust: n    → jumlah foto customer
     ld: '…'    → jika ukuran LD kebaya ini berbeda dari series-nya

   Nama file foto = <series>-<warna> (huruf kecil, spasi → "-"):
     Foto utama     : image/kebaya/geulis-rose-gold.jpg
     Foto katalog   : image/kebaya/thumb/geulis-rose-gold.jpg   (lebar ±640px)
     Foto tambahan  : image/kebaya/geulis-rose-gold-2.jpg, -3.jpg, …
     Foto customer  : image/customer/geulis-rose-gold-1.jpg, -2.jpg, …
     Foto tanpa latar: image/cutout/geulis-rose-gold.jpg + geulis-rose-gold-m.png
                      (dibuat dari foto utama dengan alat potong otomatis macOS)
   Kompres foto ke JPG lebar ±1200px (±250 KB) supaya cepat di HP. */
const KEBAYA = [
  ['ligar',   'Sweet Pink',    450, '#E3A3B4', 'pink',   { new: true, extra: 3 }],
  ['ligar',   'Sage',          400, '#93AE7F', 'hijau',  { new: true, extra: 2 }],
  ['ligar',   'Butter Yellow', 400, '#EFE2A6', 'kuning', { new: true, extra: 2 }],
  ['geulis',  'Terracotta',    375, '#7F3524', 'netral', { new: true, extra: 2 }],
  ['geulis',  'Blush Pink',    375, '#E2B0A8', 'pink',   { new: true, extra: 2 }],
  ['kirana',  'Wine',          400, '#4F1631', 'merah',  { new: true, extra: 2 }],
  ['kirana',  'Mauve',         400, '#9A7C80', 'pink',   { new: true, extra: 2 }],
  ['geulis',  'Burgundy',      400, '#6B1E2B', 'merah',  { extra: 3, cust: 6 }],
  ['aruni',   'Blush Pink',    350, '#E7B7BC', 'pink',   { extra: 3, cust: 3 }],
  ['aruni',   'Creamy Nude',   350, '#E3CDB5', 'nude',   { extra: 4, cust: 3 }],
  ['aruni',   'Navy',          350, '#1F2A4A', 'biru',   { extra: 2 }],
  ['aruni',   'Nude Pink',     350, '#DDB3A7', 'pink',   { extra: 4 }],
  ['aruni',   'Emerald',       350, '#11605E', 'hijau',  { extra: 3 }],
  ['kinasih', 'Grey',          300, '#9A9A98', 'netral', {}],
  ['kinasih', 'Ice Blue',      350, '#B9D3E2', 'biru',   {}],
  ['kinasih', 'Maroon',        350, '#5E1A22', 'merah',  {}],
  ['niskala', 'Ice Blue',      350, '#BED6E4', 'biru',   { extra: 1 }],
  ['puspa',   'Mahogany',      350, '#5A2A1E', 'netral', {}],
  ['geulis',  'Baby Pink',     390, '#F2C6D0', 'pink',   { extra: 1, cust: 3 }],
  ['geulis',  'Rose Gold',     400, '#C99A86', 'nude',   { extra: 3, cust: 3 }],
  ['geulis',  'Butter Yellow', 390, '#EFD98F', 'kuning', { extra: 1, cust: 3 }],
  ['geulis',  'Creamy Nude',   390, '#E6D2BC', 'nude',   { extra: 1, cust: 3 }],
];

/* ── FAVORIT MOJANG BULAN INI (beranda) ──────────
   Ganti tiap bulan dari Sheet booking → "Kebaya terpopuler bulan ini".
   Tulis nama series + warna persis seperti di atas, urut dari yang terlaris.
   Kosongkan [] untuk menampilkan semua kebaya. */
const TERLARIS = [
  'Geulis Creamy Nude',
  'Aruni Nude Pink',
  'Aruni Creamy Nude',
  'Geulis Burgundy',
  'Aruni Blush Pink',
];

/* ── ULASAN CUSTOMER ──────────────────────────────────────────
   Salin ulasan ASLI dari Google Maps / WhatsApp (dengan izin customer).
   Bagian ulasan di beranda otomatis muncul begitu ada isinya.
   Beranda membaca ulasan terbaru dari ULASAN_SHEET (diisi tugas harian dari Google Maps).
   Daftar di bawah ini hanya cadangan kalau Sheet tidak bisa dibaca.
   Contoh:
     { nama: 'Nadia', waktu: 'Jan 2027', bintang: 5,
       teks: 'Kebayanya cantik banget, pas di badan, pengiriman tepat waktu.' },
*/
const ULASAN_SHEET = '1UC8E3-5eMw_5Ylap4gDrdsGgsuClt98Klo2QHSzJXMM';
const ULASAN_GOOGLE = { nilai: '5.0', jumlah: 13 };
const ULASAN = [
  { nama: 'Susi Syaikhul wafa', waktu: 'Des 2026', bintang: 5,
    teks: 'kebayanya cantikkkk wangiii bersih rapi, fitting nya juga nyamann😍💗✨⭐️' },
  { nama: 'Selpi Apriani', waktu: 'Des 2026', bintang: 5,
    teks: 'sumpah sewa kebaya di mojang kebaya bagus bngett, dan yang paling wah nya tuh orang2 nya ramah bngt sama baik bngt klian hrus sewa di sini sii 🥰' },
  { nama: 'Awa', waktu: 'Des 2026', bintang: 5,
    teks: 'service dan attire yg sangatt topp memuaskan , thankyou✨✨' },
  { nama: 'Shofi Siti Nursabila', waktu: 'Des 2026', bintang: 5,
    teks: 'Fastrespon,puas,dilayani dengan ramah juga dibantu disaat fitting sampe selesai,pokoknya gaakan nyesel sewa disini😍' },
  { nama: 'Ana Mulyasari', waktu: 'Des 2026', bintang: 5,
    teks: 'so pretty bagus banget kebayaaa nyaa loppp💗' },
  { nama: 'Vera Hedriana', waktu: 'Des 2026', bintang: 5,
    teks: 'pake jasa kebaya di mojang kebaya sangat memuaskan, detail untuk pengukurannya sangat baik, pelayanannya juga sangat baik ditambah kebaya nya cantik bangett😍' },
  { nama: 'Desshita indahh soewarna', waktu: 'Des 2026', bintang: 5,
    teks: 'Bagussss banget kebayanya❤️❤️❤️' },
  { nama: 'Risa Rahmawati', waktu: 'Des 2026', bintang: 5,
    teks: 'Kebayanya bagus bgt.. Detailnya, elegannya, cantik banget🥹💖 Kakaknya jga amat sangat ramah dan helpfull jadi ga canggung buat tanya2 dan coba bajunya🫶🏻 Terimakasih banyak Mojang Kebaya Sukabumi😍❤️' },
  { nama: 'Lita Triana', waktu: 'Des 2026', bintang: 5,
    teks: 'Terima kasih banyak ya, Kak, sudah menyewakan kebayanya. Kebayanya cantik banget, nyaman dipakai, dan bikin penampilan jadi lebih istimewa. Terima kasih juga atas pelayanan dan kebaikannya. Semoga usahanya semakin lancar, laris manis, dan selalu diberi banyak rezeki. ❤️' },
  { nama: 'Ladyboss', waktu: 'Des 2026', bintang: 5,
    teks: 'You made my day! Feeling beautiful and confident wearing this gorgeous kebaya by Mojang.Kebaya ❤️' },
  { nama: 'Actrl ___', waktu: 'Des 2026', bintang: 5,
    teks: 'Kebayanya lucu-lucu dan oke' },
];

/* ── FORM BOOKING (Google Form) ───────────────────────────────
   booking.html: penyewa memilih ambil di Sukabumi / dikirim ke luar kota.
   Untuk luar kota, lokasi HP wajib dan dicatat ke Google Form "Log Lokasi
   Booking" (hanya admin yang melihat hasilnya). Lalu form "Booking
   Mojang.kebaya" terbuka dengan nama, nomor WA, pengambilan (dan kebaya/
   tanggal jika ada di link) sudah terisi. Form booking-nya tidak diubah.
   entry.… = ID pertanyaan di Google Form. Jika pertanyaan dihapus lalu dibuat
   ulang, ID-nya berubah: lihat cara mencarinya di CARA-PASANG.md. */
const FORM_BOOKING = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSdUccB8OnBvJuEnqNEMnood2I_JlJFIZnOnNK47L_Ffeez0yQ/viewform',
  isi: { nama: 'entry.370762926', wa: 'entry.1819328870', kebaya: 'entry.1325446991', tanggal: 'entry.1287179652', pengambilan: 'entry.1070568253' },
  // web app Apps Script "Cek ketersediaan tanggal": hanya mengirim TANGGAL yang terisi di Google Calendar
  // tiap kebaya (tanpa nama/judul). Dipakai booking.html untuk mengecek bentrok sebelum lanjut ke form.
  ketersediaan: 'https://script.google.com/macros/s/AKfycbyBKV-G-lNHx7_vFgtte9TdpBQ0jc-50rr-FkgTjsgXRvTF1_VZVn2Y-1-PsTN_2BZi/exec',
  rekening: 'BCA 0382828273 a.n. Uzhma Ilham Firdani',
  deposit: 'Rp100.000',
  // jawaban "Pengambilan" persis seperti di Google Form
  pengambilan: { ambil: 'Ambil di toko Sukabumi', kirim: 'Dikirim ke luar kota (se-Pulau Jawa)' },
  log: {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSe4TyO49Ok_lmwlmu_EzOYN7tJ546F5q4HJIhKqv3vxTWaTUw/formResponse',
    nama: 'entry.1813959811', wa: 'entry.1133580014', lokasi: 'entry.1118937253', akurasi: 'entry.881073526', ket: 'entry.2093022354',
  },
};

/* ── KALENDER KETERSEDIAAN (Google Calendar) ───────────────────
   PENTING: kalender ini bisa dilihat siapa saja. Tulis judul acara
   cukup "Dipesan" — jangan cantumkan nama atau nomor WA customer.
   Kunci = '<series> <warna>' huruf kecil, mis. 'geulis rose gold'.
   Jika kebaya tidak ada di sini, tombolnya menjadi "Tanya Ketersediaan". */
const CALENDAR_MAP = {
  'aruni blush pink': '6e46ad371724c45469cc35261f26bbfc57c13120536a99dcef831d439eaabd94@group.calendar.google.com',
  'aruni creamy nude': '9127ebbeeabe2a326848dd7ac5db701e083a6c43bf02776a4093efe6bb9104d7@group.calendar.google.com',
  'aruni emerald': '64dc8a353782dd26f15cf78c5baa0e955c02dbfa28aa9d8123079db8d907035d@group.calendar.google.com',
  'aruni navy': '4867235079ccf5d557cca2e4c6fd60bf339627bcfb1e654038ed9fef662caa18@group.calendar.google.com',
  'aruni nude pink': '3f3250015daeb2306cbeb16593c2c91ca0fa2a07576d6d1c86b226e96e99378e@group.calendar.google.com',
  'geulis burgundy': 'b330923b75df8d76b7e42c52842d7100d5457fdbb9bd586d12f5dab74fec6258@group.calendar.google.com',
  'geulis butter yellow': '3b8eb3f1bab1495cc921ad55fdfb9350c12fe40d2456c03c17b6ca8ee24d4146@group.calendar.google.com',
  'geulis creamy nude': '844c6988d6141031340146ed9d30142488d8e3d1e90368538e4f04f1b2699fda@group.calendar.google.com',
  'geulis rose gold': '677eb611519f09b06c639e135799903ca199e496af593c82ad1419da128e4cbf@group.calendar.google.com',
  'geulis baby pink': '570512bb2115325a1dcb2a39256c90ed67a3f18629ee4062a1ad993875391c06@group.calendar.google.com',
  'kinasih grey': 'b18afcc8837b72f35ed1c63690bdcec11eb429f246b9cf3e2171ee82b0e372fc@group.calendar.google.com',
  'kinasih ice blue': 'b6446a4b2e2953ce145897c3b6f87896748c4693f9c70a4820f418f571839ca8@group.calendar.google.com',
  'kinasih maroon': 'ac5552d818239d791b4211fa2ac24d8dfc1ce8f5a400d725d8e158493847ad56@group.calendar.google.com',
  'niskala ice blue': '00347b17b153a11d0d5308d72c7c0fdba9157340ab8ab6816a33a51f6ad0bfd6@group.calendar.google.com',
  'puspa mahogany': 'aca64fe3a5bd9df634a601ed471c1cecadd81b726796b7093ea0c396c77159bf@group.calendar.google.com',
  'geulis blush pink': '49e21562170acc915e80e806e1ba5cee5ebaa321fa6d421fdb3e8a909e22b291@group.calendar.google.com',
  'geulis terracotta': '9e1da19eb9189fc6a4d7e0580d0750ab81e1a8b5d59b59b2d2cce93c2dbaeecd@group.calendar.google.com',
  'kirana mauve': '7f9fec2d9a6da130bce96df8e7bdef713c79f347a320be738bb0d89e967e5c55@group.calendar.google.com',
  'kirana wine': '78baa626698bbd3b38c02bf7393662b905a837dad19fd4293161d2169b0759b8@group.calendar.google.com',
  'ligar butter yellow': '1f6100631d028ebbbdda2b2bb42db48d5c42fecb7276d87c1cebac0c52ed00e2@group.calendar.google.com',
  'ligar sage': 'bd00970c506fd08891a86685b750649553a7afbc953ced4bb1ca3bb56eed0a8b@group.calendar.google.com',
  'ligar sweet pink': '107c100beaafe8f3dda4e1e245758ba0cb61352ff35e9f294a96dbd4c0a7e7fc@group.calendar.google.com',
};


/* ── (tidak perlu diubah) menyusun data lengkap tiap kebaya ─── */
const slugify = t => t.toLowerCase().replace(/[()]/g, '').trim().replace(/\s+/g, '-');
const range = n => Array.from({ length: n }, (_, i) => i);

const ITEMS = KEBAYA.map(([s, color, price, hex, fam, o = {}], order) => {
  const ser = SERIES[s];
  const key = `${s}-${slugify(color)}`;
  const ld = o.ld || ser.ld;
  return {
    order, s, color, price, hex, fam, ld, key,
    series: ser.name,
    name: `${ser.name} ${color}`,
    isNew: !!o.new,
    priceTxt: 'Rp ' + (price * 1000).toLocaleString('id-ID'),
    thumb: `image/kebaya/thumb/${key}.jpg`,
    cut: `image/cutout/${key}.jpg`,        // foto tanpa latar (dibuat otomatis)
    cutMask: `image/cutout/${key}-m.png`,  // topeng transparan untuk foto di atas
    photos: [`image/kebaya/${key}.jpg`, ...range(o.extra || 0).map(i => `image/kebaya/${key}-${i + 2}.jpg`)],
    cust: range(o.cust || 0).map(i => `image/customer/${key}-${i + 1}.jpg`),
    pkg: ['Kebaya Full Payet', 'Rok Songket', 'Hijab', 'Manset', 'Long Torso', 'Ciput Tile', ser.veil, 'Free Laundry', 'Free Resize'],
    cal: CALENDAR_MAP[`${ser.name} ${color}`.toLowerCase()] || '',
  };
});

window.MOJANG_DATA = { KONTAK, SERIES, FAMILIES, ITEMS, TERLARIS, ULASAN, ULASAN_GOOGLE, ULASAN_SHEET, FORM_BOOKING };
})();
