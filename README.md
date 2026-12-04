# ShopSphere – Full-Stack E-Commerce Application

Web Development 3 Capstone Project (Next.js + Node/Express + MongoDB)

---

## A. Problem Statement

**Problem.** Small and mid-size retailers often sell through chat apps and spreadsheets. Stock counts go stale, orders get lost, and customers have no way to track what they ordered.

**Target users.**
- *Shoppers* who want to browse a catalogue, order, and track or cancel purchases.
- *Store owners / staff* who need one place to manage products, stock and order fulfilment.

**Why it is needed.** ShopSphere gives a store a working online shop with real-time stock control (no overselling), role-based access, and an admin dashboard for fulfilment and sales figures.

---

## B. Solution & Technology Stack

### Features
**Customer:** register / login (JWT), browse products with search and pagination, cart (persisted in the browser), checkout with shipping address, order history, cancel pending orders, update profile.

**Admin:** dashboard stats (customers, products, orders, revenue), product CRUD, view all orders, update order status (Pending → Shipped → Delivered / Cancelled), list users.

**Platform:** stock is decremented atomically at checkout and restored on cancellation; passwords are hashed; unified JSON response format; central error handling.

### Technology stack
| Layer | Technology | How it is used |
|---|---|---|
| Frontend | **Next.js 14 (App Router)**, React 18 | Pages: shop, login, register, cart, orders, admin. Client-side state via React Context. |
| Backend | **Node.js, Express 4** | REST API with route modules, middleware and centralised error handling. |
| Database | **MongoDB + Mongoose** | Schemas for User, Product, Order with validation. |
| Auth | **JWT (jsonwebtoken), bcryptjs** | Stateless login; passwords hashed; role-based middleware (`customer`, `admin`). |
| Other | cors, dotenv, nodemon | Cross-origin access, env config, dev auto-reload. |

### Project structure
```
shopsphere/
├── backend/
│   ├── config/db.js            # MongoDB connection
│   ├── middleware/auth.js      # JWT protect + role guard + async wrapper
│   ├── models/                 # User, Product, Order
│   ├── routes/                 # users, products, orders, admin
│   ├── seed.js                 # creates admin + sample products
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── app/                    # Next.js pages (/, login, register, cart, orders, admin)
│   ├── components/Providers.js # auth + cart context, navbar
│   ├── lib/api.js              # fetch wrapper
│   └── .env.local.example
└── README.md
```

---

## C. How to Run the Application

### Prerequisites
- Node.js 18 or newer and npm
- MongoDB 6+ running locally **or** a free MongoDB Atlas cluster
- Git

### 1. Clone
```bash
git clone <your-repo-url>
cd shopsphere
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```
Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere   # or your Atlas connection string
JWT_SECRET=any_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```
Seed the database (creates the admin account and 6 sample products), then start the API:
```bash
npm run seed
npm run dev                 # or: npm start
```
API runs at **http://localhost:5000** (health check: `GET /api/health`).

### 3. Frontend (new terminal)
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```
App runs at **http://localhost:3000**.

### URLs and demo credentials
| What | URL |
|---|---|
| Storefront | http://localhost:3000 |
| Admin dashboard | http://localhost:3000/admin |
| API base | http://localhost:5000/api |

Admin login: `admin@shopsphere.com` / `Admin@123` (change after first use). Customers sign up from the UI.

---

## D. Actors / User Roles

| Actor | Responsibilities and permissions |
|---|---|
| **Guest** (not logged in) | Browse and search products, view product details, register, log in. Cannot order. |
| **Customer** | Everything a guest can do, plus: manage own profile, place orders, view own orders, cancel own *Pending* orders. Cannot see other users' data or manage products. |
| **Admin** | Create, update and delete products; view all orders and users; update order status; view dashboard statistics. Admins are created only through seeding (public registration always creates a `customer`). |

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`
**Auth:** send `Authorization: Bearer <token>` (token is returned by login/register).
**Response envelope:** `{ "success": true|false, "message": "...", "data": ... }`
**Common errors:** `400` validation, `401` missing/invalid token, `403` wrong role, `404` not found, `409` duplicate email.

### Actor: Guest

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/users/register` | None | Register a new customer |
| POST | `/users/login` | None | Log in (customers and admin) |
| GET | `/products` | None | List products. Query: `search`, `category`, `page`, `limit` (max 50) |
| GET | `/products/:id` | None | Get one product |

