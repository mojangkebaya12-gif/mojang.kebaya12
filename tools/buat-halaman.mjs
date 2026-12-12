#!/usr/bin/env node
/* =============================================================
   MOJANG.KEBAYA — PEMBUAT HALAMAN OTOMATIS
   Jalankan setiap kali assets/js/data.js diubah:

       node tools/buat-halaman.mjs

   Yang dibuat / diperbarui:
     kebaya/<nama>.html  satu halaman per kebaya (judul, foto & harga sendiri,
                         supaya muncul di Google dan rapi saat dibagikan di WA)
     404.html            halaman "tidak ditemukan"
     booking.html        pintu masuk form booking (Google Form) + deteksi lokasi HP
     panduan/…           artikel panduan (isi di tools/panduan.mjs) + daftar artikel
     sitemap.xml         daftar halaman untuk Google
     robots.txt          menunjuk ke sitemap
     llms.txt            ringkasan toko untuk bot AI (ChatGPT, Gemini, dll.)
     index.html          penanda Tanya Jawab (FAQPage) di <head>, dari teks Tanya Jawab
     katalog.html        daftar kebaya statis (untuk Google & tanpa JavaScript)
                         di antara penanda AUTO:GRID dan AUTO:ITEMLIST
     ?v=… pada link      tanda versi CSS/JS di semua halaman, supaya browser
                         selalu memuat file terbaru (jalankan juga setelah
                         mengubah site.css atau site.js)

   Header, menu & footer disalin dari katalog.html, jadi cukup ubah di sana.
   Jika nanti memakai domain sendiri, ganti SITE di bawah.
   ============================================================= */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { daftarArtikel } from './panduan.mjs';
import { bersih } from './link-bersih.mjs';

const SITE = 'https://www.mojangkebaya.id';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wr = (f, txt) => {   // setiap halaman/sitemap/llms ditulis dengan link tanpa .html
  fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, f), /\.(html|xml|txt)$/.test(f) ? bersih(txt, SITE) : txt);
};
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const abs = p => `${SITE}/${p}`;

/* ── Data kebaya ── */
const ctx = { window: {} };
vm.runInNewContext(rd('assets/js/data.js'), ctx);
const { KONTAK, SERIES, FAMILIES, ITEMS } = ctx.window.MOJANG_DATA;
const minPrice = Math.min(...ITEMS.map(i => i.price));

/* ── 0. Tanda versi (?v=…) pada link CSS/JS: berubah otomatis setiap isi file berubah,
        jadi browser tidak memakai salinan lama ── */
const ASSETS = ['assets/css/site.css', 'assets/js/site.js', 'assets/js/data.js',
  'image/og/beranda.jpg', 'image/og/katalog.jpg'];   // gambar pratinjau link: ?v= baru tiap gambar diganti (lewati cache WhatsApp)
const V = Object.fromEntries(ASSETS.map(a => [a, crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, a))).digest('hex').slice(0, 8)]));
const stamp = html => ASSETS.reduce((h, a) => h.replace(new RegExp(`(${a.replace(/\./g, '\\.')})(\\?v=[0-9a-f]+)?"`, 'g'), `$1?v=${V[a]}"`), html);
for (const f of ['index.html', 'katalog.html']) wr(f, stamp(rd(f)));

/* ── 0b. Tanya Jawab di index.html → penanda FAQPage (Google & bot AI bisa mengutip jawabannya).
         Cukup ubah teks Tanya Jawab di index.html; penanda di <head> ikut diperbarui. ── */
const strip = h => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const beranda = rd('index.html');
const FAQ = [...((beranda.match(/<dl class="qa">([\s\S]*?)<\/dl>/) || [])[1] || '').matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)]
  .map(m => ({ q: strip(m[1]), a: strip(m[2]) }));
const CARA = [...((beranda.match(/<ol class="steps">([\s\S]*?)<\/ol>/) || [])[1] || '').matchAll(/<li><b>([\s\S]*?)<\/b>([\s\S]*?)<\/li>/g)]
  .map(m => ({ t: strip(m[1]), d: strip(m[2]) }));
