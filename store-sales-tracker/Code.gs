/**
 * STORE SALES TRACKER — Google Apps Script backend
 * ------------------------------------------------
 * Lives inside a Google Sheet (Extensions > Apps Script).
 *  - Reps open the web app link, sign in with name + PIN, scan items, tap Done = one sale.
 *  - Owner opens the same link with ?page=admin and a password to see history,
 *    stock, run stock counts and create/print item labels.
 *
 * HOW LABELS WORK
 *  - Items are recorded by PRICE GROUP (Products tab: one row per price, e.g. 20000).
 *  - Every item gets its OWN label: <brand>-<price>-<serial>, e.g. EC-20000-0001, EC-20000-0002 …
 *    The brand prefix comes from Settings → Label Prefix (default EC).
 *  - Each label is a row in the Labels tab with a status: In stock → Sold (or Missing / Void).
 *  - A label can be sold once. Scanning it again (same sale or a later one) is refused.
 *  - Stock per price group = number of its labels still "In stock".
 *
 * First time: run the `setup` function once (select it in the toolbar, click Run).
 */

var SH = {
  PRODUCTS: 'Products',
  LABELS: 'Labels',
  SALES: 'Sales',
  ITEMS: 'Sale Items',
  REPS: 'Reps',
  AUDITS: 'Stock Counts',
  APPROVALS: 'Price Approvals',
  SETTINGS: 'Settings'
};
var ST = { IN: 'In stock', SOLD: 'Sold', MISSING: 'Missing', VOID: 'Void' };
// Labels tab columns (0-based): 0 Label, 1 Price, 2 Product, 3 Status, 4 Created, 5 Sale ID, 6 Sold At, 7 Rep, 8 Note
// Price Approvals columns (0-based): 0 Request ID, 1 Requested At, 2 Rep, 3 Price Group, 4 Normal Price, 5 Requested Price,
//   6 Labels, 7 Reason, 8 Status, 9 Decided At, 10 Approved Price, 11 Decided By, 12 Sale ID
var AP = { PENDING: 'Pending', APPROVED: 'Approved', DECLINED: 'Declined', USED: 'Used' };

/* ============================== WEB APP ============================== */

function doGet(e) {
  var isAdmin = e && e.parameter && e.parameter.page === 'admin';
  var file = isAdmin ? 'Admin' : 'Scanner';
  var store = getSettings_()['Store Name'] || 'Store';
  return HtmlService.createHtmlOutputFromFile(file)
    .setTitle(store + (isAdmin ? ' – Admin' : ' – Scanner'))
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover');
}

/**
 * API endpoint for the externally-hosted frontend (Netlify).
 * Accepts POST with JSON body: { action: 'functionName', args: [...] }
 * Returns JSON: { ok: true, data: ... } or { ok: false, error: '...' }
 *
 * Rep functions (no token): getRepNames, repLogin, checkLabel, submitSale,
 *   requestPriceChange, getPriceRequest, approveInStore, cancelPriceRequest
 * Admin functions (first arg is token): adminLogin passes password directly,
 *   all others pass token as first arg automatically.
 */
function doPost(e) {
  var body, action, args;
  try {
    body = JSON.parse(e.postData.contents);
    action = String(body.action || '');
    args = body.args || [];
  } catch (err) {
    return jsonResp_({ ok: false, error: 'Invalid JSON body.' });
  }

  // Whitelist of allowed functions
  var ALLOWED = {
    // Rep (scanner) functions — no token prefix
    getRepNames: { fn: getRepNames, tokenArg: false },
    repLogin: { fn: repLogin, tokenArg: false },
    checkLabel: { fn: checkLabel, tokenArg: false },
    submitSale: { fn: submitSale, tokenArg: false },
    requestPriceChange: { fn: requestPriceChange, tokenArg: false },
    getPriceRequest: { fn: getPriceRequest, tokenArg: false },
    approveInStore: { fn: approveInStore, tokenArg: false },
    cancelPriceRequest: { fn: cancelPriceRequest, tokenArg: false },
    // Admin functions — token is first arg (already in args from client)
    adminLogin: { fn: adminLogin, tokenArg: false }, // password, not token
    getSalesHistory: { fn: getSalesHistory, tokenArg: true },
    getInventory: { fn: getInventory, tokenArg: true },
    createLabels: { fn: createLabels, tokenArg: true },
    getInStockLabels: { fn: getInStockLabels, tokenArg: true },
    saveStockCount: { fn: saveStockCount, tokenArg: true },
    getApprovals: { fn: getApprovals, tokenArg: true },
    decidePrice: { fn: decidePrice, tokenArg: true }
  };

  var entry = ALLOWED[action];
  if (!entry) return jsonResp_({ ok: false, error: 'Unknown action: ' + action });

  try {
    var result = entry.fn.apply(null, args);
    return jsonResp_({ ok: true, data: result });
  } catch (err) {
    return jsonResp_({ ok: false, error: err.message || String(err) });
  }
}

