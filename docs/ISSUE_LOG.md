# Issue Log — Prospect Finder

## ISSUE-001 — Google Sheet not updating from cloud runs (egress block)
- **Status:** Resolved 2026-10-12 (egress allowlist for `script.google.com` / `script.googleusercontent.com` applied; Apps Script `ping` works from cloud sessions)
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

## ISSUE-003 — Apollo Free plan blocks prospect search; sourcing moved to Vibe Prospecting
- **Status:** Mitigated (2026-10-13)
- **Symptom:** On 2026-10-13 `apollo_agent_find_prospects` returned `PROFESSIONAL_PLAN_REQUIRED` and `mixed_people/api_search` returned `API_INACCESSIBLE`. The daily routine can no longer find new prospects on the Free plan.
- **Resolution:** `agent/daily-run.md` now sources via the Vibe Prospecting MCP (senior sales leaders, London, `valid` email only, free credits only, no purchases). Apollo is not used in the run any more.
- **Note:** Leaders (CRO/CCO/Head of Sales) replace BDR/SDR targets at Sevim's request. First leader sends: 2026-10-13 (rows 90-92 below).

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

**2026-10-13 sends via Vibe Prospecting:** Metric (John-joe Walker, CCO), JCW Group (John Newton, CRO), Moodle (Dan Lehner, CCO). Sheet rows 90-92.

**2026-10-13 reconciliation:** after the egress fix, 62 sends from 2026-09-04 → 2026-10-12 that had not been auto-logged were backfilled into the sheet (`gonderildi`, first name only, no Apollo credits spent) and the rows below were added. Apollo credits sat at 0 from 2026-09-19 → 2026-10-11 (daily runs stopped), and reset on 2026-10-11.

