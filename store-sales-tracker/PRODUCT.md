# Store Sales Tracker — Product Document

**Version:** 2.0 (unique item labels + owner-approved price changes) · **Date:** 25 Nov 2026
**Files:** `Code.gs` (server), `Scanner.html` (rep app), `Admin.html` (owner app), `store-sales-redesign.scripter.ts` (Figma screens)

---

## 1. What it is

A free, phone-first web app that records **every sale a sales rep makes by scanning item labels**, so the owner can see who sold what, approve price changes from anywhere, and audit stock against the shelves at any time.

| Problem | How the product solves it |
| --- | --- |
| Stock goes missing and nobody can say when or who | Every sale is tied to a rep, time and the exact labels sold. Stock counts list the exact labels that are missing. |
| The same item could be "sold" twice, or a scan repeated by mistake | Every item has its own label (`EC-20000-0041`). A label can be sold **once**. Repeats are refused on the phone and again on the server. |
| Reps change prices without the owner knowing | A different price needs the owner's approval — by email + admin page from anywhere, or by password on the rep's phone in the shop. Every change is recorded. |
| Paid POS systems cost money every month | Runs on a Google Sheet, Google Apps Script and Gmail. ₦0 a month. |

### Users

| User | Device | Opens | Can do |
| --- | --- | --- | --- |
| **Sales rep** | Own phone (camera) | Rep link | Sign in with name + PIN, scan items, ask for a price change, record sales |
| **Owner / admin** | Phone (laptop also works) | Rep link + `?page=admin` | Sales history, stock, labels, stock counts, approve price changes |
| **Google Sheet** | Cloud | — | Stores everything; only the owner can open it |

---

## 2. Running it on the web

The app **is a website**. Google hosts it for free as an *Apps Script web app*. Nothing is installed from an app store and no server is rented.

| Item | Detail |
| --- | --- |
| Address | `https://script.google.com/macros/s/<your-deployment-id>/exec` (rep app) and the same address + `?page=admin` (owner app) |
| Security | Always HTTPS, so phone browsers allow the camera |
| Browsers | Chrome on Android, Safari on iPhone (iOS 14.3+), Chrome/Edge/Safari on laptops. Not in-app browsers (WhatsApp, Instagram) — open the link in the real browser |
| Install on a phone | Chrome ⋮ → *Add to Home screen*; Safari Share → *Add to Home Screen*. It then opens like an app |
| Who can open it | "Anyone with the link" — but reps need their PIN and the admin page needs the password. The Google Sheet stays private to the owner |
| Internet | Needed to record a sale. If the connection drops, the cart stays on screen and **Record sale** can be tried again without creating a duplicate |
| Updates | Change the code → *Deploy → Manage deployments → Edit → New version*. The link never changes |
| Free limits | Gmail: 100 email recipients a day; 30 simultaneous script runs; 10 million sheet cells (years of sales for one shop) |
| Google banner | Free accounts show a small grey "created by a Google Apps Script user" bar at the top. Normal |

### A shorter or branded link (optional)

- **Short link:** put the long address in any link shortener, or create a QR code of it and stick it at the counter.
- **Your own domain** (e.g. `sales.yourshop.ng`): use your domain provider's *URL forwarding / redirect* to the Apps Script address. Use a **redirect**, not an embed: a page embedded inside another site may lose camera access.
- **Hosting the pages on your own site** (GitHub Pages, Netlify, your host) is possible later: the pages would call the Apps Script as a JSON API (`doPost`) instead of `google.script.run`. This is not built yet; see §12.

### First deployment (about 15 minutes)

1. **sheets.new** → name it *Store Sales*.
2. **Extensions → Apps Script.** Paste `Code.gs`. Add HTML files named exactly `Scanner` and `Admin` and paste the two pages. Save.
3. **Project Settings → Time zone → (GMT+01:00) Lagos.**
4. Choose **setup** in the toolbar → **Run** → allow permissions ("Advanced → Go to project (unsafe)" — it is your own script).
5. In the sheet: set **Settings** (store name, new admin password, alert emails), **Products** (price groups), **Reps** (names + PINs).
6. **Deploy → New deployment → Web app.** Execute as **Me**, Who has access **Anyone** → Deploy → copy the URL.
7. Reps open the URL; the owner opens URL + `?page=admin`.

