/* Link tanpa .html (Vercel "cleanUrls": alamat lama .html dialihkan otomatis).
   Dipakai buat-halaman.mjs untuk setiap halaman, sitemap & llms.txt:
     https://…/kebaya/x.html → https://…/kebaya/x      …/panduan/index.html → …/panduan/
     href="katalog.html?k=1" → href="katalog?k=1"       href="index.html#cara" → href="./#cara"
     href="../index.html"    → href="../"               href="/index.html"     → href="/"
   Nama file di folder tetap .html; hanya alamat link yang dibersihkan. */
export function bersih(t, SITE) {
  const site = SITE.replace(/[.\/]/g, m => '\\' + m);
  t = t.replace(new RegExp(`${site}(/[^\\s"'<>()]*?)\\.html(?=[?#"'\\s<>)]|$)`, 'gm'),
    (m, p) => SITE + (p.endsWith('/index') ? p.slice(0, -5) : p));
  t = t.replace(/href="(?!https?:|mailto:|tel:|\/\/)([^"]*?)\.html(?=[?#"])/g, (m, p) =>
    p === 'index' ? 'href="./' : p.endsWith('/index') ? `href="${p.slice(0, -5)}` : `href="${p}`);
  // "./" yang diberi awalan folder: ".././" → "../", "/./" → "/"
  t = t.replace(/href="((?:\.\.\/)+|\/)\.\/(?=[?#"])/g, 'href="$1');
  return t;
}
