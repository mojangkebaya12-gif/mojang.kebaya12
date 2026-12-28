/* =============================================================
   MOJANG.KEBAYA — KATALOG, DETAIL & WHATSAPP
   Data produk ada di data.js; file ini tidak perlu diubah.
   Dipakai di index.html (beranda), katalog.html (katalog + detail), halaman
   kebaya/ & panduan/, dan booking.html (form booking + lokasi HP).
   Setiap bagian hanya berjalan jika elemennya ada di halaman.
   ============================================================= */
(function () {
'use strict';

const { KONTAK, SERIES, FAMILIES, ITEMS, TERLARIS = [], ULASAN = [], ULASAN_GOOGLE, ULASAN_SHEET, FORM_BOOKING } = window.MOJANG_DATA;
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const waLink = msg => `https://wa.me/${KONTAK.wa}?text=${encodeURIComponent(msg)}`;
const calUrl = cal => `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(cal)}&ctz=Asia%2FJakarta&mode=MONTH&showTitle=0&showNav=1&showPrint=0&showTabs=0&showCalendars=0&showTz=0`;
const hideBroken = img => { img.onerror = () => img.closest('[data-photo]')?.remove(); };
const minPrice = Math.min(...ITEMS.map(i => i.price));
const rb = p => `${p}rb`;
const scrollToEl = el => (window.MOJANG_SCROLL ? window.MOJANG_SCROLL(el) : el.scrollIntoView({ behavior: 'smooth' }));

const grid = $('#grid');     // ada di katalog.html
const sheet = $('#sheet');   // ada di katalog.html
// halaman di subfolder (kebaya/…, 404) memberi tahu letak akar situs lewat <html data-root="../">
const ROOT = document.documentElement.dataset.root || '';
const KATALOG = ROOT + 'katalog';
const pageUrl = key => new URL(`${ROOT}kebaya/${key}`, location.href).href;   // halaman khusus tiap kebaya

/* ── Statistik: catat klik penting (Vercel Analytics / Google Analytics bila terpasang) ── */
function track(name, data) {
  try {
    if (window.va) window.va('event', { name, data });
    if (window.gtag) window.gtag('event', name, data);
  } catch (e) { /* statistik tidak boleh mengganggu halaman */ }
}
const baseTitle = document.title;

const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
const todayISO = today.toISOString().slice(0, 10);
const fmtDate = v => v ? new Date(v + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '...';

/* ── Ketersediaan tanggal (dipakai katalog.html & booking.html): penjelasan aturan ada di bagian booking ── */
const JARAK = { ambil: 3, kirim: 5 };
const hariKe = iso => Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5);
const tambahHari = (iso, n) => new Date((hariKe(iso) + n) * 864e5).toISOString().slice(0, 10);
const cekSatu = async (it, tgl, jeda, sinyal) => {
  const u = new URL(FORM_BOOKING.ketersediaan);
  u.search = new URLSearchParams({ kebaya: it.name.toLowerCase(), dari: tambahHari(tgl, -8), sampai: tambahHari(tgl, 8) });
  const r = await fetch(u, { signal: sinyal });
  const d = await r.json();
  if (!d.ok) throw new Error(d.error || 'gagal');
  // kelompokkan hari terisi yang berurutan menjadi blok
  const hari = [...new Set(d.dipesan)].map(hariKe).sort((a, b) => a - b), blok = [];
  hari.forEach(h => { const b = blok[blok.length - 1]; if (b && h === b[1] + 1) b[1] = h; else blok.push([h, h]); });
  const B = hariKe(tgl);
  const bentrok = blok.some(([a, z]) => {
    const n = z - a + 1;
    if (n === 3 || n === 5) return Math.abs(B - (a + z) / 2) <= Math.max(jeda, n === 5 ? JARAK.kirim : JARAK.ambil);
    for (let h = a; h <= z; h++) if (Math.abs(B - h) <= jeda - 1) return true;   // blok manual: hati-hati
    return false;
  });
  return !bentrok;   // true = kosong
};

/* ── Lokasi HP penyewa luar kota (booking.html) ──
   Lokasi dideteksi sekali begitu penyewa memilih "Dikirim ke luar kota", dan hanya jika penyewa
   mengizinkan di browser. Tidak disimpan di website: hanya dikirim ke Google Form log. */
const LOKASI_MAKS_UMUR = 15 * 60 * 1000;   // lokasi lebih lama dari 15 menit diambil ulang
const LOKASI_KURANG = 500;                // akurasi di atas ±500 m dianggap kurang tepat (GPS mati)
const mapsUrl = p => `https://www.google.com/maps/search/?api=1&query=${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
const jarak = m => m < 1000 ? `±${Math.round(m)} m` : `±${(m / 1000).toFixed(1).replace('.', ',')} km`;
const jam = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) + ' WIB';
// Petunjuk izin lokasi sesuai HP/browser penyewa (iPhone sering mematikan lokasi untuk Safari di Pengaturan)
const UA = navigator.userAgent;
const IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const APLIKASI = (UA.match(/Instagram|FBAN|FBAV|musical_ly|Bytedance|TikTok|Line\/|WhatsApp|Telegram/i) || [''])[0];
// browser di dalam aplikasi (Instagram, TikTok, …); di iPhone juga: tanpa tanda "Safari/" dan bukan Chrome/Firefox/Edge
const DI_APLIKASI = !!APLIKASI || (IOS && !/Safari\//.test(UA) && !/CriOS|FxiOS|EdgiOS/.test(UA));
// jenis HP & browser untuk log, mis. "iPhone · Safari", "Android · Chrome", "iPhone · Instagram"
const PERANGKAT = [
  IOS ? (/iPad/.test(UA) || !/iPhone|iPod/.test(UA) ? 'iPad' : 'iPhone') : /Android/.test(UA) ? 'Android' : 'Komputer',
  APLIKASI ? ({ FBAN: 'Facebook', FBAV: 'Facebook', musical_ly: 'TikTok', Bytedance: 'TikTok', 'Line/': 'LINE' }[APLIKASI] || APLIKASI)
    : DI_APLIKASI ? 'browser dalam aplikasi'
    : /CriOS|Chrome\//.test(UA) && !/Edg|SamsungBrowser|OPR/.test(UA) ? 'Chrome'
    : /SamsungBrowser/.test(UA) ? 'Samsung Internet' : /Edg/.test(UA) ? 'Edge' : /FxiOS|Firefox/.test(UA) ? 'Firefox'
    : /Safari\//.test(UA) ? 'Safari' : 'browser lain',
].join(' · ');
const PETUNJUK_IZIN = DI_APLIKASI
  ? 'Lokasi tidak bisa dibaca di dalam aplikasi ini. Ketuk ⋯ lalu “Buka di browser” (Safari/Chrome), kemudian isi lagi.'
  : IOS
    ? (/CriOS/.test(UA)
      ? 'Lokasi belum diizinkan. Buka Pengaturan iPhone → Chrome → Lokasi → pilih “Saat Menggunakan App”, lalu ketuk'
      : 'Lokasi belum diizinkan. Buka Pengaturan iPhone → Privasi & Keamanan → Layanan Lokasi → Situs Web Safari → pilih “Saat Menggunakan App”, lalu ketuk')
    : 'Lokasi belum diizinkan. Ketuk ikon di kiri alamat situs → Izin → Lokasi → Izinkan, lalu ketuk';
const LOKASI_GAGAL = {   // [pesan pengingat untuk penyewa, alasan singkat untuk pesan WhatsApp/log]
  0: ['Browser ini tidak bisa membagikan lokasi. Buka link ini di Safari atau Chrome.', 'browser tidak mendukung'],
  1: [PETUNJUK_IZIN, 'izin ditolak'],
  2: ['Lokasi tidak terbaca. Nyalakan GPS / Lokasi di HP, lalu coba lagi.', 'GPS mati / tidak terbaca'],
  3: ['Terlalu lama mencari lokasi. Pastikan GPS menyala (lebih cepat di dekat jendela), lalu coba lagi.', 'terlalu lama'],
};
function ambilLokasi(ok, fail) {
  if (!('geolocation' in navigator) || !window.isSecureContext) { fail(0); return; }
  navigator.geolocation.getCurrentPosition(
    p => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, time: Date.now() }),
    e => fail(LOKASI_GAGAL[e.code] ? e.code : 2),
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
}
/* Deteksi lokasi untuk satu form. Status (dan tombol "Coba lagi" bila gagal) tampil di statusEl.
   L.cari(): mulai mendeteksi. L.segar(): lokasi ada dan belum lebih dari 15 menit. */
function lokasiForm(statusEl, teks = {}) {
  const L = { pos: null, gagal: null, mencari: false };
  const ulang = label => ` <button type="button" class="ulink" data-lokasi>${label}</button>`;
  L.set = (html, cls = '') => { statusEl.innerHTML = html; statusEl.className = 'vf-status' + (cls ? ' ' + cls : ''); };
  L.segar = () => !!L.pos && Date.now() - L.pos.time <= LOKASI_MAKS_UMUR;
  L.cari = () => {
    if (L.mencari) return;
    L.mencari = true; L.pos = null; L.gagal = null;
    L.set('Mendeteksi lokasi… Pilih <b>Izinkan</b> jika browser meminta izin lokasi.');
    ambilLokasi(p => {
      L.mencari = false; L.pos = p;
      if (p.acc > LOKASI_KURANG) L.set(`Lokasi kurang tepat (${jarak(p.acc)}). Nyalakan GPS di HP, lalu${ulang('deteksi ulang')}`, 'warn');
      else L.set(`✓ Lokasi terdeteksi (${jarak(p.acc)}) · <a href="${mapsUrl(p)}" target="_blank" rel="noopener">lihat di peta</a>${teks.ok ? `<br>${teks.ok}` : ''}`, 'ok');
      teks.selesai?.();
    }, code => {
      L.mencari = false; L.gagal = code;
      L.set(`${LOKASI_GAGAL[code][0]}${ulang('Coba lagi')}`, 'warn');
      teks.selesai?.();
    });
  };
  statusEl.addEventListener('click', e => { if (e.target.closest('[data-lokasi]')) L.cari(); });
  return L;
}

/* ── Kartu produk: foto asli kebaya, berganti ke foto customer saat disentuh ── */
function cardHTML(i, eager) {
  const av = avail ? avail[i.key] : undefined;
  const alt = i.cust[0] || (i.photos[1] ? i.photos[1].replace('image/kebaya/', 'image/kebaya/thumb/') : '');
  return `<li class="card${av === false ? ' card-off' : ''}">
    <button class="card-btn" type="button" data-key="${i.key}" aria-label="Lihat detail ${esc(i.name)}, ${i.priceTxt}">
      <span class="card-img">
        <img class="main" src="${i.thumb}" alt="Kebaya ${esc(i.name)}" ${eager ? '' : 'loading="lazy"'} decoding="async">
        ${alt ? `<img class="alt" src="${alt}" alt="" loading="lazy" decoding="async">` : ''}
        ${av === true ? '<span class="card-flag ok">✓ Tersedia</span>' : av === false ? '<span class="card-flag off">Sudah dipesan</span>'
          : i.isNew ? '<span class="card-flag">Baru</span>' : i.price === minPrice ? '<span class="card-flag deal">Harga terbaik</span>' : ''}
      </span>
      <span class="card-info">
        <span class="card-ser">${esc(i.series)}</span>
        <span class="card-name">${esc(i.color)}</span>
        <span class="card-row"><span class="card-sub">Sewa 3 hari</span><span class="card-price">${i.priceTxt}</span></span>
      </span>
    </button>
  </li>`;
}

/* ── State filter (ikut tersimpan di URL supaya bisa dibagikan) ─
   Tetap mendukung link lama: ?series=aruni  ?warna=nude,pink  ?baru=1 */
const q = new URLSearchParams(location.search);
const state = {
  series: SERIES[q.get('series')] ? q.get('series') : '',
  fam: (q.get('warna') || '').split(',').filter(f => FAMILIES[f]),
  baru: q.get('baru') === '1',
  sort: ['new', 'low', 'high'].includes(q.get('urut')) ? q.get('urut') : 'new',
  tgl: /^\d{4}-\d{2}-\d{2}$/.test(q.get('tgl') || '') && q.get('tgl') >= todayISO ? q.get('tgl') : '',
  kirim: q.get('kirim') === '1',
};
let avail = null;   // hasil cek tanggal: { key: true (kosong) | false (sudah dipesan) | null (belum bisa dicek) }

function syncUrl(extra) {
  const p = new URLSearchParams();
  if (state.series) p.set('series', state.series);
  if (state.fam.length) p.set('warna', state.fam.join(','));
  if (state.baru) p.set('baru', '1');
  if (state.sort !== 'new') p.set('urut', state.sort);
  if (state.tgl) p.set('tgl', state.tgl);
  if (state.tgl && state.kirim) p.set('kirim', '1');
  if (extra) p.set('k', extra);
  const s = p.toString();
  return location.pathname + (s ? '?' + s : '') + location.hash;
}

/* ── Filter katalog ── */
function renderFilters() {
  const count = s => ITEMS.filter(i => !s || i.s === s).length;
  const chips = [['', 'Semua'], ['baru', 'Baru'], ...Object.entries(SERIES).map(([k, v]) => [k, (v.unggulan ? '✦ ' : '') + v.name])];
  $('#fSeries').innerHTML = chips.map(([k, label]) => {
    const on = k === 'baru' ? state.baru : (!state.baru && state.series === k);
    const n = k === 'baru' ? ITEMS.filter(i => i.isNew).length : count(k);
    return `<button class="chip" type="button" data-series="${k}" aria-pressed="${on}">${label}<small>${n}</small></button>`;
  }).join('');

  const used = new Set(ITEMS.map(i => i.fam));
  $('#fColor').innerHTML = Object.entries(FAMILIES).filter(([k]) => used.has(k)).map(([k, [label, hex]]) =>
    `<button class="sw" type="button" data-fam="${k}" aria-pressed="${state.fam.includes(k)}"><i style="background:${hex}"></i>${label}</button>`
  ).join('');
  $('#fSort').value = state.sort;
}

function filtered() {
  const list = ITEMS.filter(i =>
    (!state.baru || i.isNew) &&
    (!state.series || i.s === state.series) &&
    (!state.fam.length || state.fam.includes(i.fam)));
  const top = i => SERIES[i.s].unggulan ? 1 : 0;   // series unggulan (Geulis) selalu paling awal
  const by = { new: (a, b) => (top(b) - top(a)) || (b.isNew - a.isNew) || a.order - b.order,
               low: (a, b) => a.price - b.price || a.order - b.order,
               high: (a, b) => b.price - a.price || a.order - b.order };
  list.sort(by[state.sort]);
  if (avail) { const r = i => avail[i.key] === true ? 0 : avail[i.key] === false ? 2 : 1; list.sort((a, b) => r(a) - r(b)); }
  return list;
}

function renderGrid() {
  const list = filtered();
  grid.innerHTML = list.map((i, n) => cardHTML(i, n < 4)).join('');

  const label = state.baru ? 'kebaya baru'
    : state.series ? `kebaya series ${SERIES[state.series].name}` : 'kebaya';
  $('#result').innerHTML = `Menampilkan <b>${list.length}</b> ${label}` +
    (state.fam.length ? ` · warna ${state.fam.map(f => FAMILIES[f][0].toLowerCase()).join(', ')}` : '') +
    (avail ? ` · <b>${list.filter(i => avail[i.key] === true).length}</b> kosong di tanggal acaramu` : '');
  $('#empty').hidden = list.length > 0;
}

function update() {
  if (!grid) return;
  renderFilters();
  renderGrid();
  history.replaceState(history.state, '', syncUrl(history.state?.k));
}

if (grid) {
  $('#fSeries').addEventListener('click', e => {
    const b = e.target.closest('[data-series]'); if (!b) return;
    const k = b.dataset.series;
    state.baru = k === 'baru';
    state.series = k === 'baru' ? '' : k;
    update();
  });
  $('#fColor').addEventListener('click', e => {
    const b = e.target.closest('[data-fam]'); if (!b) return;
    const f = b.dataset.fam;
    state.fam = state.fam.includes(f) ? state.fam.filter(x => x !== f) : [...state.fam, f];
    update();
  });
  $('#fSort').addEventListener('change', e => { state.sort = e.target.value; update(); });
  $('#reset').addEventListener('click', () => { Object.assign(state, { series: '', fam: [], baru: false }); update(); });
}

/* ── Cari kebaya yang kosong di tanggal acara (katalog.html) ── */
const tglForm = $('#tCari');
const fmtPendek = iso => new Date(iso + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
const tglLabel = () => state.tgl ? `${fmtPendek(state.tgl)} · ${state.kirim ? 'Luar kota' : 'Sukabumi'}` : 'Pilih tanggal, lihat kebaya yang kosong';
let cariNo = 0;
const tglStatus = (html, cls = '') => { const el = $('#tStatus'); el.className = 'tiny' + (cls ? ' ' + cls : ''); el.innerHTML = html; };
async function cariTanggal() {
  if (!tglForm) return;
  const id = ++cariNo;
  avail = null;
  $('#tVal').textContent = tglLabel();
  $('#tOpen').classList.toggle('on', !!state.tgl);
  if (!state.tgl) {
    tglStatus('');
    update(); return;
  }
  const jeda = JARAK[state.kirim ? 'kirim' : 'ambil'];
  tglStatus(`Mengecek semua kebaya untuk ${fmtDate(state.tgl)}…`);
  tglForm.classList.add('loading');
  update();
  const batas = new AbortController(); setTimeout(() => batas.abort(), 20000);
  const hasil = await Promise.all(ITEMS.map(i => FORM_BOOKING.ketersediaan && i.cal
    ? cekSatu(i, state.tgl, jeda, batas.signal).catch(() => null) : Promise.resolve(null)));
  if (id !== cariNo) return;   // tanggal sudah diganti
  tglForm.classList.remove('loading');
  const hapus = ' <button class="ulink" type="button" data-hapus>Hapus tanggal</button>';
  if (hasil.every(x => x === null)) {
    tglStatus('Ketersediaan belum bisa dicek (koneksi). <button class="ulink" type="button" data-cekulang>Cek lagi</button>' + hapus, 'warn');
    update(); return;
  }
  avail = Object.fromEntries(ITEMS.map((i, n) => [i.key, hasil[n]]));
  const n = hasil.filter(x => x === true).length;
  track('Cari tanggal', { kosong: n });
  if (n) tglStatus(`✓ <b>${n} kebaya</b> masih kosong untuk ${fmtDate(state.tgl)}${state.kirim ? ' (dikirim luar kota)' : ''}. Yang sudah dipesan ditaruh paling bawah.` + hapus, 'ok');
  else tglStatus(`Semua kebaya sudah dipesan di sekitar ${fmtDate(state.tgl)}. <a href="${waLink(`Halo Mojang.Kebaya, saya cari kebaya untuk ${fmtDate(state.tgl)}. Apakah ada pilihan lain?`)}" target="_blank" rel="noopener">Tanya lewat WhatsApp</a>` + hapus, 'warn');
  update();
}
/* Panel "Pesan Tanggal Acara": kalender bulanan, pilihan Sukabumi / luar kota */
const panel = $('#tPanel');
if (tglForm && panel) {
  const pick = { tgl: '', kirim: false };
  let bulan;   // [tahun, bulan 0-11] yang sedang tampil
  const pad = n => String(n).padStart(2, '0');
  const isoDari = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const [ty, tm] = todayISO.split('-').map(Number);
  const BATAS = 12;   // kalender bisa digeser sampai 12 bulan ke depan
  function gambar() {
    const [y, m] = bulan;
    const awal = (new Date(y, m, 1).getDay() + 6) % 7;          // Senin = 0
    const jml = new Date(y, m + 1, 0).getDate();
    const nama = new Date(y, m, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const ke = (y - ty) * 12 + (m - (tm - 1));
    const masa = pick.tgl ? [tambahHari(pick.tgl, -1), pick.tgl, tambahHari(pick.tgl, 1)] : [];
    let sel = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(h => `<span class="dow">${h}</span>`).join('');
    sel += '<span></span>'.repeat(awal);
    for (let d = 1; d <= jml; d++) {
      const iso = isoDari(y, m, d), n = masa.indexOf(iso);
      const cls = [n >= 0 && 'masa', n === 0 && 'awal', n === 1 && 'pilih', n === 2 && 'akhir', iso === todayISO && 'kini'].filter(Boolean).join(' ');
      sel += `<button type="button" data-tgl="${iso}"${cls ? ` class="${cls}"` : ''}${iso < todayISO ? ' disabled' : ''}${n === 1 ? ' aria-pressed="true"' : ''} aria-label="${fmtDate(iso)}">${d}</button>`;
    }
    $('#tCal').innerHTML = `<div class="cal-head">
        <button class="cal-nav prev" type="button" data-geser="-1" aria-label="Bulan sebelumnya"${ke <= 0 ? ' disabled' : ''}><svg width="18" height="18" aria-hidden="true"><use href="#i-chev"/></svg></button>
        <b>${nama}</b>
        <button class="cal-nav" type="button" data-geser="1" aria-label="Bulan berikutnya"${ke >= BATAS ? ' disabled' : ''}><svg width="18" height="18" aria-hidden="true"><use href="#i-chev"/></svg></button>
      </div><div class="cal-grid">${sel}</div>`;
    panel.querySelectorAll('[data-ambil]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.ambil === 'kirim') === pick.kirim));
    $('#tLblAmbil').textContent = pick.kirim ? 'Tiba' : 'Ambil';
    $('#tTip').textContent = pick.kirim ? 'kebaya dikirim dan tiba H-1, dipakai di hari acara, lalu dikirim kembali H+1.' : 'kebaya diambil H-1, dipakai di hari acara, dan dikembalikan H+1.';
    $('#tAmbilTgl').textContent = pick.tgl ? fmtPendek(masa[0]) : '–';
    $('#tAcara').textContent = pick.tgl ? fmtPendek(pick.tgl) : '–';
    $('#tKembali').textContent = pick.tgl ? fmtPendek(masa[2]) : '–';
    $('#tDone').textContent = pick.tgl ? 'Tampilkan' : 'Lihat semua';
  }
  const buka = () => {
    Object.assign(pick, { tgl: state.tgl, kirim: state.kirim });
    const dasar = (pick.tgl || todayISO).split('-').map(Number);
    bulan = [dasar[0], dasar[1] - 1];
    gambar();
    if (!panel.open) { panel.showModal(); document.body.classList.add('lock'); }
  };
  const tutup = () => { if (panel.open) panel.close(); };
  panel.addEventListener('close', () => document.body.classList.remove('lock'));
  panel.addEventListener('click', e => {
    if (e.target === panel) return tutup();   // klik di luar panel
    const t = e.target.closest('[data-tgl]'), g = e.target.closest('[data-geser]'), a = e.target.closest('[data-ambil]');
    if (t && !t.disabled) { pick.tgl = t.dataset.tgl; gambar(); }
    if (g && !g.disabled) { const d = new Date(bulan[0], bulan[1] + Number(g.dataset.geser), 1); bulan = [d.getFullYear(), d.getMonth()]; gambar(); }
    if (a) { pick.kirim = a.dataset.ambil === 'kirim'; gambar(); }
  });
  $('#tClose').addEventListener('click', tutup);
  $('#tReset').addEventListener('click', () => { pick.tgl = ''; gambar(); });
  $('#tDone').addEventListener('click', () => {
    const ganti = pick.tgl !== state.tgl || (pick.tgl && pick.kirim !== state.kirim);
    Object.assign(state, { tgl: pick.tgl, kirim: pick.kirim });
    tutup();
    if (ganti || (state.tgl && !avail)) cariTanggal();
    if (state.tgl) scrollToEl(tglForm);
  });
  $('#tOpen').addEventListener('click', buka);
  tglForm.addEventListener('click', e => {
    if (e.target.closest('[data-hapus]')) { state.tgl = ''; cariTanggal(); }
    if (e.target.closest('[data-cekulang]')) cariTanggal();
  });
  $('#tVal').textContent = tglLabel();
  // panel langsung muncul saat customer membuka katalog (sekali per kunjungan, bukan dari link kebaya/tanggal)
  let sudah = false;
  try { sudah = sessionStorage.getItem('mk-tgl-panel') === '1'; sessionStorage.setItem('mk-tgl-panel', '1'); } catch (e) { /* mode privat */ }
  if (!sudah && !state.tgl && !q.has('k')) setTimeout(() => { if (!sheet?.open) buka(); }, 350);
}

/* ── Detail kebaya (katalog.html) ── */
let current = null;

function openDetail(key, push = true) {
  if (!sheet) return;
  const i = ITEMS.find(x => x.key === key); if (!i) return;
  current = i;
  const ser = SERIES[i.s];

  $('#dSeries').textContent = `Series ${i.series}`;
  $('#dName').textContent = i.color;
  $('#dPrice').textContent = i.priceTxt;
  $('#dLd').textContent = i.ld ? `Ukuran ${i.ld} · bisa resize gratis` : 'Tanya ukuran LD via WhatsApp · bisa resize gratis';
  $('#dDesc').textContent = ser.desc;

  const photos = [...i.photos, ...i.cust];
  $('#dSlides').innerHTML = photos.map((src, n) =>
    `<img data-photo src="${src}" alt="${esc(i.name)} foto ${n + 1}" ${n ? 'loading="lazy"' : ''} decoding="async">`).join('');
  $('#dThumbs').innerHTML = photos.length > 1 ? photos.map((src, n) =>
    `<button data-photo type="button" data-n="${n}" aria-label="Foto ${n + 1}" aria-current="${n === 0}"><img src="${src.replace('image/kebaya/', 'image/kebaya/thumb/')}" alt="" loading="lazy"></button>`).join('') : '';
  $('#dThumbs').hidden = photos.length < 2;
  sheet.querySelectorAll('[data-photo] img, img[data-photo]').forEach(hideBroken);
  $('#dSlides').scrollLeft = 0;

  $('#dPkg').innerHTML = i.pkg.map(p => `<li>${esc(p)}</li>`).join('');
  if (state.tgl) $('#dDate').value = state.tgl;   // tanggal dari pencarian di katalog

  $('#dCustWrap').hidden = !i.cust.length;
  $('#dCust').innerHTML = i.cust.map((src, n) =>
    `<img data-photo src="${src}" alt="Customer memakai ${esc(i.name)}" loading="lazy" data-n="${i.photos.length + n}">`).join('');

  // kalender ketersediaan langsung tampil (tanpa klik); tombol hanya untuk kebaya tanpa kalender
  const calSrc = i.cal ? calUrl(i.cal) : '';
  const frame = $('#dCalFrame');
  $('#dCal').hidden = !i.cal;
  if (!i.cal) frame.removeAttribute('src');
  else if (frame.getAttribute('src') !== calSrc) frame.setAttribute('src', calSrc);
  $('#dCalBtn').hidden = !!i.cal;
  $('#dCalBtn').textContent = 'Tanya ketersediaan';

  if (!sheet.open) {
    sheet.showModal();
    document.body.classList.add('lock');
  }
  sheet.scrollTop = 0;
  document.title = `${i.name} – Sewa Kebaya Mojang.Kebaya`;
  if (push) history.pushState({ k: i.key }, '', syncUrl(i.key));
  else history.replaceState({ k: i.key }, '', syncUrl(i.key));
}

function closeDetail() {
  if (!sheet || !sheet.open) return;
  sheet.close();
}

if (sheet) {
  sheet.addEventListener('close', () => {
    document.body.classList.remove('lock');
    document.title = baseTitle;
    current = null;
    if (history.state?.k) history.back();
    // cadangan: jika browser melewati langkah "back", bersihkan ?k= dari URL
    setTimeout(() => {
      if (!sheet.open && new URLSearchParams(location.search).has('k')) history.replaceState(null, '', syncUrl());
    }, 400);
  });
  window.addEventListener('popstate', e => {
    if (e.state?.k) openDetail(e.state.k, false);
    else if (sheet.open) { history.replaceState(null, '', syncUrl()); sheet.close(); }
  });
  $('#dClose').addEventListener('click', closeDetail);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeDetail(); });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-key]');
    if (b) { openDetail(b.dataset.key, !sheet.open); }
  });

  /* Galeri foto: thumbnail ↔ geser */
  const slides = $('#dSlides');
  const goTo = n => slides.scrollTo({ left: n * slides.clientWidth, behavior: 'smooth' });
  $('#dThumbs').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) goTo(+b.dataset.n); });
  $('#dCust').addEventListener('click', e => {
    const img = e.target.closest('img[data-n]'); if (!img) return;
    const all = [...slides.querySelectorAll('img')];
    const idx = all.findIndex(x => x.getAttribute('src') === img.getAttribute('src'));
    sheet.scrollTo({ top: 0, behavior: 'smooth' });
    if (idx > -1) goTo(idx);
  });
  slides.addEventListener('scroll', () => {
    const n = Math.round(slides.scrollLeft / slides.clientWidth);
    $('#dThumbs').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === n));
  }, { passive: true });
  slides.addEventListener('keydown', e => {
    const n = Math.round(slides.scrollLeft / slides.clientWidth);
    if (e.key === 'ArrowRight') goTo(n + 1);
    if (e.key === 'ArrowLeft') goTo(Math.max(0, n - 1));
  });

  /* Booking & kalender */
  const dDate = $('#dDate');
  dDate.min = todayISO;

  $('#dBook').addEventListener('submit', e => {
    e.preventDefault();
    if (!current) return;
    const msg = `Halo Mojang.Kebaya, saya mau booking kebaya:\n` +
      `Kebaya: ${current.name} (${current.priceTxt})\n` +
      `Tanggal acara: ${fmtDate(dDate.value)}\n` +
      `Acara: ${$('#dEvent').value}\n` +
      `Nama: ...\nAmbil di Sukabumi / kirim ke: ...\n\n` +
      `Link: ${pageUrl(current.key)}`;
    track('Booking WhatsApp', { kebaya: current.name, dari: 'detail' });
    window.open(waLink(msg), '_blank', 'noopener');
  });

  $('#dCalBtn').addEventListener('click', () => {
    if (!current) return;
    window.open(waLink(`Halo Mojang.Kebaya, apakah ${current.name} tersedia tanggal ${fmtDate(dDate.value)}?`), '_blank', 'noopener');
  });
}

/* ── Series: daftar di menu & footer (link ke katalog.html?series=…) ── */
const seriesInfo = Object.entries(SERIES).map(([k, ser], n) => {
  const list = ITEMS.filter(i => i.s === k);
  const cover = list.find(i => i.isNew) || list[0];
  return { k, ser, n, list, cover, min: Math.min(...list.map(i => i.price)) };
}).filter(x => x.list.length);

if ($('#footSeries')) $('#footSeries').innerHTML = seriesInfo.map(({ k, ser }) =>
  `<li><a href="${KATALOG}?series=${k}" data-go-series="${k}">${esc(ser.name)}</a></li>`).join('');

// di katalog.html: saring di tempat tanpa memuat ulang; di beranda: pindah ke katalog.html
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go-series]'); if (!b || !grid) return;
  e.preventDefault();
  Object.assign(state, { series: b.dataset.goSeries, fam: [], baru: false });
  update();
  scrollToEl($('#katalog'));
});

/* ── Menu garis tiga ── */
const drawer = $('#drawer');
const menuBtn = $('#menuBtn');
$('#drawerSeries').innerHTML = seriesInfo.map(({ k, ser, list, min }) => `
  <li><a href="${KATALOG}?series=${k}" data-go-series="${k}" data-close>
    <span class="ds-name">${ser.unggulan ? '✦ ' : ''}${esc(ser.name)}</span>
    <span class="ds-dots">${list.map(i => `<i style="background:${i.hex}"></i>`).join('')}</span>
    <small>${list.length} warna · mulai ${rb(min)}</small>
  </a></li>`).join('');

function setMenu(open) {
  drawer.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', !open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  document.body.classList.toggle('lock', open || !!sheet?.open);
  if (open) drawer.querySelector('.drawer-panel').focus();
}
menuBtn.addEventListener('click', () => setMenu(!drawer.classList.contains('open')));
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) setMenu(false); });

/* ── Tautan yang membuka bagian info tertentu ── */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-open]'); if (!a) return;
  const d = document.getElementById('acc-' + a.dataset.open);
  if (d) { d.open = true; e.preventDefault(); setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
});
// datang dari halaman lain dengan #acc-… atau #syarat: buka bagian itu
const hashTarget = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
if (hashTarget && hashTarget.tagName === 'DETAILS') {
  hashTarget.open = true;
  setTimeout(() => hashTarget.scrollIntoView({ block: 'start', behavior: 'instant' }), 60);
}

/* ── Booking cepat (beranda) ── */
if ($('#quickForm')) $('#quickForm').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('#quickText').value.trim();
  track('Booking WhatsApp', { dari: 'booking cepat' });
  window.open(waLink(`Halo Mojang.Kebaya, saya mau booking kebaya.${t ? `\n${t}` : ''}`), '_blank', 'noopener');
});

/* ── Cek ongkir luar kota → WhatsApp (beranda) ── */
if ($('#shipForm')) {
  $('#sKebaya').innerHTML += ITEMS.map(i => `<option>${esc(i.name)}</option>`).join('');
  $('#sDate').min = todayISO;
  $('#shipForm').addEventListener('submit', e => {
    e.preventDefault();
    const msg = `Halo Mojang.Kebaya, saya mau sewa kebaya untuk dikirim ke luar kota.\n` +
      `Kota tujuan: ${$('#sCity').value.trim()}\n` +
      `Tanggal acara: ${fmtDate($('#sDate').value)}\n` +
      `Kebaya: ${$('#sKebaya').value || 'belum memilih'}\n` +
      `Mohon info estimasi ongkirnya. Terima kasih.`;
    track('Tanya ongkir WhatsApp', { kota: $('#sCity').value.trim() });
    window.open(waLink(msg), '_blank', 'noopener');
  });
}

/* ── Form booking (booking.html) → Google Form "Booking Mojang.kebaya" ──
   Penyewa memilih "Ambil di Sukabumi" (langsung lanjut, tanpa lokasi) atau "Dikirim ke luar kota":
   lokasi HP langsung dideteksi dan WAJIB; tanpa lokasi, tombol "Lanjut" hanya menampilkan pengingat
   cara mengizinkannya. Lokasi dicatat ke Google Form "Log Lokasi Booking" (data.js → FORM_BOOKING.log);
   percobaan yang tertolak dicatat sekali (DITOLAK + jenis HP/browser) supaya admin bisa menghubungi
   penyewa. Kebaya & tanggal dicek dulu ke kalender (lihat "Cek tanggal" di bawah): kalau bentrok,
   tombol "Lanjut" ditahan dan penyewa ditawari kebaya lain yang kosong. Lalu form booking terbuka dengan
   nama, nomor WA, kebaya, tanggal & pengambilan sudah terisi. Link boleh membawa pilihan awal,
   mis. booking.html?k=aruni-navy&t=2026-11-21. */
if ($('#bookForm') && FORM_BOOKING) {
  const form = $('#bookForm'), err = $('#bErr');
  const L = lokasiForm($('#bStatus'), {
    ok: 'Lokasi tercatat untuk keamanan sewa.',
    selesai: () => {   // hasil deteksi yang ditunggu tombol "Lanjut": hapus pesan tunggu, atau ingatkan bahwa lokasi wajib
      if (!err.dataset.tunggu) return;
      delete err.dataset.tunggu;
      err.textContent = L.gagal !== null ? WAJIB : '';
    },
  });
  const WAJIB = 'Lokasi wajib untuk melanjutkan booking. Ikuti petunjuk di atas, lalu ketuk Coba lagi.';
  // pilihan pengambilan: lokasi & persetujuan hanya untuk yang dikirim ke luar kota
  const luarKota = () => form.querySelector('[name="bAmbil"]:checked')?.value === 'kirim';
  form.addEventListener('change', e => {
    if (e.target.name !== 'bAmbil') return;
    const kirim = luarKota();
    $('#bLoc').hidden = !kirim;
    $('#bAgree').disabled = !kirim;
    err.textContent = ''; delete err.dataset.tunggu;
    if (kirim && !L.pos && !L.mencari && L.gagal === null) L.cari();
  });
  let izinAwal = '';   // 'denied' = lokasi sudah diblokir sebelum ditanya (pengaturan HP/browser)
  try { navigator.permissions?.query({ name: 'geolocation' }).then(st => { izinAwal = st.state; }, () => {}); } catch (e) { /* tidak didukung */ }
  let tolakTercatat = false;
  const selKebaya = $('#bKebaya'), inTgl = $('#bTgl'), boxCek = $('#bCek');
  inTgl.min = todayISO;
  const q = new URLSearchParams(location.search);
  if (ITEMS.some(i => i.key === q.get('k'))) selKebaya.value = q.get('k');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('t') || '') && q.get('t') >= todayISO) inTgl.value = q.get('t');
  const pilihan = () => ({ item: ITEMS.find(i => i.key === selKebaya.value), tgl: inTgl.value });

  /* ── Pilih kebaya lewat foto: kartu foto & daftar pilihan selalu sama ── */
  const pickBox = $('#bPick');
  const syncPick = () => {
    if (!pickBox) return;
    pickBox.querySelectorAll('.bk-opt').forEach(b => {
      const on = b.dataset.key === selKebaya.value;
      b.setAttribute('aria-pressed', on);
      if (on) pickBox.scrollTo({ left: b.offsetLeft - (pickBox.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
    });
  };
  pickBox?.addEventListener('click', e => {
    const b = e.target.closest('.bk-opt');
    if (!b) return;
    selKebaya.value = b.dataset.key;
    selKebaya.dispatchEvent(new Event('change'));
  });
  selKebaya.addEventListener('change', syncPick);
  syncPick();

  /* ── Cek tanggal: tanya web app ketersediaan (hanya tanggal terisi, tanpa nama) ──
     Aturannya sama dengan Apps Script booking (cariBentrok): bentrok bila jarak tanggal acara dengan
     booking lain ≤ jarak minimal (Sukabumi 3 hari, luar kota 5 hari; dipakai yang terbesar dari keduanya).
     Tanggal acara booking lain ditebak dari blok kalendernya: blok 3 hari (H-1..H+1) = Sukabumi,
     blok 5 hari (H-2..H+2) = luar kota, acara = hari tengah. Blok dengan panjang lain (dibuat manual)
     dihitung hati-hati: setiap harinya dianggap terisi. Apps Script tetap mengecek ulang setelah form masuk. */
  let cek = { status: 'belum' }, nomorCek = 0;
  const setCek = (html, cls = '') => { boxCek.innerHTML = `<p class="vf-status${cls ? ' ' + cls : ''}">${html}</p>`; };
  async function cekTanggal() {
    const { item, tgl } = pilihan(), id = ++nomorCek;
    err.textContent = '';
    if (!item || !tgl) { cek = { status: 'belum' }; setCek('Pilih kebaya &amp; tanggal acara, ketersediaannya dicek otomatis.'); return; }
    if (!FORM_BOOKING.ketersediaan || !item.cal) { cek = { status: 'gagal', item, tgl }; setCek('Ketersediaan kebaya ini belum bisa dicek otomatis. Pastikan tanggalnya sudah dikonfirmasi lewat WhatsApp.', 'warn'); return; }
    const jeda = JARAK[luarKota() ? 'kirim' : 'ambil'];
    cek = { status: 'mencari', item, tgl, jeda };
    setCek(`Mengecek ketersediaan ${esc(item.name)}…`);
    const batas = new AbortController(); setTimeout(() => batas.abort(), 15000);
    try {
      const kosong = await cekSatu(item, tgl, jeda, batas.signal);
      if (id !== nomorCek) return;   // pilihan sudah berubah
      if (kosong) {
        cek = { status: 'kosong', item, tgl, jeda };
        setCek(`✓ <b>${esc(item.name)}</b> tersedia untuk ${fmtDate(tgl)}.<br>Transfer DP ${FORM_BOOKING.deposit} ke ${esc(FORM_BOOKING.rekening)}, lalu lanjutkan. DP menjadi deposit dan dikembalikan setelah kebaya kembali.`, 'ok');
        track('Cek tanggal', { hasil: 'tersedia', kebaya: item.name });
        return;
      }
      cek = { status: 'bentrok', item, tgl, jeda };
      setCek(`✕ <b>${esc(item.name)}</b> sudah dipesan di sekitar ${fmtDate(tgl)} (perlu jeda untuk ${luarKota() ? 'pengiriman' : 'pengambilan'} &amp; laundry). Pilih tanggal atau kebaya lain.<br><span class="muted">Mencari kebaya lain yang kosong…</span>`, 'warn');
      track('Cek tanggal', { hasil: 'bentrok', kebaya: item.name });
      // tawarkan kebaya lain yang kosong: series yang sama dulu
      const lain = ITEMS.filter(i => i.key !== item.key && i.cal).sort((a, b) => (b.s === item.s) - (a.s === item.s));
      const hasil = await Promise.all(lain.map(i => cekSatu(i, tgl, jeda).then(k => k && i, () => null)));
      if (id !== nomorCek) return;
      const kosong2 = hasil.filter(Boolean).slice(0, 6);
      boxCek.querySelector('.muted')?.remove();
      if (kosong2.length) {
        boxCek.insertAdjacentHTML('beforeend', '<p class="tiny">Kebaya lain yang tersedia di tanggal ini:</p><ul class="bk-saran">' +
          kosong2.map(i => `<li><button type="button" data-kebaya="${i.key}">${esc(i.name)} · ${esc(i.priceTxt)}</button></li>`).join('') + '</ul>');
      } else {
        boxCek.insertAdjacentHTML('beforeend', '<p class="tiny">Semua kebaya sudah dipesan di sekitar tanggal ini. Hubungi kami lewat WhatsApp untuk pilihan lain.</p>');
      }
    } catch (e2) {
      if (id !== nomorCek) return;
      cek = { status: 'gagal', item, tgl, jeda };
      setCek('Ketersediaan belum bisa dicek (koneksi). Coba lagi sebentar, atau pastikan tanggalnya sudah dikonfirmasi lewat WhatsApp. <button type="button" class="ulink" data-cekulang>Cek lagi</button>', 'warn');
    }
  }
  [selKebaya, inTgl].forEach(el => el.addEventListener('change', cekTanggal));
  form.addEventListener('change', e => { if (e.target.name === 'bAmbil' && pilihan().item && pilihan().tgl) cekTanggal(); });   // jeda beda Sukabumi / luar kota
  boxCek.addEventListener('click', e => {
    const b = e.target.closest('[data-kebaya]');
    if (b) { selKebaya.value = b.dataset.kebaya; syncPick(); cekTanggal(); selKebaya.focus(); }
    if (e.target.closest('[data-cekulang]')) cekTanggal();
  });
  if (pilihan().item && pilihan().tgl) cekTanggal();

  // kirim ke Google Form tanpa membuka halamannya (tetap terkirim walau halaman langsung berpindah)
  const kirimLog = data => {
    const body = new URLSearchParams(data);
    try { if (navigator.sendBeacon && navigator.sendBeacon(FORM_BOOKING.log.url, body)) return; } catch (e) { /* lanjut ke fetch */ }
    fetch(FORM_BOOKING.log.url, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {});
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    err.textContent = ''; delete err.dataset.tunggu;
    const digit = $('#bWa').value.replace(/\D/g, '').length;
    $('#bWa').setCustomValidity(digit >= 9 && digit <= 15 ? '' : 'Nomor WhatsApp tidak valid');
    if (!form.checkValidity()) {
      const bad = form.querySelector('input:invalid');
      const pesan = { bAmbil: 'Pilih Sukabumi atau Luar kota.', bKebaya: 'Pilih kebaya dulu.', bTgl: 'Isi tanggal acara (hari ini atau setelahnya).',
                      bAgree: 'Centang persetujuan dulu.', bWa: 'Isi nomor WhatsApp yang benar, contoh 081234567890.' };
      err.textContent = pesan[bad.name] || pesan[bad.id] || 'Isi nama lengkap sesuai KTP.';
      bad.focus();
      return;
    }
    // tanggal wajib sudah dicek & kosong (kalau pengecekan gagal karena koneksi, tetap boleh lanjut)
    const { item, tgl } = pilihan();
    if (cek.item !== item || cek.tgl !== tgl || cek.jeda !== JARAK[luarKota() ? 'kirim' : 'ambil']) { cekTanggal(); err.textContent = 'Ketersediaan sedang dicek. Tekan “Lanjut ke form booking” lagi setelah hasilnya muncul.'; return; }
    if (cek.status === 'mencari') { err.textContent = 'Ketersediaan sedang dicek. Tekan “Lanjut ke form booking” lagi setelah hasilnya muncul.'; return; }
    if (cek.status === 'bentrok') { err.textContent = 'Kebaya ini sudah dipesan di sekitar tanggal tersebut. Pilih tanggal atau kebaya lain.'; selKebaya.focus(); return; }
    const nama = $('#bName').value.trim(), wa = $('#bWa').value.trim();
    const kirim = luarKota();
    const f = FORM_BOOKING.isi;
    const isi = new URLSearchParams({ usp: 'pp_url', [f.nama]: nama, [f.wa]: wa, [f.pengambilan]: FORM_BOOKING.pengambilan[kirim ? 'kirim' : 'ambil'] });
    isi.set(f.kebaya, item.name);
    isi.set(f.tanggal, tgl);
    const buka = () => setTimeout(() => { location.href = `${FORM_BOOKING.url}?${isi}`; }, 150);   // beri waktu log terkirim
    if (!kirim) { track('Lanjut form booking', { pengambilan: 'Sukabumi' }); buka(); return; }   // ambil di toko: tanpa lokasi

    const g = FORM_BOOKING.log;
    const ket = ['Luar kota', PERANGKAT, `Kebaya: ${item.name}`, `Tanggal acara: ${tgl}`].join(' · ');
    // lokasi wajib: belum ada, gagal, atau sudah lebih dari 15 menit → deteksi (ulang) dan tunggu
    if (!L.segar()) {
      if (L.gagal !== null && !tolakTercatat) {   // catat sekali bahwa penyewa ini tertahan karena lokasi
        tolakTercatat = true;
        kirimLog({ [g.nama]: nama, [g.wa]: wa, [g.akurasi]: '-', [g.ket]: ket,
          [g.lokasi]: `DITOLAK, belum bisa lanjut (${LOKASI_GAGAL[L.gagal][1]}${izinAwal === 'denied' ? ', sudah diblokir sebelum ditanya' : ''})` });
        track('Booking tertahan lokasi', { alasan: LOKASI_GAGAL[L.gagal][1], perangkat: PERANGKAT });
      }
      L.cari();   // coba lagi (mungkin penyewa baru saja mengubah pengaturan)
      if (L.mencari) {
        err.textContent = 'Lokasi sedang dideteksi. Tekan “Lanjut ke form booking” lagi setelah tanda ✓ muncul.';
        err.dataset.tunggu = '1';
      } else err.textContent = WAJIB;
      return;
    }
    const p = L.pos;
    kirimLog({ [g.nama]: nama, [g.wa]: wa, [g.lokasi]: mapsUrl(p), [g.akurasi]: `${jarak(p.acc)}, ${jam(p.time)}`, [g.ket]: ket });
    track('Lanjut form booking', { pengambilan: 'luar kota', perangkat: PERANGKAT });
    buka();
  });
}

/* ── Angka di hero ── */
if ($('#statCount')) $('#statCount').textContent = ITEMS.length;
if ($('#statSeries')) $('#statSeries').textContent = seriesInfo.length;
if ($('#statMin')) $('#statMin').textContent = minPrice;

/* ── Link WhatsApp, Instagram, TikTok & Google Maps ── */
document.querySelectorAll('.js-wa').forEach(a => {
  const msg = a.dataset.msg ? decodeURIComponent(a.dataset.msg) : 'Halo Mojang.Kebaya, saya mau tanya sewa kebaya.';
  a.href = waLink(msg);
});
document.querySelectorAll('.js-ig').forEach(a => { a.href = `https://instagram.com/${KONTAK.ig}`; });
document.querySelectorAll('.js-tt').forEach(a => { a.href = `https://www.tiktok.com/@${KONTAK.tiktok}`; });
document.querySelectorAll('.js-maps').forEach(a => { if (KONTAK.maps) a.href = KONTAK.maps; });
document.querySelectorAll('.js-review').forEach(a => {
  if (KONTAK.ulasan) a.href = KONTAK.ulasan;
  a.addEventListener('click', () => track('Klik tulis ulasan', { halaman: location.pathname }));
});
// catat setiap klik ke WhatsApp (tombol mana & di halaman apa)
document.addEventListener('click', e => {
  const a = e.target.closest('.js-wa'); if (!a) return;
  track('Klik WhatsApp', { tombol: a.dataset.where || (a.classList.contains('fab') ? 'tombol melayang' : 'link'), halaman: location.pathname });
});

/* ── Katalog geser di beranda: paling laris bulan ini (TERLARIS di data.js; kosong = semua kebaya), klik → halaman kebaya ── */
const bestBox = $('#bestTrack');
const laris = TERLARIS.map(n => ITEMS.find(i => i.name.toLowerCase() === n.toLowerCase())).filter(Boolean);
if (bestBox) {
  bestBox.innerHTML = (laris.length ? laris : ITEMS).map(i => `<li><a class="best-card" href="kebaya/${i.key}">
    <img src="${i.thumb}" alt="Kebaya ${esc(i.name)}" loading="lazy" decoding="async">
    <span class="best-ser">Series ${esc(i.series)}${!laris.length && i.isNew ? ' · Baru' : ''}</span>
    <span class="best-name">${esc(i.name)}</span>
    <span class="best-price">${i.priceTxt}</span>
  </a></li>`).join('');
  $('.best').hidden = false;
  // garis posisi (bagian gelap = yang sedang terlihat) + panah geser
  const bar = $('#bestBar'), arrows = document.querySelectorAll('.best-arrow');
  const posisi = () => {
    const { scrollLeft: x, scrollWidth: w, clientWidth: c } = bestBox;
    bar.style.width = (c / w * 100) + '%';
    bar.style.marginLeft = (x / w * 100) + '%';
    arrows[0].disabled = x < 4;
    arrows[1].disabled = x + c > w - 4;
  };
  bestBox.addEventListener('scroll', posisi, { passive: true });
  addEventListener('resize', posisi);
  posisi();
  arrows.forEach(b => b.addEventListener('click', () => {
    const langkah = bestBox.querySelector('li').offsetWidth + 16; // satu kartu
    bestBox.scrollBy({ left: (b.dataset.dir === 'prev' ? -1 : 1) * langkah * (innerWidth >= 900 ? 2 : 1), behavior: 'smooth' });
  }));
}

/* ── Ulasan customer (isi di data.js → ULASAN; bagian ini tersembunyi selama masih kosong) ── */
const reviewsBox = $('#reviews');
if (reviewsBox && ULASAN.length) {
  const G = '<svg class="gr-g" viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
  const WARNA = ['#6B1E2B', '#7A8B99', '#2F7FD1', '#1E7A5F', '#B5651D'];
  const stars = n => `<span class="gr-stars" aria-label="${n} dari 5 bintang">${'★'.repeat(n)}</span>`;
  const tampilkan = (ulasan, google) => {
  reviewsBox.innerHTML = ulasan.map((u, i) => `<figure class="gr-card">
    <figcaption class="gr-who"><span class="gr-ava" style="background:${WARNA[i % WARNA.length]}" aria-hidden="true">${esc(u.nama.trim()[0].toUpperCase())}</span>
      <span><b>${esc(u.nama)}</b><small>${esc(u.waktu || '')}</small></span>${G}</figcaption>
    ${stars(u.bintang || 5)}
    <blockquote>${esc(u.teks)}</blockquote>
  </figure>`).join('');
  if (google) {
    $('#grScore').textContent = google.nilai;
    $('#grCount').textContent = `${google.jumlah} ulasan di`;
  }
  // ulasan panjang dipotong; tombol "Selengkapnya" membukanya (dicek setelah bagian ini tampil)
  setTimeout(() => reviewsBox.querySelectorAll('.gr-card').forEach(c => {
    const q = c.querySelector('blockquote');
    if (q.scrollHeight <= q.clientHeight + 2) return;
    c.insertAdjacentHTML('beforeend', '<button class="gr-more" type="button">Selengkapnya</button>');
    c.lastChild.addEventListener('click', e => { e.target.textContent = c.classList.toggle('open') ? 'Tutup' : 'Selengkapnya'; });
  }), 0);
  };
  tampilkan(ULASAN, ULASAN_GOOGLE);
  // ulasan terbaru dari Google Sheet; kalau gagal dibaca atau isinya tidak wajar, daftar dari data.js tetap tampil
  if (ULASAN_SHEET) fetch(`https://docs.google.com/spreadsheets/d/${ULASAN_SHEET}/gviz/tq?tqx=out:json&headers=1`)
    .then(r => r.text())
    .then(t => {
      const baris = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).table.rows.map(b => b.c.map(s => s ? s.v : null));
      const nilai = Number(baris[0][4]), jumlah = Number(baris[0][5]);
      const ulasan = baris.filter(b => b[0] && b[3] && b[2] >= 1 && b[2] <= 5)
        .map(b => ({ nama: String(b[0]), waktu: b[1], bintang: Math.round(b[2]), teks: b[3] }));
      if (ulasan.length && nilai >= 1 && nilai <= 5 && jumlah >= ulasan.length) tampilkan(ulasan, { nilai: nilai.toFixed(1), jumlah });
    }).catch(() => {});
  // panah geser (desktop); di HP cukup digeser dengan jari
  document.querySelectorAll('.gr-arrow').forEach(b => b.addEventListener('click', () => {
    reviewsBox.scrollBy({ left: (b.dataset.dir === 'prev' ? -1 : 1) * reviewsBox.clientWidth * 0.8, behavior: 'smooth' });
  }));
  $('#ulasan').hidden = false;
}
if ($('#syarat')) $('#footTerms').addEventListener('click', () => { $('#syarat').open = true; });

$('#year').textContent = new Date().getFullYear();

/* ── Angka menghitung naik di hero ── */
const reduceAll = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-count]').forEach(el => {
  const end = +el.textContent;
  el.dataset.end = end;
  if (reduceAll || !end) return;
  // memakai timer biasa (bukan requestAnimationFrame) supaya angka akhir selalu tercapai
  const t0 = Date.now() + 700, dur = 1200;
  el.textContent = '0';
  const tick = () => {
    const p = Math.min(1, Math.max(0, (Date.now() - t0) / dur));
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) setTimeout(tick, 30);
  };
  setTimeout(tick, 700);
});

