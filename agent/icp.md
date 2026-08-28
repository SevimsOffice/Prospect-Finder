# ICP — London Sales Professionals

**Who we target:** individual sales professionals based in London who personally do outbound
sales / outreach. These are the people who feel the pain our offer removes.

**Why them:** AI & Tech (aiandtech.cloud) sells AI agents that automate prospecting, research
and personalization. A salesperson who spends hours each day researching and writing outreach
is the person who most immediately values that.

## Apollo sourcing (via `apollo_agent_find_prospects`)

> The raw `mixed_people/api_search` API is **blocked on the Free plan** (`API_INACCESSIBLE`).
> Use the `apollo_agent_find_prospects` agent tool instead — verified working, ~36,660 matches for
> this ICP. Pass the target as natural language; the agent maps it to Apollo filters itself.

| Field | Value |
|---|---|
| Location | London, United Kingdom |
| Titles | SDR, BDR, Account Executive, Sales Executive, Sales Manager, Head of Sales |
| Reveal | only for the effective-cap number of NEW people; ~1 lead credit each |

**Exclude / bad fit:** retail sales, car sales, "sales assistant/advisor" (shop-floor roles),
anyone already in the `london_sales` sheet tab (dedupe by email, then by name+company).

**Email reveal:** waterfall is OFF on this account → use **native reveal**. Each revealed email
costs ~1 lead credit. Only reveal for people we will actually contact today (respect `daily_cap`).

## Notes
- Prefer people with a company domain email (deliverable) over catch-all/guessed.
- Skip anyone with no revealable email — don't burn a credit on "email_not_unlocked".
- Keep a healthy mix of seniorities; don't send only to Heads of Sales.
