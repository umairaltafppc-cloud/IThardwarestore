# TechSource IT Hardware Store

A modern, scalable ecommerce platform for IT hardware — laptops, desktops, servers, networking, printers, monitors, and enterprise equipment. Built with Next.js, PostgreSQL, Prisma, Redis, and Stripe.

## Features

- **Public Storefront** — Home, category pages, product listings, product detail, cart, checkout, quote requests, contact, about, and 8 policy pages
- **Admin Dashboard** — Products, categories, brands, orders, quotes, customers, pricing rules, inventory, distributor sync, Google Merchant feed, compliance checker, settings
- **Distributor Integration** — Adapter-based architecture supporting Ingram Micro, TD SYNNEX, Ma Labs, D&H, plus mock sync for development
- **Google Merchant Center** — XML/CSV/JSON feed generation with validation and compliance checking
- **B2B Features** — Quote requests, bulk pricing rules, business account placeholders
- **SEO** — Dynamic meta tags, JSON-LD structured data, sitemap, robots.txt
- **Security** — JWT auth, password hashing, encrypted distributor credentials, security headers, input validation

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM |
| Cache | Redis (optional) |
| Payments | Stripe |
| Auth | JWT sessions with bcrypt |

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis (optional, for caching)

### 1. Clone and Install

```bash
git clone <repo-url>
cd it-hardware-store
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/it_hardware_store"
REDIS_URL="redis://localhost:6379"
NEXTAUTH_SECRET="your-secret-here"
JWT_SECRET="your-jwt-secret"
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Database Setup

```bash
npm run db:push      # Create tables
npm run db:seed      # Seed categories, products, admin user, policies
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Admin login:** [http://localhost:3000/login](http://localhost:3000/login)
- Email: `admin@techsource.example.com`
- Password: `ChangeMe123!`

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── admin/              # Admin dashboard modules
│   ├── api/                # API routes
│   ├── categories/         # Category listing pages
│   ├── products/           # Product detail pages
│   ├── policies/           # Policy pages
│   └── ...
├── components/             # React components
│   ├── layout/             # Header, footer
│   ├── product/            # Product cards
│   └── ui/                 # UI primitives
└── lib/
    ├── distributors/       # Distributor adapter system
    │   ├── adapters/       # Ingram, TD SYNNEX, Ma Labs, D&H, Mock
    │   ├── importers/      # CSV, FTP importers
    │   ├── registry.ts     # Adapter factory
    │   └── sync.ts         # Product sync engine
    ├── google-merchant/    # Feed generator & compliance
    ├── inventory/          # Stock rules engine
    ├── pricing/            # Markup & margin rules
    ├── seo/                # Structured data
    └── policies/           # Policy page content
prisma/
├── schema.prisma           # Database schema (30+ models)
└── seed.ts                 # Seed data
```

## Distributor Sync

The adapter-based architecture allows adding new distributors without rewriting core logic:

```typescript
interface DistributorAdapter {
  name: string
  authenticate(): Promise<void>
  fetchProducts(): Promise<DistributorProduct[]>
  fetchInventory(): Promise<DistributorInventory[]>
  fetchPricing(): Promise<DistributorPricing[]>
}
```

**Run mock sync from admin:** Distributor Sync → "Run Mock Sync"

Or via API:
```bash
curl -X POST http://localhost:3000/api/admin/distributors/sync \
  -H "Cookie: session=<admin-token>" \
  -d "distributorSlug=mock"
```

## Google Merchant Feed

Feed URLs for Merchant Center scheduled fetch:

| Format | URL |
|--------|-----|
| XML | `/api/feeds/google-merchant?format=xml` |
| CSV | `/api/feeds/google-merchant?format=csv` |
| JSON | `/api/feeds/google-merchant?format=json` |

Generate and validate from admin: **Google Merchant → Generate & Validate Feed**

## Deployment

### Vercel

1. Push to GitHub and import in Vercel
2. Set environment variables from `.env.example`
3. Add PostgreSQL (Vercel Postgres or Neon)
4. Add Redis (Upstash)
5. Build command: `npm run build`
6. Run migrations: `npx prisma db push` then `npm run db:seed`

### AWS / Docker

- Deploy Next.js with `npm run build && npm start`
- Use RDS for PostgreSQL, ElastiCache for Redis
- Set `NEXT_PUBLIC_APP_URL` to production domain
- Configure Stripe webhooks to `/api/webhooks/stripe`

### Production Checklist

- [ ] Change admin password
- [ ] Set strong `NEXTAUTH_SECRET` and `JWT_SECRET`
- [ ] Set `CREDENTIAL_ENCRYPTION_KEY` (32-byte hex)
- [ ] Configure Stripe live keys
- [ ] Update business address and contact info in admin settings
- [ ] Run compliance check before enabling Google Merchant feed
- [ ] Configure distributor API credentials
- [ ] Set up SSL/TLS (automatic on Vercel)

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/auth/login` | POST | Admin login |
| `/api/cart` | POST | Add to cart |
| `/api/checkout` | POST | Create Stripe session |
| `/api/quotes` | POST | Submit quote request |
| `/api/feeds/google-merchant` | GET | Product feed |
| `/api/admin/distributors/sync` | POST | Trigger distributor sync |
| `/api/admin/compliance/check` | POST | Run compliance check |
| `/api/admin/feeds/generate` | POST | Generate & validate feed |

## License

Proprietary — All rights reserved.
