import { ROOMS, WALLS, ZONES, ROUTE } from './data.js';
import { t, lang } from './i18n.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ST = { buy: '#d99a00', move: '#1f7a5a', go: '#b3402f' };
export const VB = [-175, -400, 1010, 1430];

function shape(i) {
  const { w, d } = i, x = -w / 2, y = -d / 2, c = i.color || '#d8d4ca';
  const R = (X, Y, W, D, f, r = 3, e = '') => `<rect x="${X}" y="${Y}" width="${W}" height="${D}" rx="${r}" fill="${f}" ${e}/>`;
  switch (i.kind) {
    case 'sofa': case 'armchair': return R(x, y, w, d, c, 8) + R(x + 12, y + 22, w - 24, d - 24, '#ffffff33', 6);
    case 'sofaL': return `<path d="M${x} ${y}H${x + w}V${y + d}H${x + w - 90}V${y + 90}H${x}Z" fill="${c}" stroke-linejoin="round"/>` + R(x + 10, y + 24, w - 20, 60, '#ffffff2b', 6) + R(x + w - 82, y + 24, 74, d - 32, '#ffffff22', 6);
    case 'bed': return R(x, y, w, d, '#f1efe9', 4) + R(x + 4, y + 50, w - 8, d - 54, c, 6) + R(x + 12, y + 10, w / 2 - 18, 34, '#fff', 8) + R(6, y + 10, w / 2 - 18, 34, '#fff', 8);
    case 'roundtable': case 'plant': case 'xmas': case 'acapulco': case 'bin': case 'vacuum': case 'pouf': return `<ellipse rx="${w / 2}" ry="${d / 2}" fill="${{ plant: '#6b8f57', xmas: '#2f6b46', acapulco: '#3a3d40' }[i.kind] || c}"/>`;
    case 'gaming': return R(x + 6, y + 12, w - 12, d - 14, '#22252b', 10) + R(x + 8, y, w - 16, 16, '#f2b705', 6);
    case 'stool': case 'folding': return R(x + 3, y + 3, w - 6, d - 6, '#3a3d40', 6);
    case 'rug': return R(x, y, w, d, '#8d8d8f', 2, 'opacity=".35"');
    case 'desk': return R(x, y, w, d, c, 3);
    case 'monitor': return R(x, y, w, d, '#14161a', 1);
    case 'rack': return R(x, y, w, d, c, 1) + `<path d="M${x} ${y}L${-x} ${-y}M${-x} ${y}L${x} ${-y}" stroke="#0005"/>`;
    case 'wardrobe': return R(x, y, w, d, c, 1) + `<path d="M0 ${y}V${-y}" stroke="#0006"/>`;
    case 'island': case 'counter': return R(x, y, w, d, '#54524f', 1);
    case 'fridge': case 'tower': return R(x, y, w, d, '#2a2b2d', 1);
    case 'toilet': return R(x, y, w, d, '#fff', 14, 'stroke="#888"');
    case 'shower': return R(x, y, w, d, '#cfe3ea', 2, 'stroke="#7aa"');
    case 'vanity': return R(x, y, w, d, '#2c2e30', 2) + `<ellipse cy="4" rx="${w / 4}" ry="${d / 4}" fill="#fff"/>`;
    case 'boiler': return `<circle r="${w / 2}" fill="#e9e6df" stroke="#b3402f" stroke-width="3"/>`;
    case 'wallshelf': return R(x, y, w, d, '#8a5a3c', 1, 'opacity=".75"');
    case 'dryer': case 'walldry': return R(x, y, w, d, '#fff', 2, 'stroke="#777"') + [1, 2, 3, 4].map((k) => `<path d="M${x} ${y + (d * k) / 5}H${-x}" stroke="#999"/>`).join('');
    default: return R(x, y, w, d, c, 2);
  }
}

const wrap = (s, n) => { const o = ['']; for (const w of s.split(' ')) { if ((o[o.length - 1] + ' ' + w).trim().length > n && o[o.length - 1]) o.push(w); else o[o.length - 1] = (o[o.length - 1] + ' ' + w).trim(); } return o; };
const text = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`;
const dim = (x1, y1, x2, y2, s) => {
  const v = x1 === x2, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, t = v ? `M${x1 - 5} ${y1}h10M${x1 - 5} ${y2}h10` : `M${x1} ${y1 - 5}v10M${x2} ${y1 - 5}v10`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}${t}" stroke="#51606a" fill="none"/><text x="${mx}" y="${my}" class="dim" ${v ? `transform="rotate(-90 ${mx} ${my})"` : ''} dy="-5">${lang() === 'ru' ? s : s.replace(',', '.')}</text>`;
};

