# Mindvalley Wrapped

A thin layer over Vishen's CRM. Nothing changes inside the CRM: this app only reads from it, through the
door the CRM already has for Mindvalley's own apps (`POST /public/customer-context`, see nexus-crm
`docs/reference/connectors.md`).

```
Braze email ──link──▶ /w?u=<external_id>&s=<signature>
                         │ check the signature (only that person's link works)
                         │ ask the CRM for that one customer (first name, programs, pathways, app use)
                         │ build the story: no money, no email, no ids on screen
                         ▼
                      their Wrapped: 14 slides built on Vishen's 10 Laws, Aura look, Share to Stories
```

## Run it

```bash
npm test                                  # 6 tests
WRAPPED_LINK_SECRET=dev npm start         # http://localhost:8080/demo  (sample customers, no CRM needed)
```

`/demo?as=priya|marco|newbie` shows sample customers. `&slide=9` jumps to a slide. `&card=1` previews the Story image. `&still=1` turns animation off (for screenshots).

## Data: warehouse only (no CRM key needed)

The app runs entirely from three Metabase exports (Auth0 ids, no names or emails). Download each as CSV:
- `YEAR_STATS_CSV`: https://mindvalley.metabaseapp.com/question/38811 (days, meditations, lessons, quests finished)
- `QUESTS_CSV`: https://mindvalley.metabaseapp.com/question/38812 (lessons per member per quest: top quests, brules, archetype)
- `TEACHERS_CSV`: https://mindvalley.metabaseapp.com/question/38813 (meditations per member per teacher: top teacher)
No rate limit and no pre-build: each Wrapped is built instantly when the link is opened. The CRM key (below) is optional;
if ever added, it contributes first name, library and pathways.

## Switch on real data (optional CRM)

1. **CRM key.** A CRM super admin: Admin → Connectors → new app "Mindvalley Wrapped", scope `customer-context`, make a key.
   Save it in Keychain (`security add-generic-password -s mv_crm_wrapped_api_key -a marisha -w`) and set
   `MINDVALLEY_CRM_KEY` on the server. Never paste it in chat or commit it.
2. **Link secret.** `WRAPPED_LINK_SECRET` = a long random string (`openssl rand -hex 32`), shared with Braze.
3. **ID check.** Confirm what Braze's `external_id` is for a known customer, and set `CRM_ID_FIELD` / `CRM_ID_PREFIX`
   so the CRM finds them (default: `auth0UserId` with prefix `auth0|`).
4. **Deploy** on Kessel (Dockerfile included), at e.g. `wrapped.mindvalley.com`.

## The Braze email link

```liquid
{% assign wsig = ${user_id} | hmac_sha256: 'WRAPPED_LINK_SECRET_VALUE' %}
https://wrapped.mindvalley.com/w?u={{${user_id} | url_param_escape}}&s={{wsig}}
```

The server accepts the signature as hex or base64, whichever Braze's filter returns.

## The friend quiz (where shares land)

`/` and `/quiz`: "How many of the 10 Laws do you live?" Ten taps (one per law) plus one on what they want most, then
their archetype, laws count, the board and the same share cards. Free, no sale. Meant to be embedded on a
mindvalley.com/wrapped page so the site's ad pixels add every visitor to the Q5 retargeting audience. Pushes
`wrapped_quiz_complete` to the dataLayer. Share links carry `utm_source=wrapped&utm_medium=social_share`.
QA helpers: `/quiz?demo=q&i=2`, `/quiz?demo=result&a=mystic&n=6`. Share cards: `/demo?card=story` or `card=feed` (1080x1350).

## Images

`covers.json` maps program titles, slugs and teacher names to their official images in Mindvalley's public bucket
(`storage.googleapis.com/mindvalley-program-images`), read from Program Intel's Programs page: 108 program covers and
87 teacher photos, all checked live. To refresh: update `scripts/intel-covers.data.txt` and run `node scripts/build-covers.mjs`.
Anything not in it (meditations, Lifebook, newer programs) gets a designed album-style cover.

## Yearly numbers

Metabase question **Wrapped 2026 · yearly stats per member (EXPORT)**: https://mindvalley.metabaseapp.com/question/38811
(built from 38809 + 38810). Download as CSV, set `YEAR_STATS_CSV` to the file. Longest streak needs SQL, so it's left
out until someone with warehouse SQL access adds it (`sql/year_stats_2026.sql` has the query).

## Limits to know

- The CRM allows **30 lookups a minute** for this door. The app stays at 28, caches each answer for a week, and if
  the minute is full it shows "Making your Wrapped…" and refreshes itself. So **send the email in waves**
  (Braze rate limit ~1,500 an hour) or warm the cache before sending.
- The CRM's app use covers the **last 90 days**, not the full year, so the story says "the last 90 days" where
  it uses that number. Full-year days, streaks and times of day would need a field the CRM doesn't send yet.
- A law only counts as lived when the CRM data proves it (rules in `lawsLived`, `src/wrapped.mjs`). Members need at least 3 laws for a Wrapped; the rest become the 2027 open loop.
- Customers without enough practice get a kind "your Wrapped is waiting" page, never an empty story.
