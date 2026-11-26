/**
 * STORE SALES TRACKER — REDESIGN  (Figma generator)
 * -------------------------------------------------
 * How to run:
 *   1. In Figma, open any design file (Figma Design, not FigJam).
 *   2. Plugins → search "Scripter" (by Rasmus Andersson) → Run.
 *   3. In Scripter, click "+" (new script), delete the sample code,
 *      paste this whole file, then press ▶ Run (or Cmd/Ctrl + Enter).
 *   4. 21 frames (20 phone screens + foundations) are drawn on the page you have open, in 3 sections,
 *      placed below anything already on the page.
 *
 * Fonts: IBM Plex Sans + IBM Plex Mono (both have the ₦ sign; both are in
 * Figma's built-in Google Fonts). If they can't load, Inter / Roboto Mono are used.
 *
 * Everything is real auto layout, so you can edit text and the layout reflows.
 */
/* ==================================================================
   STORE SALES TRACKER — REDESIGN
   Design tree (renderer-agnostic). Auto-layout model:
     F(props, ...children)  frame   dir: 'V' | 'H' | 'N' (no auto layout)
     T(text, props)         text
     S(svg, w, h, props)    vector from SVG
   Sizing: w/h = number | 'fill' | 'hug' (default hug)
   ================================================================== */

var C = {
  counter: '#EDF0F4',  // app background: the shop counter
  paper:   '#FFFFFF',  // receipts, panels
  ink:     '#151C2C',  // text
  slate:   '#5E677A',  // secondary text
  faint:   '#9AA2B2',  // placeholder / disabled text
  line:    '#DFE3EA',  // borders
  soft:    '#F4F6F9',  // subtle fills
  cobalt:  '#2546D9',  // primary action
  cobaltDeep: '#1A34A8',
  cobaltSoft: '#E8EDFF',
  go:      '#0E8F63', goSoft: '#E2F5EC',
  stop:    '#C8291D', stopSoft: '#FDECEA',
  amber:   '#A86400', amberSoft: '#FFF2D9',
  cam1:    '#33405A', cam2: '#151C2C'
};
var FONT = { sans: 'IBM Plex Sans', mono: 'IBM Plex Mono' };
var STORE = 'Ikeja Mart';

/* ---------------- primitives ---------------- */
function kids(a) { var out = []; (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x) out.push(x); })(a); return out; }
function F(props) { var o = { t: 'F', dir: 'V' }; for (var k in props) o[k] = props[k]; o.children = kids(Array.prototype.slice.call(arguments, 1)); return o; }
function H(props) { var a = Array.prototype.slice.call(arguments, 1); var p = Object.assign({ dir: 'H' }, props); return F.apply(null, [p].concat(a)); }
function V(props) { var a = Array.prototype.slice.call(arguments, 1); var p = Object.assign({ dir: 'V' }, props); return F.apply(null, [p].concat(a)); }
function N(props) { var a = Array.prototype.slice.call(arguments, 1); var p = Object.assign({ dir: 'N' }, props); return F.apply(null, [p].concat(a)); }
function T(text, props) { return Object.assign({ t: 'T', text: String(text), size: 16, weight: 400, color: C.ink, lh: null }, props || {}); }
function S(svg, w, h, props) { return Object.assign({ t: 'S', svg: svg, w: w, h: h }, props || {}); }
function Box(w, h, props) { return F(Object.assign({ dir: 'N', w: w, h: h, name: 'shape' }, props || {})); }
function grow(name) { return F({ name: name || 'spacer', w: 'fill', h: 'fill', dir: 'H' }); }

function money(n) { return '₦' + Number(n).toLocaleString('en-US'); }

/* ---------------- icons (24px grid, stroke) ---------------- */
var ICONS = {
  scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  keyboard: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 16l-4-4 4-4M5 12h11"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
  count: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  chevDown: '<path d="M6 9l6 6 6-6"/>',
  chevRight: '<path d="M9 6l6 6-6 6"/>',
  chevUp: '<path d="M6 15l6-6 6 6"/>',
  cameraOff: '<path d="M3 3l18 18"/><path d="M21 17V8a2 2 0 0 0-2-2h-3l-2-2h-4"/><path d="M6 6H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14"/><path d="M9.5 10.5a3 3 0 0 0 4 4"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  printer: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  flash: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  backspace: '<path d="M21 5H8l-6 7 6 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M12 9l6 6M18 9l-6 6"/>',
  wifiOff: '<path d="M3 3l18 18M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2.2-1.6M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M12 20h.01"/>',
  sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
};
function icon(name, size, color, sw) {
  size = size || 20; color = color || C.ink; sw = sw || 1.75;
  return S('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + color +
    '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>', size, size, { name: 'icon/' + name });
}