---

## 3. Core concepts

### 3.1 Price groups
Items are recorded **by price, not by name**. The **Products** tab has one row per price: `1000`, `2500`, `5000`, `10000`, `20000`, `50000` … Each row has a name (e.g. *₦20,000 item*), a price and a low-stock level. **Stock is calculated, never typed:** it equals the number of that group's labels that are still *In stock*.

### 3.2 Unique item labels
Every physical item carries its own Code 128 label:

```
EC-20000-0041
└┬┘ └─┬─┘ └┬─┘
 │    │    └── serial: identifies this one item (never reused within the price group)
 │    └─────── price group: ₦20,000
 └──────────── brand: EC (Settings → Label Prefix)
```

The brand prefix comes from the **Label Prefix** row in the Settings tab (default `EC`). The app refuses any label whose brand doesn't match (e.g. `XY-20000-0001` → "not one of our labels"), so stickers from another shop or supplier can't be sold by mistake. Serials are 4 digits (`0001`–`9999`) and keep counting per price group.

Labels are created in the owner app (Labels → *Create labels*), printed on A4 sticker paper, and stuck on items. Each label is a row in the **Labels** tab with a status.

```mermaid
stateDiagram-v2
    [*] --> InStock: Owner creates label
    InStock --> Sold: Sale recorded
    InStock --> Missing: Stock count, "mark missing"
    InStock --> Void: Owner cancels (manual, in sheet)
    Sold --> [*]
    Missing --> [*]
    Void --> [*]
    note right of Sold: Can never be sold again
```

### 3.3 Sales
A **sale** is everything one customer buys at once: many scans → **Done** → **Record sale** → one Sale ID (`S00013`). Lines are grouped by price group (and by approved price), and every line keeps the exact labels sold.

### 3.4 Price-change approvals
If a customer gets a different price, the rep asks; the owner decides. Each request has a status:

```mermaid
stateDiagram-v2
    [*] --> Pending: Rep taps Ask owner
    Pending --> Approved: Owner approves (admin page or password on rep phone)
    Pending --> Declined: Owner declines, or rep cancels
    Approved --> Used: Sale recorded with it
    Approved --> Declined: Rep cancels
    Used --> [*]
    Declined --> [*]
```

An approval applies only to **the labels it was asked for**, only for **the rep who asked**, and only **once**.

---

## 4. Rep app (Scanner page) — features

| # | Feature | What the rep sees / does | Rules |
| --- | --- | --- | --- |
| R1 | Sign in | Tap name, enter 4-digit PIN | 5 wrong PINs → that name is locked 10 min. Inactive reps (Active = No) can't sign in. Stays signed in for the browser session |
| R2 | Camera scanning | Back camera opens; point at a label | Reads Code 128 (labels), plus EAN-13/8, UPC-A/E, Code 39, ITF, QR. Torch button for dim corners |
| R3 | Add an item | Green frame, beep, 60 ms vibration, line appears: *2 × ₦20,000 item* with its labels | Same label held in view is ignored for 1.8 s |
| R4 | Refuse a label | Red frame, double vibration, message | **Already in this sale** · **Already sold** (with Sale ID, rep, date) · **Never created** · **Not an item label** (e.g. a bare `20000`) · **Another brand's label** (e.g. `XY-20000-0001`) · **No such price group** |
| R5 | Remove an item | **−** on a line removes the last label scanned on it | There is no **+**: every item must be scanned |
| R6 | Type a label | Text box under the camera | Same checks as scanning. Used for torn labels or a blocked camera |
| R7 | Clear | Empties the sale after a confirm | — |
| R8 | Change price | **Change price** on a line → new price for one item + reason → **Ask owner** | One line (one price group) per request. Reason required. Can't equal the normal price |
| R9 | Waiting | Amber box "Waiting for the owner…"; **Done** shows *Waiting…* and is locked | Phone checks every 4 s. Rep can keep scanning other items |
| R10 | Owner is here | Owner types the admin password on the rep's phone → approved instantly | Wrong password refused; 5 wrong → 10-min lock |
| R11 | Cancel request | Removes the request; normal price returns | — |
| R12 | Approved / declined | Green "Approved by owner: ₦18,500 each (was ₦20,000)" or a toast "declined" | New scans of that price go to a new line at the normal price |
| R13 | Done → Confirm | Summary of every line, labels, approved prices, total | Read back to the customer |
| R14 | Record sale | Saves one sale; shows Sale ID, total, items, time | Retrying after a network error never duplicates the sale |
| R15 | Label sold meanwhile | "Not saved. EC-20000-0042 was already sold … removed from this sale" | The server re-checks every label; the refused label is removed automatically and the rep records again |
| R16 | Sale recorded | Receipt-style screen; **Start new sale** | Product list refreshes quietly for the next sale |
| R17 | Camera blocked | Help to allow the camera; typing still works | — |
| R18 | Sign out | Discards an unfinished sale after a confirm | — |

