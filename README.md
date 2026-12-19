# Rice Mill Management Software (PHP 8.2 MVC ERP)

Multi-tenant Pan-India Rice Mill Operations, Inventory, Weighing, CMR & GST Accounting software built in pure **PHP 8.2 MVC** with dual **SQLite / MySQL PDO** database support (zero Node.js build/runtime required).

## Key Workflows
- **Landing & Secret Login Portal (`/login`)**: Split-screen portal matching the Accountant ERP UI with secret credentials protection and show/hide password toggle.
- **Single-Mill License Onboarding (`/onboarding/mill` -> `/onboarding/preview` -> `/onboarding/confirm`)**:
  1. Register Rice Mill details (Enterprise Name, FSSAI 14-digit License, Mill Registration License, Pan-India State/District, GSTIN, PAN, TPH Capacity).
  2. Preview & verify entered details with inline **Edit Details**.
  3. Confirm (`OK — Confirm & Open Home Page`) to permanently bind the login to one licensed Rice Mill (`1 Login = 1 Mill`).
- **Workspace Home (16 Operational Modules across 4 Compact Sections)**:
  - **Procurement & Weighbridge**: Farmers & Suppliers, Customers & Milling Parties, Digital Weighbridge + Printable Slips, Paddy Procurement
  - **Processing & Milling**: Quality Lab & Grading, Hydrothermal Parboiling & Drying, Milling & Emery Whitening (auto Bran/Husk accrual), AI Optical Color Sorting
  - **Inventory, CMR & Sales**: Finished Goods & Godowns, By-Product Recovery & Stock Dispatches, Custom Milling (CMR 67%), Sales & Dispatch Challan (CGST+SGST / IGST Tax Invoice + Gate Pass)
  - **Accounts, Plant & Compliance**: Bardana Gunny Bags Ledger, Financial Ledger & Accounts, Mill Machinery Maintenance (`DUE_SOON` alerts), System & Multi-Tenant Settings

## Quick Start (Local Development)
```bash
php database/migrate.php
php database/seed.php
php -S 127.0.0.1:8080 -t public
```

## Verification Suite
```bash
php tests/verify_all.php
```

## Hostinger / Apache Deployment
1. Upload the project directory (`app/`, `config/`, `database/`, `public/`, `routes/`, `storage/`, `.htaccess`, `index.php`, `.env.example`).
2. Copy `.env.example` to `.env` and choose `DB_CONNECTION=sqlite` (zero-config) or configure `DB_CONNECTION=mysql` with your Hostinger MySQL database credentials.
3. Ensure `storage/database/` and `storage/logs/` are writable (`chmod 775`).