/* receipt tear edge */
function tearEdge(w, color) {
  var n = Math.max(2, Math.round(w / 14)), tooth = w / n, d = 7;
  var path = 'M0 0 H' + w.toFixed(2);
  for (var i = n; i > 0; i--) { var x = i * tooth; path += ' L' + (x - tooth / 2).toFixed(2) + ' ' + d + ' L' + (x - tooth).toFixed(2) + ' 0'; }
  path += ' Z';
  return S('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + d + '" viewBox="0 0 ' + w + ' ' + d + '"><path d="' + path + '" fill="' + color + '"/></svg>', w, d, { name: 'Tear edge' });
}

/* deterministic barcode bars */
function barcodeSvg(code, w, h, color) {
  color = color || C.ink;
  var seq = [2, 1, 1]; // start guard
  String(code).split('').forEach(function (ch, i) {
    var c = ch.charCodeAt(0);
    seq.push(1 + (c % 3), 1 + ((c >> 1) % 2), 1 + ((c + i) % 4), 1 + ((c >> 2) % 2));
  });
  seq.push(1, 1, 2);
  var units = seq.reduce(function (a, b) { return a + b; }, 0), u = w / units, x = 0, rects = '';
  seq.forEach(function (s, i) { if (i % 2 === 0) rects += '<rect x="' + x.toFixed(2) + '" y="0" width="' + (s * u).toFixed(2) + '" height="' + h + '"/>'; x += s * u; });
  return S('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><g fill="' + color + '">' + rects + '</g></svg>', w, h, { name: 'barcode' });
}

function viewfinderSvg(w, h, color) {
  var L = 34, r = 14, s = 4;
  var d = 'M' + s / 2 + ' ' + (L) + ' V' + (r) + ' Q' + s / 2 + ' ' + s / 2 + ' ' + r + ' ' + s / 2 + ' H' + L +
    ' M' + (w - L) + ' ' + s / 2 + ' H' + (w - r) + ' Q' + (w - s / 2) + ' ' + s / 2 + ' ' + (w - s / 2) + ' ' + r + ' V' + L +
    ' M' + (w - s / 2) + ' ' + (h - L) + ' V' + (h - r) + ' Q' + (w - s / 2) + ' ' + (h - s / 2) + ' ' + (w - r) + ' ' + (h - s / 2) + ' H' + (w - L) +
    ' M' + L + ' ' + (h - s / 2) + ' H' + r + ' Q' + s / 2 + ' ' + (h - s / 2) + ' ' + s / 2 + ' ' + (h - r) + ' V' + (h - L);
  return S('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + s + '" stroke-linecap="round"/></svg>', w, h, { name: 'viewfinder' });
}

function statusIconsSvg(color) {
  return S('<svg xmlns="http://www.w3.org/2000/svg" width="68" height="13" viewBox="0 0 68 13"><g fill="' + color + '">' +
    '<rect x="0" y="8" width="3" height="5" rx="1"/><rect x="5" y="5.5" width="3" height="7.5" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="13" rx="1"/>' +
    '<path d="M31 3.2a9 9 0 0 1 11.8 0l-1.4 1.5a7 7 0 0 0-9 0zM33.2 5.7a5.8 5.8 0 0 1 7.4 0l-1.4 1.5a3.8 3.8 0 0 0-4.6 0zM35.4 8.2a2.6 2.6 0 0 1 3 0L36.9 10z"/>' +
    '<rect x="44" y="0.5" width="21" height="12" rx="3.5" fill="none" stroke="' + color + '" stroke-opacity=".4"/><rect x="46" y="2.5" width="15" height="8" rx="2"/><rect x="66" y="4.5" width="1.6" height="4" rx=".8" fill-opacity=".4"/>' +
    '</g></svg>', 68, 13, { name: 'status-icons' });
}

/* ---------------- components ---------------- */
function statusBar(color) {
  return H({ name: 'Status bar', w: 'fill', h: 50, p: [0, 26, 0, 34], main: 'between', cross: 'center' },
    T('9:41', { size: 16, weight: 600, color: color }), statusIconsSvg(color));
}
function homeIndicator(color) {
  return H({ name: 'Home indicator', w: 'fill', h: 30, main: 'center', cross: 'center' }, Box(134, 5, { bg: color, r: 3 }));
}

function button(label, o) {
  o = o || {};
  var kind = o.kind || 'primary', size = o.size || 'lg';
  var st = {
    primary:   { bg: C.cobalt, fg: '#FFFFFF' },
    secondary: { bg: C.paper, fg: C.ink, stroke: C.line },
    soft:      { bg: C.soft, fg: C.ink },
    ghost:     { bg: null, fg: C.cobalt },
    danger:    { bg: C.stop, fg: '#FFFFFF' },
    disabled:  { bg: '#D9DEE8', fg: '#8A93A6' },
    onDark:    { bg: { hex: '#FFFFFF', a: 0.14 }, fg: '#FFFFFF' },
    white:     { bg: '#FFFFFF', fg: C.ink }
  }[kind];
  var h = size === 'lg' ? 56 : size === 'md' ? 44 : 36;
  return H({ name: 'Button/' + kind + '/' + label, w: o.w || 'hug', h: h, p: [0, size === 'sm' ? 12 : 20], gap: 8, main: 'center', cross: 'center',
    bg: st.bg, r: size === 'lg' ? 16 : 12, stroke: st.stroke, sw: 1 },
    o.icon ? icon(o.icon, size === 'sm' ? 16 : 20, st.fg, 2) : null,
    label ? T(label, { size: size === 'lg' ? 17 : size === 'md' ? 15 : 14, weight: 600, color: st.fg }) : null,
    o.trailing ? T(o.trailing, { size: size === 'lg' ? 17 : 15, weight: 600, color: st.fg, mono: true, opacity: 0.85 }) : null);
}
function iconButton(name, o) {
  o = o || {};
  return H({ name: 'IconButton/' + name, w: o.size || 44, h: o.size || 44, main: 'center', cross: 'center', r: o.r || 14, bg: o.bg, stroke: o.stroke, sw: 1 },
    icon(name, o.icon || 20, o.color || C.ink, 2));
}
function badge(text, tone, o) {
  o = o || {};
  var t = { go: [C.goSoft, C.go], stop: [C.stopSoft, C.stop], amber: [C.amberSoft, C.amber], cobalt: [C.cobaltSoft, C.cobalt], muted: [C.soft, C.slate] }[tone || 'muted'];
  return H({ name: 'Badge/' + tone, h: 26, p: [0, 10], gap: 6, cross: 'center', r: 13, bg: t[0] },
    o.dot ? Box(6, 6, { bg: t[1], r: 3 }) : null,
    o.icon ? icon(o.icon, 14, t[1], 2.4) : null,
    T(text, { size: 13, weight: 600, color: t[1] }));
}
function field(label, value, o) {
  o = o || {};
  return V({ name: 'Field/' + label, w: o.w || 'fill', gap: 8 },
    label ? T(label, { size: 14, weight: 500, color: C.slate }) : null,
    H({ name: 'Input', w: 'fill', h: o.h || 52, p: [0, 16], gap: 10, cross: 'center', bg: C.paper, r: 14,
        stroke: o.error ? C.stop : o.focus ? C.cobalt : C.line, sw: o.focus || o.error ? 2 : 1 },
      o.icon ? icon(o.icon, 18, C.slate) : null,
      T(value || o.placeholder || '', { size: 16, color: value ? C.ink : C.faint, mono: !!o.mono, w: 'fill', trunc: true }),
      o.trailingIcon ? icon(o.trailingIcon, 18, C.slate) : null),
    o.error ? H({ w: 'fill', gap: 6, cross: 'start' }, icon('alert', 16, C.stop, 2), T(o.error, { size: 14, color: C.stop, weight: 500, w: 'fill' })) : null,
    o.help ? T(o.help, { size: 13, color: C.slate }) : null);
}
function segmented(opts, active, o) {
  o = o || {};
  return H({ name: 'Segmented', p: 4, gap: 2, bg: o.bg || C.paper, r: 14, stroke: C.line, sw: 1, cross: 'center' },
    opts.map(function (x) {
      var on = x === active;
      return H({ name: 'Segment/' + x, h: 36, p: [0, 14], cross: 'center', r: 10, bg: on ? C.ink : null },
        T(x, { size: 14, weight: 600, color: on ? '#FFFFFF' : C.slate }));
    }));
}
function stepper(qty, o) {
  o = o || {};
  return H({ name: 'Stepper', h: 40, cross: 'center', r: 12, bg: o.bg || C.soft },
    H({ w: 40, h: 40, main: 'center', cross: 'center' }, icon('minus', 18, C.ink, 2.2)),
    T(String(qty), { size: 16, weight: 600, mono: true, w: 22, align: 'center' }),
    H({ w: 40, h: 40, main: 'center', cross: 'center' }, icon('plus', 18, C.ink, 2.2)));
}
function toggle(on, label, sub) {
  return H({ name: 'Toggle/' + label, w: 'fill', gap: 12, cross: 'center' },
    V({ w: 'fill', gap: 2 }, T(label, { size: 15, weight: 500, w: 'fill' }), sub ? T(sub, { size: 13, color: C.slate, w: 'fill' }) : null),
    N({ w: 44, h: 26, r: 13, bg: on ? C.cobalt : '#CBD2DD' }, Box(20, 20, { r: 10, bg: '#FFFFFF', abs: { x: on ? 21 : 3, y: 3 } })));
}
function avatar(name, size, tone) {
  size = size || 36;
  var tones = { Ada: ['#E8EDFF', C.cobaltDeep], Tunde: ['#E2F5EC', '#0B6B4A'], Chidi: ['#FFF2D9', '#7A4A00'], Zainab: ['#F6E8FF', '#6A2C91'] };
  var t = tones[name] || [C.soft, C.slate];
  return H({ name: 'Avatar/' + name, w: size, h: size, r: size / 2, bg: t[0], main: 'center', cross: 'center' },
    T(name.charAt(0), { size: Math.round(size * 0.42), weight: 600, color: t[1] }));
}
function logoMark(size) {
  size = size || 40;
  return H({ name: 'Logo mark', w: size, h: size, r: size * 0.3, bg: C.cobalt, main: 'center', cross: 'center' }, icon('receipt', size * 0.55, '#FFFFFF', 2));
}
function divider(o) { o = o || {}; return Box(o.w || 'fill', 1, { bg: o.color || C.line, name: 'Divider' }); }
function dashed(w, color) {
  return S('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="2" viewBox="0 0 ' + w + ' 2"><path d="M0 1H' + w + '" stroke="' + (color || '#C5CCD8') + '" stroke-width="1.5" stroke-dasharray="5 5"/></svg>', w, 2, { name: 'Dashed rule' });
}

/* ---------------- sample data ---------------- */
// PRICE GROUPS: one row per price. Every item has its OWN label: <price>-<serial>, e.g. EC-20000-0041.
function group(price, stock, low) { return { bc: String(price), name: money(price) + ' item', price: price, stock: stock, low: low }; }
var PRODUCTS = [group(1000, 150, 20), group(2500, 120, 15), group(5000, 9, 10), group(10000, 60, 8), group(20000, 77, 10), group(50000, 0, 3)];
// a cart / sale line: items of one price group, the exact labels, and an optional owner-approved price
function line(price, codes, req) { return { price: price, name: money(price) + ' item', codes: codes, qty: codes.length, req: req || null }; }
function unit(l) { return l.req && l.req.status === 'Approved' ? l.req.price : l.price; }
function sale(id, time, rep, lines) {
  var s = { id: id, time: time, rep: rep, lines: lines };
  s.qty = lines.reduce(function (a, l) { return a + l.qty; }, 0);
  s.total = lines.reduce(function (a, l) { return a + l.qty * unit(l); }, 0);
  return s;
}
var APPROVED = { id: 'R00004', status: 'Approved', price: 18500, by: 'Owner', reason: 'Regular customer, buying two' };
var SALES = [
  sale('S00012', '4:52 PM', 'Ada', [line(20000, ['EC-20000-0039', 'EC-20000-0040'], APPROVED), line(5000, ['EC-5000-0011'])]),
  sale('S00011', '4:31 PM', 'Tunde', [line(10000, ['EC-10000-0021']), line(1000, ['EC-1000-0097', 'EC-1000-0098', 'EC-1000-0099'])]),
  sale('S00010', '3:58 PM', 'Zainab', [line(50000, ['EC-50000-0012'])]),
  sale('S00009', '2:14 PM', 'Ada', [line(2500, ['EC-2500-0060', 'EC-2500-0061', 'EC-2500-0062', 'EC-2500-0063'])]),
  sale('S00008', '1:40 PM', 'Chidi', [line(20000, ['EC-20000-0007']), line(1000, ['EC-1000-0090', 'EC-1000-0091'])]),
  sale('S00007', '12:05 PM', 'Tunde', [line(5000, ['EC-5000-0009', 'EC-5000-0010'])])
];
var CART = [line(20000, ['EC-20000-0041', 'EC-20000-0042']), line(5000, ['EC-5000-0013']), line(1000, ['EC-1000-0102', 'EC-1000-0103', 'EC-1000-0104'])];
function cartWith(req) { return [line(20000, ['EC-20000-0041', 'EC-20000-0042'], req), CART[1], CART[2]]; }
var PENDING = { id: 'R00005', status: 'Pending', price: 18000 };
var OK = { id: 'R00005', status: 'Approved', price: 18500 };
var REPS = ['Ada', 'Tunde', 'Chidi', 'Zainab'];
function totalOf(lines) { return lines.reduce(function (a, l) { return a + l.qty * unit(l); }, 0); }
function qtyOf(lines) { return lines.reduce(function (a, l) { return a + l.qty; }, 0); }

/* ==================================================================
   REP APP (mobile 390 x 844)
   ================================================================== */
var PW = 390, PH = 844;

function phone(name, bg) {
  var a = Array.prototype.slice.call(arguments, 2);
  return V.apply(null, [{ name: name, w: PW, h: PH, bg: bg || C.counter, clip: true, screen: true }].concat(a));
}

function keypad() {
  var keys = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']];
  return V({ name: 'Keypad', w: 'fill', gap: 8 }, keys.map(function (row) {
    return H({ w: 'fill', gap: 8 }, row.map(function (k) {
      if (!k) return H({ w: 'fill', h: 52 });
      return H({ name: 'Key/' + k, w: 'fill', h: 52, r: 14, bg: k === '⌫' ? null : C.paper, main: 'center', cross: 'center' },
        k === '⌫' ? icon('backspace', 24, C.ink) : T(k, { size: 24, weight: 500 }));
    }));
  }));
}

function screenSignIn() {
  return phone('Rep / 01 Sign in', C.counter,
    statusBar(C.ink),
    V({ name: 'Content', w: 'fill', h: 'fill', p: [12, 24, 8, 24], gap: 0 },
      H({ gap: 12, cross: 'center' }, logoMark(36), T(STORE, { size: 16, weight: 600 })),
      V({ gap: 6, p: [26, 0, 22, 0], w: 'fill' },
        T("Who's selling?", { size: 30, weight: 700, ls: -1.2 }),
        T('Tap your name, then enter your 4-digit PIN.', { size: 16, color: C.slate, w: 'fill' })),
      H({ name: 'Rep picker', w: 'fill', gap: 8 }, REPS.map(function (n) {
        var on = n === 'Ada';
        return V({ name: 'Rep/' + n, w: 'fill', p: [12, 0, 10, 0], gap: 6, cross: 'center', r: 16, bg: C.paper, stroke: on ? C.cobalt : C.paper, sw: 2 },
          avatar(n, 40), T(n, { size: 14, weight: on ? 600 : 500, color: on ? C.ink : C.slate }));
      })),
      grow(),
      V({ gap: 10, p: [0, 0, 18, 0], w: 'fill', cross: 'center' },
        T('PIN for Ada', { size: 14, weight: 500, color: C.slate }),
        H({ name: 'PIN dots', gap: 14 }, [1, 1, 0, 0].map(function (f, i) {
          return Box(16, 16, { r: 8, bg: f ? C.ink : null, stroke: f ? null : '#B7BFCC', sw: 2, name: 'Dot ' + (i + 1) });
        }))),
      keypad(),
      H({ h: 16 }),
      button('Sign in', { kind: 'disabled', w: 'fill' })),
    homeIndicator(C.ink));
}

/* camera block: o.state = idle | hit | miss; o.code = label in view; o.msg = {title, sub} for a refused label */
function camera(o) {
  o = o || {};
  var h = o.h || 420, state = o.state || 'idle', code = o.code || 'EC-20000-0042';
  var vfColor = state === 'hit' ? '#4BE3A2' : state === 'miss' ? '#FF7A6E' : '#FFFFFF';
  var vfW = 290, vfH = o.vfH || 150, vfY = o.vfY || Math.round(h / 2 - vfH / 2 + 10);
  var price = Number(String(code).split('-')[1]) || 20000;
  return N({ name: 'Camera', w: PW, h: h, bg: { grad: [C.cam1, C.cam2] }, r: [0, 0, 28, 28], clip: true },
    !o.off ? N({ name: 'Item in view', w: 230, h: vfH + 40, r: 20, bg: { hex: '#C9B48A', a: 0.9 }, abs: { x: 82, y: vfY - 22 }, rot: -4 },
      V({ name: 'Item label', p: [8, 12], gap: 2, bg: '#FFFFFF', r: 6, abs: { x: 38, y: Math.round((vfH + 40) / 2 - 50) }, cross: 'center' },
        T(money(price), { size: 15, weight: 700, mono: true, color: C.ink }),
        barcodeSvg(code, 136, 46), T(code, { size: 10, mono: true, color: C.ink, ls: 1.5 }))) : null,
    !o.off ? Box(PW, h, { bg: { hex: C.cam2, a: 0.35 }, abs: { x: 0, y: 0 }, name: 'Scrim' }) : null,
    !o.off ? N({ name: 'Viewfinder', w: vfW, h: vfH, abs: { x: (PW - vfW) / 2, y: vfY } },
      Box(vfW - 40, 2, { bg: { hex: vfColor, a: 0.9 }, r: 1, abs: { x: 20, y: vfH / 2 - 1 }, name: 'Scan line' }),
      N({ w: vfW, h: vfH, abs: { x: 0, y: 0 } }, viewfinderSvg(vfW, vfH, vfColor))) : null,
    o.off ? V({ name: 'Camera off', w: PW, abs: { x: 0, y: 120 }, gap: 12, cross: 'center', p: [0, 40] },
      H({ w: 64, h: 64, r: 32, bg: { hex: '#FFFFFF', a: 0.12 }, main: 'center', cross: 'center' }, icon('cameraOff', 30, '#FFFFFF')),
      T('Camera is off', { size: 20, weight: 600, color: '#FFFFFF' }),
      T('Allow camera access for this site in your browser settings, then reload the page.', { size: 15, color: '#C9D0DC', align: 'center', w: 300 }),
      H({ p: [10, 0, 0, 0] }, button('Type label instead', { kind: 'white', size: 'md', icon: 'keyboard' }))) : null,
    V({ name: 'Top overlay', w: PW, abs: { x: 0, y: 0 } },
      statusBar('#FFFFFF'),
      H({ name: 'Camera bar', w: 'fill', p: [4, 16, 0, 16], gap: 8, cross: 'center' },
        H({ name: 'Rep pill', h: 40, p: [0, 14, 0, 4], gap: 8, cross: 'center', r: 20, bg: { hex: '#FFFFFF', a: 0.14 } },
          avatar('Ada', 32), T('Ada', { size: 15, weight: 600, color: '#FFFFFF' })),
        grow(),
        iconButton('flash', { bg: { hex: '#FFFFFF', a: 0.14 }, color: '#FFFFFF', r: 20, size: 40 }),
        iconButton('logout', { bg: { hex: '#FFFFFF', a: 0.14 }, color: '#FFFFFF', r: 20, size: 40 }))),
    !o.off && state === 'idle' ? H({ name: 'Hint', w: PW, abs: { x: 0, y: vfY + vfH + 34 }, main: 'center' },
      H({ h: 32, p: [0, 14], r: 16, bg: { hex: C.cam2, a: 0.55 }, cross: 'center' }, T('Point at the item’s label', { size: 15, weight: 500, color: '#FFFFFF' }))) : null,
    state === 'hit' ? H({ name: 'Scan feedback', w: PW, abs: { x: 0, y: vfY + vfH + 14 }, main: 'center' },
      H({ h: 40, p: [0, 16, 0, 10], gap: 8, cross: 'center', r: 20, bg: C.go },
        H({ w: 24, h: 24, r: 12, bg: { hex: '#FFFFFF', a: 0.22 }, main: 'center', cross: 'center' }, icon('check', 16, '#FFFFFF', 2.6)),
        T('Added ' + code, { size: 15, weight: 600, color: '#FFFFFF', mono: true }))) : null,
    state === 'miss' ? H({ name: 'Scan feedback', w: PW, abs: { x: 0, y: vfY + vfH + 12 }, main: 'center', p: [0, 16] },
      H({ w: 'fill', p: [10, 14], gap: 10, cross: 'start', r: 16, bg: C.stop },
        icon('alert', 20, '#FFFFFF', 2),
        V({ w: 'fill', gap: 2 },
          T(o.msg.title, { size: 15, weight: 600, color: '#FFFFFF', w: 'fill' }),
          T(o.msg.sub, { size: 14, color: '#FFE3DF', w: 'fill' })))) : null
  );
}

function bottomBar(lines, enabled, label) {
  var total = totalOf(lines), qty = qtyOf(lines);
  return H({ name: 'Bottom bar', w: 'fill', p: [14, 20, 0, 24], gap: 16, cross: 'center', bg: C.paper, sides: { t: 1 }, stroke: C.line },
    V({ w: 'fill', gap: 2 },
      T(money(total), { size: 26, weight: 700, ls: -0.6, color: qty ? C.ink : C.faint }),
      T(qty + (qty === 1 ? ' item' : ' items'), { size: 14, color: C.slate })),
    button(label || 'Done', { kind: enabled ? 'primary' : 'disabled', w: 148, icon: enabled ? 'check' : null }));
}

function codeLines(codes, per, props) {
  var rows = [];
  for (var i = 0; i < codes.length; i += per) rows.push(codes.slice(i, i + per).join(', ') + (i + per < codes.length ? ',' : ''));
  return V({ name: 'Labels', gap: 0 }, rows.map(function (r) { return T(r, Object.assign({ size: 12, mono: true, color: C.slate }, props || {})); }));
}

/* one cart line: n × price item, its labels, − (remove last scanned), and the price-change state */
function cartLine(l, o) {
  o = o || {};
  var r = l.req, extra;
  if (r && r.status === 'Pending') extra = V({ name: 'Waiting for owner', w: 'fill', p: [8, 10], gap: 4, r: 10, bg: C.amberSoft },
    H({ gap: 8, cross: 'center' }, icon('refresh', 14, C.amber, 2.2), T('Waiting for the owner to approve ' + money(r.price) + ' each', { size: 13, weight: 600, color: C.amber, w: 'fill' })),
    H({ gap: 14 }, T('Owner is here', { size: 13, weight: 600, color: C.amber }), T('Cancel request', { size: 13, weight: 600, color: C.amber })));
  else if (r && r.status === 'Approved') extra = H({ name: 'Approved', w: 'fill', p: [8, 10], gap: 8, r: 10, bg: C.goSoft, cross: 'center' },
    icon('check', 14, C.go, 2.6), T('Approved by owner: ' + money(r.price) + ' each (was ' + money(l.price) + ')', { size: 13, weight: 600, color: C.go, w: 'fill' }));
  else extra = T('Change price', { size: 13, weight: 600, color: C.cobalt });
  return V({ name: 'Line/' + l.name, w: 'fill', p: [12, 16, 12, o.hl ? 13 : 16], gap: 6, bg: o.hl ? C.cobaltSoft : null,
      sides: o.hl ? { l: 3 } : null, stroke: o.hl ? C.cobalt : null },
    H({ w: 'fill', gap: 12, cross: 'center' },
      T(l.qty + ' × ' + l.name, { size: 16, weight: 600, w: 'fill' }),
      H({ name: 'Remove last', w: 36, h: 36, r: 10, bg: o.hl ? '#FFFFFF' : C.soft, main: 'center', cross: 'center' }, icon('minus', 18, C.ink, 2.2)),
      T(money(l.qty * unit(l)), { size: 15, weight: 600, mono: true, w: 78, align: 'right' })),
    codeLines(l.codes, 3),
    extra);
}

function saleReceipt(lines, o) {
  o = o || {};
  return V({ name: 'Receipt / sale in progress', w: 'fill' },
    V({ w: 'fill', bg: C.paper, r: [20, 20, 0, 0], p: [14, 0, 6, 0] },
      H({ w: 'fill', p: [0, 16, 6, 16], cross: 'center' },
        T('This sale', { size: 17, weight: 600 }), grow(), button('Clear', { kind: 'ghost', size: 'sm' })),
      lines.map(function (l) { return cartLine(l, { hl: l.codes.indexOf(o.hl) >= 0 }); })),
    tearEdge(PW - 32, C.paper));
}

function repScan(name, cam, lines, bar) {
  return phone(name, C.counter,
    cam,
    V({ name: 'Sale', w: 'fill', h: 'fill', p: [14, 16, 0, 16], clip: true }, saleReceipt(lines.items, { hl: lines.hl })),
    bar,
    H({ w: 'fill', bg: C.paper }, homeIndicator(C.ink)));
}

function screenScanEmpty() {
  return phone('Rep / 02 Scanner – ready', C.counter,
    camera({ h: 430, state: 'idle', code: 'EC-20000-0041' }),
    V({ name: 'Empty sale', w: 'fill', h: 'fill', p: [28, 32, 16, 32], gap: 10, cross: 'center' },
      H({ w: 56, h: 56, r: 28, bg: C.paper, main: 'center', cross: 'center' }, icon('scan', 26, C.cobalt, 2)),
      T('No items yet', { size: 18, weight: 600 }),
      T('Scan the label on every item the customer is buying. Each label counts once. Tap Done to record one sale.', { size: 15, color: C.slate, align: 'center', w: 'fill' }),
      H({ p: [8, 0, 0, 0] }, button('Type a label', { kind: 'ghost', size: 'md', icon: 'keyboard' }))),
    bottomBar([], false),
    H({ w: 'fill', bg: C.paper }, homeIndicator(C.ink)));
}

function screenScanItems() {
  return repScan('Rep / 03 Scanner – items scanned', camera({ h: 300, state: 'hit', vfY: 96, vfH: 112, code: 'EC-20000-0042' }),
    { items: CART, hl: 'EC-20000-0042' }, bottomBar(CART, true));
}

function screenScanSold() {
  return repScan('Rep / 04 Label already sold', camera({ h: 330, state: 'miss', vfY: 96, vfH: 104, code: 'EC-20000-0039',
    msg: { title: 'EC-20000-0039 was already sold', sub: 'In S00012 by Ada, 25 Nov, 4:52 PM. It was not added.' } }),
    { items: CART }, bottomBar(CART, true));
}

function screenScanDuplicate() {
  return repScan('Rep / 05 Label already in this sale', camera({ h: 330, state: 'miss', vfY: 96, vfH: 104, code: 'EC-20000-0041',
    msg: { title: 'EC-20000-0041 is already in this sale', sub: 'Each label counts once. Scan the next item’s label.' } }),
    { items: CART }, bottomBar(CART, true));
}

function scrim() { return Box(PW, PH, { bg: { hex: '#0E1422', a: 0.5 }, abs: { x: 0, y: 0 }, name: 'Scrim' }); }
function sheet(name, children, o) {
  o = o || {};
  return V({ name: name, w: PW, h: PH - o.y, abs: { x: 0, y: o.y }, bg: C.paper, r: [24, 24, 0, 0], p: [10, 24, 0, 24], gap: 0 },
    H({ w: 'fill', main: 'center', p: [0, 0, 14, 0] }, Box(40, 5, { r: 3, bg: '#D3D9E3', name: 'Grabber' })),
    children, grow(), homeIndicator(C.ink));
}
function overlayScreen(name, lines, sh) {
  return N({ name: name, w: PW, h: PH, bg: C.counter, clip: true, screen: true },
    V({ w: PW, h: PH, abs: { x: 0, y: 0 } }, camera({ h: 300, state: 'idle', vfY: 96, vfH: 112 }),
      V({ w: 'fill', p: [14, 16, 0, 16] }, saleReceipt(lines, {}))),
    scrim(), sh);
}

function screenTypeLabel() {
  return overlayScreen('Rep / 06 Type a label', CART, sheet('Sheet / type a label', [
    T('Type a label', { size: 22, weight: 700, ls: -0.4 }),
    T('Use this when a label is torn or won’t scan. Type the number printed under the bars.', { size: 15, color: C.slate, w: 'fill' }),
    H({ h: 20 }),
    field('Label', 'EC-5000-0014', { focus: true, mono: true, help: 'Found: ₦5,000 item, in stock' }),
    H({ h: 20 }),
    H({ w: 'fill', gap: 12 }, button('Cancel', { kind: 'secondary', w: 'fill' }), button('Add to sale', { kind: 'primary', w: 'fill' })),
    H({ h: 12 })
  ], { y: 452 }));
}

function screenChangePrice() {
  return overlayScreen('Rep / 07 Change price', CART, sheet('Sheet / change price', [
    T('Change price', { size: 22, weight: 700, ls: -0.4 }),
    T('2 × ₦20,000 item (normal price ₦20,000 each)', { size: 15, color: C.slate, w: 'fill' }),
    H({ h: 18 }),
    field('New price for one item', '18000', { focus: true, mono: true }),
    H({ h: 14 }),
    field('Reason (the owner sees this)', 'Regular customer, buying two'),
    H({ h: 20 }),
    H({ w: 'fill', gap: 12 }, button('Cancel', { kind: 'secondary', w: 120 }), button('Ask owner', { kind: 'primary', w: 'fill', icon: 'user' })),
    H({ h: 8 }),
    T('The owner gets an email and answers from the admin page. You can keep scanning other items.', { size: 13, color: C.slate, w: 'fill' })
  ], { y: 330 }));
}

function screenWaiting() {
  var lines = cartWith(PENDING);
  return repScan('Rep / 08 Waiting for owner', camera({ h: 270, state: 'idle', vfY: 84, vfH: 100 }),
    { items: lines }, bottomBar(lines, false, 'Waiting…'));
}

function screenOwnerHere() {
  return overlayScreen('Rep / 09 Owner is here', cartWith(PENDING), sheet('Sheet / owner approval', [
    T('Owner approval', { size: 22, weight: 700, ls: -0.4 }),
    T('2 × ₦20,000 item at ₦18,000 each instead of ₦20,000.', { size: 15, color: C.slate, w: 'fill' }),
    H({ h: 18 }),
    field('Owner: type the admin password', '••••••••••', { icon: 'lock' }),
    H({ h: 20 }),
    H({ w: 'fill', gap: 12 }, button('Back', { kind: 'secondary', w: 120 }), button('Approve', { kind: 'primary', w: 'fill', icon: 'check' })),
    H({ h: 12 })
  ], { y: 470 }));
}

function screenApproved() {
  var lines = cartWith(OK);
  return repScan('Rep / 10 Price approved', camera({ h: 270, state: 'idle', vfY: 84, vfH: 100 }),
    { items: lines }, bottomBar(lines, true));
}

function confirmRows(lines) {
  return lines.map(function (l) {
    return V({ name: 'Row', w: 'fill', p: [8, 0], gap: 2 },
      H({ w: 'fill', gap: 12 }, T(l.qty + ' × ' + l.name, { size: 16, w: 'fill' }), T(money(l.qty * unit(l)), { size: 15, weight: 600, mono: true })),
      codeLines(l.codes, 3),
      l.req && l.req.status === 'Approved' ? T(money(l.req.price) + ' each, approved by owner (' + l.req.id + ')', { size: 13, weight: 600, color: C.go }) : null);
  });
}
function screenConfirm() {
  var lines = cartWith(OK);
  return overlayScreen('Rep / 11 Confirm sale', lines, sheet('Sheet / confirm', [
    H({ w: 'fill', cross: 'center' }, T('Check the sale', { size: 22, weight: 700, ls: -0.4 }), grow(), badge(qtyOf(lines) + ' items', 'muted')),
    T('Read the items back to the customer before recording.', { size: 15, color: C.slate, w: 'fill' }),
    H({ h: 8 }), confirmRows(lines), H({ h: 6 }), dashed(PW - 48), H({ h: 6 }),
    H({ w: 'fill', p: [8, 0], cross: 'center' }, T('Total', { size: 18, weight: 600 }), grow(), T(money(totalOf(lines)), { size: 26, weight: 700, ls: -0.6 })),
    H({ h: 12 }),
    H({ w: 'fill', gap: 12 }, button('Back', { kind: 'secondary', w: 120 }), button('Record sale', { kind: 'primary', w: 'fill' })),
    H({ h: 12 })
  ], { y: 300 }));
}

function screenRemoved() {
  var lines = [line(20000, ['EC-20000-0041']), CART[1], CART[2]];
  return overlayScreen('Rep / 12 Not saved – label removed', lines, sheet('Sheet / label removed', [
    H({ w: 'fill', cross: 'center' }, T('Check the sale', { size: 22, weight: 700, ls: -0.4 }), grow(), badge(qtyOf(lines) + ' items', 'muted')),
    H({ h: 10 }),
    H({ name: 'Error', w: 'fill', p: [12, 14], gap: 10, r: 14, bg: C.stopSoft, cross: 'start' },
      icon('alert', 20, C.stop, 2),
      V({ w: 'fill', gap: 2 },
        T('Not saved. EC-20000-0042 was sold a moment ago by Tunde.', { size: 15, weight: 600, color: C.stop, w: 'fill' }),
        T('It was removed from this sale. Check the items and tap Record sale again.', { size: 14, color: '#8F1D14', w: 'fill' }))),
    H({ h: 8 }), confirmRows(lines), H({ h: 6 }), dashed(PW - 48), H({ h: 6 }),
    H({ w: 'fill', p: [8, 0], cross: 'center' }, T('Total', { size: 18, weight: 600 }), grow(), T(money(totalOf(lines)), { size: 26, weight: 700, ls: -0.6 })),
    H({ h: 12 }),
    H({ w: 'fill', gap: 12 }, button('Back', { kind: 'secondary', w: 120 }), button('Record sale', { kind: 'primary', w: 'fill' })),
    H({ h: 12 })
  ], { y: 270 }));
}

function printedReceipt(s, w) {
  return V({ name: 'Printed receipt', w: w },
    V({ w: 'fill', bg: C.paper, r: [18, 18, 0, 0], p: [20, 20, 14, 20], gap: 0, shadow: 'sm' },
      H({ w: 'fill', cross: 'center', gap: 10 }, logoMark(28), T(STORE, { size: 15, weight: 600 }), grow(), T(s.id, { size: 14, weight: 600, mono: true, color: C.slate })),
      H({ h: 12 }),
      H({ w: 'fill' }, T('Sold by ' + s.rep, { size: 13, color: C.slate, mono: true }), grow(), T('25 Nov 2026, ' + s.time, { size: 13, color: C.slate, mono: true })),
      H({ h: 12 }), dashed(w - 40), H({ h: 6 }),
      s.lines.map(function (l) {
        return V({ w: 'fill', p: [6, 0], gap: 1 },
          H({ w: 'fill', gap: 10 }, T(l.qty + '×', { size: 14, mono: true, color: C.slate, w: 26 }), T(l.name, { size: 14, mono: true, w: 'fill' }), T(money(l.qty * unit(l)), { size: 14, mono: true, weight: 500 })),
          codeLines(l.codes, 3, { size: 11 }),
          l.req && l.req.status === 'Approved' ? T('at ' + money(l.req.price) + ', approved', { size: 11, mono: true, color: C.go }) : null);
      }),
      H({ h: 6 }), dashed(w - 40), H({ h: 10 }),
      H({ w: 'fill', cross: 'center' }, T('Total', { size: 15, mono: true, weight: 600 }), grow(), T(money(s.total), { size: 24, weight: 700, mono: true, ls: -0.5 }))),
    tearEdge(w, C.paper));
}

function screenDone() {
  var s = sale('S00013', '5:06 PM', 'Ada', cartWith(OK));
  return phone('Rep / 13 Sale recorded', C.counter,
    statusBar(C.ink),
    V({ name: 'Content', w: 'fill', h: 'fill', p: [16, 24, 16, 24], gap: 0, cross: 'center' },
      H({ w: 60, h: 60, r: 30, bg: C.go, main: 'center', cross: 'center' }, icon('check', 30, '#FFFFFF', 2.6)),
      H({ h: 12 }),
      T('Sale recorded', { size: 28, weight: 700, ls: -1 }),
      H({ h: 2 }),
      T('These 6 labels are now sold and can’t be sold again.', { size: 15, color: C.slate, w: 'fill', align: 'center' }),
      H({ h: 18 }),
      printedReceipt(s, PW - 48),
      grow(),
      button('Start new sale', { kind: 'primary', w: 'fill', icon: 'scan' })),
    homeIndicator(C.ink));
}

function screenCameraOff() {
  return phone('Rep / 14 Camera blocked', C.counter,
    camera({ h: 430, off: true }),
    V({ name: 'Empty sale', w: 'fill', h: 'fill', p: [28, 32, 16, 32], gap: 10, cross: 'center' },
      H({ w: 56, h: 56, r: 28, bg: C.paper, main: 'center', cross: 'center' }, icon('scan', 26, C.slate, 2)),
      T('No items yet', { size: 18, weight: 600 }),
      T('You can still sell: type each item’s label number and tap Add.', { size: 15, color: C.slate, align: 'center', w: 'fill' })),
    bottomBar([], false),
    H({ w: 'fill', bg: C.paper }, homeIndicator(C.ink)));
}

/* ==================================================================
   OWNER ADMIN (mobile 390 x 844)
   ================================================================== */
var NAV = [['Sales', 'receipt'], ['Stock', 'box'], ['Count', 'count'], ['Labels', 'tag'], ['Approvals', 'user']];

function tabBar(active) {
  return H({ name: 'Tab bar', w: 'fill', bg: C.paper, sides: { t: 1 }, stroke: C.line, p: [8, 4, 0, 4] },
    NAV.map(function (n) {
      var on = n[0] === active;
      return V({ name: 'Tab/' + n[0], w: 'fill', gap: 4, cross: 'center', p: [6, 0] },
        N({ w: 30, h: 22 }, N({ w: 22, h: 22, abs: { x: 4, y: 0 } }, icon(n[1], 22, on ? C.cobalt : C.slate, 2)),
          n[0] === 'Approvals' ? H({ abs: { x: 18, y: -4 }, h: 16, p: [0, 5], r: 8, bg: C.stop, main: 'center', cross: 'center' }, T('1', { size: 11, weight: 700, color: '#FFFFFF' })) : null),
        T(n[0], { size: 11, weight: on ? 600 : 500, color: on ? C.cobalt : C.slate }));
    }));
}
function adminPhone(name, active, title, right) {
  var a = Array.prototype.slice.call(arguments, 4);
  return phone(name, C.counter,
    statusBar(C.ink),
    V.apply(null, [{ name: 'Content', w: 'fill', h: 'fill', p: [8, 16, 12, 16], gap: 14, clip: true },
      H({ name: 'Header', w: 'fill', cross: 'center', p: [0, 4], gap: 12 }, T(title, { size: 26, weight: 700, ls: -0.8 }), grow(), right)].concat(a)),
    tabBar(active),
    H({ w: 'fill', bg: C.paper }, homeIndicator(C.ink)));
}
function th(label, w, align) { return T(label, { size: 13, weight: 500, color: C.slate, w: w, align: align || 'left' }); }
function panel(props) {
  var a = Array.prototype.slice.call(arguments, 1);
  return V.apply(null, [Object.assign({ w: 'fill', bg: C.paper, r: 20, clip: true }, props)].concat(a));
}
function chip(text, on) {
  return H({ name: 'Chip/' + text, h: 34, p: [0, 14], cross: 'center', r: 17, bg: on ? C.ink : C.paper, stroke: on ? null : C.line, sw: 1 },
    T(text, { size: 14, weight: 600, color: on ? '#FFFFFF' : C.slate }));
}
function repBars(rows, maxW) {
  var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
  return V({ name: 'By rep', w: 'fill', gap: 12 }, rows.map(function (r) {
    return H({ w: 'fill', gap: 10, cross: 'center' },
      avatar(r[0], 28), T(r[0], { size: 14, weight: 500, w: 56 }),
      H({ w: 'fill', h: 10, r: 5, bg: C.soft }, Box(Math.max(8, Math.round(maxW * r[1] / max)), 10, { r: 5, bg: C.cobalt })),
      T(money(r[1]), { size: 14, weight: 600, mono: true, w: 84, align: 'right' }));
  }));
}
function repTotals() {
  var by = {};
  SALES.forEach(function (s) { var b = by[s.rep] = by[s.rep] || [s.rep, 0, 0]; b[1] += s.total; b[2]++; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b[1] - a[1]; });
}
var TOTAL = SALES.reduce(function (a, s) { return a + s.total; }, 0);
var QTY = SALES.reduce(function (a, s) { return a + s.qty; }, 0);

function screenAdminLogin() {
  return phone('Admin / 15 Sign in', C.counter,
    statusBar(C.ink),
    V({ name: 'Content', w: 'fill', h: 'fill', p: [20, 24, 16, 24], gap: 0 },
      H({ gap: 12, cross: 'center' }, logoMark(36), T(STORE, { size: 16, weight: 600 })),
      H({ h: 40 }),
      T('Owner sign in', { size: 30, weight: 700, ls: -1.2 }),
      H({ h: 6 }),
      T('Sales, stock, counts, labels and price approvals. Your reps can’t open this page.', { size: 16, color: C.slate, w: 'fill' }),
      H({ h: 32 }),
      field('Password', '••••••••••', { icon: 'lock', error: 'Wrong password. 4 tries left before a 10-minute lock.' }),
      H({ h: 24 }),
      button('Open admin', { kind: 'primary', w: 'fill' }),
      grow(),
      T('Forgot it? Change “Admin Password” in the Settings tab of your Google Sheet.', { size: 14, color: C.slate, w: 'fill', align: 'center' })),
    homeIndicator(C.ink));
}

function screenAdminSales() {
  var s = SALES[0];
  return adminPhone('Admin / 16 Sales', 'Sales', 'Sales', iconButton('calendar', { bg: C.paper, r: 14 }),
    H({ w: 'fill' }, segmented(['Today', '7 days', '30 days', 'All'], 'Today')),
    panel({ name: 'Summary', p: [16, 20], gap: 12 },
      H({ w: 'fill', cross: 'end' },
        V({ w: 'fill', gap: 2 }, T('Revenue today', { size: 14, color: C.slate, weight: 500 }), T(money(TOTAL), { size: 30, weight: 700, ls: -1.2 })),
        V({ gap: 0, cross: 'end' }, T(SALES.length + ' sales', { size: 15, weight: 600 }), T(QTY + ' items', { size: 13, color: C.slate }))),
      divider(),
      repBars(repTotals().slice(0, 3), 70)),
    panel({ name: 'Sales list', h: 'fill' },
      V({ name: 'Sale/' + s.id, w: 'fill', sides: { b: 1 }, stroke: C.line, bg: '#FAFBFF' },
        H({ w: 'fill', p: [12, 16], gap: 12, cross: 'center' },
          avatar(s.rep, 36),
          V({ w: 'fill', gap: 1 }, T(s.rep, { size: 15, weight: 600 }), T(s.id + '  ' + s.time, { size: 13, color: C.slate, mono: true })),
          T(money(s.total), { size: 15, weight: 700, mono: true }), icon('chevUp', 16, C.slate, 2)),
        V({ w: 'fill', p: [0, 16, 12, 64], gap: 8 }, s.lines.map(function (l) {
          return V({ w: 'fill', gap: 1 },
            H({ w: 'fill', gap: 8 }, T(l.qty + ' × ' + l.name, { size: 13, w: 'fill' }), T(money(l.qty * unit(l)), { size: 13, mono: true })),
            codeLines(l.codes, 3, { size: 11 }),
            l.req ? T('Price changed from ' + money(l.price) + ' to ' + money(l.req.price) + ', approved by owner (' + l.req.id + '). Reason: ' + l.req.reason, { size: 12, color: C.amber, w: 'fill' }) : null);
        }))),
      SALES.slice(1, 3).map(function (x) {
        return H({ w: 'fill', p: [12, 16], gap: 12, cross: 'center', sides: { b: 1 }, stroke: C.line },
          avatar(x.rep, 36),
          V({ w: 'fill', gap: 1 }, T(x.rep, { size: 15, weight: 600 }), T(x.id + '  ' + x.time, { size: 13, color: C.slate, mono: true })),
          T(money(x.total), { size: 15, weight: 700, mono: true }), icon('chevDown', 16, C.slate, 2));
      })));
}

function screenAdminApprovals() {
  return adminPhone('Admin / 17 Approvals', 'Approvals', 'Approvals', badge('1 waiting', 'amber'),
    T('Reps wait at checkout until you answer. Checked every 15 seconds.', { size: 14, color: C.slate, w: 'fill' }),
    V({ name: 'Request/R00005', w: 'fill', p: [16, 16], gap: 8, r: 18, bg: C.paper, stroke: C.amber, sw: 2 },
      H({ w: 'fill', cross: 'center', gap: 8 }, avatar('Ada', 28), T('Ada', { size: 15, weight: 600 }), T('R00005, 5:04 PM', { size: 13, color: C.slate, mono: true }), grow(), badge('Waiting', 'amber')),
      T('2 × ₦20,000 item at ₦18,000 each', { size: 17, weight: 700, w: 'fill' }),
      T('Normal total ₦40,000, asked ₦36,000. Reason: Regular customer, buying two', { size: 14, color: C.slate, w: 'fill' }),
      T('EC-20000-0041, EC-20000-0042', { size: 12, mono: true, color: C.slate }),
      H({ w: 'fill', gap: 10, p: [6, 0, 0, 0], cross: 'center' },
        H({ w: 110, h: 44, p: [0, 12], r: 12, stroke: C.cobalt, sw: 1.5, cross: 'center', bg: C.paper }, T('18500', { size: 16, mono: true, weight: 600 })),
        button('Approve', { kind: 'primary', size: 'md', w: 'fill' }),
        button('Decline', { kind: 'secondary', size: 'md' }))),
    V({ name: 'Request/R00004', w: 'fill', p: [14, 16], gap: 6, r: 18, bg: C.paper },
      H({ w: 'fill', cross: 'center', gap: 8 }, T('Ada', { size: 15, weight: 600 }), T('R00004, 4:49 PM', { size: 13, color: C.slate, mono: true }), grow(), badge('Used in S00012', 'go')),
      T('2 × ₦20,000 item at ₦18,000 each', { size: 15, weight: 600 }),
      T('Approved at ₦18,500 by Owner', { size: 13, color: C.slate })),
    V({ name: 'Request/R00003', w: 'fill', p: [14, 16], gap: 6, r: 18, bg: C.paper },
      H({ w: 'fill', cross: 'center', gap: 8 }, T('Tunde', { size: 15, weight: 600 }), T('R00003, 2:10 PM', { size: 13, color: C.slate, mono: true }), grow(), badge('Declined', 'stop')),
      T('1 × ₦50,000 item at ₦30,000 each', { size: 15, weight: 600 }),
      T('Reason: Customer asked', { size: 13, color: C.slate })));
}

function stockBar(p, w) {
  var max = 160, ratio = Math.min(1, p.stock / max);
  var tone = p.stock <= 0 ? C.stop : p.stock <= p.low ? C.amber : C.go;
  return N({ name: 'Stock bar', w: w, h: 8, r: 4, bg: C.soft },
    Box(Math.max(p.stock > 0 ? 6 : 0, Math.round(w * ratio)), 8, { r: 4, bg: tone, abs: { x: 0, y: 0 } }),
    Box(2, 14, { bg: C.ink, r: 1, abs: { x: Math.round(w * p.low / max), y: -3 }, name: 'Low level marker', opacity: 0.35 }));
}
function statusBadge(p) {
  if (p.stock <= 0) return badge('Out', 'stop', { dot: true });
  if (p.stock <= p.low) return badge('Low', 'amber', { dot: true });
  return badge('In stock', 'go', { dot: true });
}
function screenAdminStock() {
  return adminPhone('Admin / 18 Stock', 'Stock', 'Stock', iconButton('sheet', { bg: C.paper, r: 14, color: C.go }),
    T('Stock = labels not yet sold. It goes up when you create labels and down with every sale.', { size: 14, color: C.slate, w: 'fill' }),
    panel({ name: 'Price groups', h: 'fill' },
      PRODUCTS.map(function (p) {
        return V({ name: 'Group/' + p.bc, w: 'fill', p: [10, 16], gap: 6, sides: { b: 1 }, stroke: C.line },
          H({ w: 'fill', cross: 'center', gap: 12 },
            V({ w: 'fill', gap: 0 }, T(money(p.price) + ' items', { size: 17, weight: 700 }), T('Labels EC-' + p.bc + '-…', { size: 12, mono: true, color: C.slate })),
            statusBadge(p),
            V({ gap: 0, cross: 'end', w: 54 }, T(String(p.stock), { size: 20, weight: 700, mono: true, color: p.stock <= 0 ? C.stop : C.ink }), T('left', { size: 12, color: C.slate }))),
          stockBar(p, 326));
      })));
}

function itemLabel(code, w) {
  var price = Number(code.split('-')[1]);
  return V({ name: 'Label/' + code, w: w || 'fill', p: [6, 6, 4, 6], gap: 1, r: 6, stroke: '#D5DAE2', sw: 1, cross: 'center', bg: '#FFFFFF' },
    T(money(price), { size: 12, weight: 700, mono: true }),
    barcodeSvg(code, 84, 20), T(code, { size: 8, mono: true, color: C.slate, ls: 0.5 }));
}
function screenAdminLabels() {
  var codes = ['EC-20000-0078', 'EC-20000-0079', 'EC-20000-0080', 'EC-20000-0081', 'EC-20000-0082', 'EC-20000-0083'];
  return adminPhone('Admin / 19 Labels', 'Labels', 'Labels', null,
    T('Every item gets its own label. When stock arrives, create one label per item, print and stick.', { size: 14, color: C.slate, w: 'fill' }),
    panel({ name: 'Create labels', p: [14, 16], gap: 10 },
      H({ w: 'fill', cross: 'center' }, V({ w: 'fill', gap: 0 }, T('₦20,000 items', { size: 17, weight: 700 }), T('77 in stock', { size: 13, color: C.slate })), T('Reprint in-stock', { size: 13, weight: 600, color: C.cobalt })),
      H({ w: 'fill', gap: 10, cross: 'center' },
        H({ w: 110, h: 44, p: [0, 12], r: 12, stroke: C.cobalt, sw: 1.5, cross: 'center', bg: C.paper }, T('6', { size: 16, mono: true, weight: 600 })),
        button('Create labels', { kind: 'primary', size: 'md', w: 'fill' }))),
    V({ name: 'Other groups', w: 'fill', gap: 0, r: 20, bg: C.paper, clip: true },
      [5000, 1000].map(function (p) {
        return H({ w: 'fill', p: [12, 16], cross: 'center', sides: { b: 1 }, stroke: C.line },
          T(money(p) + ' items', { size: 15, weight: 600, w: 'fill' }), T('Create', { size: 14, weight: 600, color: C.cobalt }));
      })),
    H({ w: 'fill', cross: 'center' }, V({ w: 'fill', gap: 0 }, T('6 new labels ready', { size: 15, weight: 600 }), T('EC-20000-0078 to EC-20000-0083', { size: 12, mono: true, color: C.slate })), button('Print', { kind: 'primary', size: 'sm', icon: 'printer' })),
    V({ name: 'Print preview', w: 'fill', p: 12, gap: 8, r: 16, bg: '#FFFFFF', shadow: 'sm' },
      H({ w: 'fill', gap: 8 }, codes.slice(0, 3).map(function (c) { return itemLabel(c); })),
      H({ w: 'fill', gap: 8 }, codes.slice(3).map(function (c) { return itemLabel(c); }))));
}

function screenAdminCount() {
  return adminPhone('Admin / 20 Stock count', 'Count', 'Count', button('Save', { kind: 'primary', size: 'sm', icon: 'check' }),
    N({ name: 'Count camera', w: 'fill', h: 112, r: 18, clip: true, bg: { grad: [C.cam1, C.cam2] } },
      N({ w: 200, h: 60, abs: { x: 79, y: 12 } }, viewfinderSvg(200, 60, '#4BE3A2')),
      Box(160, 2, { bg: '#4BE3A2', abs: { x: 99, y: 41 } }),
      H({ abs: { x: 10, y: 76 }, h: 26, p: [0, 10], gap: 6, r: 13, bg: C.go, cross: 'center' },
        icon('check', 14, '#FFFFFF', 2.6), T('EC-20000-0055 counted (212 labels)', { size: 12, weight: 600, color: '#FFFFFF', mono: true }))),
    T('Scan every label on the shelves. Each label counts once.', { size: 13, color: C.slate, w: 'fill' }),
    V({ name: 'Count result', w: 'fill', p: [14, 16], gap: 8, r: 18, bg: C.stopSoft },
      T('Count C261125-1712 saved: 3 items missing, worth ₦60,000', { size: 15, weight: 700, color: C.stop, w: 'fill' }),
      T('₦20,000 items: 74 of 77 found', { size: 14, weight: 600, w: 'fill' }),
      T('Missing: EC-20000-0017, EC-20000-0033, EC-20000-0058', { size: 12, mono: true, color: C.stop, w: 'fill' }),
      T('₦1,000 items: 150 of 150 found', { size: 14, weight: 600, w: 'fill' }),
      H({ w: 'fill', p: [8, 10], r: 10, bg: C.amberSoft, gap: 8, cross: 'start' }, icon('alert', 16, C.amber, 2),
        T('On the shelf but recorded as sold: EC-5000-0011 (S00012, Ada). Check this sale.', { size: 13, color: C.amber, weight: 600, w: 'fill' }))),
    panel({ name: 'Options', p: [12, 16], gap: 10 },
      toggle(true, 'Full count of every price group', 'Price groups you didn’t scan count as all missing.'),
      divider(),
      toggle(false, 'Mark missing labels as missing', 'They leave stock. Use when the count is final.')));
}

/* ==================================================================
   FOUNDATIONS + MOTION SPEC
   ================================================================== */
function swatch(name, hex, use) {
  return V({ name: 'Swatch/' + name, w: 156, gap: 8 },
    Box('fill', 72, { bg: hex, r: 14, stroke: hex === '#FFFFFF' ? C.line : null, sw: 1 }),
    V({ gap: 0 }, T(name, { size: 14, weight: 600 }), T(hex, { size: 12, mono: true, color: C.slate }), T(use, { size: 12, color: C.slate, w: 'fill' })));
}
function foundations() {
  var motion = [
    ['Barcode recognised', 'Viewfinder corners turn green, “Added …” pill appears, new line slides into the receipt and its tint fades out. 60 ms haptic + short beep.', '120 ms corners, 220 ms slide-in, 600 ms tint fade', 'ease-out (0.16, 1, 0.3, 1)'],
    ['Same label held in view', 'Ignored for 1.8 s; scanned again later it is refused as already in this sale.', '1800 ms cooldown', '—'],
    ['Label refused', 'Already sold, already in this sale, or never created: corners turn red, the error card names the reason (and the Sale ID), double-pulse haptic. Nothing is added.', '200 ms in, 150 ms out', 'ease-out in, ease-in out'],
    ['Price change asked', 'Line shows an amber Waiting box with a slow spinner; Done becomes Waiting… and stays locked. The phone asks the server every 4 s.', '4000 ms poll', 'linear'],
    ['Owner answers', 'Approved: the box turns green and the line total changes. Declined: the box disappears and a toast explains. Both with a short haptic.', '200 ms tint', 'ease-out'],
    ['First item scanned', 'Camera shrinks from 430 to 300 px so the receipt gets room.', '300 ms', 'ease-in-out (0.65, 0, 0.35, 1)'],
    ['Done / Type a barcode', 'Bottom sheet slides up over a 50% scrim. Closing is quicker than opening.', '300 ms open, 200 ms close', 'ease-out / ease-in'],
    ['Record sale tapped', 'Button presses to 98%, label swaps to a spinner and stays disabled until the server replies.', '100 ms press', 'spring (0.34, 1.56, 0.64, 1)'],
    ['Sale recorded', 'The one showpiece: the receipt prints down from the top edge (clip reveal), check badge pops in after it.', '450 ms print, 200 ms pop', 'ease-out'],
    ['Reduced motion on', 'All movement becomes a 150 ms fade. Haptics and sounds stay.', '150 ms', 'linear']
  ];
  return V({ name: 'Foundations & motion', w: 1440, bg: C.paper, r: 28, p: [48, 56], gap: 40, screen: true },
    V({ gap: 6 }, T('Foundations', { size: 34, weight: 700, ls: -1.2 }),
      T('One idea runs through the app: a sale is a receipt. Reps build it by scanning each item’s own label (EC-20000-0041: brand, price, then item number); it prints when they record it; the owner reads it back later. A label sells once. Price changes need the owner. Both apps are phone-first.', { size: 16, color: C.slate, w: 860 })),
    V({ gap: 16, w: 'fill' }, T('Colour', { size: 20, weight: 600 }),
      H({ gap: 16, w: 'fill' },
        swatch('Counter', C.counter, 'App background'), swatch('Paper', C.paper, 'Receipts, panels'), swatch('Ink', C.ink, 'Text, active states'),
        swatch('Slate', C.slate, 'Secondary text'), swatch('Cobalt', C.cobalt, 'Primary actions'), swatch('Go', C.go, 'Success, in stock'),
        swatch('Amber', C.amber, 'Low stock, extra'), swatch('Stop', C.stop, 'Errors, missing'))),
    H({ gap: 56, w: 'fill' },
      V({ gap: 14, w: 560 }, T('Type', { size: 20, weight: 600 }),
        T('IBM Plex Sans for the interface. IBM Plex Mono only where a till would print: prices, quantities, sale IDs, item labels. Both include the ₦ sign.', { size: 14, color: C.slate, w: 'fill' }),
        H({ gap: 16, cross: 'end' }, T('Aa', { size: 40, weight: 700 }), T('40 / Bold — key totals', { size: 13, color: C.slate })),
        H({ gap: 16, cross: 'end' }, T('Aa', { size: 30, weight: 700 }), T('30 / Bold — screen titles', { size: 13, color: C.slate })),
        H({ gap: 16, cross: 'end' }, T('Aa', { size: 17, weight: 600 }), T('17 / SemiBold — buttons, section titles', { size: 13, color: C.slate })),
        H({ gap: 16, cross: 'end' }, T('Aa', { size: 16 }), T('16 / Regular — body (never below 13)', { size: 13, color: C.slate })),
        H({ gap: 16, cross: 'end' }, T('₦23,200  S00013', { size: 20, weight: 600, mono: true }), T('Mono — figures', { size: 13, color: C.slate }))),
      V({ gap: 16, w: 'fill' }, T('Components', { size: 20, weight: 600 }),
        H({ gap: 12, cross: 'center' }, button('Record sale', { kind: 'primary' }), button('Back', { kind: 'secondary' }), button('Done', { kind: 'disabled' })),
        H({ gap: 12, cross: 'center' }, button('Type a barcode', { kind: 'ghost', size: 'md', icon: 'keyboard' }), stepper(2), badge('In stock', 'go', { dot: true }), badge('Low', 'amber', { dot: true }), badge('3 missing', 'stop')),
        H({ w: 420 }, field('Label', 'EC-20000-0041', { focus: true, mono: true })),
        T('Touch targets are at least 44 × 44 px. Text contrast is at least 4.5 : 1 on its background.', { size: 13, color: C.slate, w: 'fill' }))),
    V({ gap: 16, w: 'fill' }, T('Motion & feedback', { size: 20, weight: 600 }),
      T('Motion only answers something the rep or owner did. Nothing moves on its own.', { size: 14, color: C.slate }),
      V({ w: 'fill', r: 16, stroke: C.line, sw: 1, clip: true },
        H({ w: 'fill', p: [12, 20], gap: 20, bg: C.soft }, th('When', 220), th('What happens', 'fill'), th('Timing', 240), th('Easing', 220)),
        motion.map(function (m) {
          return H({ w: 'fill', p: [14, 20], gap: 20, sides: { t: 1 }, stroke: C.line },
            T(m[0], { size: 14, weight: 600, w: 220 }), T(m[1], { size: 14, w: 'fill' }),
            T(m[2], { size: 13, mono: true, w: 240, color: C.slate }), T(m[3], { size: 13, mono: true, w: 220, color: C.slate }));
        }))));
}

/* ==================================================================
   LAYOUT ON CANVAS
   ================================================================== */
function buildDesign() {
  return [
    { title: 'Rep app — phone', frames: [screenSignIn(), screenScanEmpty(), screenScanItems(), screenScanSold(), screenScanDuplicate(), screenTypeLabel(), screenChangePrice(), screenWaiting(), screenOwnerHere(), screenApproved(), screenConfirm(), screenRemoved(), screenDone(), screenCameraOff()] },
    { title: 'Owner admin — phone', frames: [screenAdminLogin(), screenAdminSales(), screenAdminApprovals(), screenAdminStock(), screenAdminLabels(), screenAdminCount()] },
    { title: 'Foundations', frames: [foundations()] }
  ];
}


/* ==================================================================
   FIGMA RENDERER — turns the design tree into auto-layout frames
   ================================================================== */
var FIG_FONTS = {};

async function loadFonts() {
  var styles = { 400: ['Regular'], 500: ['Medium'], 600: ['SemiBold', 'Semi Bold'], 700: ['Bold'] };
  var fams = { sans: [FONT.sans, 'Inter', 'Roboto'], mono: [FONT.mono, 'Roboto Mono', 'Source Code Pro'] };
  var missing = [];
  for (var kind in fams) {
    for (var w in styles) {
      var done = false;
      for (var fi = 0; fi < fams[kind].length && !done; fi++) {
        for (var si = 0; si < styles[w].length && !done; si++) {
          var fn = { family: fams[kind][fi], style: styles[w][si] };
          try { await figma.loadFontAsync(fn); FIG_FONTS[kind + w] = fn; done = true; if (fi > 0) missing.push(fams[kind][0]); } catch (e) { }
        }
      }
      if (!done) throw new Error('Could not load any font for ' + kind + ' ' + w);
    }
  }
  return missing;
}

function rgb(hex) {
  var n = parseInt(hex.replace('#', ''), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}
function paints(c) {
  if (!c) return [];
  if (typeof c === 'string') return [{ type: 'SOLID', color: rgb(c) }];
  if (c.grad) {
    var a = rgb(c.grad[0]), b = rgb(c.grad[1]);
    return [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]],
      gradientStops: [{ position: 0, color: { r: a.r, g: a.g, b: a.b, a: 1 } }, { position: 1, color: { r: b.r, g: b.g, b: b.b, a: 1 } }] }];
  }
  return [{ type: 'SOLID', color: rgb(c.hex), opacity: c.a }];
}
function padOf(p) { if (p == null) return [0, 0, 0, 0]; if (typeof p === 'number') return [p, p, p, p]; if (p.length === 2) return [p[0], p[1], p[0], p[1]]; return p; }
var MAIN_AX = { start: 'MIN', center: 'CENTER', end: 'MAX', between: 'SPACE_BETWEEN' };
var CROSS_AX = { start: 'MIN', center: 'CENTER', end: 'MAX' };
function isAuto(node) { return node && node.type !== 'PAGE' && node.type !== 'SECTION' && 'layoutMode' in node && node.layoutMode !== 'NONE'; }
var SHADOWS = {
  sm: [{ y: 1, r: 2, a: 0.06 }, { y: 8, r: 24, a: 0.07 }],
  md: [{ y: 2, r: 6, a: 0.06 }, { y: 18, r: 44, a: 0.14 }]
};

