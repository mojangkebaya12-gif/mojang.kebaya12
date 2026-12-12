/* =============================================================
   MOJANG.KEBAYA — ILUSTRASI CARA MENGUKUR BADAN (SVG)
   Dipakai di artikel panduan (tools/panduan.mjs). Semua gambar
   digambar dengan kode: ringan, tajam di HP, tanpa file gambar.
   Sosok: perempuan berhijab, atasan krem, rok marun; meteran jahit
   kuning dengan garis skala.
   ============================================================= */

const C = {
  kulit: '#EEC9AC', hijab: '#C99597', hijabTua: '#A9777B', atasan: '#FBF4EC',
  rok: '#5A1426', garis: '#3B2A2A', meteran: '#EDBE4C', meteranTua: '#C3922A',
  tepi: '#9C7419', tik: '#4F3B0C', latar: '#F5ECE4', lantai: '#E7D9CD',
  marun: '#5A1426', hijau: '#1E7A4C', merah: '#B3261E', pipi: '#E59A93',
};

let nomor = 0;
const uid = () => `mk${++nomor}`;
const f = n => +n.toFixed(1);

const gradien = id => `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${C.meteranTua}"/><stop offset=".14" stop-color="${C.meteran}"/>
      <stop offset=".86" stop-color="${C.meteran}"/><stop offset="1" stop-color="${C.meteranTua}"/>
    </linearGradient></defs>`;

/* Meteran yang melingkar di badan: bagian depan terlihat melengkung sedikit. */
function pitaLingkar(g, x1, x2, y, sag, w = 7) {
  const cx = (x1 + x2) / 2;
  const titik = t => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2,
    (1 - t) ** 2 * y + 2 * (1 - t) * t * (y + 2 * sag) + t * t * y];
  const k = Math.round((x2 - x1) / 3.2);
  let tik = '';
  for (let i = 1; i < k; i++) {
    const [x, yy] = titik(i / k);
    tik += `M${f(x)} ${f(yy)}v${i % 5 ? f(w * 0.32) : f(w * 0.62)}`;
  }
  return `<path d="M${x1} ${y} Q${cx} ${y + 2 * sag} ${x2} ${y} L${x2} ${y + w} Q${cx} ${y + w + 2 * sag} ${x1} ${y + w} Z" fill="url(#${g})" stroke="${C.tepi}" stroke-width=".8"/>
        <path d="${tik}" stroke="${C.tik}" stroke-width=".6"/>`;
}

/* Meteran lurus (panjang lengan, ujung meteran, close-up). */
function pitaLurus(xa, ya, xb, yb, { w = 7, jarak = 3.2, ujung = true } = {}) {
  const L = Math.hypot(xb - xa, yb - ya), dx = (xb - xa) / L, dy = (yb - ya) / L;
  const nx = -dy, ny = dx;
  const p = (s, t) => `${f(xa + dx * s + nx * t)} ${f(ya + dy * s + ny * t)}`;
  let tik = '';
  for (let i = 1, s = jarak; s < L - 2; i++, s += jarak) tik += `M${p(s, 0)}L${p(s, i % 5 ? w * 0.32 : w * 0.62)}`;
  const logam = ujung ? `<path d="M${p(L, -0.6)}L${p(L + 5, -0.6)}L${p(L + 5, w + 0.6)}L${p(L, w + 0.6)}Z" fill="#A7ADB3" stroke="#6E747A" stroke-width=".6"/>` : '';
  return `<path d="M${p(0, 0)}L${p(L, 0)}L${p(L, w)}L${p(0, w)}Z" fill="${C.meteran}" stroke="${C.tepi}" stroke-width=".8"/>
        <path d="${tik}" stroke="${C.tik}" stroke-width=".6"/>${logam}`;
}

const badge = (x, y, isi, warna = C.marun) => `<g><circle cx="${x}" cy="${y}" r="9.5" fill="${warna}" stroke="#fff" stroke-width="1.6"/>
        <text x="${x}" y="${y + 4}" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle" font-family="Hanken Grotesk, Arial, sans-serif">${isi}</text></g>`;
const centang = (x, y) => `<g><circle cx="${x}" cy="${y}" r="13" fill="${C.hijau}"/><path d="M${x - 6} ${y} l4.2 4.4 l8 -8.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const silang = (x, y) => `<g><circle cx="${x}" cy="${y}" r="13" fill="${C.merah}"/><path d="M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;