**Register**
`POST /api/users/register`
```json
{ "name": "Asha Rao", "email": "asha@example.com", "password": "secret123" }
```
Response `201`:
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "token": "<jwt>",
    "user": { "id": "665f...", "name": "Asha Rao", "email": "asha@example.com", "role": "customer", "address": "" }
  }
}
```

**Login**
`POST /api/users/login`
```json
{ "email": "asha@example.com", "password": "secret123" }
```
Response `200`: same shape as register, `message: "Login successful"`. Wrong credentials → `401 "Invalid email or password"`.

**Browse products**
`GET /api/products?search=mouse&page=1&limit=9`
```json
{
  "success": true,
  "data": [
    { "_id": "665f...", "name": "Wireless Mouse", "description": "2.4GHz silent-click mouse", "price": 799, "stock": 40, "category": "Accessories" }
  ],
  "pagination": { "page": 1, "limit": 9, "total": 1, "pages": 1 }
}
```

### Actor: Customer (role `customer`, token required)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/profile` | View own profile |
| PUT | `/users/profile` | Update `name`, `address`, `password` |
| POST | `/orders` | Place an order |
| GET | `/orders/my-orders` | List own orders |
| GET | `/orders/:id` | View one of own orders |
| PUT | `/orders/:id/cancel` | Cancel own order (only while `Pending`; stock is restored) |

**Update profile**
`PUT /api/users/profile`
```json
{ "name": "Asha R.", "address": "Delhi, India" }
```
Response: `{ "success": true, "message": "Profile updated", "data": { "id": "665f...", "name": "Asha R.", "email": "asha@example.com", "role": "customer", "address": "Delhi, India" } }`

**Place order**
`POST /api/orders`
```json
{
  "items": [ { "productId": "665f1a...", "quantity": 2 } ],
  "shippingAddress": "Delhi, India"
}
```
Response `201`:
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": { "orderId": "6660b2...", "status": "Pending", "total": 1598 }
}
```
Insufficient stock → `400 "A product is unavailable or has insufficient stock"`.

**My orders**
`GET /api/orders/my-orders`
```json
{
  "success": true,
  "data": [
    {
      "_id": "6660b2...", "status": "Pending", "total": 1598, "shippingAddress": "Delhi, India",
      "items": [ { "product": "665f1a...", "name": "Wireless Mouse", "price": 799, "quantity": 2 } ],
      "createdAt": "2026-11-29T10:00:00.000Z"
    }
  ]
}
```

**Cancel order**
`PUT /api/orders/6660b2.../cancel` → 
```json
{ "success": true, "message": "Order cancelled", "data": { "orderId": "6660b2...", "status": "Cancelled" } }
```

### Actor: Admin (role `admin`, token required)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/products` | Create product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |
| GET | `/admin/stats` | Dashboard totals |
| GET | `/admin/users` | List all users |
| GET | `/admin/orders` | List all orders (optional `?status=Pending`) |
| PUT | `/admin/orders/:id/status` | Change order status |

Admins also use `POST /users/login`, `GET/PUT /users/profile`, and the public product endpoints.

**Create product**
`POST /api/products`
```json
{ "name": "Webcam 1080p", "description": "Autofocus, dual mic", "price": 2499, "stock": 18, "category": "Accessories" }
```
Response `201`:
```json
{ "success": true, "message": "Product created", "data": { "_id": "6661c3...", "name": "Webcam 1080p", "price": 2499, "stock": 18, "category": "Accessories" } }
```

**Update product** – `PUT /api/products/6661c3...` with `{ "price": 2299, "stock": 25 }` → `{ "success": true, "message": "Product updated", "data": { ... } }`

**Delete product** – `DELETE /api/products/6661c3...` → `{ "success": true, "message": "Product deleted" }`

**Stats** – `GET /api/admin/stats`
```json
{ "success": true, "data": { "users": 12, "products": 7, "orders": 30, "revenue": 84500 } }
```

**Update order status**
`PUT /api/admin/orders/6660b2.../status`
```json
{ "status": "Shipped" }
```
Response:
```json
{ "success": true, "message": "Order status updated", "data": { "orderId": "6660b2...", "status": "Shipped" } }
```
Allowed values: `Pending`, `Shipped`, `Delivered`, `Cancelled`. A customer calling an admin endpoint gets `403 "You do not have permission for this action"`.

---

## Quick test with cURL
```bash
curl -X POST http://localhost:5000/api/users/login -H "Content-Type: application/json" \
  -d '{"email":"admin@shopsphere.com","password":"Admin@123"}'
```

## Team and contributions
| Member | Contribution |
|---|---|
| _Name_ | _e.g. Auth, user routes, JWT middleware_ |
| _Name_ | _e.g. Products and orders API_ |
| _Name_ | _e.g. Next.js UI and admin dashboard_ |
