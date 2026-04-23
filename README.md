# 💊 Pharmacy Management System

> A fully integrated, browser-based pharmacy operations platform — no server, no database, no installation required.

![Version](https://img.shields.io/badge/version-1.0.0-1a6b3c?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-27ae60?style=flat-square)
![Tech](https://img.shields.io/badge/stack-HTML%20%2F%20CSS%20%2F%20Vanilla%20JS-f39c12?style=flat-square)
![Status](https://img.shields.io/badge/status-stable-2ecc71?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Getting Started](#-getting-started)
- [User Roles](#-user-roles)
- [Project Structure](#-project-structure)
- [Module Architecture](#-module-architecture)
- [Data Models](#-data-models)
- [Screenshots](#-screenshots)
- [Technology Stack](#-technology-stack)
- [SRS Compliance](#-srs-compliance)
- [Limitations](#-limitations)
- [Future Enhancements](#-future-enhancements)
- [Author](#-author)

---

## 🌐 Overview

The **Pharmacy Management System (PMS)** is a complete, self-contained web application that automates the daily operations of a retail pharmacy. Built entirely with HTML5, CSS3, and Vanilla JavaScript, it runs directly in any modern browser — just open `index.html` and go.

All data is persisted using the browser's `localStorage` API. The system ships with **15 seeded medicines** across 15 categories and **30 days of historical sales data**, so the dashboard and reports are meaningful from the first launch.

---

## ✨ Features

### 👨‍⚕️ Pharmacist Portal
| Feature | Description |
|---|---|
| **Dashboard** | Today's sales count, revenue, GST collected, and live alert summary |
| **Inventory Management** | Full CRUD for medicines — add, edit, delete, update stock |
| **Billing / POS** | Cart-based point-of-sale with GST, discounts, and receipt generation |
| **Reports** | Date-range sales analytics with daily breakdown, top medicines, payment method split |
| **Alerts** | Expired, expiring-soon (30 days), low-stock, and out-of-stock monitoring |
| **User Management** | Create and delete pharmacist accounts, change passwords |

### 🧑‍💼 Customer Portal
| Feature | Description |
|---|---|
| **Prescription Entry** | Select medicines and quantities from a live, verified inventory list |
| **Stock Verification** | Real-time check of availability, expiry, and requested quantity per line item |
| **Bill Calculation** | Subtotal + GST breakdown shown before payment |
| **Payment** | Choose Cash, Card, or UPI — receipt generated on confirmation |

---

## 🚀 Getting Started

### Prerequisites
- Any modern browser: **Chrome 80+**, Firefox 75+, Edge 80+, Safari 13+
- No Node.js, no Python, no server — nothing to install

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/your-username/pharmacy-management-system.git

# 2. Open the project folder
cd pharmacy-management-system

# 3. Open index.html in your browser
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

That's it. The system initializes with seed data on first launch.

### Demo Credentials

| Role | Username | Password |
|---|---|---|
| Pharmacist (Admin) | `admin` | `admin123` |
| Pharmacist (Staff) | `priya` | `priya123` |
| Customer | *(enter any name + phone)* | *(no password)* |

> **Note:** To reset all data, open the browser console and run `localStorage.clear()`, then refresh.

---

## 👥 User Roles

### Pharmacist
Logs in with a registered username and password. Has full access to all system modules via the sidebar navigation. The pharmacist role is the primary operator of the system.

### Customer
Accesses the system through the **Customer tab** on the login screen. Provides only their name and phone number — no registration or password required. The customer's view is limited to prescription entry and payment, with no access to inventory or financial data.

---

## 📁 Project Structure

```
pharmacy-management-system/
│
├── index.html          # Entry point — loads all scripts, mounts #app
├── style.css           # All styles: layout, components, utilities, responsive
│
├── db.js               # Data layer — localStorage adapter, seed data, hashing
├── auth.js             # Authentication — login, session, user CRUD
├── inventory.js        # Inventory — medicine CRUD, stock, expiry helpers, search
├── billing.js          # POS — sale creation, GST calc, stock deduction, receipts
├── reports.js          # Reports — date-range analytics, top medicines, valuation
├── customer.js         # Customer — prescription verify, bill calc, pay flow
└── app.js              # App controller — router, DOM rendering, all UI views
```

---

## 🏗️ Module Architecture

The system uses the **IIFE (Immediately Invoked Function Expression)** module pattern. Each module exposes only its public API and hides internal state.

```
┌─────────────────────────────────────────────────────┐
│                     app.js (UI)                     │
│         Router · DOM Renderer · Event Handlers      │
└────────┬────────┬────────┬────────┬────────┬────────┘
         │        │        │        │        │
    auth.js  inventory  billing  reports  customer
         │        │        │        │        │
         └────────┴────────┴────────┴────────┘
                          │
                        db.js
                  (localStorage adapter)
```

**Load order** (defined in `index.html`):
```
db.js → auth.js → inventory.js → billing.js → reports.js → customer.js → app.js
```

---

## 🗃️ Data Models

### Medicine
```js
{
  id:            Number,   // Auto-incremented
  name:          String,   // e.g. "Amoxicillin 500mg"
  category:      String,   // e.g. "Antibiotics"
  batch:         String,   // e.g. "AMX001"
  expiry:        String,   // "YYYY-MM-DD"
  mrp:           Number,   // Maximum Retail Price per unit (₹)
  purchasePrice: Number,   // Purchase cost per unit (₹)
  stock:         Number,   // Current units available
  minStock:      Number,   // Low-stock alert threshold
  gst:           Number,   // GST rate: 0 | 5 | 12 | 18
  rack:          String,   // Physical location e.g. "A1"
}
```

### Sale
```js
{
  id:            Number,   // Invoice number (auto-incremented)
  date:          String,   // "YYYY-MM-DD"
  datetime:      String,   // Full ISO timestamp
  items:         Array,    // Line items with qty, price, gst, lineTotal
  subtotal:      Number,   // Sum of qty × unitPrice
  totalGst:      Number,   // Sum of line-item GST amounts
  discount:      Number,   // Discount % applied (0 | 5 | 10)
  discountAmt:   Number,   // Monetary discount value
  total:         Number,   // subtotal + totalGst − discountAmt
  paymentMethod: String,   // "Cash" | "Card" | "UPI"
  customerName:  String,
  billedBy:      String,   // Logged-in pharmacist's name
  status:        String,   // "paid"
}
```

### User
```js
{
  id:       Number,
  username: String,   // Unique login username
  password: String,   // FNV-1a hashed (never stored in plain text)
  role:     String,   // Always "pharmacist"
  name:     String,   // Display name
  email:    String,
}
```

---

## 📸 Screenshots

### Login — Dual Role Selection
The login page presents two tabs: **Pharmacist** (username + password) and **Customer** (name + phone only).

### Dashboard
Live stats grid showing today's sales, revenue, GST collected, and alert counts. Recent transactions and alert summary panels below.

### Inventory Management
Full searchable, filterable medicine table. Color-coded rows for expired medicines (red). Inline CRUD actions per row.

### Billing / POS
Two-column layout: medicine search on the left, cart + checkout on the right. Bill summary updates live as items are added. Printable receipt on sale completion.

### Reports — Date Range Analytics
Date picker triggers filtered report with total bills, revenue, GST, discount totals, daily breakdown table, payment method progress bars, and top medicines by revenue.

### Customer Prescription Portal
Prescription builder with dynamic rows. Each line verified against live stock. Available/unavailable status shown per medicine. Bill presented with GST breakdown before payment.

---

## 🛠️ Technology Stack

| Category | Choice | Reason |
|---|---|---|
| Language | HTML5 / CSS3 / ES6+ JavaScript | Zero dependencies, universal browser support |
| Module Pattern | IIFE | No build step, clear encapsulation |
| Persistence | `window.localStorage` | No server required, instant persistence |
| Styling | Pure CSS + Custom Properties | Theming via variables, zero framework overhead |
| Rendering | Vanilla DOM (`innerHTML`) | Fast, simple, no virtual DOM overhead |
| Printing | `window.print()` | Native browser print, no library needed |
| Password Hashing | FNV-1a (demo) | Client-side demo; replace with Web Crypto API for production |
| Dependencies | **None** | Zero npm packages, zero CDN links |

---

## ✅ SRS Compliance

All in-scope requirements from the original Software Requirements Specification are implemented:

| Req ID | Requirement | Status |
|---|---|---|
| REQ-1 | Add medicines with Name, Category, Batch, Expiry, MRP, Purchase Price, Rack | ✅ Implemented |
| REQ-2 | Update stock quantities on new purchase | ✅ Implemented |
| REQ-3 | Prevent deletion if sales history exists | ✅ Implemented |
| REQ-4 | Auto-calculate total: Quantity × Unit Price | ✅ Implemented |
| REQ-5 | Apply GST (0%, 5%, 12%, 18%) to final bill | ✅ Implemented |
| REQ-6 | Prevent billing of expired medicines | ✅ Implemented |
| REQ-7 | Highlight low-stock items below minimum threshold | ✅ Implemented |
| REQ-8 | Report medicines expiring within 30 days | ✅ Implemented |
| SEC-1 | Role-based access: Pharmacist vs Customer | ✅ Implemented |
| SEC-2 | Password hashing — not stored in plain text | ✅ Implemented |
| HW-1 | Barcode scanner interface | ⛔ Excluded (per scope) |
| HW-2 | Thermal printer hardware | ⛔ Excluded (per scope) |

---

## ⚠️ Limitations

- **Storage cap** — `localStorage` is limited to ~5–10 MB per browser origin. High-volume pharmacies accumulating years of data should migrate to a backend database.
- **Password security** — FNV-1a hashing is not cryptographically secure. Production use requires the Web Crypto API (SHA-256 with salt) or server-side authentication.
- **No multi-tab sync** — Data changes in one browser tab are not reflected in another tab without a page reload.
- **Single pharmacy** — No concept of branches, multiple warehouses, or inter-store transfers.
- **No offline PWA** — Works offline naturally (no network calls), but is not installable as a Progressive Web App.

---

## 🔮 Future Enhancements

- [ ] **Backend integration** — Replace `localStorage` with a REST API + PostgreSQL for multi-device access and real backups
- [ ] **Supplier management** — Purchase orders, supplier contacts, and restock workflows
- [ ] **Export to PDF / Excel** — One-click report export for regulatory compliance
- [ ] **Drug interaction warnings** — Alert pharmacists when a prescription contains potentially interacting medicines
- [ ] **SMS / Email receipts** — Send digital receipts to customers via notification API
- [ ] **Audit trail** — Log every inventory and billing action with timestamps and user attribution
- [ ] **PWA support** — Service worker + manifest for installable offline-first experience
- [ ] **Return / refund flow** — Handle medicine returns with stock reversal (excluding Cold Storage items per business rules)

---

## 👤 Author

**Jacob J M**
- Project: Pharmacy Management System v1.0
- Date: April 2026
- Based on SRS v1.0 (December 2025)

---

## 📄 License

This project is licensed under the MIT License.

```
MIT License — Copyright (c) 2026 Jacob J M

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software to use, copy, modify, merge, publish, distribute, and/or
sell copies of the software, subject to the above copyright notice appearing
in all copies or substantial portions of the software.
```

---

<div align="center">
  <sub>Built with 💊 and Vanilla JavaScript — no frameworks were harmed in the making of this system.</sub>
</div>