const LENGAN = `<path d="M84 108 Q70 111 66 130 L52 196 L62 199 L76 137 Q79 127 84 122 Z" fill="${C.atasan}" stroke="${C.garis}" stroke-width="1" stroke-linejoin="round"/>
        <circle cx="56.5" cy="203" r="6.5" fill="${C.kulit}" stroke="${C.garis}" stroke-width="1"/>`;

/* Sosok utama. torso = meteran di badan, lengan = meteran di lengan, atas = tanda/label. */
function sosok({ torso = '', lengan = '', atas = '', g }) {
  return `<circle cx="120" cy="160" r="112" fill="${C.latar}"/>
        <ellipse cx="120" cy="292" rx="64" ry="5" fill="${C.lantai}"/>
        <path d="M94 180 L146 180 Q156 196 160 215 L167 290 L73 290 L80 215 Q84 196 94 180 Z" fill="${C.rok}" stroke="${C.garis}" stroke-width="1" stroke-linejoin="round"/>
        <path d="M104 188 L97 286 M120 188 V286 M136 188 L143 286" stroke="#fff" stroke-opacity=".13"/>
        <path d="M80 108 Q120 98 160 108 L158 140 Q154 162 146 180 L94 180 Q86 162 82 140 Z" fill="${C.atasan}" stroke="${C.garis}" stroke-width="1" stroke-linejoin="round"/>
        ${torso}
        ${LENGAN}
        <g transform="translate(240 0) scale(-1 1)">${LENGAN}</g>
        ${lengan}
        <path d="M120 26 C97 26 86 44 86 64 C86 80 89 92 80 104 Q80 110 85 113 Q120 133 155 113 Q160 110 160 104 C151 92 154 80 154 64 C154 44 143 26 120 26 Z" fill="${C.hijab}" stroke="${C.garis}" stroke-width="1" stroke-linejoin="round"/>
        <path d="M95 101 Q120 117 145 101" fill="none" stroke="${C.hijabTua}" stroke-width="1.3" stroke-linecap="round"/>
        <ellipse cx="120" cy="64" rx="17" ry="21" fill="${C.kulit}" stroke="${C.garis}" stroke-width="1"/>
        <circle cx="108.5" cy="72" r="3.6" fill="${C.pipi}" opacity=".5"/><circle cx="131.5" cy="72" r="3.6" fill="${C.pipi}" opacity=".5"/>
        <path d="M110 63.5 q3.5 3 7 0 M123 63.5 q3.5 3 7 0 M116 76.5 q4 3.2 8 0" fill="none" stroke="${C.garis}" stroke-width="1.2" stroke-linecap="round"/>
        ${atas}`;
}

const svg = (vb, isi, g) => `<svg viewBox="${vb}" aria-hidden="true">${g ? gradien(g) : ''}${isi}</svg>`;

/* Ujung meteran yang menjuntai di depan (seperti dipegang). */
const ekor = (x, y) => pitaLurus(x, y + 3, x + 9, y + 30, { w: 6 });

function gambarSosok({ dada, pinggang, pinggul, lenganAtas, panjang, nomor = false, ekorPita = true, tambahan = '' }) {
  const g = uid();
  let torso = '', lengan = '', atas = tambahan;
  if (dada) torso += pitaLingkar(g, 81, 159, dada.y ?? 141, dada.sag ?? 3.5) + (ekorPita ? ekor(124, dada.y ?? 141) : '');
  if (pinggang) torso += pitaLingkar(g, 93, 147, 175, 3) + (ekorPita ? ekor(124, 175) : '');
  if (pinggul) torso += pitaLingkar(g, 79, 161, 212, 4) + (ekorPita ? ekor(126, 212) : '');
  if (lenganAtas) {
    const pita = pitaLingkar(g, 62.5, 76.5, 137, 2.2, 6);
    lengan += pita;
    if (!nomor) {
      const c = uid();
      atas += `<defs><clipPath id="${c}"><circle cx="40" cy="58" r="30"/></clipPath></defs>
        <path d="M57 82 L66 132" stroke="${C.marun}" stroke-width="1.2" stroke-dasharray="3 3"/>
        <g clip-path="url(#${c})"><rect x="0" y="20" width="80" height="80" fill="#fff"/>
          <g transform="translate(40 58) scale(2.7) translate(-69.5 -139)">${LENGAN}${pita}</g></g>
        <circle cx="40" cy="58" r="30" fill="none" stroke="${C.marun}" stroke-width="2"/>`;
    }
  }
  if (panjang) {
    lengan += pitaLurus(161, 103, 192, 200, { w: 6.5 });
    if (!nomor) atas += `<g font-family="Hanken Grotesk, Arial, sans-serif" font-size="10" fill="${C.marun}" font-weight="600">
        <path d="M168 96 L186 80 M198 204 L202 214" stroke="${C.marun}" stroke-width="1"/>
        <text x="186" y="76">bahu</text><text x="202" y="226" text-anchor="middle">pergelangan</text></g>`;
  }
  if (nomor) atas += badge(120, 148, 1) + badge(120, 181, 2) + badge(120, 220, 3) + badge(44, 128, 4) + badge(205, 150, 5)
    + `<path d="M53 130 L62 137 M195.5 150 L184 152" stroke="${C.marun}" stroke-width="1"/>`;
  return svg('0 0 240 300', sosok({ torso, lengan, atas, g }), g);
}

