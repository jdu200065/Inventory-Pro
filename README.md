# Inventory Pro

A modern, responsive inventory management web platform for small businesses. Built with vanilla HTML, CSS, and JavaScript—no frameworks required.

![Inventory Manager](https://img.shields.io/badge/version-1.0.0-blue) ![License](https://img.shields.io/badge/license-MIT-green)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Login](#login)
- [Usage Guide](#usage-guide)
- [Data & Persistence](#data--persistence)
- [Browser Support](#browser-support)

---

## Features

### Authentication
- **Login page** — Username and password authentication
- **Logout** — Sign out and return to login screen
- **Session persistence** — Stay logged in across page refreshes (stored in `localStorage`)

### Dashboard
- **Summary cards** — Total products, in-stock count, low-stock count, total inventory value
- **Categories list** — All categories with product counts
- **Items by stock status** — In Stock, Low Stock, and Out of Stock with item lists
- **Recent activity** — Sample activity feed
- **Quick actions** — Add Product, Export Data, Sync Inventory

### Products
- **Product table** — Name, SKU, category, stock, price, status
- **Add / Edit products** — Modal form with validation
- **Delete products** — With confirmation
- **Export (Stock Out)** — Reduce stock via modal; quantity validation, no negative stock
- **Search** — Filter products by name/SKU
- **Filters** — By category and stock status (In Stock, Low Stock, Out of Stock)
- **Stock status badges** — In Stock (green), Low Stock (orange), Out of Stock (red)

### Categories
- **Category grid** — Color-coded cards with product count
- **Add / Edit categories** — Name and color
- **Delete categories** — Blocked if products still use the category

### Settings
- **Username** — Text input
- **Email** — Email input with validation
- **Language** — Dropdown (English, Spanish, French, German, Russian)
- **Dark theme** — Toggle switch
- **Email notifications** — Toggle switch
- **Save** — Shows “Settings updated” (no persistence)

### Data Export
- **Export Data** — Download inventory as CSV (opens in Excel)
- **Sync Inventory** — Reloads the page

---

## Tech Stack

| Layer    | Technology                    |
| -------- | ----------------------------- |
| Markup   | HTML5                         |
| Styling  | CSS3 (custom properties, flexbox, grid) |
| Script   | Vanilla JavaScript (ES6+)     |
| Icons    | Font Awesome 6.4.0 (CDN)      |
| Storage  | Browser `localStorage`         |

No build step, no Node.js, no package manager required.

---

## Project Structure

```
Sklad1/
├── index.html    # Single-page app: layout, pages, modals, login
├── styles.css    # Global styles, components, responsive rules
├── script.js     # State, auth, CRUD, export, UI logic
└── README.md     # This file
```

### File Roles

- **index.html** — Structure for sidebar, top bar, dashboard, products, categories, settings, modals (product, category, export stock), login page, alert container.
- **styles.css** — Variables, layout, components (cards, tables, forms, modals, switches, alerts), responsive breakpoints.
- **script.js** — App state, login/logout, navigation, dashboard rendering, product/category CRUD, stock export, Excel/CSV export, settings save, alerts.

---

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Optional: a local server (e.g. Live Server in VS Code) to avoid file protocol limits

### Run the app

**Option 1 — Open file**
- Double-click `index.html`, or  
- Right-click → “Open with” → your browser

**Option 2 — Local server (recommended)**
```bash
# If you have Python 3
python -m http.server 8000

# Or use VS Code "Live Server" extension
# Then open http://127.0.0.1:5500 (or the port shown)
```

Then open `http://localhost:8000` (or the URL your server uses) in the browser.

---

## Login

Default credentials (hardcoded in `script.js`):

| Field    | Value      |
| -------- | ---------- |
| Username | `admin`    |
| Password | `admin123` |

- Correct credentials → dashboard and full app.
- Wrong credentials → error message “Invalid username or password”.
- Logout → returns to login page; sidebar and main content are hidden until login again.

---

## Usage Guide

### Dashboard
- View summary stats, categories, and items by stock status.
- Use **Add Product** and **Export Data** / **Sync Inventory** from Quick Actions.

### Products
- **Add Product** — Opens modal: name, SKU, category, stock, price, description, low-stock threshold.
- **Edit** (pencil) — Same modal, pre-filled.
- **Export Stock** (arrow down) — Modal: quantity to reduce, optional reason. Prevents negative stock and shows “Out of Stock” when quantity becomes 0.
- **Delete** (trash) — Confirm; product is removed.
- Use search and category/stock filters to narrow the list.

### Categories
- **Add Category** — Name and color.
- **Edit** — Click card; same modal.
- **Delete** — Only if no products use that category.

### Settings
- Change username, email, language, dark theme, and notifications toggles.
- Click **Save Settings** → alert: “Settings updated”. Values are not persisted.

### Export Data
- **Export Data** (Dashboard or Products context) — Downloads a CSV of all products (name, SKU, category, stock, price, status, description). Open in Excel or any spreadsheet app.

### Sync Inventory
- **Sync Inventory** — Reloads the page. Data remains in `localStorage`.

---

## Data & Persistence

- **Products** and **categories** are stored in `localStorage` under keys `products` and `categories`.
- **Login state** is stored as `isAuthenticated` in `localStorage`.
- Clearing site data or using incognito resets everything.
- **Settings** are not saved; only the “Settings updated” message is shown.

Sample products are created on first load if the list is empty.

---

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

Requires JavaScript enabled and `localStorage` available.

---

## License

MIT (or your chosen license). Use and modify as needed for your project.