---

## 5. Owner app (Admin page, `?page=admin`) — features

| # | Tab | Feature | Rules |
| --- | --- | --- | --- |
| A1 | — | Password sign-in | Checked on the server; 5 wrong → 10-min lock; session lasts 6 h |
| A2 | Sales | History with Today / 7 days / 30 days / All / custom dates and a rep filter | Revenue, number of sales, items, per-rep totals and bars |
| A3 | Sales | Open a sale to see every line, its labels and any **Price Note** | Search by Sale ID, price or label |
| A4 | Inventory (Stock) | Every price group: labels in stock, status (In stock / Low / Out) | Filter low/out. Stock is recalculated from labels on every load |
| A5 | Labels | **Create labels**: type how many items arrived for a price → new unique labels; stock rises | 1–500 per batch; serials continue from the last one |
| A6 | Labels | **Print these labels**: A4 sheet of Code 128 labels with price and code | Browser print; sticker paper |
| A7 | Labels | **Reprint in-stock**: brings back the unsold labels of a price | For lost/damaged labels |
| A8 | Stock count | Scan (or type) every label on the shelves; each label counts once | Live table: should have / scanned per price group |
| A9 | Stock count | **Save count**: per group expected, found, **exact missing labels**, value missing; labels found on the shelf but recorded as **sold** | *Full count* includes every group; otherwise only groups where an in-stock label was scanned |
| A10 | Stock count | **Mark missing labels as missing** (optional) | Those labels leave stock (status *Missing*) |
| A11 | Approvals | List of price-change requests, waiting ones first; red count on the tab | Page checks every 15 s and shows a toast for new requests |
| A12 | Approvals | **Approve** (optionally at a different price) or **Decline** | Works from anywhere; the rep's phone updates within ~4 s |

---

## 6. Alerts (email)

| When | Email | Setting |
| --- | --- | --- |
| Every sale | Rep, Sale ID, time, each line with its labels, any approved-price note, total, low-stock warnings | *Email On Every Sale* = Yes |
| A price group falls to its low level | Low-stock alert | *Email On Every Sale* = No (only the alert) |
| A rep asks for a price change | Who, how many, normal vs asked price, reason, labels, button **Open Approvals** | Always |

A failed email never blocks or undoes a sale. Free Gmail allows **100 recipients a day**; above ~100 sales a day switch *Email On Every Sale* to No.

---

## 7. Data model (Google Sheet tabs)