/* Close-up: satu jari masuk di bawah meteran (pas) vs meteran menekan badan (kencang). */
function closeUp(pas) {
  const kain = pas
    ? `<rect x="28" y="22" width="184" height="126" rx="14" fill="${C.atasan}" stroke="${C.garis}" stroke-width="1"/>`
    : `<path d="M42 22 H198 Q212 22 212 36 V62 Q200 80 212 98 V134 Q212 148 198 148 H42 Q28 148 28 134 V98 Q40 80 28 62 V36 Q28 22 42 22 Z" fill="${C.atasan}" stroke="${C.garis}" stroke-width="1"/>
        <path d="M60 58 q12 -7 24 0 M108 56 q12 -8 24 0 M156 58 q12 -7 24 0 M62 104 q12 7 24 0 M110 106 q12 8 24 0 M158 104 q12 7 24 0" fill="none" stroke="${C.garis}" stroke-opacity=".45" stroke-linecap="round"/>`;
  const jari = pas ? `<path d="M106 170 V70 Q106 56 120 56 Q134 56 134 70 V170 Z" fill="${C.kulit}" stroke="${C.garis}" stroke-width="1"/>
        <path d="M111 72 Q111 61 120 61 Q129 61 129 72 L129 76 Q120 72 111 76 Z" fill="#F7E1D2" stroke="${C.garis}" stroke-width=".7"/>
        <path d="M110 128 q10 4 20 0 M110 136 q10 4 20 0" fill="none" stroke="${C.garis}" stroke-opacity=".5"/>` : '';
  const pita = pas ? pitaLurus(12, 78, 228, 78, { w: 16, jarak: 6, ujung: false })
    : pitaLurus(30, 76, 210, 76, { w: 11, jarak: 6, ujung: false });
  const tanda = pas ? centang(212, 22) : silang(212, 22) + `<path d="M18 70 l-8 -5 M18 82 h-10 M18 94 l-8 5 M222 70 l8 -5 M222 82 h10 M222 94 l8 5" stroke="${C.merah}" stroke-width="1.6" stroke-linecap="round"/>`;
  return svg('0 0 240 172', `<rect width="240" height="172" rx="16" fill="${C.latar}"/>${kain}${jari}${pita}${tanda}`);
}

