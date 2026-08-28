# Daily run — Prospect Finder runbook

You are running the daily London-sales outreach job for Sevim (AI & Tech). Follow these steps
exactly, in order. Read `config.json`, `agent/icp.md`, and `agent/email-template.md` from this
repo first. Obey `daily_cap` and never exceed it. Surface Apollo credit info at the end.

## 0. Load config + compute today's cap (SAFE MODE)
Read `config.json`. Key values: `run.*`, `icp.*`, `sheet.*`, `email.*`, `offer.*`.
- **Effective cap** = min(`run.daily_cap`, warmup value for today). Warmup value = the `cap` of the
  latest `run.warmup_ramp` entry whose `from_day` ≤ (days since `run.warmup_start_date`, inclusive
  of day 1). If `warmup_start_date` is still `TODO_...`, use `run.daily_cap` and remind Sevim to set it.
- This is a deliberately low, ramped volume: aiandtech.cloud was suspended for spam-like sending, so
  we stay well under the radar and grow slowly.

## 1. Preflight — credits + bounce check
1. Call `apollo_users_api_profile` with `include_credit_usage=true`. If `num_credits_remaining`
   < `run.stop_if_credits_below`: email Sevim a heads-up (`to: sevim@aiandtech-info.com`) and STOP.
2. **Bounce/abuse check:** search the sending mailbox for recent bounces —
   `email_call_api_write` → `POST /api/v1/mailboxes/{id}/folders/INBOX/messages/search` for
   `Mailer-Daemon` / `postmaster` / `Delivery Status` since the last run. If the count ≥
   `run.pause_if_recent_bounces_at_least`, **pause sending**, email Sevim, and STOP — high bounces
   are what get an account suspended.
3. Otherwise note the starting credit balance.

## 2. Dedupe set
Read the sheet via Google Drive `read_file_content` (fileId = `sheet.spreadsheet_id`). From the
`london_sales` tab, collect every existing `email` and `kisi_adi`+`firma`. This is the exclusion set.

## 3. Find prospects (Apollo)
**Use `apollo_agent_find_prospects`** — the raw `mixed_people/api_search` endpoint is blocked on this
Free plan (`API_INACCESSIBLE`), but the agent finder works. Create a task with a natural-language
instruction describing the ICP from `icp.md` (London + the sales titles), e.g.:
> "Find people in London in sales/outreach roles — SDRs, BDRs, account executives, sales executives,
> sales managers and heads of sales."
Poll until it returns a preview pool. Then ask it (same `task_id`) to **reveal the work email for the
effective-cap number of people who are NOT already in the sheet**. Rules:
- Only reveal up to the **effective cap** (step 0) — each reveal costs ~1 lead credit.
- **Skip** anyone whose email can't be revealed (don't burn a credit on locked/guessed).
- **Deliverability filter (SAFE MODE):** prefer **verified** emails. Apollo may return an
  `Extrapolated` / low-confidence (pattern-guessed) address — these bounce more often, and bounces
  are what get the account suspended. In safe mode, skip Extrapolated/low-confidence emails (or cap
  them hard); only send to verified/high-confidence addresses.
- Because `run.skip_role_based_emails` is true, skip role-based/generic addresses (`info@`, `sales@`,
  `admin@`, `contact@`, `hello@`, `office@`); prefer a personal work address. Backfill from the pool.
- Surface the `mcp_credits` block (estimated + actual spend + new balance) in the summary.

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
Report: how many found / emailed / failed, the list of names+companies+emails, and the Apollo
credit balance **before and after** (from the profile call). If any step failed, say which and why.
If credits are now below `stop_if_credits_below`, note that tomorrow's run will pause.

## Guardrails
- Never exceed the **effective cap** (step 0) sends in one run.
- Never email an address already present in the sheet, or a role-based/generic address.
- Never burst — respect the send window + pacing. High volume/bounces = account suspension.
- Plain text only; include the opt-out line + postal address from the template.
- If the Apps Script URL or mailbox_resource_id are still `TODO_...`, STOP and tell Sevim setup
  isn't finished (see `docs/setup.md`).
