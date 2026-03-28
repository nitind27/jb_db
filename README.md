# LuxeJewels — Premium Jewellery E-Commerce

## Quick Start

### 1. Setup MySQL Database
```sql
-- Run the schema file
mysql -u root -p < lib/db/schema.sql
```

### 2. Configure Environment
Edit `.env.local` with your database credentials and secrets.

### 3. Install & Run
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Default Admin Login
- Email: `admin@luxejewels.com`
- Password: `Admin@123`
- Admin Panel: `/admin/dashboard`

---

## Project Structure
```
app/
  page.js                  # Homepage
  (auth)/login|register    # Auth pages
  (user)/cart|checkout...  # User pages
  products/                # Shop + product detail
  admin/                   # Full admin panel
  api/                     # All API routes
components/
  layout/Navbar, Footer
  home/HeroBanner, CategorySection, FeaturedProducts...
  ui/ProductCard, LoadingSpinner
lib/
  db/connection.js + schema.sql
  auth.js, utils.js, middleware.js
  context/AuthContext, CartContext
```

## Features
- JWT auth with httpOnly cookies
- Role-based access (Admin / User)
- Product CRUD with categories, images, stock
- Cart & Wishlist (per user)
- Checkout with order placement
- Admin dashboard with analytics
- Banner/slider management
- Responsive luxury UI with Framer Motion animations