function jsonResp_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ============================== SETUP ============================== */

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var me = Session.getEffectiveUser().getEmail() || '';

  ensureSheet_(ss, SH.SETTINGS, ['Setting', 'Value', 'Notes'], [
    ['Store Name', 'My Store', 'Shown on the scanner, admin page and emails'],
    ['Admin Password', 'change-me-123', 'Password for the admin page. CHANGE THIS.'],
    ['Alert Emails', me, 'Who gets alerts. Separate several emails with commas.'],
    ['Email On Every Sale', 'Yes', 'Yes = an email for every completed sale. No = only low-stock emails.'],
    ['Currency Symbol', '₦', ''],
    ['Label Prefix', 'EC', 'Brand letters printed at the start of every item label, e.g. EC-20000-0001']
  ], []);

  // One row per PRICE GROUP. Stock is calculated from the Labels tab — don't type it.
  var newProducts = !ss.getSheetByName(SH.PRODUCTS);
  ensureSheet_(ss, SH.PRODUCTS, ['Barcode', 'Product Name', 'Price', 'Stock', 'Low Stock Level'], [
    ['1000', '₦1,000 item', 1000, 0, 20],
    ['2500', '₦2,500 item', 2500, 0, 15],
    ['5000', '₦5,000 item', 5000, 0, 10],
    ['10000', '₦10,000 item', 10000, 0, 8],
    ['20000', '₦20,000 item', 20000, 0, 10],
    ['50000', '₦50,000 item', 50000, 0, 3]
  ], [1]);

  ensureSheet_(ss, SH.LABELS,
    ['Label', 'Price', 'Product', 'Status', 'Created', 'Sale ID', 'Sold At', 'Rep', 'Note'], [], [1]);

  ensureSheet_(ss, SH.REPS, ['Name', 'PIN', 'Active'], [
    ['Ada', '1111', 'Yes'],
    ['Tunde', '2222', 'Yes'],
    ['Chidi', '3333', 'Yes']
  ], [2]);

  ensureSheet_(ss, SH.SALES,
    ['Sale ID', 'Date & Time', 'Rep', 'Products', 'Total Qty', 'Total Amount', 'Details'], [], []);
  ensureSheet_(ss, SH.ITEMS,
    ['Sale ID', 'Date & Time', 'Rep', 'Barcode', 'Product', 'Qty', 'Unit Price', 'Line Total', 'Labels', 'Price Note'], [], [4]);
  ensureSheet_(ss, SH.APPROVALS,
    ['Request ID', 'Requested At', 'Rep', 'Price Group', 'Normal Price', 'Requested Price', 'Labels', 'Reason', 'Status', 'Decided At', 'Approved Price', 'Decided By', 'Sale ID'], [], [4]);
  ensureSheet_(ss, SH.AUDITS,
    ['Count ID', 'Date & Time', 'Barcode', 'Product', 'Expected', 'Counted', 'Difference', 'Marked Missing', 'Missing Labels'], [], [3]);

  ['B:B'].forEach(function (c) {
    ss.getSheetByName(SH.SALES).getRange(c).setNumberFormat('dd mmm yyyy, hh:mm');
    ss.getSheetByName(SH.ITEMS).getRange(c).setNumberFormat('dd mmm yyyy, hh:mm');
    ss.getSheetByName(SH.AUDITS).getRange(c).setNumberFormat('dd mmm yyyy, hh:mm');
  });
  ss.getSheetByName(SH.LABELS).getRange('E:E').setNumberFormat('dd mmm yyyy, hh:mm');
  ss.getSheetByName(SH.LABELS).getRange('G:G').setNumberFormat('dd mmm yyyy, hh:mm');
  ss.getSheetByName(SH.APPROVALS).getRange('B:B').setNumberFormat('dd mmm yyyy, hh:mm');
  ss.getSheetByName(SH.APPROVALS).getRange('J:J').setNumberFormat('dd mmm yyyy, hh:mm');

  // sample labels so the app can be tested straight away (5 per price group)
  if (newProducts) catalog_().forEach(function (p) { createLabels_(p.barcode, 5); });

  var blank = ss.getSheetByName('Sheet1');
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);

  SpreadsheetApp.flush();
  try {
    SpreadsheetApp.getUi().alert('Setup complete. Now: Deploy > New deployment > Web app.');
  } catch (err) { /* running from editor without UI */ }
}

function ensureSheet_(ss, name, headers, rows, textCols) {
  var sh = ss.getSheetByName(name);
  if (sh) return sh; // never overwrite existing data
  sh = ss.insertSheet(name);
  textCols.forEach(function (c) { sh.getRange(1, c, sh.getMaxRows(), 1).setNumberFormat('@'); });
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold').setBackground('#1f3d36').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  if (rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.autoResizeColumns(1, headers.length);
  return sh;
}

