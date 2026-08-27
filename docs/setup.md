# Setup — one-time steps before enabling the daily schedule

Do these in order. Steps 1–3 need your action (deploy / connect / DNS); step 4 onward is the test.

## 1. Deploy the Google Sheets bridge (Apps Script)
1. Open the sheet `targets_uk`
   (https://docs.google.com/spreadsheets/d/1gvzrBqyZKBhAkr0UWF7_8r2hRU5um26SZaLkHk5sOdY/edit).
2. **Extensions → Apps Script**. Delete the default code, paste the contents of
   `apps-script/Code.gs`.
3. Change `SECRET` to a long random string (e.g. run `openssl rand -hex 24`).
4. **Deploy → New deployment → Web app.** Execute as: **Me**. Who has access: **Anyone with the link**.
   Authorize when prompted.
5. Copy the **Web app URL** (ends in `/exec`).
6. In `config.json` set:
   - `sheet.apps_script_url` = that `/exec` URL
   - `sheet.apps_script_secret` = the same SECRET you set in `Code.gs`
7. Sanity check in a browser: `<URL>?secret=<SECRET>&action=ping` → should return
   `{"ok":true,"sheet":"london_sales",...}` and create the `london_sales` tab with headers.

## 2. Connect the sending mailbox (Hostinger)
The connected Hostinger account currently exposes only `sevim@aiandtech.cloud`. The sender we want
is **`sevim@aiandtech-info.com`**.
1. Confirm `aiandtech-info.com` and its mailbox exist under a Hostinger order the connected token
   can manage. If it's a different order, add/authorize it so it shows up under `GET /api/v1/me`.
2. Get its `resourceId`: the agent will call `GET /api/v1/me` and read `data.mailboxes[]`.
3. Put that resourceId in `config.json` → `email.mailbox_resource_id`.

## 3. Domain authentication (DELIVERABILITY — do not skip; auto-send is on)
For `aiandtech-info.com`, in DNS:
- **SPF**: include Hostinger's sending servers (`v=spf1 include:_spf.mail.hostinger.com ~all`
  — confirm the exact include in Hostinger's panel).
- **DKIM**: enable in Hostinger email settings and publish the provided CNAME/TXT record.
- **DMARC**: `v=DMARC1; p=none; rua=mailto:sevim@aiandtech-info.com` to start; tighten later.
- Add a real **postal address** to `agent/email-template.md` (UK PECR/GDPR requires sender identity).
- Because this domain is new, ~10 cold emails/day is already at the aggressive end. Consider ramping
  (3 → 5 → 10) over the first two weeks.

## 4. Dry run (no sends)
Run `agent/daily-run.md` manually but tell the agent **send_mode = draft** for this test: it should
search Apollo, reveal ~2 emails, and append rows to `london_sales` — without sending. Verify the rows
appear in the sheet.

## 5. One real test email
Send a single email from `sevim@aiandtech-info.com` to your own address via the Hostinger send step.
Confirm it arrives and lands in the inbox (not spam). If spam → fix DNS (step 3) before continuing.

## 6. Confirm the scheduled environment can use the connectors (#1 risk)
Trigger the schedule once manually (see `README.md` → Scheduling). Confirm the run can reach Apollo,
Google (WebFetch to Apps Script), and Hostinger from the scheduled context. If a connector is
unavailable there, we switch to the Node.js fallback (needs an Apollo API key).

## 7. Enable the daily schedule
Once 4–6 pass, enable the daily routine. Watch the first 2–3 runs and the Apollo credit burn.

## Credit note
81 lead credits now, ~85/month, reset monthly. At 10/day the pool lasts ~8 days. Plan to top up,
reduce the daily cap, or accept a ~8-day burst each month.
