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

## To do

### Questions for Dave

- [ ] Which jobs does he want more of, and which would he rather not do? (His Nextdoor page lists gardening, landscaping, fences, patios, driveways and turfing. Are driveways a real service?)
- [ ] How far will he travel? Recent Nextdoor leads came from Kentford, Freckenham and Fulbourn, well east of Cambourne.
- [ ] Is there a limited company, and what is its registered name? Agree one trading name for everywhere (currently "DDD Landscapes And Gardens", "DDD Landscaping Ltd" and "DDD LANDSCAPES LTD").
- [ ] Does he still own `dddlandscapesltd.net`? It is on his Nextdoor page but does not resolve.
- [ ] Can he send photos of his own work (before and after shots if possible)?
- [ ] Does he already have a Google Business Profile, or has one been created for him?
- [ ] Confirm phone number, email and opening hours (Nextdoor: Mon–Fri 08:30–18:30, Sat 09:00–17:30).
- [ ] Is he happy for his home address to be public, or should listings show a service area only?

### Brand

- [ ] Logo: three outlined D-shaped leaves in a row, each on top of the one before, all proportions powers of the golden ratio. Source is `design/logo/generate.mjs` (`node design/logo/generate.mjs` rebuilds the SVGs and `public/favicon.svg`). Show Dave and agree it.
- [ ] Logo: the favicon is readable at 32px but not at 16px, because the mark is wide. Consider a one-leaf version for 16px.
- [ ] Wordmark: pick the type for "DDD Landscapes" next to the mark, and convert it to outlines.
- [x] Use the new logo in the site header, footer and favicon.
- [x] Colours: walnut `#4c2e05`, olive `#7a8450`, lime cream `#ecf39e` and terracotta `#d1603d`, applied to the site (CSS variables in `src/styles/global.css`) and the logo files.
- [x] Logo colours: lime cream on olive for the square icon (`design/logo/icon-colour.svg`: profile pictures, print, van) and the favicon.
- [ ] Colours: olive and terracotta are too light for small text, so use them only for large text, icons and accents. Show Dave and agree the palette.

### Website

- [ ] Update services and coverage once Dave confirms them. Lead with what he wants more of (likely garden maintenance and fencing, which matches recent Nextdoor demand).
- [ ] Replace the Unsplash images with approved photos of Dave's own work.
- [ ] Add an "About Dave" story: started his own business in 2019 after years of part-time gardening; Nextdoor Neighbourhood Favourite 2023.
- [ ] Update contact links to the new business email, and set `PUBLIC_SITE_URL`.
- [ ] Add a "Leave a review" link once the Google Business Profile is live.
- [ ] Choose a host and deploy.

### Domain and email

- [ ] Recover `dddlandscapesltd.net` or register a new domain (agree the name with Dave first).
- [ ] Set up a business email address on the domain and forward or migrate from `dancingdave60@gmail.com`.

### Google Business Profile and reviews

- [ ] Check for an existing or duplicate profile, then claim or create one.
- [ ] Set it up as a service-area business (hides the home address), with services, hours, photos and the website link.
- [ ] Create a short review link and QR code for Dave to send or hand to customers after each job.
- [ ] Ask a handful of happy past customers for the first reviews.

### Existing listings

- [ ] Nextdoor: fix the business name (the page URL reads "did-landscapes"), set the location to Cambourne rather than Cambridge, and point the website link at the new domain.
- [ ] Search for other listings (Facebook, Yell, Checkatrade, Bark, MyBuilder and others) and make name, phone, address and website consistent.
- [ ] Remove or merge duplicates.

## Before launch

- Confirm Dave's services, coverage, phone number and email address. The contact details currently come from his public Nextdoor profile.
- Replace the illustrative garden images with approved photographs of Dave's own work; they are currently loaded from Unsplash.
- Confirm the domain and business email, then update the contact links and `PUBLIC_SITE_URL`.
- Agree on and add a review link once the correct Google Business Profile has been claimed or created. Check existing listings for duplicates and inconsistencies with Dave before changing them.