const TOKO = JSON.parse(beranda.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
if (!FAQ.length || !CARA.length) throw new Error('Tanya Jawab / Cara sewa di index.html tidak ditemukan');
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
const beranda2 = beranda.replace(/(<!-- AUTO:FAQ[\s\S]*?-->)[\s\S]*?(\s*<!-- \/AUTO:FAQ -->)/,
  (_, a, b) => `${a}\n  <script type="application/ld+json">\n${JSON.stringify(faqLd, null, 2)}\n  </script>${b}`);
if (beranda2 === beranda && !beranda.includes('"FAQPage"')) throw new Error('Penanda AUTO:FAQ di index.html tidak ditemukan');
wr('index.html', beranda2);

/* ── Bagian bersama, disalin dari katalog.html ── */
const katalog = rd('katalog.html');
const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`Penanda tidak ditemukan: ${a} … ${b}`); return s.slice(i, j); };
const headShared = between(katalog, '  <link rel="preconnect"', '  <!-- AUTO:ITEMLIST');   // huruf, CSS, ikon, statistik
const svgIcons = between(katalog, '<svg width="0"', '<a class="skip"');
const topAndMenu = between(katalog, '<p class="topbar">', '<main>');
const footAndFab = between(katalog, '<footer class="foot">', '<!-- DETAIL KEBAYA -->');

// ubah link relatif (index.html, image/…, assets/…) agar benar dari folder lain
const fixLinks = (html, prefix) => html.replace(/\b(href|src)="(?!https?:|#|\/|mailto:|tel:|data:)([^"]+)"/g, (_, a, u) => `${a}="${prefix}${u}"`);
const chrome = prefix => ({
  head: fixLinks(headShared, prefix),
  top: fixLinks(topAndMenu, prefix).replace(' aria-current="page"', ''),
  foot: fixLinks(footAndFab, prefix),
  scripts: stamp(`<script src="${prefix}assets/js/data.js"></script>\n<script src="${prefix}assets/js/site.js"></script>`),
});

function page({ prefix, title, desc, canonical, image, imageMeta, type = 'website', robots = '', jsonld = [], main }) {
  const c = chrome(prefix);
  return `<!DOCTYPE html>
<html lang="id" data-root="${prefix}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
${canonical ? `  <link rel="canonical" href="${canonical}">\n` : ''}${robots ? `  <meta name="robots" content="${robots}">\n` : ''}  <meta name="theme-color" content="#FFFFFF">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Mojang.Kebaya">
  <meta property="og:locale" content="id_ID">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
${canonical ? `  <meta property="og:url" content="${canonical}">\n` : ''}  <meta property="og:image" content="${image}">
${imageMeta ? `  <meta property="og:image:width" content="${imageMeta.w}">\n  <meta property="og:image:height" content="${imageMeta.h}">\n  <meta property="og:image:alt" content="${esc(imageMeta.alt)}">\n` : ''}  <meta name="twitter:card" content="summary_large_image">

${c.head}${jsonld.map(j => `  <script type="application/ld+json">\n${JSON.stringify(j, null, 2)}\n  </script>\n`).join('')}</head>
<body class="page-sub">
<!-- Dibuat otomatis oleh tools/buat-halaman.mjs dari assets/js/data.js — jangan diedit langsung. -->

${svgIcons}<a class="skip" href="#konten">Langsung ke konten</a>

${c.top}<main id="konten">
${main}
</main>

${c.foot}
${c.scripts}
</body>
</html>
`;
}

