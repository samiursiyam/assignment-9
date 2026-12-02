# FixMate — Smart Device & Home Appliance Repair Service Platform

**Purpose:** FixMate is a role-based, on-demand repair booking platform. Customers browse approved repair services, send a repair request, track the job step by step, and pay through Stripe **only after** the technician marks the job completed. Technicians manage their services and jobs; admins moderate listings, users, bookings and revenue.

> Live URL: _add the deployed client URL here_
> Server URL: _add the deployed Express URL here_

## Demo accounts

These accounts are created by the seed script (`npm run seed`).

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@fixmate.com` | `Admin123` |
| Technician | `tech1@fixmate.com` | `Tech123` |
| Customer | `customer1@fixmate.com` | `Customer123` |
| Admin (demo) | `admin@gmail.com` | `123456` |
| Technician (demo) | `rahim@fixmate.com` | `123456` |
| Customer (demo) | `customer@gmail.com` | `123456` |

The sign-in page has one-click **Use** buttons for the three demo accounts. Adjust the `accounts` array inside `../assignmet-server/index.js` before seeding if you want different credentials.

## Key features

- **Public site** — hero search, 6 latest approved services, service browser with server-side search/filter/sort/pagination, service details with a role-restricted repair request form, how-it-works and category pages.
- **Authentication** — BetterAuth with MongoDB adapter, role registration (customer/technician), validated sign-up/sign-in, JWT issued for protected API calls, admin seeded manually.
- **Customer dashboard** — overview stats and charts, my bookings with cancel and pay-after-completion, payment history, profile update with ImgBB photo upload.
- **Technician dashboard** — stats, add service (image upload via ImgBB), full CRUD on own services with re-approval on edit, availability toggle, send/revise a price quote and start/complete accepted jobs.
- **Admin dashboard** — stats, user role management, service approval/rejection, booking request approval/rejection, all bookings and transactions with revenue total.
- **Repair workflow** — customer request → admin approval → technician quote → customer accepts → technician starts → technician completes → customer pays. Completed, rejected and cancelled jobs free the customer to request the same service again.
- **Payments** — Stripe Checkout created server-side from the stored `finalAmount`, success-page verification, idempotent payment record and webhook support.
- **Polish** — sticky responsive navbar with profile dropdown and mobile menu, dark/light theme, toasts, skeletons, empty states, error boundary and a custom 404.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Base UI), BetterAuth, Express.js, MongoDB, JWT, Stripe Checkout, ImgBB, sonner, recharts, lucide-react.

## Local setup

1. Install both apps:

   ```bash
   npm install
   cd "../assignmet-server" && npm install && cd ..
   ```

2. Copy `.env.example` to `.env` in this folder and in `../assignmet-server`, then fill in real values.

   ```bash
   cp .env.example .env
   cp ../assignmet-server/.env.example ../assignmet-server/.env
   ```

   Required variables:

   - `MONGODB_URI` — full MongoDB connection string, or `DB_USER` + `DB_PASSWORD` + `MONGODB_HOST`
   - `MONGODB_DNS_SERVERS` — optional comma-separated resolvers if Atlas SRV lookups fail
   - `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
   - `JWT_SECRET` — keep it identical in both `.env` files and equal to `BETTER_AUTH_SECRET`
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (test mode; leave empty to disable checkout)
   - `IMGBB_API_KEY`
   - `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api`)
   - `CLIENT_URL` (default `http://localhost:3000`)

3. Seed the database (creates users, 12+ services and sample bookings):

   ```bash
   npm run seed
   ```

4. Run the server and client in two terminals:

   ```bash
   npm run dev:server
   npm run dev
   ```

   Open `http://localhost:3000`.

## Project structure

```text
app/                     Next.js App Router pages
  (public)/              Public layout, home, services, about, auth, payment results
  dashboard/             Role-based dashboards with a shared protected shell
  loading.tsx / error.tsx / not-found.tsx
components/              Navbar, footer, cards, forms, dashboard widgets, auto-suggest
lib/                     API client, BetterAuth client, auth provider, utilities
types/                   Shared TypeScript domain types
../assignmet-server/     Express API (auth, JWT middlewares, routes, Stripe, seed)
```

## API overview

All routes are mounted under `/api`. Protected routes use `verifyToken` plus a role middleware (`verifyCustomer`, `verifyTechnician`, `verifyAdmin`) that returns 401 for a missing/invalid token and 403 for the wrong role.

- Public: `GET /services`, `GET /services/:id`
- Auth: `POST /auth/sign-up/email`, `POST /auth/sign-in/email`, `GET /auth/get-session`, `GET /auth/token`
- Customer: `POST /bookings`, `GET /bookings/my`, `PATCH /bookings/:id/cancel`, `PATCH /bookings/:id/quote/accept`, `POST /payments/create-checkout-session`, `GET /payments/my`
- Technician: `POST/PATCH/DELETE /services`, `GET /services/mine`, `PATCH /services/:id/availability`, `GET /bookings/technician`, `PATCH /bookings/:id/quote`, `PATCH /bookings/:id/status`
- Admin: `GET /admin/users`, `PATCH /admin/users/:id/role`, `GET/PATCH /admin/services`, `GET /admin/bookings`, `PATCH /admin/bookings/:id/approval`, `GET /admin/payments`
- Shared: `PATCH /users/profile`, `POST /upload/image`

## Deployment notes

- Add the production client domain to BetterAuth `trustedOrigins` and to the Express CORS `CLIENT_URL`/allowed origins.
- Set all secrets in the server host's environment (never commit `.env`).
- Register `https://<server-domain>/api/payments/webhook` in the Stripe test dashboard and set `STRIPE_WEBHOOK_SECRET`.
- Use test card `4242 4242 4242 4242`, any future expiry and any CVC.
- Build the client with `npm run build` and start with `npm start`; start the API with `npm run start:server`.

## Packages

Runtime: `@base-ui/react`, `@better-auth/mongo-adapter`, `better-auth`, `class-variance-authority`, `cn`, `lucide-react`, `mongodb`, `next`, `next-themes`, `react`, `react-dom`, `recharts`, `shadcn`, `sonner`, `tw-animate-css`.
Server: `express`, `cors`, `dotenv`, `jsonwebtoken`, `multer`, `cookie-parser`, `stripe` (plus BetterAuth/MongoDB).
Dev: `@tailwindcss/postcss`, `tailwindcss`, `typescript`, `eslint`, `prettier`, type packages.