| Tab | One row = | Columns | Written by |
| --- | --- | --- | --- |
| **Settings** | One setting | Setting, Value, Notes | Owner |
| **Products** | One price group | Barcode (`20000`), Product Name, Price, Stock *(calculated)*, Low Stock Level | Owner (Stock by script) |
| **Labels** | One physical item | Label, Price, Product, Status, Created, Sale ID, Sold At, Rep, Note | Script |
| **Reps** | One rep | Name, PIN (text), Active | Owner |
| **Sales** | One sale | Sale ID, Date & Time, Rep, Products, Total Qty, Total Amount, Details | Script |
| **Sale Items** | One line of a sale | Sale ID, Date & Time, Rep, Barcode, Product, Qty, Unit Price, Line Total, Labels, Price Note | Script |
| **Price Approvals** | One request | Request ID, Requested At, Rep, Price Group, Normal Price, Requested Price, Labels, Reason, Status, Decided At, Approved Price, Decided By, Sale ID | Script |
| **Stock Counts** | One price group in one count | Count ID, Date & Time, Barcode, Product, Expected, Counted, Difference, Marked Missing, Missing Labels | Script |

**Settings keys:** Store Name · Admin Password · Alert Emails (comma-separated) · Email On Every Sale (Yes/No) · Currency Symbol (₦).

**IDs:** Sales `S00001…`, requests `R00001…`, counts `C<yyMMdd-HHmm>`, labels `<price>-<0001…>`. Counters live in Script Properties, so deleting sheet rows never reuses an ID.

---

## 8. Server functions (`Code.gs`)

All business rules run on Google's server. The pages call public functions with `google.script.run`; names ending in `_` are private helpers that the pages cannot call.

### 8.1 Public — rep app

| Function | Input | Returns | Errors / rules |
| --- | --- | --- | --- |
| `doGet(e)` | `?page=admin` or none | Admin or Scanner page | — |
| `getRepNames()` | — | `{store, reps[]}` (active names only, no PINs) | — |
| `repLogin(name, pin)` | Name, PIN | `{name, store, currency, catalog[{barcode, name, price}]}` | "Wrong name or PIN." · rate limit |
| `checkLabel(name, pin, code)` | One label | `{ok:true, code, group, name, price}` or `{ok:false, message}` | Called on every scan |
| `requestPriceChange(name, pin, codes[], newPrice, reason)` | Labels of one line, new unit price, reason | `{id, status:'Pending'}` + email to owner | One price group; reason required; labels must be sellable |
| `getPriceRequest(name, pin, id)` | Request ID | Request view `{status, approved, …}` | Only the rep's own requests |
| `approveInStore(name, pin, id, password, price)` | Admin password | Request view (Approved, by "Owner (in store)") | Wrong password; rate limit; must be Pending |
| `cancelPriceRequest(name, pin, id)` | Request ID | `{ok}` | Own request only |
| `submitSale(name, pin, codes[], clientId, overrides[])` | All labels, one-time id, `[{id, codes}]` approved changes | `{ok, saleId, time, total, totalQty, lines}` | Locks; re-checks every label → `BADLABEL|code|message`; approvals must be Approved, same rep, unused; idempotent per `clientId` (6 h) |

### 8.2 Public — owner app (all need the session token)

| Function | Input | Returns |
| --- | --- | --- |
| `adminLogin(password)` | Password | `{token, store, currency}` (6-hour session) |
| `getSalesHistory(token, fromMs, toMs, rep)` | Range, optional rep | `{sales[{id, time, rep, totalQty, total, items[{name, qty, price, total, labels, note}]}], reps[]}` newest first |
| `getInventory(token)` | — | Price groups with recalculated stock |
| `createLabels(token, group, count)` | Price group, 1–500 | `{codes[], group, name, price}` |
| `getInStockLabels(token, group)` | Price group | Unsold labels of that group |
| `saveStockCount(token, codes[], fullCount, markMissing)` | Labels found, options | `{id, groups[{expected, counted, missing[]}], soldPresent[], unknown[], missingTotal, missingValue, marked}` |
| `getApprovals(token)` | — | Up to 60 requests, Pending first |
| `decidePrice(token, id, approve, price)` | Decision, optional new price | Request view |

### 8.3 Private helpers