/* ── 1. Halaman tiap kebaya ── */
fs.rmSync(path.join(ROOT, 'kebaya'), { recursive: true, force: true });
for (const i of ITEMS) {
  const url = abs(`kebaya/${i.key}.html`);
  const ser = SERIES[i.s];
  const ld = i.ld || 'ukuran LD bisa ditanyakan via WhatsApp';
  const desc = `Sewa kebaya full payet ${i.name} di Sukabumi: ${i.priceTxt} untuk 3 hari, ${ld}. Free laundry & resize, ambil di Sukabumi atau kirim ke seluruh Pulau Jawa.`;
  const photos = [...i.photos, ...i.cust];
  const sibs = ITEMS.filter(x => x.s === i.s);
  const msg = `Halo Mojang.Kebaya, saya mau booking kebaya:\nKebaya: ${i.name} (${i.priceTxt})\nTanggal acara: ...\nNama: ...\nAmbil di Sukabumi / kirim ke: ...\n\nLink: ${url}`;

  const main = `  <nav class="crumbs" aria-label="Lokasi halaman"><a href="../index.html">Beranda</a> / <a href="../katalog.html">Katalog</a> / <a href="../katalog.html?series=${i.s}">${esc(i.series)}</a> / <span aria-current="page">${esc(i.color)}</span></nav>
  <article class="kb">
    <div class="kb-photos" tabindex="0" aria-label="Foto kebaya ${esc(i.name)}">
${photos.map((src, n) => `      <img src="../${src}" alt="${n < i.photos.length ? `Kebaya ${esc(i.name)} foto ${n + 1}` : `Customer memakai kebaya ${esc(i.name)}`}" ${n ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('\n')}
    </div>
    <div class="kb-info">
      <p class="caps muted">Series ${esc(i.series)}${i.isNew ? ' · Baru' : ''}</p>
      <h1>Sewa Kebaya ${esc(i.name)}</h1>
      <p class="d-price">${i.priceTxt} <small>/ sewa 3 hari</small></p>
      <p class="d-ld">${i.ld ? `Ukuran ${esc(i.ld)} · bisa resize gratis` : 'Tanya ukuran LD via WhatsApp · bisa resize gratis'}</p>
      <p class="kb-desc">${esc(ser.desc)} Sudah satu paket lengkap, sudah dicuci, dan ukurannya disesuaikan gratis. Ambil di Sukabumi atau kami kirim ke seluruh Pulau Jawa.</p>
      <div class="kb-cta">
        <a class="btn btn-dark js-wa" data-where="halaman kebaya" data-msg="${encodeURIComponent(msg)}" href="https://wa.me/${KONTAK.wa}" target="_blank" rel="noopener">Booking via WhatsApp</a>
        <a class="ulink" href="../katalog.html?k=${i.key}">Cek tanggal tersedia</a>
      </div>
      <p class="label">Isi paket</p>
      <ul class="kb-pkg">
${[i.ld, ...i.pkg].filter(Boolean).map(p => `        <li>${esc(p)}</li>`).join('\n')}
      </ul>
${sibs.length > 1 ? `      <p class="label">Warna lain series ${esc(i.series)}</p>
      <div class="kb-sibs">
${sibs.map(x => `        <a href="${x.key}.html"${x.key === i.key ? ' aria-current="page"' : ''}><i style="background:${x.hex}"></i>${esc(x.color)}</a>`).join('\n')}
      </div>` : ''}
    </div>
  </article>`;

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'Product',
      name: `Kebaya ${i.name}`, image: photos.slice(0, 5).map(abs), description: desc,
      brand: { '@type': 'Brand', name: 'Mojang.Kebaya' }, category: 'Sewa kebaya',
      offers: { '@type': 'Offer', url, priceCurrency: 'IDR', price: i.price * 1000, availability: 'https://schema.org/InStock',
                seller: { '@type': 'Organization', name: 'Mojang.Kebaya' } },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [['Beranda', `${SITE}/`], ['Katalog', abs('katalog.html')], [i.name, url]]
        .map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })),
    },
  ];
  wr(`kebaya/${i.key}.html`, page({ prefix: '../', title: `Sewa Kebaya ${i.name} – Mojang.Kebaya Sukabumi`, desc, canonical: url, image: abs(i.photos[0]), type: 'product', jsonld, main }));
}

/* ── 2. Halaman 404 (dipakai Vercel untuk alamat yang tidak ada) ── */
wr('404.html', page({
  prefix: '/', title: 'Halaman tidak ditemukan – Mojang.Kebaya', robots: 'noindex',
  desc: 'Halaman yang Anda cari tidak ditemukan. Lihat katalog sewa kebaya Mojang.Kebaya.',
  image: abs('image/editorial/manekin-geulis-burgundy.jpg'),
  main: `  <section class="notfound">
    <p class="caps muted">404</p>
    <h1>Halaman tidak ditemukan</h1>
    <p>Mungkin link-nya sudah berubah. Silakan lihat katalog atau kembali ke beranda.</p>
    <div class="hero-actions">
      <a class="hero-btn" href="/katalog.html">Lihat katalog</a>
      <a class="hero-link" href="/index.html">Ke beranda</a>
    </div>
  </section>`,
}));

/* ── 2b. Artikel panduan (isi di tools/panduan.mjs) ── */
const today = new Date().toISOString().slice(0, 10);
const tglID = d => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const ARTIKEL = daftarArtikel({ ITEMS, SERIES, FAMILIES, esc });
// tanggal terbit disimpan di panduan/tanggal.json supaya tidak berubah setiap kali pembuat halaman dijalankan
const tglFile = 'panduan/tanggal.json';
const TGL = fs.existsSync(path.join(ROOT, tglFile)) ? JSON.parse(rd(tglFile)) : {};
for (const a of ARTIKEL) TGL[a.slug] ||= today;
fs.rmSync(path.join(ROOT, 'panduan'), { recursive: true, force: true });
wr(tglFile, JSON.stringify(TGL, null, 2) + '\n');
const fotoM = src => src.replace('image/editorial/', 'image/editorial/m/');
const imgTag = (src, alt, extra = '') => `<img src="../${src}" srcset="../${fotoM(src)} 600w, ../${src} 800w" sizes="(min-width: 760px) 720px, 100vw" alt="${esc(alt)}" decoding="async"${extra}>`;
const ctaArtikel = `    <div class="art-cta">
      <a class="btn btn-dark" href="../katalog.html">Lihat katalog</a>
      <a class="btn js-wa" data-where="artikel panduan" href="https://wa.me/${KONTAK.wa}" target="_blank" rel="noopener">Tanya via WhatsApp</a>
    </div>`;

for (const a of ARTIKEL) {
  const url = abs(`panduan/${a.slug}.html`);
  const lain = ARTIKEL.filter(x => x !== a);
  const main = `  <nav class="crumbs" aria-label="Lokasi halaman"><a href="../index.html">Beranda</a> / <a href="index.html">Panduan</a> / <span aria-current="page">${esc(a.judul.split(':')[0])}</span></nav>
  <article class="art">
    <header class="art-head">
      <p class="caps muted">Panduan</p>
      <h1>${esc(a.judul)}</h1>
      <p class="art-meta">Mojang.Kebaya · ${tglID(TGL[a.slug])}</p>
    </header>
    <figure class="art-photo">${imgTag(a.foto, a.fotoAlt, ' fetchpriority="high"')}</figure>
${a.isi}
${ctaArtikel}
${lain.length ? `    <nav class="art-more" aria-label="Artikel lain">
      <p class="label">Baca juga</p>
${lain.map(x => `      <a href="${x.slug}.html">${esc(x.judul)}</a>`).join('\n')}
    </nav>` : ''}
  </article>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.judul, description: a.ringkas, image: [abs(a.foto)],
      datePublished: TGL[a.slug], dateModified: today, mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'Mojang.Kebaya', url: `${SITE}/` },
      publisher: { '@type': 'Organization', name: 'Mojang.Kebaya', logo: { '@type': 'ImageObject', url: abs('image/logo/apple-touch-icon.png') } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [['Beranda', `${SITE}/`], ['Panduan', abs('panduan/index.html')], [a.judul, url]]
        .map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) },
  ];
  wr(`panduan/${a.slug}.html`, page({ prefix: '../', title: `${a.judul} – Mojang.Kebaya`, desc: a.ringkas, canonical: url, image: abs(a.foto), type: 'article', jsonld, main }));
}

