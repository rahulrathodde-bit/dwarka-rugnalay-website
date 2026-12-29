# Dwarka Rugnalay website

Trilingual website (English, हिंदी, मराठी) for Dwarka Rugnalay, Pusad, Yavatmal.
Next.js 16, React 19, TypeScript, Tailwind CSS 4, i18next, Lucide icons.

**Before going public, work through the launch checklist (`docs/BEFORE-LAUNCH.md`). It holds open questions for the hospital, so it is not kept in the public repository.**

## Run it

Needs Node.js 20.9 or newer. The first build downloads the fonts from Google and then serves them from the site itself.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm test           # form rules, API behaviour, translation files
npm run typecheck
npm run db:setup   # creates the table for patient requests (needs DATABASE_URL)
npm run preview    # the whole site as one static page in ./preview
```

## Where things are

```
src/
  app/[lang]/            one folder per page, and the root layout
  app/api/               appointment, contact and popup endpoints
  app/sitemap.ts, robots.ts, global-not-found.tsx, globals.css (colours, type, buttons)
  views/                 page content: Home, About, Doctor, Services, Treatments, Appointment, Contact
  components/            header, footer, language menu, forms, cards, icons
  components/QuickAppointment.tsx    the appointment popup
  components/Finder.tsx  search box on the homepage; runs in the browser, sends nothing
  lib/site.ts            phone, WhatsApp, map, doctor photo, lists of facilities and treatments
  lib/routes.ts          languages and page addresses
  lib/forms.ts           validation, used by both the browser and the API
  lib/seo.tsx            titles, hreflang, structured data
  locales/en.json, hi.json, mr.json    every visible text
  server/database.ts     storing patient requests
  server/channels.ts     n8n, Google Sheets, email, WhatsApp, hospital system
  server/enquiries.ts    API protection and delivery
docs/                    launch checklist, database table, Google Sheets script
```

## Common changes

| To change | Edit |
|---|---|
| Any text | the same key in all three files in `src/locales/` (`npm test` finds a missing one) |
| Phone or WhatsApp number | `src/lib/site.ts` (also `seo.contact.desc` in the three locale files) |
| Other doctors | `otherDoctors` in `src/lib/site.ts` (order, photo) and the entries `sachin`, `ketan` and `harshad` in the locale files |
| Doctor's photo | `public/images/dr-chavhan-cutout.webp` (the same portrait with the background removed, transparent, about 1200 × 1330 pixels) and `dr-pavan-vishnu-chavhan.jpg` (search engines) |
| Map | `NEXT_PUBLIC_MAP_EMBED_URL` and `NEXT_PUBLIC_MAP_PLACE_URL` |
| Colours | `@theme` in `src/app/globals.css` |

## Languages

English is at `/`, Hindi at `/hi`, Marathi at `/mr`. The language is part of the address, so it stays the same
from page to page, can be shared as a link, and is indexed separately by search engines.

## Review and live stages

By default the site is in the review stage: it shows a thin bar at the top and asks search engines to stay away.
Set `NEXT_PUBLIC_SITE_STAGE=live` to end that. In the live stage the WhatsApp buttons appear only when
`confirmed.whatsapp` is `true` in `src/lib/site.ts`.

## Appointment popup

It opens on the homepage 1.5 seconds after loading, once per browser session, and from every "Book Appointment"
button in the header, mobile menu and bottom bar. Only name and mobile number are required. The delay is `openDelay`
in `src/components/QuickAppointment.tsx`; the services offered are `bookableServiceIds` in `src/lib/site.ts`
(intensive care is left out, because it is not booked in advance).

## Appointment, contact and popup forms

**Default: WhatsApp, with no database.** The form is checked, then WhatsApp opens at the reception number with the
details already written. The patient presses send there. The next screen offers the same message for the second
number. The site cannot see whether the patient pressed send, so it never says that the request arrived. Nothing is
stored on the site. The numbers are `site.whatsapp` in `src/lib/site.ts`; the text is made in `src/lib/whatsapp.ts`.

**Optional: `NEXT_PUBLIC_FORM_DELIVERY=server`.** The forms post to the site's own API instead, and alerts go out
without the patient doing anything more:

`browser form → POST /api/quick-appointment, /api/appointments or /api/contact → same validation again → store → alert`

- **No channel configured:** the request fails and the patient is asked to call.
- **The request was stored:** the patient sees a thank-you message with a reference, and is told that the
  appointment is not fixed until the hospital confirms the time. The database, n8n, Google Sheets and the hospital
  system count as stores. Email and WhatsApp are alerts: they count only when no store is configured.
- **It was not stored:** the patient sees an error and the phone number. What they typed is kept.

Set a complete group of variables from `.env.example` to switch a channel on, then redeploy.

| Channel | What it needs |
|---|---|
| Database (recommended) | `DATABASE_URL` of any Postgres, then `npm run db:setup` once. |
| n8n | Webhook URL and a secret. Each call has `X-Signature`, the HMAC-SHA256 (hex) of the raw body; check it in the workflow. |
| Google Sheets | `docs/google-sheets.gs`; the steps are at the top of the file. Keep the sheet private. |
| Email | A Resend account with a verified sending domain. |
| WhatsApp | A WhatsApp Cloud API sender number and an approved template with three values: reference, name, mobile. Every request alerts both 93098 30092 and 98224 44355, so the sender must be a third number. |
| Hospital system | Any HTTPS endpoint that accepts JSON with a bearer token. |

The database was tested with a real Postgres 16. The other channels are written but have not been run against real
accounts. Send a test request after switching one on.

### Reading and deleting patient requests

Use the SQL editor of the database provider. There is no admin page yet.

```sql
select created_at, reference, name, mobile, service, preferred_date, preferred_time, message
from patient_requests order by created_at desc;

