# Omar's Dealership (Ready-to-run)

Full-stack dealer management app:
- Login (local sessions)
- Vehicles inventory CRUD
- Customers CRUD
- Expenses tracking
- Deals (draft/completed) + profit calculation
- Reports (expenses by category, total profit)

## Requirements
- Node.js LTS (recommended 20+)
- npm (comes with Node)

## Quick start
1) Copy env:
   - duplicate `.env.example` to `.env`
2) Install:
   - `npm install`
3) Create DB + seed admin:
   - `npm run db:migrate`
   - `npm run db:seed`
4) Run:
   - `npm run dev`
5) Open:
   - http://localhost:3000
   - Login: admin@omarsdealership.local / Admin123!

## Notes
- Database is SQLite stored at `prisma/dev.db`
- To reset everything:
  - `npm run db:reset`
  - `npm run db:seed`


## New in v2
- Import Vehicles CSV (Copart / IAAI / Manheim) at /app/import
- Bill of Sale PDF download from deal page
- Detailed profit per vehicle + quarterly + yearly reports

## Deploy online (recommended)
- Use Vercel for Next.js hosting
- Use Supabase Postgres for database (update DATABASE_URL)


## Export/Print Reports (v3)
- Reports page has buttons to Export CSV (per-vehicle / quarterly / yearly)
- Print pages:
  - /app/reports/print?section=perVehicle
  - /app/reports/print?section=quarterly
  - /app/reports/print?section=yearly
