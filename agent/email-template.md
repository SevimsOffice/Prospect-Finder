# Email template & personalization rules

**From:** `sevim@aiandtech-info.com` (display name "Sevim Durmus")
**Format:** plain text (`text` field). No images, no tracking pixels, no links in the first email
except the website in the signature. One idea, one soft CTA.

## Personalization (required, per prospect)
1. `{{first_name}}` — from Apollo.
2. `{{opener}}` — ONE specific line about *their role or company* (this is the `neden_simdi` /
   "why now" column). Examples of the style we want:
   - "You're running outbound as an AE at {{company}} — which usually means research and
     follow-up eat the hours you'd rather spend actually selling."
   - "Leading sales at {{company}} you're probably carrying the number and the process at the
     same time."
   Never generic ("I hope this finds you well"). If you can't write a specific opener, skip the
   person rather than send filler.

## Body (keep to ~80–110 words)

```
Subject: {{subject}}

Hi {{first_name}},

{{opener}}

I build AI agents that take the manual part of outbound off a rep's plate — prospect research,
first-touch personalization and follow-up drafting — so you spend your time on live conversations
instead of admin.

Worth a quick 15-minute look at whether it fits how you sell? Happy to send a short example first
if that's easier.

Best,
Sevim Durmus
AI & Tech — aiandtech.cloud

If this isn't relevant, just reply "no" and I won't follow up.
[POSTAL ADDRESS — add a real physical address here for UK PECR compliance]
```

## Subject line
Short, lower-case, no clickbait, no "RE:" fakery. Reference their role or company.
Examples: `outbound at {{company}}`, `quick idea for your pipeline`, `{{first_name}} — the admin half of outbound`.

## Hard rules
- One email per prospect per run. Never re-email someone already marked `gonderilen_mail`.
- Include the opt-out line and a real postal address (PECR/GDPR).
- If Apollo returned no real email (guessed/locked), do not send.