/* ── Header & garis progres baca ── */
const topBar = $('#top'), prog = $('#progress');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (prog) prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  topBar.classList.toggle('scrolled', scrollY > 20);
}
onScroll();
addEventListener('scroll', onScroll, { passive: true });

/* ── Pengaman animasi: jika jam animasi browser tidak berjalan
   (tab di latar belakang, mode hemat daya, perekam layar), tampilkan semua konten langsung ── */
const t0anim = document.timeline ? document.timeline.currentTime : null;
setTimeout(() => {
  if (document.timeline && document.timeline.currentTime - t0anim < 300) {
    document.documentElement.classList.remove('anim');
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = el.dataset.end; });
  }
}, 1800);

/* ── Animasi muncul saat digulir ── */
function revealCheck() {
  document.querySelectorAll('.reveal:not(.in), .mask:not(.in)').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight * .92) el.classList.add('in');
  });
}
revealCheck();
addEventListener('scroll', revealCheck, { passive: true });
addEventListener('resize', revealCheck);
addEventListener('load', revealCheck);

if ('IntersectionObserver' in window) {
  // tombol Chat melayang disembunyikan saat ajakan, footer & tombol foto pembuka (HP) terlihat (tombolnya sudah ada di sana)
  const fab = $('.fab');
  const seen = new Set();
  const fo = new IntersectionObserver(entries => {
    entries.forEach(en => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target));
    fab.classList.toggle('hide', seen.size > 0);
  });
  document.querySelectorAll('.cta, .foot, .hero-btns').forEach(el => fo.observe(el));
}

