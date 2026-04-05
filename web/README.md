# Candy Store Web App

Professional candy ordering app with:

- Customer storefront
- Checkout for cash and M-Pesa
- Supabase-backed order storage
- Admin dashboard for recent orders

## Stack

- Next.js 16 (App Router)
- TypeScript
- Supabase

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
cp .env.example .env.local
```

3. Fill env values in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

4. Run SQL schema in your Supabase SQL Editor:

- File: `supabase/schema.sql`

5. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Routes

- `/` storefront
- `/checkout` customer checkout
- `/admin` admin dashboard
- `/api/orders` order submission endpoint

## Build Checks

```bash
npm run lint
npm run build
```

## Free Hosting (Recommended)

1. Push repo to GitHub.
2. Import project in Vercel.
3. Add the same env vars from `.env.local` to Vercel project settings.
4. Deploy.

Supabase free tier + Vercel free tier is enough for MVP launch.