| Helper | Purpose |
| --- | --- |
| `setup()` | Creates all tabs, 6 sample price groups and 5 sample labels each (run once from the editor) |
| `ensureSheet_` | Creates a tab with headers if missing; never overwrites |
| `sheet_`, `rows_`, `getSettings_`, `catalog_`, `groupMap_` | Read tabs |
| `validateRep_`, `checkRate_`, `recordFail_`, `requireAdmin_` | PIN / password / session checks and lockouts |
| `normCode_`, `groupOf_`, `labels_`, `labelProblem_` | Parse labels and explain why one can't be sold |
| `createLabels_`, `recalcStock_` | Make labels; set Products.Stock = in-stock labels |
| `approvals_`, `requestView_`, `decide_`, `adminUrl_` | Price-change storage and decisions |
| `sendSaleEmail_`, `money_`, `fmtDate_`, `esc_`, `toMs_` | Emails and formatting |

### 8.4 Rules the server enforces

1. **Never trust the page.** PIN re-checked on every rep call; token on every owner call.
2. **One writer at a time.** Sales, label creation, counts and decisions take a script lock (30 s wait).
3. **One sale per label.** Sold, Missing or Void labels are refused; a label twice in one sale is refused.
4. **One use per approval,** same rep, only the requested labels; becomes *Used* with the Sale ID.
5. **No duplicate sales** on retry (`clientId` cache).
6. **Lockouts:** 5 wrong PINs per rep or 5 wrong admin passwords → 10 minutes.
7. **Price at time of sale** is stored on each line; later price changes never rewrite history.
8. **Email after saving,** outside the lock; failures are logged, never fatal.

---

## 9. Page functions

### `Scanner.html`

| Function | What it does |
| --- | --- |
| `loadReps`, `login` | Fill the name list; sign in and load price groups |
| `startCamera`, `doStartCamera`, `stopCamera`, `pauseCamera` | Camera control (queued so fast taps never clash) |
| `onScan` | Ignores the same label for 1.8 s, then `addCode` |
| `addCode` | Validates format, group and duplicates; adds the label; asks `checkLabel` and removes it if refused |
| `rejectCode`, `removeCode`, `removeLast` | Remove labels from the cart |
| `findLine`, `lineByKey`, `unitPrice`, `totals`, `render` | Cart lines, approved prices and totals |
| `openPrice`, `startPolling`, `applyDecision`, `cancelReq`, `openOwner` | Price-change request, 4-second status checks, in-store approval |
| `startSale` | New cart, new one-time sale id, camera on |
| `beep`, `toast`, `show`, `uid`, `store`, `money`, `esc`, `call` | Feedback and utilities |

### `Admin.html`

| Function | What it does |
| --- | --- |
| `enter`, `logout` | Open/close the app; start/stop the 15-second approvals check |
| `rangeMs`, `loadSales`, `renderSales` | Sales history, filters, per-rep totals, search |
| `loadInv`, `renderInv`, `status`, `renderAllInv` | Stock per price group |
| `countAdd`, `countScan`, `renderCount`, `stopCam` + Save | Stock count by label |
| `renderLabels`, `drawLabels` + Create / Reprint / Print | Unique label creation and printing (JsBarcode Code 128) |
| `loadApprovals`, `renderApprovals` + Approve / Decline | Price-change approvals and tab badge |

**Libraries (CDN):** html5-qrcode 2.3.8 (camera scanning), JsBarcode 3.11.6 (printing labels).

---

## 10. Key flows

### 10.1 Recording a sale

```mermaid
sequenceDiagram
    participant R as Rep phone
    participant S as Apps Script
    participant G as Google Sheet
    participant M as Gmail
    R->>S: repLogin(name, PIN)
    S-->>R: price groups
    loop each item
        R->>R: scan label, add to cart
        R->>S: checkLabel(code)
        S-->>R: ok / refused (removed with message)
    end
    R->>S: submitSale(codes, clientId, approvals)
    S->>S: lock, re-check labels + approvals
    S->>G: Labels → Sold, Sales + Sale Items rows, stock recalculated
    S-->>R: Sale ID, total
    S->>M: sale email / low-stock alert
```

### 10.2 Price change while the owner is away