function place(node, n, parent) {
  if (!n.abs) return;
  if (isAuto(parent)) node.layoutPositioning = 'ABSOLUTE';
  node.x = n.abs.x; node.y = n.abs.y;
}

function applySizing(node, n, parent) {
  var parentAuto = isAuto(parent) && !n.abs;
  var selfAuto = isAuto(node);
  var canSet = parentAuto || selfAuto;
  var W = n.w, Hh = n.h;
  var pw = (W === 'fill' && !parentAuto && parent && parent.width) ? parent.width : null;
  var ph = (Hh === 'fill' && !parentAuto && parent && parent.height) ? parent.height : null;
  var rw = typeof W === 'number' ? W : pw, rh = typeof Hh === 'number' ? Hh : ph;
  if (rw != null || rh != null) node.resize(Math.max(0.01, rw != null ? rw : node.width), Math.max(0.01, rh != null ? rh : node.height));
  if (!canSet) return;
  function mode(v) {
    if (typeof v === 'number') return 'FIXED';
    if (v === 'fill') return parentAuto ? 'FILL' : 'FIXED';
    return selfAuto ? 'HUG' : 'FIXED';
  }
  node.layoutSizingHorizontal = mode(W);
  node.layoutSizingVertical = mode(Hh);
}

function renderNode(n, parent) {
  if (n.t === 'T') return renderText(n, parent);
  if (n.t === 'S') {
    var s = figma.createNodeFromSvg(n.svg);
    s.name = n.name || 'Vector';
    s.fills = [];
    parent.appendChild(s);
    place(s, n, parent);
    s.resize(n.w, n.h);
    if (isAuto(parent) && !n.abs) { s.layoutSizingHorizontal = 'FIXED'; s.layoutSizingVertical = 'FIXED'; }
    if (n.opacity != null) s.opacity = n.opacity;
    return s;
  }
  var f = figma.createFrame();
  f.name = n.name || (n.dir === 'H' ? 'Row' : n.dir === 'V' ? 'Stack' : 'Group');
  f.fills = paints(n.bg);
  f.clipsContent = !!n.clip;
  if (n.dir !== 'N') {
    f.layoutMode = n.dir === 'H' ? 'HORIZONTAL' : 'VERTICAL';
    f.itemSpacing = n.gap || 0;
    var p = padOf(n.p);
    f.paddingTop = p[0]; f.paddingRight = p[1]; f.paddingBottom = p[2]; f.paddingLeft = p[3];
    f.primaryAxisAlignItems = MAIN_AX[n.main || 'start'];
    f.counterAxisAlignItems = CROSS_AX[n.cross || 'start'];
  }
  if (n.r != null) {
    if (Array.isArray(n.r)) { f.topLeftRadius = n.r[0]; f.topRightRadius = n.r[1]; f.bottomRightRadius = n.r[2]; f.bottomLeftRadius = n.r[3]; }
    else f.cornerRadius = n.r;
  }
  if (n.stroke) {
    f.strokes = paints(n.stroke);
    f.strokeAlign = 'INSIDE';
    if (n.sides) {
      f.strokeTopWeight = n.sides.t || 0; f.strokeRightWeight = n.sides.r || 0;
      f.strokeBottomWeight = n.sides.b || 0; f.strokeLeftWeight = n.sides.l || 0;
    } else f.strokeWeight = n.sw || 1;
  }
  if (n.shadow && SHADOWS[n.shadow]) {
    f.effects = SHADOWS[n.shadow].map(function (s) {
      return { type: 'DROP_SHADOW', color: { r: 21 / 255, g: 28 / 255, b: 44 / 255, a: s.a }, offset: { x: 0, y: s.y }, radius: s.r, spread: 0, visible: true, blendMode: 'NORMAL' };
    });
  }
  if (n.opacity != null) f.opacity = n.opacity;
  parent.appendChild(f);
  place(f, n, parent);
  applySizing(f, n, parent);
  n.children.forEach(function (c) { renderNode(c, f); });
  if (n.rot) f.rotation = n.rot;
  return f;
}

