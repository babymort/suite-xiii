// Environnement de test commun : sert les bibliothèques CDN depuis node_modules local (exports réels possibles), coupe le reste d'Internet
const path = require('path'), fs = require('fs');
const NM = '/tmp/claude-0/x/npm/node_modules/';
const MAP = [
 [/xlsx(@|\/)0\.18\.5.*xlsx\.full\.min\.js/, 'xlsx/dist/xlsx.full.min.js'],
 [/jspdf(@|\/)2\.5\.1.*jspdf\.umd\.min\.js/, 'jspdf/dist/jspdf.umd.min.js'],
 [/html2canvas(@|\/)1\.4\.1.*html2canvas\.min\.js/, 'html2canvas/dist/html2canvas.min.js'],
 [/jszip(@|\/)3\.10\.1.*jszip\.min\.js/, 'jszip/dist/jszip.min.js'],
 [/fontkit.*fontkit\.umd\.min\.js/, '@pdf-lib/fontkit/dist/fontkit.umd.min.js'],
 [/pdf-lib(@|\/)1\.17\.1.*pdf-lib\.min\.js/, 'pdf-lib/dist/pdf-lib.min.js'],
 [/qrcode-generator.*qrcode(\.min)?\.js/, 'qrcode-generator/qrcode.js'],
 [/lz-string.*lz-string\.min\.js/, 'lz-string/libs/lz-string.min.js'],
 [/leaflet.*leaflet\.min\.css|leaflet.*leaflet\.css/, 'leaflet/dist/leaflet.css'],
 [/leaflet.*leaflet(\.min)?\.js/, 'leaflet/dist/leaflet.js'],
 [/pptxgen.*\.js/, 'pptxgenjs/dist/pptxgen.bundle.js'],
 [/pdf\.js\/3\.11\.174\/pdf\.worker\.min\.js|pdfjs-dist@3\.11\.174\/build\/pdf\.worker\.min\.js/, 'pdfjs-dist/build/pdf.worker.min.js'],
 [/pdf\.js\/3\.11\.174\/pdf\.min\.js|pdfjs-dist@3\.11\.174\/build\/pdf\.min\.js/, 'pdfjs-dist/build/pdf.min.js'],
 [/jsQR(\.min)?\.js/i, 'jsqr/dist/jsQR.js'],
 [/three\.js\/r128\/three\.min\.js/, 'three/build/three.min.js'],
 [/mammoth.*mammoth\.browser\.min\.js/, 'mammoth/mammoth.browser.min.js'],
 [/exceljs@4\.4\.0\/dist\/exceljs\.min\.js/, 'exceljs/dist/exceljs.min.js'],
];
async function route(ctx, extra) {
 await ctx.route('**/*', r => { const u = r.request().url();
  if (u.startsWith('http://localhost')) return extra ? extra(r) : r.continue();
  for (const [re, f] of MAP) if (re.test(u)) { const fp = NM + f; if (fs.existsSync(fp)) return r.fulfill({ path: fp, contentType: /\.css$/.test(f) ? 'text/css' : 'application/javascript', headers: { 'access-control-allow-origin': '*' } }); }
  return r.abort(); });
}
async function prep(ctx, app, theme) {
 await ctx.addInitScript(() => addEventListener('securitypolicyviolation', e => console.warn('__CSP ' + e.effectiveDirective + ' ← ' + e.blockedURI.slice(0, 120) + ' (' + (e.sourceFile || '').split('/').pop() + ':' + e.lineNumber + ')')));
 ctx.on('console', m => { if (m.text().startsWith('__CSP ')) fs.appendFileSync('/tmp/zz/csp.log', app + ' ' + m.text() + '\n'); });
 await ctx.addInitScript(([a, th]) => { try { localStorage.setItem('xiii.tips.off', 'true'); localStorage.setItem('xiii.tour2.' + a + '.hide', '1'); localStorage.setItem('xiii.autosave.later', String(Date.now() + 9e9)); if (th) localStorage.setItem('xiii.theme.mode', th); } catch (e) { } }, [app, theme || '']);
}
module.exports = { route, prep, NM };