delete from patient_requests where reference = 'DR-...';                       -- a patient asks for deletion
delete from patient_requests where created_at < now() - interval '6 months';   -- example; the hospital decides
```

**Privacy.** Details are sent only to the channels you switch on, and never written to logs or web addresses. Give
database access only to staff who need it. The API refuses posts from other websites, oversized bodies, forms sent
within two seconds, repeated attempts, and more than five requests a day from one mobile number.
Add a rate-limit rule for `/api/*` at the hosting provider for stronger protection.

## Deploy to Vercel

1. Put this folder in a private GitHub repository.
2. In Vercel choose **Add New → Project** and import it. The defaults are right.
3. Under **Settings → Environment Variables** add the values you need from `.env.example`. Set
   `NEXT_PUBLIC_SITE_URL` to the final address.
4. Under **Settings → Domains** add the hospital's domain. HTTPS is set up automatically.
5. Keep `NEXT_PUBLIC_SITE_STAGE` empty until the hospital has approved the review copy. Then set it to `live` and redeploy.

Any host that runs Node.js also works: `npm run build`, then `npm start`.

### Google Search Console

Add the domain, choose the "HTML tag" method, put the `content` value in `GOOGLE_SITE_VERIFICATION`, redeploy,
verify, and submit `/sitemap.xml`. For local search, a verified Google Business Profile matters as much as the website.

## Pictures

The hospital logo was cropped from the supplied screenshot and not altered. Dr. Chavhan's portrait is the supplied
photograph with its background removed; the person was not altered. Other photographs are from Unsplash and Pexels (free licences):
the consultation by Vitaly Gariev, patient monitor by Jair Lázaro, ECG by Joachim Schnürle, blood pressure monitor by
Mockup Graphics, family of three generations by Krishna Kids Photography (Pexels, cropped). None shows a building, a room
or another doctor's face, and the footer says that they are illustrative. Real photographs of the hospital would be the
best replacement.

## Animations

- `src/components/Motion.tsx` brings `data-reveal` elements in on scroll. Nothing is hidden before the first scroll, so pages stay complete without JavaScript.
- The rules are in `src/app/globals.css` (from `.rise` to `.fill`). Everything is off for visitors who choose reduced motion on their device.
- Dr. Chavhan's portrait only moves or fades as a whole. The picture itself is never altered.
