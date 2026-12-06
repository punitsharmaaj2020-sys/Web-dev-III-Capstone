# TiffinBox

A full-stack meal subscription and tiffin ordering web application built with Node.js, Express, MongoDB (Mongoose), and vanilla HTML/CSS/JavaScript.

## Project Structure

```text
TiffinBox-Capstone-/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection helper
│   ├── controllers/
│   │   ├── adminController.js  # Admin login & session verification
│   │   ├── menuController.js   # Menu CRUD operations
│   │   ├── orderController.js  # Order creation, tracking, stats, status updates
│   │   └── planController.js   # Subscription plan listing
│   ├── data/
│   │   └── seedData.js         # Initial meals and plans data
│   ├── middleware/
│   │   └── auth.js             # Signed bearer token auth for admin endpoints
│   ├── models/
│   │   ├── Meal.js             # Meal schema
│   │   ├── Order.js            # Order schema
│   │   └── Plan.js             # Subscription plan schema
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── orderRoutes.js
│   │   └── planRoutes.js
│   ├── scripts/
│   │   └── seed.js             # CLI script to reset & seed MongoDB data
│   └── server.js               # Express entry point
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── admin.js
│   │   ├── app.js
│   │   ├── order.js
│   │   ├── plans.js
│   │   ├── track.js
│   │   └── utils.js
│   ├── admin.html
│   ├── index.html
│   ├── order.html
│   ├── plans.html
│   ├── track.html
│   └── why-us.html
├── .env.example
└── package.json
```

## Prerequisites
- Node.js 18 or newer
- MongoDB (local MongoDB Server or MongoDB Atlas URI)

## Setup & Run
1. Open the `TiffinBox-Capstone-` folder in VS Code.
2. Copy `.env.example` to `.env` and update the values as needed:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/tiffinbox
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=your-password
   SESSION_SECRET=your-random-secret
   ```

3. Open **Terminal → New Terminal** and install dependencies:

   ```bash
   npm install
   ```

4. Start the application (menu and plans seed automatically on first run, or run `npm run seed` to reset sample data):

   ```bash
   npm start
   ```

5. Open the app in your browser:
   - Home & menu: `http://localhost:5000`
   - Subscription plans: `http://localhost:5000/plans`
   - Why us: `http://localhost:5000/why-us`
   - Place an order: `http://localhost:5000/order`
   - Track an order: `http://localhost:5000/track`
   - Admin kitchen dashboard: `http://localhost:5000/admin`

## Features
- **Dynamic Menu & Category Filtering**: Filter meals by `All`, `Veg`, `Healthy`, and `Special` directly from MongoDB.
- **Subscription Plans & Live Total Calculation**: Supports one-time orders as well as Weekly, Monthly, and Premium plans with server-side price verification.
- **Order Tracking (`/track`)**: Customers can look up order status progress using their Order ID or phone number.
- **Protected Admin Dashboard (`/admin`)**:
  - Token-authenticated login
  - Summary metrics (total orders, active orders, delivered count, total revenue)
  - Order search, status filtering, status updates, and deletion
  - Menu manager to add new dishes, toggle availability, or delete items

## API Endpoints
- `GET /api/health` – Server and MongoDB status
- `GET /api/menu` – List available meals (`?all=true` includes hidden items)
- `POST /api/menu` – Add a new meal *(admin)*
- `PATCH /api/menu/:id` – Update a meal *(admin)*
- `DELETE /api/menu/:id` – Delete a meal *(admin)*
- `GET /api/plans` – List subscription plans
- `POST /api/orders` – Create a new tiffin order
- `GET /api/orders/track` – Track order by `orderId` or `phone`
- `GET /api/orders` – List/search orders *(admin)*
- `GET /api/orders/stats` – Aggregated order metrics *(admin)*
- `PATCH /api/orders/:id` – Update order status *(admin)*
- `DELETE /api/orders/:id` – Delete an order *(admin)*
- `POST /api/admin/login` – Admin sign-in
- `GET /api/admin/session` – Verify admin token