/* ============================== HELPERS ============================== */

function sheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('Missing sheet "' + name + '". Run setup first.');
  return sh;
}

function rows_(name) {
  var v = sheet_(name).getDataRange().getValues();
  v.shift();
  return v.filter(function (r) { return String(r[0]).trim() !== ''; });
}

function getSettings_() {
  var out = {};
  try {
    rows_(SH.SETTINGS).forEach(function (r) { out[String(r[0]).trim()] = r[1]; });
  } catch (e) { /* not set up yet */ }
  return out;
}

function toMs_(v) {
  if (v instanceof Date) return v.getTime();
  var d = new Date(v);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}

function catalog_() {
  return rows_(SH.PRODUCTS).map(function (r) {
    return {
      barcode: String(r[0]).trim(),
      name: String(r[1]),
      price: Number(r[2]) || 0,
      stock: Number(r[3]) || 0,
      low: Number(r[4]) || 0
    };
  });
}

function checkRate_(key) {
  var c = CacheService.getScriptCache();
  var n = Number(c.get('fail_' + key) || 0);
  if (n >= 5) throw new Error('Too many wrong attempts. Wait 10 minutes and try again.');
}
function recordFail_(key) {
  var c = CacheService.getScriptCache();
  var n = Number(c.get('fail_' + key) || 0) + 1;
  c.put('fail_' + key, String(n), 600);
}