wr('panduan/index.html', page({
  prefix: '../', title: 'Panduan Sewa Kebaya – Mojang.Kebaya Sukabumi', canonical: abs('panduan/index.html'),
  desc: 'Panduan sewa kebaya wisuda & lamaran dari Mojang.Kebaya Sukabumi: harga, cara booking, ukuran, dan tips memilih warna kebaya.',
  image: abs(ARTIKEL[0].foto),
  main: `  <nav class="crumbs" aria-label="Lokasi halaman"><a href="../index.html">Beranda</a> / <span aria-current="page">Panduan</span></nav>
  <section class="pg">
    <header class="pg-head">
      <p class="caps muted">Panduan</p>
      <h1>Panduan sewa kebaya</h1>
      <p>Harga, cara booking, ukuran, dan tips memilih kebaya untuk wisuda, lamaran dan hari istimewa.</p>
    </header>
    <ul class="pg-list">
${ARTIKEL.map((a, n) => `      <li class="pg-card"><a href="../panduan/${a.slug}.html">${imgTag(a.foto, a.fotoAlt, n ? ' loading="lazy"' : '').replace('sizes="(min-width: 760px) 720px, 100vw"', 'sizes="(min-width: 700px) 50vw, 100vw"')}<h2>${esc(a.judul)}</h2><p>${esc(a.ringkas)}</p></a></li>`).join('\n')}
    </ul>
  </section>`,
}));