function renderText(n, parent) {
  var t = figma.createText();
  var fn = FIG_FONTS[(n.mono ? 'mono' : 'sans') + n.weight] || FIG_FONTS[(n.mono ? 'mono' : 'sans') + 400];
  t.fontName = fn;
  t.characters = n.text;
  t.fontSize = n.size;
  t.fills = paints(n.color);
  t.lineHeight = { value: n.lh || Math.round(n.size * (n.size >= 24 ? 1.2 : 1.4)), unit: 'PIXELS' };
  if (n.ls) t.letterSpacing = { value: n.ls, unit: 'PIXELS' };
  t.textAlignHorizontal = n.align === 'center' ? 'CENTER' : n.align === 'right' ? 'RIGHT' : 'LEFT';
  t.name = n.text.length > 40 ? n.text.slice(0, 40) + '…' : n.text;
  if (n.opacity != null) t.opacity = n.opacity;
  parent.appendChild(t);
  place(t, n, parent);
  var parentAuto = isAuto(parent) && !n.abs;
  if (typeof n.w === 'number') {
    t.textAutoResize = 'HEIGHT';
    t.resize(n.w, t.height);
    if (parentAuto) t.layoutSizingHorizontal = 'FIXED';
  } else if (n.w === 'fill' && parentAuto) {
    t.textAutoResize = 'HEIGHT';
    t.layoutSizingHorizontal = 'FILL';
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
  }
  if (n.trunc && n.w != null && n.w !== 'hug') {
    try { t.textTruncation = 'ENDING'; t.maxLines = 1; } catch (e) { }
  }
  return t;
}

