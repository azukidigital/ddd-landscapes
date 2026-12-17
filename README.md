# DDD Landscapes

A static Astro site for DDD Landscapes, using the same Astro, Tailwind CSS, TypeScript, Lucide and Prettier stack as quotation-bank-marketing.

## Getting started

Use Node 22 or later (see `.nvmrc`).

```sh
npm install
npm run dev
npm run check
npm run build
```

Set `PUBLIC_SITE_URL` to the final production URL when deploying to enable canonical URLs and the sitemap. Until then, neither is generated. The site is static and `dist/` can be deployed to any static host.

Set `PUBLIC_ENQUIRY_EMAIL` at build time to an inbox Michela monitors. The enquiry button opens an email with prompts for the customer’s location, type of work and job details. Customers can attach photos in their email app. The site uses the email currently listed on Nextdoor until a different address is configured.

## To do

### Questions for Dave

- [ ] Confirm public liability insurance before mentioning it on the site.
- [ ] Confirm the legal business name for any formal details. Use DDD Landscapes as the trading name across the site and listings.
- [ ] Check whether they control `dddlandscapesltd.net`, which is listed on Nextdoor.
- [ ] Collect approved photos of previous jobs, including before-and-after pairs if available, plus a portrait of Dave and, if they’re happy to share one, a photo of Dave and Michela together.
- [ ] Does he already have a Google Business Profile, or has one been created for him?
- [ ] Confirm the phone number and opening hours to use on business listings, and which inbox Michela wants to use for enquiries.
- [ ] Is he happy for his home address to be public, or should listings show a service area only?

### Brand

- [ ] Logo: three outlined D-shaped leaves in a row, each on top of the one before, all proportions powers of the golden ratio. Source is `design/logo/generate.mjs` (`node design/logo/generate.mjs` rebuilds the SVGs and `public/favicon.svg`). Show Dave and agree it.
- [ ] Logo: the favicon is readable at 32px but not at 16px, because the mark is wide. Consider a one-leaf version for 16px.
- [ ] Wordmark: pick the type for "DDD Landscapes" next to the mark, and convert it to outlines.
- [x] Use the new logo in the site header, footer and favicon.
- [x] Colours: walnut `#4c2e05`, olive `#7a8450`, lime cream `#ecf39e` and terracotta `#d1603d`, applied to the site (CSS variables in `src/styles/global.css`) and the logo files.
- [x] Logo colours: lime cream on olive for the square icon (`design/logo/icon-colour.svg`: profile pictures, print, van). The favicon is the leaves filled solid in terracotta, with their veins cut out as negative space and no square behind them.
- [ ] Colours: olive and terracotta are too light for small text, so use them only for large text, icons and accents. Show Dave and agree the palette.

### Website

- [x] Update services and coverage based on the conversation with Dave. Give regular garden maintenance and one-off landscaping projects equal weight.
- [ ] Replace the Unsplash images with approved photos of Dave's own work.
- [x] Introduce Dave and Michela, add a customer reviews section and mention the 2023 Nextdoor award.
- [ ] Replace the team photo placeholder with an approved photo of Dave and Michela.
- [ ] Replace the Recent work placeholders with approved project photos and update the captions to match.
- [ ] Set `PUBLIC_ENQUIRY_EMAIL` and `PUBLIC_SITE_URL` for production.
- [ ] Add a "Leave a review" link once the Google Business Profile is live.
- [ ] Choose a host and deploy.

### Domain and email

- [ ] Recover `dddlandscapesltd.net` or register a new domain (agree the name with Dave first).
- [ ] Set up a business email address on the domain and route it to an inbox Michela already checks. Agree what to do with messages sent to the old address.

### Google Business Profile and reviews

- [ ] Check for an existing or duplicate profile, then claim or create one.
- [ ] Set it up as a service-area business (hides the home address), with services, hours, photos and the website link.
- [ ] Create a short review link and QR code for Dave to send or hand to customers after each job.
- [ ] Ask a handful of happy past customers for the first reviews.

### Existing listings

- [ ] Nextdoor: check which profile Dave and Michela control. Update the name, contact details, Burwell base, service area and website, and resolve the duplicate listing.
- [ ] Search for other listings (Facebook, Yell, Checkatrade, Bark, MyBuilder and others) and make name, phone, address and website consistent.
- [ ] Remove or merge duplicates.

## Before launch

- Confirm which inbox Michela monitors and check that a test enquiry reaches her.
- Replace the illustrative garden images with approved photographs of Dave's own work; they are currently loaded from Unsplash.
- Confirm the domain and set `PUBLIC_SITE_URL` and `PUBLIC_ENQUIRY_EMAIL` in production.
- Agree on and add a review link once the correct Google Business Profile has been claimed or created. Check existing listings for duplicates and inconsistencies with Dave before changing them.
