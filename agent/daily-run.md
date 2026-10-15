# Daily run — Prospect Finder runbook

You are running the daily London-sales outreach job for Sevim (AI & Tech). Follow these steps
exactly, in order. Read `config.json`, `agent/icp.md`, and `agent/email-template.md` from this
repo first. Obey `daily_cap` and never exceed it. Surface Vibe Prospecting credit info at the end.

> **Sourcing changed 2026-10-13:** Apollo's Free plan no longer allows prospect search (the agent
> finder needs Professional, `mixed_people/api_search` is `API_INACCESSIBLE`). Sourcing now uses the
> **Vibe Prospecting** MCP. Apollo is no longer used in this run.

## 0. Load config + compute today's cap (SAFE MODE)
Read `config.json`. Key values: `run.*`, `icp.*`, `sheet.*`, `email.*`, `offer.*`.
- **Effective cap** = min(`run.daily_cap`, warmup value for today). Warmup value = the `cap` of the
  latest `run.warmup_ramp` entry whose `from_day` ≤ (days since `run.warmup_start_date`, inclusive
  of day 1). If `warmup_start_date` is still `TODO_...`, use `run.daily_cap` and remind Sevim to set it.
- This is a deliberately low, ramped volume: aiandtech.cloud was suspended for spam-like sending, so
  we stay well under the radar and grow slowly.

## 1. Preflight — bounce check + how many are left today
1. **Bounce/abuse check:** search the sending mailbox INBOX for `Mailer-Daemon` / `postmaster` /
   `Delivery Status` since the last run (Hostinger `messages_search`). If the count ≥
   `run.pause_if_recent_bounces_at_least`, **pause sending**, email Sevim, and STOP — high bounces
   are what get an account suspended.
2. **Sends already made today:** search `INBOX.Sent` since today's date. Remaining sends today =
   effective cap (step 0) minus prospect emails already sent today (ignore mails to
   `sevim@aiandtech-info.com` / `sevimdurmus@gmail.com`). If 0, STOP.
3. Vibe Prospecting credits are shown by `show-sample` (`remaining_user_credits`). If they are below
   `run.stop_if_credits_below` (or a step would exceed them), email Sevim a heads-up and STOP. Never
   buy anything or accept paid upgrades.

## 2. Dedupe set
Read the sheet via Google Drive `read_file_content` (fileId = `sheet.spreadsheet_id`). From the
`london_sales` tab, collect every existing `email` and `kisi_adi`+`firma`. This is the exclusion set.

## 3. Find prospects (Vibe Prospecting)
Target = **senior sales decision makers in London** (Sevim: juniors are useless, she needs people who
can buy), at small and mid-size companies. Steps, in order:
1. `fetch-entities` with `entity_type: "prospects"`, `number_of_results` = about **3x the sends left
   today** (keeps enrichment cheap), and `filters`:
   `job_department: {values:["sales"]}`, `job_level: {values:["director","vice president","c-suite"]}`,
   `prospect_country_code: {values:["GB"]}`, `company_size: {values:["11-50","51-200","201-500"]}`,
   `has_contact_details: {value:"email"}`. Use the same `session_id` for every call.
   - Do NOT use `prospect_region_country_code: GB-LND` (returns 0) or `city_region` (US only).
     Filter London yourself from `prospect_city == "london"`.
   - Do NOT filter by `job_title` strings like "business development": it matches VPs of other
     functions and non-sales roles. Department + level works.
2. `enrich-prospects` on that table with `enrichments:["enrich-prospects-contacts"]` and
   `parameters:{contact_types:["email"]}` (about 2 credits per row).
3. `show-sample` on the enriched table (this charges 5 credits and reveals real rows including
   `contact_professional_email` and `contact_professional_email_status`). No CSV export is needed.
4. Keep only rows where: `prospect_city` is London, `contact_professional_email_status` is `valid`
   (skip `catch_all` / anything else), the email is not role-based (see below), and the email, and
   name+company, are not in the dedupe set (step 2) or in the `INBOX.Sent` recipient list.
5. Take up to the number of sends left today. If fewer qualify, send fewer (never lower the bar).
   If nothing qualifies, STOP and tell Sevim; do not widen to non-London, non-sales or unverified.
- Because `run.skip_role_based_emails` is true, skip role-based/generic addresses (`info@`, `sales@`,
  `admin@`, `contact@`, `hello@`, `office@`); prefer a personal work address.
- Stay inside free credits: if a step would exceed the remaining balance or ask for a purchase, STOP.
- Report credits used and `remaining_user_credits` in the summary.

## 4. Write each prospect to the sheet
For each prospect you will email, append a row by calling the Apps Script Web App with `WebFetch` (GET):
```
{sheet.apps_script_url}?secret={sheet.apps_script_secret}&action=append
  &kisi_adi=...&unvan=...&firma=...&web=...&sektor=...&sehir=London
  &linkedin=...&email=...&persona=satisci&kaynak=vibe_prospecting&kredi_harcandi=3
  &neden_simdi=<the personalized opener>&segment=H&durum=taslak_hazir&adim=1
```
URL-encode every value. The row is appended even though WebFetch reports the redirect.

## 5. Draft + send email (auto)
For each prospect, using `agent/email-template.md`:
- Write a specific `{{opener}}` from their role/company (reuse the `neden_simdi` you just stored).
- Build subject + plain-text body.
- Send via Hostinger:
  `email_call_api_write` → `POST /api/v1/mailboxes/{email.mailbox_resource_id}/send`
  body: `{ "to": ["<prospect email>"], "displayName": "Sevim Durmus",
           "subject": "<subject>", "text": "<body>" }`
  Expect HTTP 204.
- **Pacing (SAFE MODE):** only send inside `run.send_window_local`; wait a random
  `run.pace_minutes_between_sends` (e.g. 3–8 min) between each send so it looks human and never
  bursts. Never send all in the same second.

## 6. Mark sent
After a successful send, call the Apps Script Web App again to stamp the row:
```
{sheet.apps_script_url}?secret={sheet.apps_script_secret}&action=mark_sent
  &email=<prospect email>&gonderilen_mail=<ISO timestamp>&durum=gonderildi
```

## 7. Summary (always)
Report: how many found / emailed / failed, the list of names+companies+emails, and the Vibe
Prospecting credits used and remaining (`remaining_user_credits`). If any step failed, say which and
why. If credits are now below `stop_if_credits_below`, note that tomorrow's run will pause.

## Guardrails
- Never exceed the **effective cap** (step 0) sends in one run.
- Never email an address already present in the sheet, or a role-based/generic address.
- Never burst — respect the send window + pacing. High volume/bounces = account suspension.
- Plain text only; include the opt-out line + postal address from the template.
- If the Apps Script URL or mailbox_resource_id are still `TODO_...`, STOP and tell Sevim setup
  isn't finished (see `docs/setup.md`).