/* ── 2c. Form booking (booking.html) ──
        Pintu masuk ke Google Form booking. Penyewa memilih ambil di Sukabumi / dikirim ke luar
        kota; untuk luar kota, lokasi HP wajib dan dicatat ke Google Form "Log Lokasi Booking".
        Kebaya & tanggal dicek dulu ke kalender (web app ketersediaan, data.js → FORM_BOOKING.ketersediaan):
        kalau bentrok, penyewa tidak bisa lanjut dan ditawari kebaya lain yang kosong.
        Lalu form booking terbuka dengan nama, nomor WA, kebaya, tanggal & pengambilan terisi. Alamat Google Form ada di data.js (FORM_BOOKING).
        Tidak masuk sitemap (noindex): link-nya dibagikan admin. Logika ada di site.js. */
wr('booking.html', page({
  prefix: '', title: 'Form Booking – Mojang.Kebaya', robots: 'noindex',
  desc: 'Isi data booking setelah tanggal dicek & DP Rp100.000 ditransfer.',
  // gambar pratinjau link (WhatsApp dll.): 1200x630 gaya kartu undangan, logo emas + "Form Booking" (tools/og-gambar.swift)
  image: abs('image/og/booking.jpg') + '?v=' + crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'image/og/booking.jpg'))).digest('hex').slice(0, 8),   // ?v= berubah tiap gambar diganti (lewati cache WhatsApp)
  imageMeta: { w: 1200, h: 630, alt: 'Form Booking Mojang.Kebaya, sewa kebaya Sukabumi & se-Pulau Jawa' },
  main: `  <nav class="crumbs" aria-label="Lokasi halaman"><a href="index.html">Beranda</a> / <span aria-current="page">Form booking</span></nav>
  <section class="vf">
    <header class="pg-head">
      <p class="caps muted">Booking</p>
      <h1>Form booking</h1>
      <p>Pilih kebaya &amp; tanggal acara, ketersediaannya langsung dicek. Kalau tersedia, transfer DP Rp100.000 (menjadi deposit, dikembalikan setelah kebaya kembali) lalu lanjut ke form booking lengkap.</p>
    </header>
    <form class="vf-form" id="bookForm" novalidate>
      <fieldset class="vf-pick">
        <legend class="label">Pengambilan</legend>
        <label><input type="radio" name="bAmbil" value="ambil" required><span>Sukabumi</span></label>
        <label><input type="radio" name="bAmbil" value="kirim" required><span>Luar kota</span></label>
      </fieldset>
      <p class="label" id="bPickLbl">Kebaya <span class="bk-hint">geser &amp; ketuk foto untuk memilih</span></p>
      <div class="bk-pick" id="bPick" role="group" aria-labelledby="bPickLbl">
${ITEMS.map(i => `        <button class="bk-opt" type="button" data-key="${i.key}" aria-pressed="false"><img src="${i.thumb}" alt="" width="480" height="640" loading="lazy" decoding="async"><span>${esc(i.name)}</span><small>${esc(i.priceTxt)}</small></button>`).join('\n')}
      </div>
      <label class="label" for="bKebaya">Kebaya terpilih</label>
      <select id="bKebaya" required>
        <option value="">Pilih kebaya</option>
${ITEMS.map(i => `        <option value="${i.key}">${esc(i.name)} · ${esc(i.priceTxt)}</option>`).join('\n')}
      </select>
      <label class="label" for="bTgl">Tanggal acara</label>
      <input id="bTgl" type="date" required>
      <div class="bk-cek" id="bCek" role="status" aria-live="polite"><p class="vf-status">Pilih kebaya &amp; tanggal acara, ketersediaannya dicek otomatis.</p></div>
      <label class="label" for="bName">Nama lengkap (sesuai KTP)</label>
      <input id="bName" type="text" required autocomplete="name">
      <label class="label" for="bWa">Nomor WhatsApp</label>
      <input id="bWa" type="tel" inputmode="tel" required autocomplete="tel" placeholder="Contoh: 081234567890">
      <div class="vf-loc" id="bLoc" hidden>
        <p class="vf-status" id="bStatus" role="status" aria-live="polite">Untuk pengiriman luar kota, lokasi HP <b>wajib</b> dibagikan. Nyalakan GPS, lalu pilih <b>Izinkan</b> saat browser meminta izin lokasi.</p>
        <label class="vf-ok"><input type="checkbox" id="bAgree" required disabled><span>Saya setuju lokasi HP saya dicatat oleh Mojang.Kebaya untuk keamanan sewa ini.</span></label>
      </div>
      <button class="btn btn-dark" type="submit">Lanjut ke form booking</button>
      <p class="vf-err" id="bErr" role="alert"></p>
    </form>
    <div class="vf-note">
      <p class="caps">Privasi</p>
      <ul>
        <li>Lokasi hanya diminta untuk pengiriman luar kota: dideteksi sekali, dan hanya jika Anda mengizinkannya di browser. Tidak ada pelacakan di latar belakang.</li>
        <li>Nama, nomor WhatsApp dan lokasi tersimpan di formulir Google milik Mojang.Kebaya, hanya untuk keamanan sewa ini, dan dihapus paling lambat 30 hari setelah kebaya kembali.</li>
      </ul>
    </div>
  </section>`,
}));