| 2026-09-04 | Sayeb | Planet Mark | sayeb.ahmmed@planetmark.com | sheet (backfill) |
| 2026-09-04 | Dino | Square | dinokatsaros@squareup.com | sheet (backfill) |
| 2026-09-04 | Benny | Impact.Com | benny.fulton@impact.com | sheet (backfill) |
| 2026-09-04 | Cillian | Carbonchain | cillian@carbonchain.com | sheet (backfill) |
| 2026-09-04 | Liam | Glider Technology | liam.jones@glidertech.com | sheet (backfill) |
| 2026-09-05 | Leo | Contentful | leo.krickelberg@contentful.com | sheet (backfill) |
| 2026-09-05 | Joshua | Roller | josh.manlises@rollerdigital.com | sheet (backfill) |
| 2026-09-05 | Aaron | Oyster | aaron.kowalski@oysterhr.com | sheet (backfill) |
| 2026-09-05 | Ayo | Blue Prism | ayo.ogunyemi@blueprism.com | sheet (backfill) |
| 2026-09-05 | Rtish | Sanity | rtish.vithlani@sanity.io | sheet (backfill) |
| 2026-09-07 | Avantika | Dataiku | avantika.pal@dataiku.com | sheet (backfill) |
| 2026-09-07 | Eduardo | Alliedoffsets | eduardo.lopez@alliedoffsets.com | sheet (backfill) |
| 2026-09-07 | Tiffany | Vultr | tso@vultr.com | sheet (backfill) |
| 2026-09-07 | Natalie | Splunk | nstanuszek@splunk.com | sheet (backfill) |
| 2026-09-07 | Alexander | Thrive | aandrews@thrivenextgen.com | sheet (backfill) |
| 2026-09-08 | Assay | Kisaco Research | assay.hagos@kisacoresearch.com | sheet (backfill) |
| 2026-09-08 | Michael | Sokin | michael.martin@sokin.com | sheet (backfill) |
| 2026-09-08 | Kieran | Aventur | kharrison@aventur.co.uk | sheet (backfill) |
| 2026-09-08 | Tori | Influmetrix | tori@influmetrix.com | sheet (backfill) |
| 2026-09-08 | Hani | Mimecast | hshirinpoor@mimecast.com | sheet (backfill) |
| 2026-09-09 | Andrew | Advanced Navigation | andrew.morgan@advancednavigation.com | sheet (backfill) |
| 2026-09-09 | Luke | Falcon Group | luke.precious@falcongrp.com | sheet (backfill) |
| 2026-09-09 | Rob | Secureflag | rob.playfordwall@secureflag.com | sheet (backfill) |
| 2026-09-09 | Donnell | Hireflow | donnell@hireflow.uk | sheet (backfill) |
| 2026-09-09 | Muhammad | Remote | muhammad.oleolo@remote.com | sheet (backfill) |
| 2026-09-12 | Aiden | Bisnow | aiden.smith@app.bisnow.com | sheet (backfill) |
| 2026-09-12 | Abhinav | Ardoq | abhinav.das@ardoq.com | sheet (backfill) |
| 2026-09-12 | Susana | Telana | snavarro@telana.com | sheet (backfill) |
| 2026-09-12 | James | Maintel | james.tallentire@maintel.co.uk | sheet (backfill) |
| 2026-09-12 | Abbie | Planhat | abbie.sharkey@planhat.com | sheet (backfill) |
| 2026-09-13 | Adam | Financial Times | adam.wanas@ft.com | sheet (backfill) |
| 2026-09-13 | Cary | Copado | cgibson@copado.com | sheet (backfill) |
| 2026-09-13 | Joel | Emma | joel.jamieson@emmasys.com | sheet (backfill) |
| 2026-09-13 | Mylene | Emplifi | mylene.guiraud@emplifi.io | sheet (backfill) |
| 2026-09-13 | George | Recorded Future | george.greaves@recordedfuture.com | sheet (backfill) |
| 2026-09-14 | Naomi | Wiz | naomi.hughes@wiz.io | sheet (backfill) |
| 2026-09-14 | Veri | Vendelux | vkanda@vendelux.com | sheet (backfill) |
| 2026-09-14 | Daniel | Salesforce | dabbasi@salesforce.com | sheet (backfill) |
| 2026-09-14 | Dil | Klaviyo | dil.wendakoon@klaviyo.com | sheet (backfill) |
| 2026-09-14 | Felix | Kinaxis | fkatzenmaier@kinaxis.com | sheet (backfill) |
| 2026-09-15 | Marlon | Clearwater Analytics | marlon.algura@cwan.com | sheet (backfill) |
| 2026-09-15 | Charmine | The Leadership Board | charmine.casinillo@theleadershipboard.com | sheet (backfill) |
| 2026-09-15 | Ollie | Swap | oliver@swap-commerce.com | sheet (backfill) |
| 2026-09-15 | Charlie | Ben | charlie.henrick@thanksben.com | sheet (backfill) |
| 2026-09-15 | Charles | Sona | charles.marshall-stochmal@getsona.com | sheet (backfill) |
| 2026-09-16 | Joshua | Ecoonline | joshua.chevelleau@ecoonline.com | sheet (backfill) |
| 2026-09-16 | Nayl | Airtable | nayl.elyacoubi@airtable.com | sheet (backfill) |
| 2026-09-16 | Keshini | Vertice | keshini.kendell@vertice.one | sheet (backfill) |
| 2026-09-16 | Jasper | Creatoriq | jasper.miles@creatoriq.com | sheet (backfill) |
| 2026-09-16 | George | Mindset Ai | george@mindset.ai | sheet (backfill) |
| 2026-09-17 | William | 73 Strings | william.oliver-diaz@73strings.com | sheet (backfill) |
| 2026-09-17 | Michael | Data Technology | mw@datatechnology.co.uk | sheet (backfill) |
| 2026-09-18 | Lauren | Braze | lauren.hale@braze.com | sheet (backfill) |
| 2026-09-18 | Emma | Attensi | emma.byrne@attensi.com | sheet (backfill) |
| 2026-09-18 | Simon | Passentry | simon@passentry.com | sheet (backfill) |
| 2026-09-18 | Yahia | Trustedtech | yahia.abbas@trustedtechteam.com | sheet (backfill) |
| 2026-09-18 | Nori | Business Reporter | n.qerimaj@business-reporter.com | sheet (backfill) |
| 2026-10-12 | Grant | Accountsiq | gleahy@accountsiq.com | sheet (backfill) |
| 2026-10-12 | Fraser | Kolsquare | fraser.gausden@kolsquare.com | sheet (backfill) |
| 2026-10-12 | Oli | Blackline | oli.hobman@blackline.com | sheet (backfill) |
| 2026-10-12 | Paola | Paddle | paola.navarro@paddle.com | sheet (backfill) |
| 2026-10-12 | James | Beyondtrust | jsamarji@beyondtrust.com | sheet (backfill) |
| 2026-10-13 | Vikrant | Tuteck Technologies | vikrant.joshi@tuteck.co.uk | sheet (backfill) |
| 2026-10-13 | Reza | SecurityHQ | reza.mahmood@securityhq.com | sheet (backfill) |

_Last reconciled: 2026-10-13._