export function planSVG(items, mode, { interactive = false, sel = null, vb = VB } = {}) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" ${interactive ? '' : `width="${vb[2]}" height="${vb[3]}"`} class="plan" font-family="'Avenir Next','Segoe UI',Arial,sans-serif">
<style>.plan text{text-anchor:middle;fill:#1e2a2c;font-size:11px}.plan .room{font-size:15px;font-weight:600;fill:#4c5a5c}.plan .dim{fill:#3d4b55;font-size:12px}.plan .lab{font-size:11.5px;font-weight:600;paint-order:stroke;stroke:#fffffff0;stroke-width:3.5px;stroke-linejoin:round}</style>
<defs><pattern id="hx" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V12" stroke="#0002" stroke-width="3"/></pattern></defs>
<rect x="${VB[0] - 2000}" y="${VB[1] - 2000}" width="6000" height="6000" fill="#eef1ef"/>`;
  for (const r of Object.values(ROOMS)) {
    const p = r.poly.map((q) => q.join()).join(' ');
    s += `<polygon points="${p}" fill="${{ '#8a6248': '#e3d3c5', '#8f988a': '#dde3d8' }[r.floor] || '#fff'}"/>`;
    if (r.closed) s += `<polygon points="${p}" fill="url(#hx)"/>`;
  }
  if (mode === 'party') for (const z of ZONES) s += `<ellipse cx="${z.x}" cy="${z.y}" rx="${z.rx}" ry="${z.ry}" fill="${z.c}" opacity=".2"/>`;
  for (const w of WALLS) {
    const t = w.th || 12, P = (a, b, f, e = '') => (w.o === 'h' ? `<rect x="${a}" y="${w.f - t / 2}" width="${b - a}" height="${t}" fill="${f}" ${e}/>` : `<rect x="${w.f - t / 2}" y="${a}" width="${t}" height="${b - a}" fill="${f}" ${e}/>`);
    s += P(w.a, w.b, w.low ? '#9aa6a6' : '#2d3638');
    for (const o of w.op || []) {
      s += P(o.a, o.b, o.t === 'glass' ? '#a9d3e0' : '#f6f5f1');
      if (o.hinge) {
        const L = o.leaf || o.b - o.a, h = o.hinge === 'a' ? o.a : o.b, e = o.hinge === 'a' ? h + L : h - L, q = w.f + (o.side * t) / 2;
        const H = w.o === 'h' ? [h, q] : [q, h], A = w.o === 'h' ? [e, q] : [q, e], B = w.o === 'h' ? [h, q + o.side * L] : [q + o.side * L, h];
        const cr = (A[0] - H[0]) * (B[1] - H[1]) - (A[1] - H[1]) * (B[0] - H[0]);
        s += `<path d="M${H}L${B}" stroke="#2d3638" stroke-width="2.5"/><path d="M${A}A${L} ${L} 0 0 ${cr > 0 ? 1 : 0} ${B}" fill="none" stroke="#2d3638" stroke-dasharray="5 4"/>`;
      }
    }
  }
  for (const r of Object.values(ROOMS)) if (r.name && r.label) s += text(...r.label, t(r.name), `class="room" ${r.vertical ? `transform="rotate(-90 ${r.label})"` : ''}`);
  const ord = [...items].sort((a, b) => (a.kind === 'rug' ? -1 : 0) - (b.kind === 'rug' ? -1 : 0) || (a.z || 0) - (b.z || 0));
  for (const i of ord) {
    if (i.kind === 'ac') continue;
    const c = ST[i.st], out = sel === i.id ? '#005bd3' : c || '#0006';
    s += `<g data-id="${i.id}" transform="translate(${i.x} ${i.y}) rotate(${i.rot})" stroke="${out}" stroke-width="${sel === i.id ? 4 : c ? 3 : 0.8}" ${interactive && !i.fixed ? 'style="cursor:grab"' : ''}>${shape(i)}</g>`;
  }
  for (const i of items) {
    if (i.nolabel || i.kind === 'rug' || i.kind === 'monitor' || (mode === 'party' && ['island', 'bar', 'bed', 'table'].includes(i.id))) continue;
    const L = wrap(t(i.name), 14); let { x, y } = i;
    if (i.kind === 'sofaL') y += 35;
    L.forEach((l, k) => { s += text(x, y + 4 + (k - (L.length - 1) / 2) * 11.5, l, 'class="lab" pointer-events="none"'); });
  }
  if (mode === 'party') {
    s += `<polyline points="${ROUTE.map((p) => p.join()).join(' ')}" fill="none" stroke="#c2185b" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" pointer-events="none"/>`;
    for (const z of ZONES) s += `<text x="${z.x}" y="${z.y - z.ry + 16}" pointer-events="none" style="font-size:14px;font-weight:700;fill:${z.c};paint-order:stroke;stroke:#fff;stroke-width:4px">${esc(t(z.name))}</text>`;
  }
  s += dim(0, 412, 300, 412, '3,00') + dim(285, 197, 285, 394, '2,00') + dim(-140, 0, -140, 394, '3,94') + dim(0, -2 + 14, 138, 12, '1,38') + dim(125, 0, 125, 160, '1,60')
    + dim(315, 818, 661, 818, '3,46') + dim(800, 0, 800, 800, '~8,0') + dim(315, -160, 661, -160, '3,46') + dim(690, -140, 690, -12, '1,40')
    + dim(0, 840, 299, 840, '2,99') + dim(-30, 619, -30, 817, '1,98') + dim(-85, -360, 284, -360, '3,69') + dim(-60, 406, -60, 607, '2,01');
  s += `<g transform="translate(560 900)"><path d="M0 0H100M0 -5V5M100 -5V5" stroke="#1e2a2c" stroke-width="2"/><text x="50" y="18">${t('1 metre')}</text></g>`;
  s += `<g transform="translate(740 -330)"><path d="M0 30V-12M-7 0L0 -14L7 0" stroke="#1e2a2c" stroke-width="2.5" fill="none"/><text y="48" style="font-size:14px;font-weight:700">N</text></g>`;
  return s + '</svg>';
}