function validateRep_(name, pin) {
  var key = 'rep_' + String(name).toLowerCase();
  checkRate_(key);
  var match = rows_(SH.REPS).filter(function (r) {
    return String(r[0]).trim().toLowerCase() === String(name).trim().toLowerCase() &&
      String(r[1]).trim() === String(pin).trim() &&
      String(r[2] || 'Yes').trim().toLowerCase() !== 'no';
  })[0];
  if (!match) { recordFail_(key); throw new Error('Wrong name or PIN.'); }
  return String(match[0]).trim();
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function money_(n, cur) {
  return (cur || '') + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function fmtDate_(d) {
  try { return Utilities.formatDate(d instanceof Date ? d : new Date(d), Session.getScriptTimeZone(), 'd MMM yyyy, h:mm a'); }
  catch (e) { return String(d); }
}

/* ---------- labels ---------- */

function normCode_(code) { return String(code || '').trim().toUpperCase(); }

var PREFIX_ = null; // read once per server call
function labelPrefix_() {
  if (PREFIX_ === null) PREFIX_ = String(getSettings_()['Label Prefix'] || 'EC').trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'EC';
  return PREFIX_;
}

/** Splits "EC-20000-0012" into {brand:'EC', group:'20000', serial:'0012'}, or null. */
function parseLabel_(code) {
  var m = /^([A-Z0-9]+)-(\d+)-(\d{1,8})$/.exec(normCode_(code));
  return m ? { brand: m[1], group: m[2], serial: m[3] } : null;
}

/** "EC-20000-0012" -> "20000" (the price group), or null if not one of our item labels. */
function groupOf_(code) {
  var p = parseLabel_(code);
  return p && p.brand === labelPrefix_() ? p.group : null;
}

/** Loads the Labels tab: data rows (with header at index 0) + row index by code. */
function labels_() {
  var sh = sheet_(SH.LABELS);
  var data = sh.getDataRange().getValues();
  var rowOf = {};
  for (var i = 1; i < data.length; i++) {
    var c = normCode_(data[i][0]);
    if (c) rowOf[c] = i;
  }
  return { sh: sh, data: data, rowOf: rowOf };
}

/** Explains why a label can't be sold, or returns null if it can. */
function labelProblem_(L, code, groups) {
  var parsed = parseLabel_(code), g = groupOf_(code);
  if (parsed && !g) return code + ' is not one of our labels (brand ' + parsed.brand + '). Our labels start with ' + labelPrefix_() + '-.';
  if (!g) return code + ' is not an item label. Scan the numbered label on the item (e.g. ' + labelPrefix_() + '-20000-0012).';
  if (!groups[g]) return 'There is no ' + money_(Number(g), getSettings_()['Currency Symbol']) + ' price group. Ask the owner.';
  var i = L.rowOf[code];
  if (i === undefined) return 'Label ' + code + ' was never created. Check the label or ask the owner.';
  var r = L.data[i], status = String(r[3]);
  if (status === ST.SOLD) return 'Label ' + code + ' was already sold in ' + r[5] + ' by ' + r[7] + ', ' + fmtDate_(r[6]) + '.';
  if (status === ST.MISSING) return 'Label ' + code + ' was marked missing in a stock count. Ask the owner.';
  if (status === ST.VOID) return 'Label ' + code + ' was cancelled. Ask the owner.';
  return null;
}

function groupMap_() {
  var m = {};
  catalog_().forEach(function (p) { m[p.barcode] = p; });
  return m;
}

/** Sets Products.Stock = number of "In stock" labels per price group. */
function recalcStock_() {
  var counts = {};
  labels_().data.slice(1).forEach(function (r) {
    if (String(r[3]) === ST.IN) { var g = groupOf_(r[0]); if (g) counts[g] = (counts[g] || 0) + 1; }
  });
  var ps = sheet_(SH.PRODUCTS);
  var data = ps.getDataRange().getValues();
  if (data.length < 2) return counts;
  var col = data.slice(1).map(function (r) { return [counts[String(r[0]).trim()] || 0]; });
  ps.getRange(2, 4, col.length, 1).setValues(col);
  return counts;
}

/** Creates `count` new labels for a price group. Returns the codes. */
function createLabels_(group, count) {
  var p = groupMap_()[String(group)];
  if (!p) throw new Error('No price group ' + group + ' in the Products tab.');
  count = Math.floor(Number(count));
  if (!(count > 0) || count > 500) throw new Error('Create between 1 and 500 labels at a time.');
  var props = PropertiesService.getScriptProperties();
  var key = 'serial_' + p.barcode;
  var last = Number(props.getProperty(key) || 0);
  if (!last) { // start after the highest serial already in the sheet
    labels_().data.slice(1).forEach(function (r) {
      var m = parseLabel_(r[0]);
      if (m && m.group === p.barcode) last = Math.max(last, Number(m.serial));
    });
  }
  var now = new Date(), codes = [], rows = [], brand = labelPrefix_();
  for (var i = 1; i <= count; i++) {
    var code = brand + '-' + p.barcode + '-' + ('0000' + (last + i)).slice(-4);
    codes.push(code);
    rows.push([code, p.price, p.name, ST.IN, now, '', '', '', '']);
  }
  props.setProperty(key, String(last + count));
  var sh = sheet_(SH.LABELS);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 9).setValues(rows);
  recalcStock_();
  SpreadsheetApp.flush();
  return codes;
}

/* ============================== REP (SCANNER) API ============================== */

function getRepNames() {
  var s = getSettings_();
  return {
    store: s['Store Name'] || 'Store',
    reps: rows_(SH.REPS)
      .filter(function (r) { return String(r[2] || 'Yes').trim().toLowerCase() !== 'no'; })
      .map(function (r) { return String(r[0]).trim(); })
  };
}

function repLogin(name, pin) {
  var rep = validateRep_(name, pin);
  var s = getSettings_();
  return {
    name: rep,
    store: s['Store Name'] || 'Store',
    currency: s['Currency Symbol'] || '',
    prefix: labelPrefix_(),
    catalog: catalog_().map(function (p) { return { barcode: p.barcode, name: p.name, price: p.price }; })
  };
}

/** Called on every scan so the rep hears straight away if a label is already sold. */
function checkLabel(name, pin, code) {
  validateRep_(name, pin);
  code = normCode_(code);
  var problem = labelProblem_(labels_(), code, groupMap_());
  if (problem) return { ok: false, code: code, message: problem };
  var p = groupMap_()[groupOf_(code)];
  return { ok: true, code: code, group: p.barcode, name: p.name, price: p.price };
}

/**
 * Records one sale made of many scanned item labels.
 * codes: ['EC-20000-0001', 'EC-5000-0007', …]   clientId: random id from the phone (stops double-recording on retry)
 * overrides: [{id: 'R00003', codes: [...]}] — owner-approved price changes for some of the labels.
 * A refused label throws "BADLABEL|<code>|<message>" so the phone can drop it from the cart.
 */
function submitSale(name, pin, codes, clientId, overrides) {
  var cache = CacheService.getScriptCache();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var result, emailJob;
  try {
    if (clientId) {
      var prev = cache.get('sale_' + clientId);
      if (prev) return JSON.parse(prev);
    }
    var rep = validateRep_(name, pin);
    if (!codes || !codes.length) throw new Error('This sale has no items.');

    var L = labels_(), groups = groupMap_(), seen = {};
    codes = codes.map(normCode_);
    codes.forEach(function (c) {
      if (seen[c]) throw new Error('BADLABEL|' + c + '|Label ' + c + ' is in this sale twice.');
      seen[c] = true;
      var problem = labelProblem_(L, c, groups);
      if (problem) throw new Error('BADLABEL|' + c + '|' + problem);
    });

    var props = PropertiesService.getScriptProperties();
    var no = Number(props.getProperty('lastSaleNo') || 0);
    if (!no) no = Math.max(sheet_(SH.SALES).getLastRow() - 1, 0);
    no += 1;
    var saleId = 'S' + ('00000' + no).slice(-5);
    var now = new Date();

    // owner-approved price changes
    var priceOf = {}, noteOf = {}, reqOf = {}, usedReqs = [];
    var A = approvals_();
    (overrides || []).forEach(function (o) {
      var i = A.rowOf[String(o.id)];
      if (i === undefined) throw new Error('Price change ' + o.id + ' was not found.');
      var r = A.data[i];
      if (String(r[2]) !== rep) throw new Error('Price change ' + o.id + ' belongs to another rep.');
      if (String(r[8]) !== AP.APPROVED) throw new Error('Price change ' + o.id + ' is ' + String(r[8]).toLowerCase() + ', not approved.');
      var allowed = String(r[6]).split(',').map(normCode_);
      (o.codes || []).map(normCode_).forEach(function (c) {
        if (allowed.indexOf(c) < 0 || !seen[c]) return; // only labels that were in the request AND are in this sale
        priceOf[c] = Number(r[10]);
        reqOf[c] = String(r[0]);
        noteOf[c] = 'Price changed from ' + money_(Number(r[4]), getSettings_()['Currency Symbol']) + ' to ' +
          money_(Number(r[10]), getSettings_()['Currency Symbol']) + ', approved by ' + r[11] + ' (' + r[0] + '). Reason: ' + r[7];
      });
      usedReqs.push(i);
    });

    // group lines by price group + price actually charged
    var byKey = {}, order = [];
    codes.forEach(function (c) {
      var g = groupOf_(c), k = g + '|' + (reqOf[c] || '');
      if (!byKey[k]) { byKey[k] = []; order.push(k); }
      byKey[k].push(c);
    });
    var lines = order.map(function (k) {
      var g = k.split('|')[0], p = groups[g], cs = byKey[k], q = cs.length;
      var unit = priceOf[cs[0]] != null ? priceOf[cs[0]] : p.price;
      return { barcode: g, name: p.name, qty: q, price: unit, total: q * unit, codes: cs, note: noteOf[cs[0]] || '' };
    });
    var totalQty = codes.length, total = lines.reduce(function (a, l) { return a + l.total; }, 0);

    // mark each label sold
    codes.forEach(function (c) {
      var i = L.rowOf[c];
      L.sh.getRange(i + 1, 4, 1, 5).setValues([[ST.SOLD, L.data[i][4], saleId, now, rep]]);
      L.data[i][3] = ST.SOLD;
    });

    sheet_(SH.SALES).appendRow([
      saleId, now, rep, lines.length, totalQty, total,
      lines.map(function (l) { return l.qty + ' x ' + l.name + (l.note ? ' at ' + money_(l.price, getSettings_()['Currency Symbol']) + ' (approved)' : ''); }).join(', ')
    ]);
    var it = sheet_(SH.ITEMS);
    it.getRange(it.getLastRow() + 1, 1, lines.length, 10).setValues(lines.map(function (l) {
      return [saleId, now, rep, l.barcode, l.name, l.qty, l.price, l.total, l.codes.join(', '), l.note];
    }));
    usedReqs.forEach(function (i) {
      A.sh.getRange(i + 1, 9).setValue(AP.USED);
      A.sh.getRange(i + 1, 13).setValue(saleId);
    });
    props.setProperty('lastSaleNo', String(no));

    var before = groupMap_();
    var counts = recalcStock_();
    SpreadsheetApp.flush();

    var low = [];
    lines.forEach(function (l) {
      var p = before[l.barcode], after = counts[l.barcode] || 0;
      if (after <= p.low) low.push({ name: p.name, stock: after, crossed: p.stock > p.low });
    });

    result = { ok: true, saleId: saleId, time: now.getTime(), total: total, totalQty: totalQty, lines: lines.length };
    if (clientId) cache.put('sale_' + clientId, JSON.stringify(result), 21600);
    emailJob = { saleId: saleId, rep: rep, lines: lines, total: total, totalQty: totalQty, now: now, low: low };
  } finally {
    lock.releaseLock();
  }

  try { sendSaleEmail_(emailJob); } catch (err) { console.error('Email failed: ' + err); }
  return result;
}

function sendSaleEmail_(j) {
  var s = getSettings_();
  var to = String(s['Alert Emails'] || '').trim();
  if (!to) return;
  var cur = s['Currency Symbol'] || '';
  var store = s['Store Name'] || 'Store';
  var every = String(s['Email On Every Sale'] || 'Yes').trim().toLowerCase().indexOf('y') === 0;
  var when = fmtDate_(j.now);

  var lowHtml = '';
  if (j.low.length) {
    lowHtml = '<p style="margin:18px 0 6px;color:#b42318;font-weight:bold">Low stock</p><ul>' +
      j.low.map(function (l) { return '<li>' + esc_(l.name) + ': <b>' + l.stock + '</b> left</li>'; }).join('') + '</ul>';
  }

  if (every) {
    var rows = j.lines.map(function (l) {
      return '<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">' + esc_(l.name) +
        '<div style="color:#667;font-size:12px;font-family:monospace">' + esc_(l.codes.join(', ')) + '</div>' +
        (l.note ? '<div style="color:#a15c07;font-size:12px">' + esc_(l.note) + '</div>' : '') +
        '</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:center">' + l.qty +
        '</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:right">' + money_(l.total, cur) + '</td></tr>';
    }).join('');
    var html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#1d2939">' +
      '<p><b>' + esc_(j.rep) + '</b> recorded sale <b>' + j.saleId + '</b> at ' + esc_(when) + '.</p>' +
      '<table style="border-collapse:collapse;min-width:320px"><tr style="background:#f2f4f7">' +
      '<th style="padding:6px 10px;text-align:left">Item (labels)</th><th style="padding:6px 10px">Qty</th>' +
      '<th style="padding:6px 10px;text-align:right">Amount</th></tr>' + rows +
      '<tr><td style="padding:8px 10px"><b>Total</b></td><td style="padding:8px 10px;text-align:center"><b>' + j.totalQty +
      '</b></td><td style="padding:8px 10px;text-align:right"><b>' + money_(j.total, cur) + '</b></td></tr></table>' +
      lowHtml + '</div>';
    MailApp.sendEmail({
      to: to,
      subject: store + ': Sale ' + j.saleId + ' by ' + j.rep + ' – ' + money_(j.total, cur) + ' (' + j.totalQty + (j.totalQty === 1 ? ' item)' : ' items)'),
      htmlBody: html,
      name: store + ' Sales'
    });
  } else {
    var crossed = j.low.filter(function (l) { return l.crossed; });
    if (!crossed.length) return;
    j.low = crossed;
    MailApp.sendEmail({
      to: to,
      subject: store + ': Low stock alert (' + crossed.length + ' price group' + (crossed.length > 1 ? 's' : '') + ')',
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px">After sale ' + j.saleId + ' by ' + esc_(j.rep) + ':' + lowHtml + '</div>',
      name: store + ' Sales'
    });
  }
}

/* ============================== ADMIN API ============================== */

function adminLogin(password) {
  checkRate_('admin');
  var s = getSettings_();
  if (!password || String(password) !== String(s['Admin Password'])) {
    recordFail_('admin');
    throw new Error('Wrong password.');
  }
  var token = Utilities.getUuid();
  CacheService.getScriptCache().put('adm_' + token, '1', 21600); // 6 hours
  return { token: token, store: s['Store Name'] || 'Store', currency: s['Currency Symbol'] || '', prefix: labelPrefix_() };
}

function requireAdmin_(token) {
  if (!token || !CacheService.getScriptCache().get('adm_' + token)) throw new Error('SESSION_EXPIRED');
}

/** fromMs / toMs: time range (from the browser). rep: '' for all. */
function getSalesHistory(token, fromMs, toMs, rep) {
  requireAdmin_(token);
  var byId = {};
  var sales = [];
  rows_(SH.SALES).forEach(function (r) {
    var t = toMs_(r[1]);
    if (fromMs && t < fromMs) return;
    if (toMs && t > toMs) return;
    if (rep && String(r[2]).trim() !== rep) return;
    var s = { id: String(r[0]), time: t, rep: String(r[2]), totalQty: Number(r[4]) || 0, total: Number(r[5]) || 0, items: [] };
    byId[s.id] = s;
    sales.push(s);
  });
  rows_(SH.ITEMS).forEach(function (r) {
    var s = byId[String(r[0])];
    if (s) s.items.push({ barcode: String(r[3]), name: String(r[4]), qty: Number(r[5]) || 0, price: Number(r[6]) || 0, total: Number(r[7]) || 0, labels: String(r[8] || ''), note: String(r[9] || '') });
  });
  sales.sort(function (a, b) { return b.time - a.time; });
  var reps = rows_(SH.REPS).map(function (r) { return String(r[0]).trim(); });
  return { sales: sales, reps: reps };
}

function getInventory(token) {
  requireAdmin_(token);
  recalcStock_();
  return catalog_();
}

/** Creates new unique labels for a price group (e.g. after a delivery). Returns the codes to print. */
function createLabels(token, group, count) {
  requireAdmin_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var codes = createLabels_(group, count);
    var p = groupMap_()[String(group)];
    return { codes: codes, group: p.barcode, name: p.name, price: p.price };
  } finally { lock.releaseLock(); }
}