/* Ikon "yang perlu disiapkan". */
const IKON = {
  meteran: `<circle cx="30" cy="34" r="20" fill="${C.meteran}" stroke="${C.tepi}" stroke-width="1"/>
      <circle cx="30" cy="34" r="12" fill="none" stroke="${C.tepi}" stroke-width=".8" stroke-dasharray="1.2 2"/>
      <circle cx="30" cy="34" r="5" fill="#fff" stroke="${C.tepi}" stroke-width="1"/>
      ${pitaLurus(30, 47, 66, 60, { w: 7 })}`,
  cermin: `<ellipse cx="40" cy="32" rx="17" ry="24" fill="${C.marun}"/><ellipse cx="40" cy="32" rx="13" ry="20" fill="#DCE9EF"/>
      <path d="M33 22 l8 -8 M33 30 l12 -12" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      <path d="M40 56 V68 M30 72 L40 66 L50 72" stroke="${C.marun}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  teman: `<g stroke="${C.garis}" stroke-width=".9">
      <path d="M8 72 Q8 50 26 50 Q44 50 44 72 Z" fill="${C.rok}"/><path d="M26 20 Q14 20 14 34 Q14 44 10 50 Q26 60 42 50 Q38 44 38 34 Q38 20 26 20 Z" fill="${C.hijab}"/>
      <ellipse cx="26" cy="34" rx="8" ry="10" fill="${C.kulit}"/>
      <path d="M38 72 Q38 52 54 52 Q70 52 70 72 Z" fill="${C.atasan}"/><path d="M54 26 Q43 26 43 38 Q43 47 40 53 Q54 62 68 53 Q65 47 65 38 Q65 26 54 26 Z" fill="${C.hijabTua}"/>
      <ellipse cx="54" cy="38" rx="7.5" ry="9" fill="${C.kulit}"/></g>`,
  dalaman: `<path d="M26 14 Q40 22 54 14 L70 26 L62 38 L56 34 V70 H24 V34 L18 38 L10 26 Z" fill="${C.atasan}" stroke="${C.garis}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M32 16 Q40 26 48 16" fill="none" stroke="${C.garis}" stroke-width="1"/>`,
};

export const ILUS = {
  ringkas: gambarSosok({ dada: {}, pinggang: true, pinggul: true, lenganAtas: true, panjang: true, nomor: true, ekorPita: false }),
  dada: gambarSosok({ dada: {} }),
  pinggang: gambarSosok({ pinggang: true }),
  pinggul: gambarSosok({ pinggul: true }),
  lengan: gambarSosok({ lenganAtas: true }),
  panjang: gambarSosok({ panjang: true }),
  benar: gambarSosok({ dada: {}, ekorPita: false, tambahan: `<path d="M52 141 H188" stroke="${C.hijau}" stroke-width="1.4" stroke-dasharray="5 4"/>${centang(212, 26)}` }),
  salah: gambarSosok({ dada: { y: 128, sag: 13 }, ekorPita: false, tambahan: `<path d="M52 128 H188" stroke="${C.merah}" stroke-width="1.4" stroke-dasharray="5 4"/>
        <path d="M188 154 V134 m-5 5 l5 -5 l5 5 M52 154 V134 m-5 5 l5 -5 l5 5" fill="none" stroke="${C.merah}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>${silang(212, 26)}` }),
  pas: closeUp(true),
  kencang: closeUp(false),
};

export const ilus = (k, teks) => `<figure class="art-ilus">${ILUS[k]}<figcaption>${teks}</figcaption></figure>`;

export const banding = (kiri, kanan) => `<div class="art-banding">
      <figure class="art-ilus ok">${kiri[0]}<figcaption><b>Benar</b> ${kiri[1]}</figcaption></figure>
      <figure class="art-ilus no">${kanan[0]}<figcaption><b>Salah</b> ${kanan[1]}</figcaption></figure>
    </div>`;

export const siapkan = `<div class="art-siap">
      <figure><svg viewBox="0 0 80 80" aria-hidden="true">${IKON.meteran}</svg><figcaption><b>Meteran jahit</b>meteran kain yang lentur, bukan meteran besi</figcaption></figure>
      <figure><svg viewBox="0 0 80 80" aria-hidden="true">${IKON.cermin}</svg><figcaption><b>Cermin</b>untuk mengecek meteran tetap lurus di punggung</figcaption></figure>
      <figure><svg viewBox="0 0 80 80" aria-hidden="true">${IKON.teman}</svg><figcaption><b>Teman atau keluarga</b>supaya hasil ukurnya lebih tepat</figcaption></figure>
      <figure><svg viewBox="0 0 80 80" aria-hidden="true">${IKON.dalaman}</svg><figcaption><b>Dalaman hari acara</b>atau kaus tipis yang pas badan</figcaption></figure>
    </div>`;

/* Gambar ilustrasi (file webp di image/panduan/, tampak depan & samping). */
export const gambarUkur = (nama, alt, teks) => `<figure class="art-gambar">
      <img src="../image/panduan/ukur-${nama}.webp" srcset="../image/panduan/ukur-${nama}-800.webp 800w, ../image/panduan/ukur-${nama}.webp 1536w" sizes="(min-width: 760px) 720px, 100vw" width="1536" height="1024" alt="${alt}" loading="lazy" decoding="async">
      <figcaption>${teks}</figcaption>
    </figure>`;