/* ── Foto pembuka di HP/tablet: titik penanda foto yang sedang tampil ── */
const heroTrack = $('#heroTrack'), heroDots = $('#heroDots');
if (heroTrack && heroDots) {
  const dots = [...heroDots.children];
  const syncDots = () => {
    const n = Math.round(heroTrack.scrollLeft / Math.max(1, heroTrack.clientWidth));
    dots.forEach((d, k) => d.classList.toggle('on', k === n));
  };
  heroTrack.addEventListener('scroll', syncDots, { passive: true });
  addEventListener('resize', syncDots);

  /* Geser otomatis tiap 4,5 detik (hanya HP/tablet). Berhenti saat disentuh/digeser lalu
     lanjut 6 detik kemudian; berhenti saat bagian ini tidak terlihat, tab di latar belakang,
     atau pengunjung mematikan animasi di perangkatnya. */
  const narrow = matchMedia('(max-width: 899px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let timer = null, resumeTimer = null, inView = true;
  const stopAuto = () => { clearInterval(timer); timer = null; };
  const nextSlide = () => {
    const count = heroTrack.children.length, w = heroTrack.clientWidth;
    const n = Math.round(heroTrack.scrollLeft / Math.max(1, w));
    heroTrack.scrollTo({ left: ((n + 1) % count) * w, behavior: 'smooth' });
  };
  const startAuto = () => {
    stopAuto();
    if (narrow.matches && !calm.matches && inView && !document.hidden) timer = setInterval(nextSlide, 4500);
  };
  const userActive = () => { stopAuto(); clearTimeout(resumeTimer); resumeTimer = setTimeout(startAuto, 6000); };
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(ev => heroTrack.addEventListener(ev, userActive, { passive: true }));
  document.addEventListener('visibilitychange', startAuto);
  if (narrow.addEventListener) narrow.addEventListener('change', startAuto);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; startAuto(); }, { threshold: 0.4 }).observe(heroTrack);
  }
  startAuto();
}