/** All labels of a price group that are still in stock (to reprint). */
function getInStockLabels(token, group) {
  requireAdmin_(token);
  var p = groupMap_()[String(group)];
  if (!p) throw new Error('No price group ' + group + '.');
  var codes = labels_().data.slice(1).filter(function (r) {
    return groupOf_(r[0]) === p.barcode && String(r[3]) === ST.IN;
  }).map(function (r) { return normCode_(r[0]); });
  return { codes: codes, group: p.barcode, name: p.name, price: p.price };
}

/**
 * Stock count by label.
 * codes: every label found on the shelves.  fullCount: true = every price group was counted
 * (otherwise only the groups that had at least one label scanned).  markMissing: true = labels
 * that were expected but not found are marked "Missing" and leave stock.
 */
function saveStockCount(token, codes, fullCount, markMissing) {
  requireAdmin_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var L = labels_(), groups = groupMap_();
    var scanned = {}, unknown = [], soldPresent = [], otherPresent = [];
    (codes || []).map(normCode_).forEach(function (c) {
      if (!c || scanned[c]) return;
      scanned[c] = true;
      var i = L.rowOf[c];
      if (i === undefined || !groups[groupOf_(c)]) { unknown.push(c); return; }
      var st = String(L.data[i][3]);
      if (st === ST.SOLD) soldPresent.push({ code: c, saleId: String(L.data[i][5]), rep: String(L.data[i][7]) });
      else if (st !== ST.IN) otherPresent.push({ code: c, status: st });
    });

    // a partial count covers only the price groups where at least one in-stock label was scanned
    var touched = {};
    Object.keys(scanned).forEach(function (c) {
      var i = L.rowOf[c];
      if (i !== undefined && String(L.data[i][3]) === ST.IN) touched[groupOf_(c)] = true;
    });

    var now = new Date();
    var id = 'C' + Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyMMdd-HHmm');
    var out = [], result = [], missingTotal = 0, missingValue = 0;
    catalog_().forEach(function (p) {
      if (!fullCount && !touched[p.barcode]) return;
      var expected = [], found = 0, missing = [];
      for (var i = 1; i < L.data.length; i++) {
        var c = normCode_(L.data[i][0]);
        if (groupOf_(c) !== p.barcode || String(L.data[i][3]) !== ST.IN) continue;
        expected.push(c);
        if (scanned[c]) found++; else missing.push(c);
      }
      missingTotal += missing.length;
      missingValue += missing.length * p.price;
      result.push({ group: p.barcode, name: p.name, price: p.price, expected: expected.length, counted: found, missing: missing });
      out.push([id, now, p.barcode, p.name, expected.length, found, found - expected.length, markMissing ? 'Yes' : 'No', missing.join(', ')]);
      if (markMissing) missing.forEach(function (c) {
        var i = L.rowOf[c];
        L.sh.getRange(i + 1, 4).setValue(ST.MISSING);
        L.sh.getRange(i + 1, 9).setValue('Not found in count ' + id);
      });
    });
    if (!out.length) throw new Error('Nothing to save. Scan at least one label.');
    var a = sheet_(SH.AUDITS);
    a.getRange(a.getLastRow() + 1, 1, out.length, 9).setValues(out);
    if (markMissing) recalcStock_();
    SpreadsheetApp.flush();
    return { id: id, groups: result, unknown: unknown, soldPresent: soldPresent, otherPresent: otherPresent,
      missingTotal: missingTotal, missingValue: missingValue, marked: !!markMissing };
  } finally {
    lock.releaseLock();
  }
}

