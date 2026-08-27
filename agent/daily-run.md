# Daily run — Prospect Finder runbook

You are running the daily London-sales outreach job for Sevim (AI & Tech). Follow these steps
exactly, in order. Read `config.json`, `agent/icp.md`, and `agent/email-template.md` from this
repo first. Obey `daily_cap` and never exceed it. Surface Apollo credit info at the end.

## 0. Load config
Read `config.json`. Key values: `run.daily_cap`, `run.stop_if_credits_below`, `icp.*`,
`sheet.*`, `email.*`, `offer.*`.

## 1. Preflight — credits
Call `apollo_users_api_profile` with `include_credit_usage=true`.
- If `num_credits_remaining` < `run.stop_if_credits_below`: send Sevim a heads-up email (via the
  Hostinger send step below, `to: sevim@aiandtech-info.com`) saying credits are low, then STOP.
- Otherwise note the starting balance.

## 2. Dedupe set
Read the sheet via Google Drive `read_file_content` (fileId = `sheet.spreadsheet_id`). From the
`london_sales` tab, collect every existing `email` and `kisi_adi`+`firma`. This is the exclusion set.

## 3. Find prospects (Apollo)
Call `apollo_mixed_people_api_search` with the filters from `icp.md`
(`person_locations`, `person_titles`, `person_seniorities`, `per_page: 25`).
Walk the results and keep only people NOT in the dedupe set, until you have `daily_cap` (10) of them.
For each kept person, reveal the work email (native reveal). Skip anyone whose email can't be
revealed — do NOT burn a credit on locked/guessed emails, and pull the next candidate instead.

## 4. Write each prospect to the sheet
For each of the 10 people, append a row by calling the Apps Script Web App with `WebFetch` (GET):
```
{sheet.apps_script_url}?secret={sheet.apps_script_secret}&action=append
  &kisi_adi=...&unvan=...&firma=...&web=...&sektor=...&sehir=London
  &linkedin=...&email=...&persona=satisci&kaynak=apollo&kredi_harcandi=1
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
- Space sends slightly (they don't all need to fire in the same second).

## 6. Mark sent
After a successful send, call the Apps Script Web App again to stamp the row:
```
{sheet.apps_script_url}?secret={sheet.apps_script_secret}&action=mark_sent
  &email=<prospect email>&gonderilen_mail=<ISO timestamp>&durum=gonderildi
```

## 7. Summary (always)
Report: how many found / emailed / failed, the list of names+companies+emails, and the Apollo
credit balance **before and after** (from the profile call). If any step failed, say which and why.
If credits are now below `stop_if_credits_below`, note that tomorrow's run will pause.

## Guardrails
- Never exceed `daily_cap` sends in one run.
- Never email an address already present in the sheet.
- Plain text only; include the opt-out line + postal address from the template.
- If the Apps Script URL or mailbox_resource_id are still `TODO_...`, STOP and tell Sevim setup
  isn't finished (see `docs/setup.md`).
