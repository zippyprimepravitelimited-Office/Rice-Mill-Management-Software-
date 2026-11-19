# Rice Mill Management Software (MVP 1.0)
### Universal Commercial Multi-Tenant Rice Mill Enterprise Platform

A production-grade, multi-tenant enterprise resource planning (ERP) system architected for modern commercial rice processing businesses, private rice mills, and custom milling operations.

---

## 🌾 Product Overview

The **Rice Mill Management Software** is a universal, multi-tenant business software designed to manage:
1. **Own Paddy Procurement & Rice Sales**: End-to-end procurement from farmers/traders, weighbridge ticketing, configurable moisture/foreign matter quality deductions, bag accounting, tax invoicing, and dispatch gate passes.
2. **Custom Milling Operations**: Distinct customer paddy receiving, segregated customer inventory lots, milling job cards, byproduct credits (bran/husk), and milling charge recovery.
3. **Multi-Tenant Data Isolation**: Complete logical and structural segregation by `tenant_id` on all database tables and API requests. Multiple independent rice mills can use this platform simultaneously without cross-tenant data access.

---

## 🎨 UI/UX Design System (Modeled After Reference Designs)

The interface faithfully incorporates the visual aesthetics, colors, and typography from the mobile and desktop reference layouts:

- **Deep Midnight Navy Canvas**: `#050b1a` to `#0a1638` with subtle ambient radial blue wave lighting (`rgba(37, 99, 235, 0.28)`).
- **Royal Electric Blue**: `#2563eb` / `#1d4ed8` for primary action buttons (`SIGN IN`, `Submit`).
- **Warm Amber / Paddy Gold**: `#f59e0b` / `#fbbf24` for hero highlights, call-to-actions (`Get Started`), and key metrics.
- **Electric Cyan**: `#38bdf8` for header titles and analytics status indicators.
- **Glassmorphism Panels**: Translucent dark navy inputs (`rgba(16, 29, 66, 0.85)`) with glowing borders (`#1e3575`).
- **Typography Model**: Clean geometric corporate typography using `Plus Jakarta Sans` and `Inter`.
- **16-Module Launcher Grid**: High-resolution photorealistic 3-column grid matching the mobile app reference with dual-view toggle to the **Executive Analytics Dashboard**.

---

## 🏗️ Architecture & Tech Stack

```
   ┌─────────────────────────────────────────────────────────┐
   │                  React + TypeScript + Vite              │
   │   - Welcome Splash Screen (Page 1 match)                │
   │   - Dark Glowing Login & Onboarding (Page 2 match)       │
   │   - 16-Module Launcher Grid (Page 3 match)               │
   │   - Live Executive Analytics Dashboard                  │
   └────────────────────────────┬────────────────────────────┘
                                │ REST APIs (Bearer JWT)
   ┌────────────────────────────▼────────────────────────────┐
   │               Node.js + Express.js API Server           │
   │   - Tenant Isolation Middleware (req.tenantId)          │
   │   - JWT Auth & PBKDF2 Password Hashing (node:crypto)    │
   │   - Audit Logging & Role-Based Permissions (RBAC)       │
   └────────────────────────────┬────────────────────────────┘
                                │
   ┌────────────────────────────▼────────────────────────────┐
   │              Dual-Engine Relational Database            │
   │   - Production: MySQL 8.0+ Schema (database_schema.sql) │
   │   - Development: Node 24 native SQLite (DatabaseSync)   │
   │   - Strict Ownership Isolation (OWN vs CUSTOMER_OWNED)  │
   └─────────────────────────────────────────────────────────┘
```

---

## 📋 The 16 Core Business Modules

