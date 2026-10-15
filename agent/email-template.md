# Email template & personalization rules

**From:** `sevim@aiandtech-info.com` (display name "Sevim Durmus")
**Format:** plain text (`text` field). No images, no tracking pixels, no links in the first email
except the website in the signature. One idea, one soft CTA.

## Style rules (STRICT)
- **No em-dashes or en-dashes anywhere** ("—", "–") and avoid the " - " hyphen-as-dash. Use commas
  (or split into two sentences) instead. Sevim's explicit preference.
- Short, human, lower-case-ish subject. No clickbait, no "RE:" fakery.

## Personalization (required, per prospect)
1. `{{first_name}}` — from the prospect data.
2. `{{opener}}` — ONE specific line about *their role or company* (the `neden_simdi` / "why now"
   column). Style examples (note: commas, no dashes):
   - "You're running outbound as an AE at {{company}}, which usually means research and follow-up
     eat the hours you'd rather spend actually selling."
   - "Leading sales at {{company}}, you're probably carrying the number and the process at the same
     time."
   Never generic ("I hope this finds you well"). If you can't write a specific opener, skip the
   person rather than send filler.

## Senior sales leaders (CRO, CCO, Head of Sales, Directors, VPs)
Since 2026-10-13 prospects are mostly leaders, so talk about their *team*, not "a rep's plate".
Use the "sales team" wording in the body, e.g. "take the manual part of outbound off a sales team's
plate" and "whether it fits how your team sells". The opener should name their role and company.
Subject example: `quick idea for sales at {{company}}`. Everything else (no dashes, opt-out line,
postal address) is unchanged.

## Body (keep to ~80–110 words)

```
Subject: {{subject}}

Hi {{first_name}},

{{opener}}

I build AI agents that take the manual part of outbound off a rep's plate, prospect research,
first-touch personalization and follow-up drafting, so your time goes to live conversations instead
of admin.

Worth a quick 15-minute look at whether it fits how you sell? Happy to send a short example first if
that's easier.

Best,
Sevim Durmus
AI & Tech, aiandtech.cloud

If this isn't relevant, just reply "no" and I won't follow up.
Highfield House, Laurel Grove, London SE26 4JY, UK
```

## Subject line
Short, lower-case, reference their role or company. No dashes.
Examples: `outbound at {{company}}`, `quick idea for your pipeline`, `the admin half of outbound`.

## Hard rules
- One email per prospect per run. Never re-email someone already marked `gonderilen_mail`.
- Include the opt-out line + the postal address (PECR/GDPR).
- Only send to **verified** emails (skip Extrapolated/low-confidence).
- No em/en dashes — commas only.