/* ============================== PRICE CHANGES (owner approval) ============================== */

function approvals_() {
  var sh = sheet_(SH.APPROVALS);
  var data = sh.getDataRange().getValues();
  var rowOf = {};
  for (var i = 1; i < data.length; i++) if (String(data[i][0]).trim()) rowOf[String(data[i][0]).trim()] = i;
  return { sh: sh, data: data, rowOf: rowOf };
}

function adminUrl_() {
  try { return ScriptApp.getService().getUrl() + '?page=admin'; } catch (e) { return ''; }
}

function requestView_(r) {
  return { id: String(r[0]), time: toMs_(r[1]), rep: String(r[2]), group: String(r[3]), normal: Number(r[4]) || 0,
    requested: Number(r[5]) || 0, labels: String(r[6]), qty: String(r[6]).split(',').filter(String).length, reason: String(r[7]),
    status: String(r[8]), decidedAt: toMs_(r[9]), approved: Number(r[10]) || 0, decidedBy: String(r[11] || ''), saleId: String(r[12] || '') };
}

/** Rep asks the owner to change the price of some items in the current sale. */
function requestPriceChange(name, pin, codes, newPrice, reason) {
  var rep = validateRep_(name, pin);
  codes = (codes || []).map(normCode_);
  if (!codes.length) throw new Error('No items selected.');
  var g = groupOf_(codes[0]);
  if (codes.some(function (c) { return groupOf_(c) !== g; })) throw new Error('Change the price of one price group at a time.');
  newPrice = Math.round(Number(newPrice));
  if (!(newPrice > 0)) throw new Error('Type the new price for one item.');
  reason = String(reason || '').trim();
  if (!reason) throw new Error('Type a reason for the owner.');
  var groups = groupMap_(), L = labels_();
  codes.forEach(function (c) { var pr = labelProblem_(L, c, groups); if (pr) throw new Error(pr); });
  var p = groups[g];
  if (newPrice === p.price) throw new Error('That is already the normal price.');

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var id;
  try {
    var props = PropertiesService.getScriptProperties();
    var no = Number(props.getProperty('lastReqNo') || 0) + 1;
    props.setProperty('lastReqNo', String(no));
    id = 'R' + ('00000' + no).slice(-5);
    sheet_(SH.APPROVALS).appendRow([id, new Date(), rep, p.barcode, p.price, newPrice, codes.join(', '), reason.slice(0, 200), AP.PENDING, '', '', '', '']);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }

  try {
    var s = getSettings_(), cur = s['Currency Symbol'] || '', to = String(s['Alert Emails'] || '').trim();
    if (to) MailApp.sendEmail({
      to: to,
      subject: (s['Store Name'] || 'Store') + ': ' + rep + ' asks to sell ' + codes.length + ' × ' + p.name + ' at ' + money_(newPrice, cur) + ' (' + id + ')',
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;color:#1d2939"><p><b>' + esc_(rep) + '</b> is waiting at checkout.</p>' +
        '<p>' + codes.length + ' × ' + esc_(p.name) + ': <b>' + money_(newPrice, cur) + '</b> each instead of ' + money_(p.price, cur) + '.<br>Reason: ' + esc_(reason) + '</p>' +
        '<p>Labels: <span style="font-family:monospace">' + esc_(codes.join(', ')) + '</span></p>' +
        (adminUrl_() ? '<p><a href="' + adminUrl_() + '" style="background:#2546d9;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open Approvals</a></p>' : '') + '</div>',
      name: (s['Store Name'] || 'Store') + ' Sales'
    });
  } catch (err) { console.error('Approval email failed: ' + err); }
  return { id: id, status: AP.PENDING };
}

