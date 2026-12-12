"""Server lokal untuk mencoba website: alamat tanpa .html (/katalog, /kebaya/x)
dibuka seperti di Vercel ("cleanUrls"). Pakai: python3 tools/server-lokal.py 5173"""
import http.server, os, sys
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def _rapikan(self):
        u = urlsplit(self.path)
        p = u.path
        if p.endswith('.html'):                      # seperti Vercel: .html dialihkan ke alamat bersih
            bersih = p[:-5]
            bersih = bersih[:-5] if bersih.endswith('/index') else bersih
            self.send_response(308)
            self.send_header('Location', (bersih or '/') + (('?' + u.query) if u.query else ''))
            self.end_headers()
            return True
        f = os.path.join(ROOT, p.lstrip('/'))
        if p != '/' and not os.path.exists(f) and os.path.exists(f.rstrip('/') + '.html'):
            self.path = p.rstrip('/') + '.html' + (('?' + u.query) if u.query else '')
        return False

    def do_GET(self):
        if not self._rapikan(): super().do_GET()

    def do_HEAD(self):
        if not self._rapikan(): super().do_HEAD()

port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
http.server.ThreadingHTTPServer(('', port), Handler).serve_forever()