async function main() {
  var missing = await loadFonts();
  var page = figma.currentPage;
  // start below anything already on this page
  var startY = 0;
  page.children.forEach(function (c) { startY = Math.max(startY, c.y + c.height + 200); });

  var sections = buildDesign();
  var y = startY, GAP = 80, PADX = 80, PADTOP = 120, PADBOT = 80, made = [], count = 0;
  for (var si = 0; si < sections.length; si++) {
    var sec = sections[si];
    var frames = sec.frames.map(function (fr) { var node = renderNode(fr, page); count++; return node; });
    var w = PADX, h = 0;
    frames.forEach(function (node) { w += node.width + GAP; h = Math.max(h, node.height); });
    w = w - GAP + PADX; h = PADTOP + h + PADBOT;
    var container = null;
    if (typeof figma.createSection === 'function') {
      try {
        container = figma.createSection();
        container.name = sec.title;
        container.x = 0; container.y = y;
        container.resizeWithoutConstraints(w, h);
        container.fills = [{ type: 'SOLID', color: rgb('#E3E7ED') }];
      } catch (e) { container = null; }
    }
    var x = PADX;
    frames.forEach(function (node) {
      if (container) { container.appendChild(node); node.x = x; node.y = PADTOP; }
      else { node.x = x; node.y = y + PADTOP; }
      x += node.width + GAP;
    });
    if (!container) {
      var title = figma.createText();
      title.fontName = FIG_FONTS.sans700; title.characters = sec.title; title.fontSize = 48;
      title.x = PADX; title.y = y + 30;
      page.appendChild(title);
    }
    made.push(container || frames[0]);
    y += h + 120;
  }
  figma.viewport.scrollAndZoomIntoView(made);
  var note = 'Created ' + count + ' frames on this page.';
  if (missing.length) note += ' Missing fonts, used fallback for: ' + missing.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ');
  figma.notify(note, { timeout: 6000 });
  return note;
}

/* ---- run ---- */
await main();