/** The rep's phone checks every few seconds whether the owner has answered. */
function getPriceRequest(name, pin, id) {
  var rep = validateRep_(name, pin);
  var A = approvals_(), i = A.rowOf[String(id)];
  if (i === undefined) throw new Error('Request not found.');
  var v = requestView_(A.data[i]);
  if (v.rep !== rep) throw new Error('This request belongs to another rep.');
  return v;
}

/** The owner is in the shop: approves on the rep's phone with the admin password. */
function approveInStore(name, pin, id, password, price) {
  validateRep_(name, pin);
  checkRate_('admin');
  if (!password || String(password) !== String(getSettings_()['Admin Password'])) {
    recordFail_('admin');
    throw new Error('Wrong admin password.');
  }
  return decide_(id, true, price, 'Owner (in store)');
}

function cancelPriceRequest(name, pin, id) {
  var rep = validateRep_(name, pin);
  var A = approvals_(), i = A.rowOf[String(id)];
  if (i === undefined || String(A.data[i][2]) !== rep) return { ok: false };
  if (String(A.data[i][8]) === AP.PENDING || String(A.data[i][8]) === AP.APPROVED) {
    A.sh.getRange(i + 1, 9).setValue(AP.DECLINED);
    A.sh.getRange(i + 1, 12).setValue('Cancelled by ' + rep);
    A.sh.getRange(i + 1, 10).setValue(new Date());
  }
  return { ok: true };
}