```mermaid
sequenceDiagram
    participant R as Rep phone
    participant S as Apps Script
    participant O as Owner phone
    R->>S: requestPriceChange(labels, ₦18,000, reason)
    S-->>O: email "Ada asks …" + Approvals badge
    loop every 4 s
        R->>S: getPriceRequest(id)
    end
    O->>S: decidePrice(id, approve, ₦18,500)
    S-->>R: Approved ₦18,500
    R->>S: submitSale(…, overrides=[id])
    S->>S: request → Used (with Sale ID)
```

### 10.3 Stock audit

1. Owner → **Count** → scans every label on the shelves.
2. **Save count** → missing labels per price group, their value, and any label on the shelf recorded as sold.
3. Investigate: search the missing label or the sale in **Sales**; check which rep's shift it falls in.
4. When final, save again with **Mark missing** so stock matches the shelves.

---

## 11. Design (Figma)

`store-sales-redesign.scripter.ts` draws **21 frames** with real auto layout (Figma → Plugins → **Scripter** → paste → Run; draws on the current page).

| Section | Frames |
| --- | --- |
| Rep app (390 × 844) | 01 Sign in · 02 Scanner ready · 03 Items scanned · 04 Label already sold · 05 Label already in this sale · 06 Type a label · 07 Change price · 08 Waiting for owner · 09 Owner is here · 10 Price approved · 11 Confirm sale · 12 Not saved, label removed · 13 Sale recorded · 14 Camera blocked |
| Owner app (390 × 844) | 15 Sign in · 16 Sales · 17 Approvals · 18 Stock · 19 Labels · 20 Stock count |
| Foundations (1440 wide) | Colours, type, components, motion & feedback spec |

**Design system:** "a sale is a receipt". Colours Counter `#EDF0F4`, Paper `#FFFFFF`, Ink `#151C2C`, Slate `#5E677A`, Cobalt `#2546D9` (actions), Go `#0E8F63`, Amber `#A86400`, Stop `#C8291D`. Fonts IBM Plex Sans (interface) and IBM Plex Mono (prices, IDs, labels) — both include ₦. Touch targets ≥ 44 px; text contrast ≥ 4.5:1. The live pages use the earlier styling; rebuild them from these frames to apply the redesign, keeping every element id and `google.script.run` call.

---

## 12. Limits, risks and roadmap

| Risk / limit | Control |
| --- | --- |
| An item leaves without being scanned | Label-level counts show exactly which label is missing |
| A rep uses another rep's PIN | Private PINs; change when staff change; daily per-rep review |
| Owner password leaks | Change it in Settings; sessions expire in 6 h; lockout after 5 tries |
| No internet at the counter | Cart is kept; retry is safe; a phone hotspot works |
| Email quota | 100 recipients/day on free Gmail |
| Labels fall off | Reprint in-stock labels from the owner app |

**Roadmap (not built):** payment method per sale (cash / transfer / POS) · returns that put a label back In stock · a "receive delivery" scan for reps · daily summary email · WhatsApp/Telegram alerts · offline queue · hosting the pages on your own domain with a JSON API (`doPost`) · applying the Figma redesign to the live pages.

---

## 13. Acceptance checklist (run on real phones before go-live)

- [ ] Wrong PIN refused; right PIN signs in; inactive rep blocked
- [ ] A printed label scans in under 2 s; the same label twice in one sale is refused
- [ ] A label from an earlier sale is refused with that Sale ID
- [ ] A never-created label and a bare price (`20000`) are refused
- [ ] Record sale returns a Sale ID; labels turn *Sold*; stock drops by the items sold
- [ ] Airplane mode at Record sale → "Not saved"; retry saves exactly one sale
- [ ] Change price → owner email arrives → approve on the admin page → rep phone shows it within ~5 s → sale shows the Price Note
- [ ] Owner is here → wrong password refused → right password approves
- [ ] Decline → normal price returns; a used approval can't be reused
- [ ] Create 5 labels → stock +5 → print → they scan back correctly
- [ ] Stock count lists missing labels and a sold label found on the shelf
- [ ] Sale and low-stock emails arrive at every alert address