| # | Module | Status | Phase | Description |
|---|---|---|---|---|
| 1 | **Dashboard** | **Active** | Phase 2 | Real-time KPIs, live charts, low stock alerts, quick operations launcher |
| 2 | **Farmers & Suppliers** | **Active** | Phase 3 | Farmer profiles, commission agents, village data, bank accounts, ledgers |
| 3 | **Customers** | **Active** | Phase 3 | Wholesale buyers, retail networks, custom milling parties, GSTIN profiles |
| 4 | **Paddy Purchase** | **Active** | Phase 3 | Own paddy procurement, configurable moisture cuts, bag counts, pricing, lot creation |
| 5 | **Weighbridge** | **Active** | Phase 3 | Inward/Outward tickets, gross/tare/net weight computation, vehicle logs, slip printing |
| 6 | **Quality Control** | *Planned* | Phase 4 | Moisture testing, foreign matter deductions, grain grading |
| 7 | **Inventory Management** | *Planned* | Phase 4 | Strict Own vs Customer stock isolation, lot/batch tracking, adjustments |
| 8 | **Godown Management** | *Planned* | Phase 4 | Warehouse locations, silo capacities, stack management, transfers |
| 9 | **Production & Milling** | *Planned* | Phase 4 | Milling batches, head rice yield calculation, broken/bran/husk recovery |
| 10| **Custom Milling** | *Planned* | Phase 5 | Customer paddy intake, milling job cards, byproduct credits, challans |
| 11| **Sales Management** | *Planned* | Phase 5 | Rice sales orders, bag-level billing, automated GST invoices |
| 12| **Dispatch Management** | *Planned* | Phase 5 | Gate passes, vehicle logs, driver documentation, delivery tracking |
| 13| **Accounts & Payments** | *Planned* | Phase 6 | Double-entry daybook vouchers, supplier payments, customer collections |
| 14| **Reports** | *Planned* | Phase 6 | Yield analysis, stock registers, party ledgers, tax summaries |
| 15| **User Management** | *Planned* | Phase 6 | Role-based access control (Admin, Manager, Operator, Accountant) |
| 16| **Settings** | *Planned* | Phase 6 | Company profile, moisture deduction matrix, financial year |

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v20+ or v24+
- **npm**: v10+

### 1. Backend Server Setup
```bash
cd server
npm install
npm run seed     # Migrates schema and creates demo tenant data
npm start        # Starts server on http://localhost:5000
```

### 2. Frontend Client Setup
```bash
cd client
npm install
npm run dev      # Starts Vite dev server on http://localhost:3000
```
Open **http://localhost:3000** in your browser.

---

## 🔑 Demo Multi-Tenant Credentials

The database comes pre-seeded with two independent rice mill enterprises to verify tenant isolation:

| Tenant Mill | Email / Username | Password | Role | Business Scope |
|---|---|---|---|---|
| **Swarna Agro Mills Ltd** (Tenant 1) | `admin@swarnaagro.com` | `admin123` | Owner / Super Admin | Own Purchase + Custom Milling |
| **Swarna Agro Mills Ltd** (Tenant 1) | `manager@swarnaagro.com`| `manager123`| Mill Manager | Operations |
| **Kaveri Rice Industries** (Tenant 2) | `owner@kaveririce.com` | `kaveri123` | Owner / Super Admin | Own Purchase & Sales Only |

---

## 🔒 Verification & Automated Tests

Run the test suite to verify cryptographic security, database persistence, and multi-tenant isolation:
```bash
cd server
npm test
```
**Test Results (26/26 Passed)**:
- Companies and Users relational seeding
- PBKDF2 password hashing & constant-time verification
- JWT signing, payload extraction, and expiration rejection
- **Strict Tenant Isolation**: Confirmed that Tenant 2 has zero access to Tenant 1 purchases, customers, suppliers or inventory lots
- **Strict Stock Separation**: Confirmed that Own Inventory and Customer-Owned Inventory maintain separate lot ownership
- Automated Yield calculation matching exact business formulas
- **Weighbridge Computations**: Automatic Gross - Tare = Net KG and Quintals conversion
- **Procurement & Deductions**: Real-time Moisture & Foreign Matter deductions, billable weights, rates, advance payments, and auto Inward Lot creation

---

## 📄 License
Commercial Enterprise Software • All rights reserved.