/* ── 3. sitemap.xml & robots.txt ── */
const urls = [`${SITE}/`, abs('katalog.html'), ...ITEMS.map(i => abs(`kebaya/${i.key}.html`)), abs('panduan/index.html'), ...ARTIKEL.map(a => abs(`panduan/${a.slug}.html`))];
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
wr('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

/* ── 3b. llms.txt: ringkasan toko untuk bot AI (ChatGPT, Gemini, Claude, Perplexity …).
         Semua diambil dari data.js, index.html & artikel, jadi selalu sama dengan website. ── */
const maxPrice = Math.max(...ITEMS.map(i => i.price));
const rb = n => 'Rp' + (n * 1000).toLocaleString('id-ID');
const ad = TOKO.address;
const veils = [...new Set(Object.values(SERIES).map(x => x.veil))];
const pkgAll = [...new Set(ITEMS.flatMap(i => i.pkg))].filter(p => !veils.includes(p))
  .flatMap(p => p === 'Ciput Tile' ? [p, veils.map(v => `${v} (${Object.values(SERIES).filter(x => x.veil === v).map(x => x.name).join(', ')})`).join(' atau ')] : [p]);
const llms = `# Mojang.Kebaya

> Sewa kebaya full payet di Sukabumi, Jawa Barat, untuk wisuda, lamaran dan hari istimewa. Harga sewa ${rb(minPrice)}–${rb(maxPrice)} untuk 3 hari, satu paket lengkap, free laundry & free resize, dan bisa dikirim ke seluruh Pulau Jawa.

Mojang.Kebaya adalah usaha sewa kebaya di Kota Sukabumi dengan ${ITEMS.length} pilihan kebaya dalam ${Object.keys(SERIES).length} series. Booking cukup lewat WhatsApp; ketersediaan tanggal bisa dicek di halaman setiap kebaya.

## Info toko

- Alamat: ${ad.streetAddress}, ${ad.addressLocality}, ${ad.addressRegion} ${ad.postalCode} (Google Maps: ${KONTAK.maps})
- Jam buka: kunjungan & fitting dengan janji temu (by appointment) lewat WhatsApp
- WhatsApp: ${KONTAK.waTxt} (https://wa.me/${KONTAK.wa})
- Instagram: https://instagram.com/${KONTAK.ig}
- TikTok: https://www.tiktok.com/@${KONTAK.tiktok}
- Pengiriman: Banten, DKI Jakarta, Jawa Barat, Jawa Tengah, DI Yogyakarta dan Jawa Timur. Kebaya tiba H-1, ongkir ditanggung penyewa.
- Masa sewa: 3 hari (H-1 ambil, hari H pakai, H+1 kembali)

## Isi paket sewa

${pkgAll.map(p => `- ${p}`).join('\n')}

## Cara sewa

${CARA.map((c, n) => `${n + 1}. ${c.t}: ${c.d}`).join('\n')}

## Tanya jawab

${FAQ.map(f => `- ${f.q} ${f.a}`).join('\n')}

## Koleksi kebaya

${Object.entries(SERIES).map(([s, ser]) => `### Series ${ser.name}${ser.unggulan ? ' (series unggulan)' : ''}

${ser.desc}${ser.ld ? ` Ukuran: ${ser.ld}.` : ''}

${ITEMS.filter(i => i.s === s).map(i => `- [Kebaya ${i.name}](${abs(`kebaya/${i.key}.html`)}): ${i.priceTxt} / 3 hari${i.isNew ? ' (baru)' : ''}`).join('\n')}`).join('\n\n')}

## Panduan

${ARTIKEL.map(a => `- [${strip(a.judul)}](${abs(`panduan/${a.slug}.html`)}): ${strip(a.ringkas)}`).join('\n')}

## Halaman lain

- [Beranda](${SITE}/): info sewa, cara sewa, pengiriman dan tanya jawab
- [Katalog](${abs('katalog.html')}): semua kebaya dengan filter series, warna dan harga
- [Booking](${abs('booking.html')}): form booking online
`;
wr('llms.txt', llms);

/* ── 4. Daftar statis di katalog.html (Google & tanpa JavaScript) ── */
const grid = ITEMS.map(i => `      <li class="card"><a class="card-btn" href="kebaya/${i.key}.html"><span class="card-img"><img class="main" src="${i.thumb}" alt="Kebaya ${esc(i.name)}" loading="lazy"></span><span class="card-info"><span class="card-ser">${esc(i.series)}</span><span class="card-name">${esc(i.color)}</span><span class="card-row"><span class="card-sub">Sewa 3 hari</span><span class="card-price">${i.priceTxt}</span></span></span></a></li>`).join('\n');
const itemList = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Katalog sewa kebaya Mojang.Kebaya',
  itemListElement: ITEMS.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: `Kebaya ${i.name}`, url: abs(`kebaya/${i.key}.html`) })) };
let kat = katalog
  .replace(/(<!-- AUTO:GRID[\s\S]*?-->)[\s\S]*?(\s*<!-- \/AUTO:GRID -->)/, `$1\n${grid}$2`)
  .replace(/(<!-- AUTO:ITEMLIST[\s\S]*?-->)[\s\S]*?(\s*<!-- \/AUTO:ITEMLIST -->)/, `$1\n  <script type="application/ld+json">\n${JSON.stringify(itemList, null, 2)}\n  </script>$2`);
if (kat === katalog && !katalog.includes('kebaya/')) throw new Error('Penanda AUTO di katalog.html tidak ditemukan');
wr('katalog.html', kat);

console.log(`Selesai: ${ITEMS.length} halaman kebaya, ${ARTIKEL.length} artikel panduan, 404.html, booking.html, sitemap.xml (${urls.length} alamat), robots.txt, llms.txt, FAQ (${FAQ.length} tanya-jawab), katalog.html diperbarui. Harga mulai Rp${minPrice}rb.`);
