# NexusERP — ERP + CRM Operations Portal

A premium, production-quality ERP + CRM Operations Portal for a wholesale/distribution company. Built with React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, and a localStorage-backed service layer (drop-in replaceable with the included REST API spec / Prisma schema).

## Features

- **Authentication** — JWT-style session, "Remember Me", demo credentials, dark mode toggle, animated login
- **Role-Based Access Control** — Admin, Sales, Warehouse, Accounts (each sees only permitted modules)
- **Dashboard** — KPI cards, monthly sales (area), inventory overview (pie), customer growth (line), recent activities, low-stock alerts, recent customers
- **Customers** — CRUD, search, filters (type/status), pagination, customer profile with timeline + follow-up history
- **Products** — CRUD, search, category filter, inventory summary, low-stock indicators
- **Inventory** — warehouse breakdown, stock value, low/out-of-stock status
- **Stock Movement** — IN/OUT movements with reasons, auto stock adjustment, validation against negative stock
- **Sales Challans** — auto-generated challan number, multi-product, editable qty, tax/discount, auto totals, draft/confirm/cancel, stock decreases only on confirm, product snapshot
- **Invoices** — generate from confirmed challans, print/PDF (beautiful invoice template), mark paid
- **CRM Follow Ups** — schedule, log outcome, upcoming list
- **Reports** — Sales, Customer, Inventory, Revenue, Stock — export to CSV and PDF
- **Settings** — company profile, theme, data reset
- **Users & Roles** — manage users, view role permissions matrix
- **UX** — collapsible sidebar, command palette (⌘K), notifications, profile menu, toast notifications, empty states, 404 page, loading skeletons, animations

## Tech Stack

| Layer | Technology |
|------|-----------|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Animation | Framer Motion |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Routing | React Router |
| State | Custom hooks + service layer |
| Persistence | localStorage (browser) — designed to swap to REST API |

## Getting Started

```bash
npm install
npm run dev      # start dev server
npm run build    # production build
npm run typecheck # type check
```

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@erp.com | admin123 |
| Sales | sales@erp.com | sales123 |
| Warehouse | warehouse@erp.com | warehouse123 |
| Accounts | accounts@erp.com | accounts123 |

Click any demo credential card on the login page to auto-fill.

## Role Permissions

| Module | Admin | Sales | Warehouse | Accounts |
|--------|:-----:|:-----:|:--------:|:--------:|
| Dashboard | ✓ | ✓ | ✓ | ✓ |
| Customers | ✓ | ✓ | | |
| Products | ✓ | ✓ | ✓ | |
| Inventory | ✓ | | ✓ | |
| Stock Movement | ✓ | | ✓ | |
| Sales Challans | ✓ | ✓ | | |
| Invoices | ✓ | | | ✓ |
| CRM Follow Ups | ✓ | ✓ | | |
| Reports | ✓ | ✓ | ✓ | ✓ |
| Settings | ✓ | | | |
| Users | ✓ | | | |

## Project Structure

```
src/
├── components/
│   ├── layout/        # AppShell, Sidebar, Topbar
│   ├── shared/        # PageHeader, StatCard, EmptyState, etc.
│   ├── challan/       # Challan detail modal
│   ├── ui/            # shadcn/ui primitives
│   └── ProtectedRoute.tsx
├── lib/
│   ├── auth.tsx       # Auth context (JWT-style session)
│   ├── db.ts          # Service layer (CRUD, business rules)
│   ├── format.ts      # Formatting + export utilities
│   ├── permissions.ts # RBAC matrix
│   ├── seed.ts        # Seed data
│   ├── theme.tsx      # Theme provider
│   ├── types.ts       # Domain models
│   └── utils.ts
├── pages/             # All route pages
├── App.tsx            # Router + providers
└── main.tsx
```

## Business Rules

- **Challan confirmation** decrements stock only when status moves `draft → confirmed`.
- Stock can never go negative — confirmation validates available stock per line item.
- Product snapshot (price at time of challan) is stored on each challan item.
- Stock movements are auto-logged on challan confirmation.

## API Reference (REST)

The included service layer (`src/lib/db.ts`) mirrors this REST API. To wire a real backend, replace `db.*` calls with axios requests.

### Auth
- `POST /auth/login` — `{ email, password }` → `{ token, user }`
- `POST /auth/register` — `{ name, email, password, role }`

