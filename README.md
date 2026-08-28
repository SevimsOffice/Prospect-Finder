# Prospect Finder

> **LIVE** since 2026-08-28. Daily cloud routine `trig_015nsF8u6zwXKjGdCVQsjBnY`
> (manage: https://claude.ai/code/routines/trig_015nsF8u6zwXKjGdCVQsjBnY) runs 06:00 UTC / 09:00
> Europe-Istanbul, connectors: Apollo.io + Google Drive + Hostinger Mail. Sends from
> `sevim@aiandtech-info.com`. Sourcing uses `apollo_agent_find_prospects` (the raw Apollo
> `api_search` is blocked on the Free plan).

A hands-off **daily London sales-outreach engine**. Every morning it uses the Apollo free-credit
pool to find London-based sales professionals, logs them to a Google Sheet, and auto-sends a
personalized cold email from a Hostinger mailbox — all driven by a scheduled Claude agent using
already-connected tools. No servers, no API keys to manage.

## What it does each day
1. **Preflight** — checks remaining Apollo lead credits; pauses and alerts if too low.
2. **Find** — Apollo people search for London SDR/BDR/AE/Sales Manager/Head of Sales, skipping
   anyone already contacted, until it has 10 new people; reveals their emails.
3. **Log** — appends each prospect to the `london_sales` tab of the Google Sheet.
4. **Email** — writes a personalized plain-text email and sends it from
   `sevim@aiandtech-info.com` (Hostinger).
5. **Track** — stamps each row as sent, and reports the credit burn.

Full step-by-step logic: [`agent/daily-run.md`](agent/daily-run.md).

## Architecture
- **Apollo.io connector** — prospect search + native email reveal.
- **Google Sheet + Apps Script bridge** ([`apps-script/Code.gs`](apps-script/Code.gs)) — the agent
  reads the sheet through the Google connector and appends rows through a small Apps Script Web App
  (the connector can't append rows on its own).
- **Hostinger Mail connector** — sends from the dedicated cold-outreach mailbox.
- **Scheduled Claude routine** — runs `agent/daily-run.md` every morning.

```
Apollo search ─▶ reveal email ─▶ Apps Script append ─▶ Hostinger send ─▶ mark sent
      ▲                                                                      │
      └───────────────── dedupe against sheet ◀──────────────────────────────┘
```

## Repo layout
| Path | What |
|---|---|
| `config.json` | All tunables: daily cap, ICP filters, sheet id, sender, Apps Script URL. |
| `agent/daily-run.md` | The runbook the scheduled agent executes. |
| `agent/icp.md` | Target definition + Apollo filters. |
| `agent/email-template.md` | Email copy + personalization rules. |
| `apps-script/Code.gs` | Google Sheets append / mark-sent Web App. |
| `docs/setup.md` | One-time setup: deploy, connect mailbox, DNS, test. |

## Setup
Follow [`docs/setup.md`](docs/setup.md) start to finish **before** enabling the schedule. It covers
deploying the Apps Script, connecting the `aiandtech-info.com` mailbox, SPF/DKIM/DMARC, and the
dry-run tests.

## Scheduling
The daily run is a persistent Claude cloud routine (created via the `schedule` skill) that runs
`agent/daily-run.md` at ~08:57 Europe/London. It keeps running daily without anyone re-scheduling it.

## Limits & safety (SAFE MODE)
The sister domain `aiandtech.cloud` was **suspended by Hostinger for spam-like volume**. This
project runs deliberately conservative so `aiandtech-info.com` doesn't meet the same fate:
- **Ramped volume:** starts at **3 emails/day**, grows to 5 then 8 over three weeks
  (`run.warmup_ramp`). No bursts — sends are spaced 3–8 min apart inside a 09:00–16:00 window.
- **Bounce circuit-breaker:** the run checks the mailbox for recent bounces and pauses if it sees
  ≥ 2 — high bounce rates are what trigger suspensions.
- **Quality filters:** skips role-based addresses (`info@`, `sales@`…), requires a real revealed
  email, 100% personalized, plain text, opt-out line + postal address (UK PECR/GDPR).
- **Deliverability depends on DNS:** SPF/DKIM/DMARC for `aiandtech-info.com` must be live
  (`docs/setup.md`).
- Apollo credits are **monthly (~85), not daily** — at 3/day the pool lasts ~4 weeks. Tune
  `run.daily_cap` / `run.warmup_ramp` in `config.json`.

> **Note:** Hostinger shared email hosting isn't built for cold outbound; safe mode reduces but does
> not eliminate suspension risk. For scaling, a dedicated cold-email ESP (separate domain + warmup)
> is the durable path.