function decide_(id, approve, price, by) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var A = approvals_(), i = A.rowOf[String(id)];
    if (i === undefined) throw new Error('Request ' + id + ' not found.');
    var r = A.data[i];
    if (String(r[8]) !== AP.PENDING) throw new Error('Request ' + id + ' is already ' + String(r[8]).toLowerCase() + '.');
    var final = approve ? Math.round(Number(price || r[5])) : '';
    if (approve && !(final > 0)) throw new Error('Type a valid price.');
    A.sh.getRange(i + 1, 9, 1, 4).setValues([[approve ? AP.APPROVED : AP.DECLINED, new Date(), final, by]]);
    SpreadsheetApp.flush();
    r[8] = approve ? AP.APPROVED : AP.DECLINED; r[9] = new Date(); r[10] = final; r[11] = by;
    return requestView_(r);
  } finally { lock.releaseLock(); }
}

/** Owner: recent price-change requests, waiting ones first. */
function getApprovals(token) {
  requireAdmin_(token);
  var list = approvals_().data.slice(1).filter(function (r) { return String(r[0]).trim(); }).map(requestView_);
  list.sort(function (a, b) {
    var pa = a.status === AP.PENDING ? 0 : 1, pb = b.status === AP.PENDING ? 0 : 1;
    return pa - pb || b.time - a.time;
  });
  return list.slice(0, 60);
}

/** Owner: approve (optionally at a different price) or decline, from anywhere. */
function decidePrice(token, id, approve, price) {
  requireAdmin_(token);
  return decide_(id, !!approve, price, 'Owner');
}