/* ── Pembuka "Satu set, tiga hari": ganti kebaya, harga diambil dari data.js ── */
const set = $('#set');
if (set) {
  const foto = $('#setFoto'), tombol = [...set.querySelectorAll('[data-k]')];
  const alamat = k => `image/editorial/set-${k}.webp`;
  const isi = b => {
    const it = ITEMS.find(i => i.key === b.dataset.k), nama = b.getAttribute('aria-label');
    $('#setNama').textContent = nama;
    if (it) $('#setHarga').textContent = it.priceTxt;
    $('#setLihat').href = `kebaya/${b.dataset.k}`;
    return nama;
  };
  isi(tombol[0]);
  let giliran = 0;
  tombol.forEach(b => b.addEventListener('click', async () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    const g = ++giliran, baru = new Image();
    tombol.forEach(t => t.setAttribute('aria-pressed', t === b));
    const nama = isi(b);
    set.classList.add('ganti');
    baru.src = alamat(b.dataset.k);
    await Promise.all([baru.decode().catch(() => {}), new Promise(r => setTimeout(r, 350))]);
    if (g !== giliran) return;   // sudah menekan warna lain
    foto.src = baru.src;
    foto.alt = `Satu set ${nama}: hijab, veil, kebaya, dan rok songket`;
    set.style.backgroundColor = b.dataset.bg;
    set.classList.remove('ganti');
  }));
  addEventListener('load', () => setTimeout(() => tombol.forEach(b => { new Image().src = alamat(b.dataset.k); }), 1500));
}

