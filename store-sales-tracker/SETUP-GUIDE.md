# Store Sales Tracker: Setup Guide

This is free and runs on your Google account. It takes about 15 minutes, once.

**What you get**
- **Scanner link (for reps):** sign in with name + PIN → scan every item the customer is buying → tap **Done** → **Record sale**. All the items are saved as **one sale**.
- **Admin link (for you, password-protected, works on your phone):** sales history (filter by date or rep, tap a sale to see the items), totals per rep, inventory, stock counts, and printable barcode labels.
- **Email alerts:** one email per sale (or only low-stock alerts, your choice).
- **Google Sheet:** keeps all the records. Only you can open it.

You'll need: a Gmail account and the 3 files `Code.gs`, `Scanner.html`, `Admin.html`.

---

## 1. Create the Google Sheet
1. On a computer, go to **sheets.new** (signed in to your Gmail account).
2. Rename it (top left), e.g. **Store Sales**.

## 2. Add the code
1. In the sheet menu: **Extensions → Apps Script**.
2. You'll see a file called `Code.gs` with a few lines in it. **Delete everything** in it, then paste in everything from **Code.gs**.
3. Click the **+** next to "Files" → **HTML** → name it exactly **Scanner** (no `.html`). Delete what's inside, then paste in everything from **Scanner.html**.
4. Do the same again: **+ → HTML** → name it exactly **Admin** → paste in **Admin.html**.
5. Click the **Save** icon (💾).
6. Click the **⚙️ Project Settings** icon on the left → set **Time zone** to **(GMT+01:00) Lagos**.

## 3. Run setup once
1. Go back to the editor (`< >` icon). In the toolbar dropdown, choose **setup**, then click **▶ Run**.
2. Google will ask for permission → **Review permissions** → choose your account.
   - If you see "Google hasn't verified this app", click **Advanced → Go to (project name) (unsafe)**. This is normal: it's your own script, not someone else's app.
   - Click **Allow**.
3. Go back to your Google Sheet. It now has these tabs: **Settings, Products, Reps, Sales, Sale Items, Stock Counts**.

## 4. Put in your own details
- **Settings tab**
  - **Store Name:** your shop name
  - **Admin Password:** ⚠️ change this from `change-me-123`
  - **Alert Emails:** where alerts go (separate several with commas)
  - **Email On Every Sale:** `Yes` or `No` (No = only low-stock alerts)
- **Products tab:** one row per **price group** (e.g. `20000`, ₦20,000 item). Leave **Stock** alone: it is counted automatically from the labels. Set **Low Stock Level** for alerts.
- **Labels tab:** filled in by the app. Every item gets its **own** label, like `EC-20000-0001`, `EC-20000-0002`. `EC` is your brand (set by **Label Prefix** in the Settings tab), `20000` is the price, and the last part identifies that one item. Labels with a different brand are refused. Each label shows **In stock**, **Sold** (with Sale ID, time and rep), or **Missing**. Setup creates 5 sample labels per price so you can test; you can delete those rows before going live.
- **Reps tab:** each rep's **Name** and a **PIN** (e.g. 4 digits). To stop a rep from signing in, set **Active** to `No`.

## 5. Publish it (get your links)
1. In Apps Script, click **Deploy → New deployment**.
2. Click the ⚙️ next to "Select type" → **Web app**.
3. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy** (approve permissions again if asked) and **copy the Web app URL**.

Your links:
- **Reps (scanner):** the URL you copied, e.g. `https://script.google.com/macros/s/XXXX/exec`
- **You (admin):** the same URL with `?page=admin` added at the end, e.g. `https://script.google.com/macros/s/XXXX/exec?page=admin`

"Anyone" only means the page can be opened without a Google login. Reps still need their PIN, the admin page needs your password, and nobody can see your Google Sheet unless you share it with them. **Don't share the Sheet with your reps.**

## 6. Set up each rep's phone
1. Open the scanner link in **Chrome** (Android) or **Safari** (iPhone).
2. Sign in, and when the phone asks for the camera, tap **Allow**.
3. Add it to the home screen: Chrome **⋮ → Add to Home screen**, or Safari **Share → Add to Home Screen**.

**Test first:** do a test sale on each phone, then check that it appears on the admin page and that the email arrives.

---

## Day to day
- **New delivery:** admin page → **Labels** → type how many items arrived for that price → **Create labels** → **Print these labels** → stick one label on each item. Stock goes up automatically.
- **New price:** add a row to the Products tab (e.g. `15000`, `₦15,000 item`, price `15000`), then create its labels in the admin page.
- **Stock check:** Admin → **Stock count** → scan the label on every item on the shelves → **Save count**. It lists exactly which labels are missing (e.g. `EC-20000-0041`) and any label that is on the shelf but was recorded as sold. Tick "Mark labels not found as missing" only when the count is final.
- **See who sold what:** Admin → **Sales history**. Filter by rep or date, and tap any sale to see its items.

## Price changes at checkout (owner approval)
When a customer gets a different price:
1. The rep taps **Change price** on that line, types the new price for one item and a reason, and taps **Ask owner**.
2. **You get an email.** Open the admin page → **Approvals** (the red number shows how many are waiting) → **Approve** (you can change the price first) or **Decline**. This works from anywhere.
3. **If you're in the shop,** the rep taps **Owner is here** and you type the admin password on their phone instead.
4. The rep's phone updates by itself within a few seconds. **Done** stays locked while a request is waiting.
5. The sale records the normal price, the approved price, the reason and who approved it (see **Sale Items → Price Note** and the **Price Approvals** tab). An approval works once, only for those items in that sale.

## Changing the code later
If you paste in an updated file: **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. Your links stay the same.

## Good to know
- **Email limit:** a free Gmail account can send emails to about **100 recipients a day** (each address on each email counts). If you make more sales than that, set **Email On Every Sale** to `No` so you only get low-stock alerts. Every sale is still recorded on the admin page.
- Google shows a small grey bar at the top of the page saying it was made by an Apps Script user. That's normal for free accounts.
- **If the camera won't start:** check the browser's camera permission for the site. Reps can always type the barcode in the box under the camera.
- **Sale IDs** (S00001, S00002…) never repeat, and reps can't edit or delete sales.
- **A label can be sold only once.** Scanning it twice in one sale, or scanning a label that was already sold, is refused on the phone and again by the server when the sale is saved.
