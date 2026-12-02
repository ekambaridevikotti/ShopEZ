# ShopEZ - Full-Stack E-Commerce Application (MERN)

ShopEZ is an online shopping platform for **shoppers** (browse, search, review, cart, checkout)
and **sellers** (manage products and orders, view analytics).

**Stack:** React.js (Vite) · Node.js · Express.js · MongoDB (Mongoose) · JWT auth · HTML/CSS/JavaScript

## Folder structure

```
shopez/
├── backend/
│   ├── config/db.js               MongoDB connection
│   ├── models/                    User, Product, Order (Mongoose schemas)
│   ├── middleware/                JWT auth + role check, async handler
│   ├── routes/                    auth.js, products.js, orders.js
│   ├── seed.js                    demo users, products, sample orders
│   └── server.js                  Express app entry point
└── frontend/
    └── src/
        ├── api.js                 fetch wrapper + currency helper
        ├── context/               AuthContext, CartContext
        ├── components/            Navbar, ProductCard, ProtectedRoute
        └── pages/                 Home, ProductDetail, Cart, Checkout,
                                   OrderConfirmation, Login,
                                   SellerDashboard, SellerProducts
```

## Modules

| Module | What it does |
|---|---|
| Authentication | Buyer/seller register & login, bcrypt password hashing, JWT, role-based access |
| Product Catalog | List, search, category filter, sort, discount badges, ratings |
| Product Detail & Reviews | Description, stock, reviews; logged-in users post reviews, rating auto-updates |
| Cart & Checkout | Add/remove/quantity, subtotal + shipping + tax, shipping/payment validation |
| Order Processing | Server recalculates prices, checks and reduces stock, saves order, returns order number |
| Seller Product Management | Seller adds, edits, deletes own products (price, discount, stock) |
| Seller Order Management | Seller sees orders with their products, updates status (Pending/Shipped/Delivered/Cancelled) |
| Analytics | Revenue, average order value, delivered/pending counts, revenue by day, top products |

## Requirements

- Node.js 18 or newer
- MongoDB: local (`mongodb://127.0.0.1:27017/shopez`) or a free MongoDB Atlas cluster

## Run it (two terminals)

**Terminal 1 - backend**
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env: set MONGO_URI and a long random JWT_SECRET
npm run seed                # creates demo data
npm run dev                 # http://localhost:5000
```
Check: http://localhost:5000/api/health returns `{"status":"ok"}`.

**Terminal 2 - frontend**
```bash
cd frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # http://localhost:5173
```

## Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Seller | seller@shopez.demo | password123 |
| Buyer | buyer@shopez.demo | password123 |

Demo card for checkout (nothing is charged or stored): `4242 4242 4242 4242`, expiry `12/30`, CVC `123`.

## REST API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/register | public | Create account (buyer/seller) |
| POST | /api/auth/login | public | Log in, returns JWT |
| GET | /api/auth/me | user | Current user |
| GET | /api/products?q=&category=&sort= | public | List/search products |
| GET | /api/products/:id | public | Product detail with reviews |
| POST | /api/products/:id/reviews | user | Add a review |
| GET | /api/products/seller/mine | seller | Seller's own products |
| POST | /api/products | seller | Add product |
| PUT | /api/products/:id | seller (owner) | Edit product |
| DELETE | /api/products/:id | seller (owner) | Delete product |
| POST | /api/orders | user | Checkout / create order |
| GET | /api/orders/mine | user | Buyer's orders |
| GET | /api/orders/seller | seller | Orders containing seller's products |
| GET | /api/orders/analytics | seller | Dashboard statistics |
| PUT | /api/orders/:id/status | seller | Update order status |
| GET | /api/orders/:id | buyer/seller involved | Single order |

## Notes

- Payment is a demo form only; no real payment gateway is integrated.
- Product images are emoji icons (no file upload).
- Never commit `.env` files (they are in `.gitignore`).