/* ── Tombol melayang "Lihat katalog" (beranda): menyingkir sementara saat akan
   menutupi tulisan di foto (Koleksi Baru, Series …), sembunyi saat footer terlihat ── */
const floatCta = $('#floatCta');
if (floatCta) {
  const foot = $('.foot');
  const caps = [...document.querySelectorAll('.hero-cap')];
  const checkFloat = () => {
    const p = floatCta.getBoundingClientRect(), pad = 12;
    const coversCaption = caps.some(c => {
      const r = c.getBoundingClientRect();
      return r.bottom > p.top - pad && r.top < p.bottom + pad && r.right > p.left - pad && r.left < p.right + pad;
    });
    const atFoot = foot && foot.getBoundingClientRect().top < innerHeight - 40;
    floatCta.classList.toggle('hide', coversCaption || !!atFoot);
  };
  checkFloat();
  setTimeout(checkFloat, 0);   // cek ulang setelah katalog selesai digambar (bagian "Mulai" di bawah)
  addEventListener('load', checkFloat);
  addEventListener('scroll', checkFloat, { passive: true });
  addEventListener('resize', checkFloat);
}

/* ── Mulai ── */
update();
if (state.tgl) cariTanggal();
const startKey = q.get('k');
if (sheet && startKey && ITEMS.some(i => i.key === startKey)) {
  history.replaceState(null, '', syncUrl());
  openDetail(startKey, true);
}
})();