### Customers
- `GET /api/customers?page=1&q=&type=&status=`
- `POST /api/customers`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`

### Products
- `GET /api/products?page=1&q=&category=`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

### Inventory / Movements
- `GET /api/movements`
- `POST /api/movements` — `{ productId, type, quantity, reason }`

### Sales Challans
- `GET /api/challans?status=`
- `POST /api/challans` — create draft/confirmed
- `PUT /api/challans/:id` — update draft
- `POST /api/challans/:id/confirm` — confirm (decrements stock)
- `POST /api/challans/:id/cancel`
- `DELETE /api/challans/:id`

### Invoices
- `GET /api/invoices?paid=`
- `POST /api/invoices` — generate from challan
- `POST /api/invoices/:id/pay`

### Reports
- `GET /api/reports/sales`
- `GET /api/reports/customers`
- `GET /api/reports/inventory`
- `GET /api/reports/revenue`
- `GET /api/reports/stock`

All list endpoints support pagination (`page`, `perPage`), search (`q`), and filtering.

## Database Schema (Prisma)

```prisma
model User {
  id       String @id @default(cuid())
  name     String
  email    String @unique
  password String
  role     Role
  active   Boolean @default(true)
  createdAt DateTime @default(now())
}

enum Role { admin sales warehouse accounts }

model Customer {
  id           String @id @default(cuid())
  name         String
  businessName String
  phone        String
  email        String
  gstNumber    String?
  type         CustomerType
  address      String?
  city         String?
  status       CustomerStatus
  followUpDate DateTime?
  notes        String?
  createdAt    DateTime @default(now())
  followUps    FollowUp[]
  challans     SalesChallan[]
}

enum CustomerType { retail wholesale distributor }
enum CustomerStatus { lead active inactive }

model Product {
  id          String @id @default(cuid())
  name        String
  sku         String @unique
  category    String
  price       Float
  stock       Int
  minStock    Int
  warehouse   String
  barcode     String?
  description String?
  image       String?
  createdAt   DateTime @default(now())
  movements   StockMovement[]
}

model StockMovement {
  id         String @id @default(cuid())
  productId  String
  product    Product @relation(fields: [productId], references: [id])
  type       MovementType
  quantity   Int
  reason     String
  createdAt  DateTime @default(now())
  createdBy  String
}

enum MovementType { in out }

model SalesChallan {
  id          String @id @default(cuid())
  number      String @unique
  customerId  String
  customer    Customer @relation(fields: [customerId], references: [id])
  items       SalesItem[]
  subtotal    Float
  taxRate     Float
  taxAmount   Float
  discount    Float
  grandTotal  Float
  status      ChallanStatus
  notes       String?
  createdAt   DateTime @default(now())
  confirmedAt DateTime?
  createdBy   String
  invoice     Invoice?
}

enum ChallanStatus { draft confirmed cancelled }

model SalesItem {
  id             String @id @default(cuid())
  challanId      String
  challan        SalesChallan @relation(fields: [challanId], references: [id])
  productId      String
  productName    String
  sku            String
  price          Float
  quantity       Int
  snapshotPrice  Float
}

model Invoice {
  id          String @id @default(cuid())
  number      String @unique
  challanId   String @unique
  challan     SalesChallan @relation(fields: [challanId], references: [id])
  customerId  String
  customerName String
  subtotal    Float
  taxAmount   Float
  discount    Float
  grandTotal  Float
  paid        Boolean @default(false)
  createdAt   DateTime @default(now())
}

model FollowUp {
  id          String @id @default(cuid())
  customerId  String
  customer    Customer @relation(fields: [customerId], references: [id])
  date        DateTime
  note        String
  outcome     String?
  createdAt   DateTime @default(now())
  createdBy   String
}

model Settings {
  id            String @id @default(cuid())
  companyName   String
  companyEmail  String
  companyPhone  String
  companyAddress String
  gstNumber     String?
  currency      String @default("₹")
  taxRate       Float @default(18)
}
```

## Docker

```dockerfile
# Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```yaml
# docker-compose.yml
services:
  erp:
    build: .
    ports:
      - "8080:80"
    environment:
      - NODE_ENV=production
```

```bash
docker compose up --build
# → http://localhost:8080
```

## Postman Collection

See `postman_collection.json` in the project root for all API endpoints with sample request bodies.

## License

MIT — built as a portfolio-worthy Full Stack demonstration.
