# SchoolKart – Mobile App Prototype

**One app for all schools. Learn • Buy • Sell.**

A clickable, mobile-first prototype of SchoolKart built from the *SchoolKart Complete Design Document* (PRD + UI/UX + SDD).
On a laptop it opens as a phone with a presenter panel beside it. On a phone it runs full-screen like a native app.

## Run it locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # opens on http://localhost:5173
```

Production build:

```bash
npm run build      # outputs to dist/
npm run preview    # serves the built app
```

## Deploy to Vercel

**Option A – Dashboard**

1. Push this folder to a GitHub repository (or use *Add New → Project → Upload* in Vercel).
2. Import it in Vercel. The framework is detected as **Vite** automatically.
3. Build command `npm run build`, output directory `dist` (both are the defaults).
4. Deploy.

**Option B – CLI**

```bash
npm i -g vercel
vercel          # first deploy (preview)
vercel --prod   # production
```

`vercel.json` rewrites every route to `index.html`, so deep links such as `/learn/n1` or `/admin` work on refresh.

## Demo accounts

All demo accounts use the password **`demo1234`**. The login screen also has one-tap buttons for each.

| Role | Email |
|---|---|
| Student seller | aarav@student.demo |
| Parent | priya@parent.demo |
| Vendor | store@vendor.demo |
| Admin | admin@schoolkart.demo |

OTP during sign-up: any 6 digits (there's a "fill code" button).

## Suggested presentation flow

The presenter panel on the left (desktop) walks through the 10 end-to-end scenarios from section 18.5 of the design document, switching accounts automatically:

1. Register and pick a school
2. Buy Class 10 Maths notes
3. Read them in My Library
4. Add a uniform to the cart (parent)
5. List a used textbook (student seller)
6. Approve it as a moderator (admin)
7. Another family buys it (parent)
8. Seller sees the incoming order
9. Buyer tracks the order
10. Check platform analytics (admin)

Use **Reset demo data** (presenter panel or Account screen) to start fresh before presenting.

## What's included

- **Onboarding & auth** – splash, 3 onboarding slides, login (validation, show/hide password, loading and error states, forgot password), sign-up with parental consent, OTP, role, school and class selection
- **Home** – school context switcher, search, Learn/Buy/Sell entry points, categories, recommended notes, school uniforms, pre-owned items, vendors, recently viewed, how-it-works
- **Learn** – notes catalogue with class/subject/school/price/rating filters and sorting, notes detail with free preview pages and locked pages, purchase flow, My Library and reader with access control
- **Buy** – product catalogue with category, condition, price, school and seller filters; product detail with sizes, quantity, delivery/pickup info, specs, seller card, reviews, report
- **Sell** – 5-step listing flow (category → photos with real upload/preview/reorder → details with validation → handover → preview), draft/submit, PDF notes upload
- **Cart & checkout** – quantity changes, coupons (`SCHOOL10`, `NEWKART`), totals, address book, delivery vs pickup, payment method, order confirmation
- **Orders** – history, tracking timeline, cancel and refund, rating
- **Wishlist, Schools directory, Notifications, Help & support tickets, Profile**
- **Seller dashboard** – stats, listings by status with actions, orders received, sales and earnings after commission
- **Admin console** – KPIs and charts, approval queue (approve/reject with reason), users, orders & refunds, schools, vendor applications, reports, commission and audit log

## Prototype notes

- All data is sample data stored in the browser (localStorage). No backend, no real payments, and nothing leaves the device.
- Payments are simulated and clearly labelled. The live app would hand off to a verified provider (e.g. Razorpay).
- Schools listed are demonstration records, not verified partnerships.

## Tech

React 18 + TypeScript, Vite, Tailwind CSS, React Router, Lucide icons, Recharts, Poppins + Inter (bundled via Fontsource – no external requests).

```
src/
  App.tsx              routes and access guards
  components/          phone shell, UI kit, cards, illustrations
  data/                types and seed data
  store/               app state (cart, orders, listings, moderation…)
  screens/             one file per feature area
  screens/admin/       admin console
```
