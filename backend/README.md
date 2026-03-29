# E-Commerce Backend API

A robust Node.js + Express MVC backend for a full-stack e-commerce application with PostgreSQL (transactions) and MongoDB (product catalog) integration.

## 🏗️ Architecture

### MVC Pattern Implementation

**Models** (`src/models/`)
- SQL Models: User, Order, OrderItem (PostgreSQL)
- MongoDB Models: Product, Cart, SaleLine (checkout lines for category revenue aggregation)
- Direct database interactions with query methods

**Controllers** (`src/controllers/`)
- AuthController: Authentication logic
- ProductController: Product management
- CartController: Shopping cart operations
- OrderController: Order processing and checkout
- ReportController: Analytics and reporting

**Routes** (`src/routes/`)
- Separate route files for each domain
- Route handlers delegate to controllers
- Centralized error handling

**Middleware** (`src/middleware/`)
- JWT authentication
- Role-based access control
- Request validation

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v16+
- PostgreSQL 12+
- MongoDB 4.4+
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```

3. **Setup databases**
   ```bash
   # Create PostgreSQL database
   psql -U postgres -c "CREATE DATABASE ecommerce_db;"

   # Run setup script
   node src/config/dbSetup.js
   ```

4. **Start server**
   ```bash
   # Development (with auto-reload)
   npm run dev

   # Production
   npm start
   ```

## 🧪 Testing

Integration tests expect **PostgreSQL** and **MongoDB** reachable from your `.env` (for example start them with `docker compose up postgres mongodb` from the repo root, then run `npm test` while `PG_*` / `MONGO_URI` point at those services).

```bash
# Run all tests
npm test

# Run specific test file
npm test -- auth.test.js

# With coverage
npm test -- --coverage
```

### Test Coverage
- ✅ Authentication (registration, login, token validation)
- ✅ Products (list, search, filter, pagination, CRUD)
- ✅ Cart (add, update, remove items, clear)
- ✅ Orders (checkout, history, details, status updates)
- ✅ Reports (daily revenue, top spenders, product/category analytics)

## 📚 API Endpoints

See `/api-docs` (Swagger) for interactive documentation.

### Authentication
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`

### Products
- GET `/api/products` (searchable, filterable, paginated)
- GET `/api/products/:id`
- GET `/api/products/categories`
- POST `/api/products` (admin)
- PUT `/api/products/:id` (admin)
- DELETE `/api/products/:id` (admin)

### Shopping Cart
- GET `/api/cart`
- POST `/api/cart/items`
- PUT `/api/cart/items/:productId`
- DELETE `/api/cart/items/:productId`
- DELETE `/api/cart`

### Orders
- POST `/api/orders/checkout`
- GET `/api/orders`
- GET `/api/orders/:id`
- PATCH `/api/orders/:id/status` (admin)

### Reports (Admin Only)
- GET `/api/reports`
- GET `/api/reports/daily-revenue`
- GET `/api/reports/top-spenders`
- GET `/api/reports/product-revenue`
- GET `/api/reports/category-summary`

## 🔒 Security Features

- **Password Hashing**: bcryptjs (10 salt rounds)
- **JWT Authentication**: 7-day token expiry (configurable)
- **Input Validation**: express-validator
- **CORS**: Configurable origins
- **Role-Based Access Control**: Admin/Customer separation

## 📊 Database Details

### PostgreSQL Tables
- `users`: User accounts with roles
- `orders`: Order records with status tracking
- `order_items`: Line items in orders with pricing

### MongoDB Collections
- `products`: Product catalog with full-text search
- `carts`: User shopping carts with real-time sync

### Key Database Features
- SQL Transactions: Atomic order creation
- MongoDB Aggregations: Category sales summaries
- Indexes: Optimized queries on frequently searched fields
- Pagination: Efficient large dataset handling

## 📈 Advanced Queries

**SQL Examples:**
- 7-day revenue analytics with date grouping
- Top 3 spenders with total spending amount
- Product-wise sales tracking

**MongoDB Examples:**
- Category sales aggregation pipeline
- Text search on product names/descriptions
- Advanced indexing strategies

## 🚀 Deployment

### Environment Variables
Update `.env` for deployment:
```env
NODE_ENV=production
JWT_SECRET=<strong-random-secret>
PG_HOST=<rds-url>
PG_PASSWORD=<secure-password>
MONGO_URI=<atlas-connection-string>
FRONTEND_URL=<production-frontend-url>
```

### Docker
```bash
docker build -t ecommerce-backend .
docker run -p 5000:5000 --env-file .env ecommerce-backend
```

## 📝 File Structure

```
src/
├── app.js                 # Express app setup
├── server.js              # Server entry point
├── models/
│   ├── mongodb/           # MongoDB models
│   └── sql/               # PostgreSQL models
├── controllers/           # Business logic
├── routes/                # API routes
├── middleware/            # Auth & validation
├── config/                # Database & Swagger setup
└── tests/                 # Test suites
```

## 🔄 Development Workflow

1. **Never query database directly in controllers** - Always use models
2. **Centralized error handling** - Global error middleware
3. **Input validation** - All endpoints validate inputs
4. **Authentication** - Protected routes use JWT middleware
5. **Testing** - Write tests for critical features

## 📞 Support

For API documentation, start the server and visit `/api-docs`

---

**Built with ❤️ for full-stack excellence**
