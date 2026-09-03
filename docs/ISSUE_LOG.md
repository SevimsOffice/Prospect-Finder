# Issue Log — Prospect Finder

## ISSUE-001 — Google Sheet not updating from cloud runs (egress block)
- **Status:** Root cause identified · recurring · workaround in place · permanent fix pending
- **Discovered:** 2026-08-29 (first cloud run); confirmed on every cloud run since.
- **Symptom:** The Google Sheet (`london_sales` tab) had not updated since **2026-08-29T12:39Z**, even though the daily routine was sending emails.
- **Root cause:** The scheduled cloud environment's network **egress policy blocks outbound to `script.google.com`**. Every best-effort sheet write via the Apps Script Web App fails with `CONNECT tunnel failed, response 403` (`connect_rejected`, organization policy). MCP connectors (Apollo, Hostinger) keep working because they route through the MCP proxy; only arbitrary web egress (Bash `curl` to `script.google.com`) is blocked.
- **Impact:** 9 outreach emails sent by cloud runs (Aug 30 ×1, Aug 31 ×3, Sep 2 ×5) were delivered fine but **not logged** to the sheet. Dedup was unaffected (it uses the Hostinger **Sent folder** as the ledger), so there were **no duplicate contacts**.
- **Resolution (2026-09-02):** Reconciled the sheet from the routine run logs (this interactive session can reach `script.google.com`). **Backfilled 9 rows (rows 9–17)**, each marked `gonderildi` with its real send timestamp.
- **Permanent fix options:**
  1. **Allowlist `script.google.com`** in the cloud environment network policy (best — restores automatic logging).
  2. Periodic reconciliation (like this) from the Sent folder / run logs.
  3. Move logging to an MCP-reachable store that isn't egress-blocked.

## ISSUE-002 — Apollo free-plan 10 reveals/day cap → under-delivery
- **Status:** Mitigated
- **Discovered:** 2026-08-30 (only 1 of the planned emails sent).
- **Root cause:** Apollo Free plan caps verified email reveals at ~10/day. Early runs wasted reveals on recycled / extrapolated / already-contacted candidates, leaving the genuinely verified-new ones locked.
- **Impact:** Aug 30 sent 1; Sep 1 sent 0.
- **Resolution:** 2026-09-01 the routine was updated to reveal **incrementally**, dedup by **name+company before revealing**, skip catch-all/extrapolated, and page past recycled top candidates. The 2026-09-02 run then sent a full **5/5**.
- **Note:** A durable lift requires an Apollo **paid plan** (removes the reveal cap).

## Send ledger (source of truth = Hostinger Sent folder)
| Date | Name | Company | Email | Sheet row |
|---|---|---|---|---|
| 2026-08-28 | Matthew Hand | Leah (ContractPodAi) | matthew.hand@contractpodai.com | 3 |
| 2026-08-28 | Sam Dinsi | Dyad | sam.dinsi@dyad.net | 4 |
| 2026-08-28 | Jack Pearson | Tellimer | jack.pearson@tellimer.com | 5 |
| 2026-08-29 | Jack Broughton | incident.io | jack.broughton@incident.io | 6 |
| 2026-08-29 | Niamh Moran | FE fundinfo | niamh.moran@fefundinfo.com | 7 |
| 2026-08-29 | Henry Rodrigues | Loxo | hrodrigues@loxo.co | 8 |
| 2026-08-30 | Khadar Sulub | Oracle | khadar.sulub@oracle.com | 9 |
| 2026-08-31 | Ciaran McGahan | Showpad | ciaran.mcgahan@showpad.com | 10 |
| 2026-08-31 | Teddy Lee | ExpenseIn | teddy.lee@expensein.com | 11 |
| 2026-08-31 | Jonathan Onwuemezia | LRN | jonathan.onwuemezia@lrn.com | 12 |
| 2026-09-02 | Nehaad Muneeb | Payhawk | nehaad.muneeb@payhawk.com | 13 |
| 2026-09-02 | Gulled Mohamed | Global Lingo | gulled.mohamed@global-lingo.com | 14 |
| 2026-09-02 | Brian Sakala | ICONI Software | b.sakala@iconi.co.uk | 15 |
| 2026-09-02 | Tom O'Flanagan | DoiT | tom.oflanagan@doit.com | 16 |
| 2026-09-02 | Ethan Dimbleby | AlphaSense | edimbleby@alpha-sense.com | 17 |
| 2026-09-03 | Alessandro Curello | Precisely | alessandro.curello@precisely.com | 18 |
| 2026-09-03 | Michael Gery | Vanta | michael.gery@vanta.com | 19 |
| 2026-09-03 | Henry Godson | Kota | henry@kota.io | 20 |
| 2026-09-03 | Jakob Powell | Cloudflare | jakob@cloudflare.com | 21 |
| 2026-09-03 | Tyler Brennan | Entrust | tyler.brennan@entrust.com | 22 |

Not sent (sourced only): Mehdi Rabia (Flatpay) — row 2, extrapolated email, never emailed.
Held in reserve: Scott Hermann (BDR, Aircall) — verified on Aug 31 but not sent (daily cap).

**Recurrence:** ISSUE-001 recurred on 2026-09-03 (5 more sends not auto-logged), reconciled manually again. This confirms manual backfill is not a fix — the permanent fix is to **allowlist `script.google.com` + `script.googleusercontent.com`** in the cloud environment egress policy, or run a pull-based sync that lives outside the blocked environment.

_Last reconciled: 2026-09-03._
