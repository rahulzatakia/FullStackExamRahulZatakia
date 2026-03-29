# Full-Stack E-Commerce Application

A complete full-stack e-commerce application built with Node.js + Express (Backend MVC) and Next.js (Frontend) with TypeScript, integrating both SQL (PostgreSQL) and NoSQL (MongoDB) databases.

## 🚀 Features

### Backend Features
- **User Authentication**: Secure registration/login with JWT tokens and bcrypt password hashing
- **Product Management**: CRUD operations with search, filtering, pagination, and categories
- **Shopping Cart**: MongoDB-based cart management with real-time updates
- **Order Processing**: Transactional order creation with inventory management
- **Analytics & Reports**: 
  - Daily revenue reports (SQL aggregation)
  - Top 3 spenders analysis (SQL joins)
  - Product-wise revenue breakdown
  - Category-based sales summary (MongoDB aggregation)
- **Role-Based Access Control**: Admin and customer roles with protected routes
- **API Documentation**: Swagger/OpenAPI specification

### Frontend Features
- **Next.js with TypeScript**: Modern React framework with type safety
- **Server-Side Rendering (SSR)**: Product listing page for SEO optimization
- **Dynamic Routes**: Product detail pages with client-side navigation
- **Authentication UI**: Login, register, and profile management
- **Shopping Experience**: Product browsing, cart management, checkout flow
- **Order Tracking**: View order history and order details
- **Admin Dashboard**: Access to analytics reports (admin-only)
- **Responsive Design**: Mobile-friendly UI with CSS modules

## 📋 Tech Stack

### Backend
- **Node.js** + **Express.js** - REST API server
- **PostgreSQL** - Relational database (users, orders, order_items)
- **MongoDB** - NoSQL database (products, carts)
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Jest** + **Supertest** - Testing framework

### Frontend
- **Next.js 14** - React framework with SSR
- **TypeScript** - Type-safe development
- **Axios** - HTTP client
- **CSS Modules** - Scoped styling

## 📁 Project Structure

```
interviewTest/
├── backend/
│   ├── src/
│   │   ├── app.js                      # Express app setup
│   │   ├── server.js                   # Server entry point
│   │   ├── models/
│   │   │   ├── mongodb/
│   │   │   │   ├── Product.js
│   │   │   │   └── Cart.js
│   │   │   └── sql/
│   │   │       ├── User.js
│   │   │       ├── Order.js
│   │   │       └── OrderItem.js
│   │   ├── controllers/
│   │   │   ├── AuthController.js
│   │   │   ├── ProductController.js
│   │   │   ├── CartController.js
│   │   │   ├── OrderController.js
│   │   │   └── ReportController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── cartRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   └── reportRoutes.js
│   │   ├── middleware/
│   │   │   └── auth.js                 # JWT authentication middleware
│   │   ├── config/
│   │   │   ├── dbSetup.js
│   │   │   ├── mongodb.js
│   │   │   ├── postgres.js
│   │   │   └── swagger.js
│   │   └── tests/
│   │       ├── auth.test.js
│   │       ├── product.test.js
│   │       ├── cart.test.js
│   │       ├── order.test.js
│   │       └── report.test.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── app/
    │   ├── page.tsx                    # Home page
    │   ├── layout.tsx                  # Root layout with AuthProvider
    │   ├── auth/
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── products/
    │   │   ├── page.tsx               # Product listing (SSR)
    │   │   └── [id]/page.tsx          # Product detail (dynamic route)
    │   ├── cart/
    │   │   └── page.tsx
    │   ├── checkout/
    │   │   └── page.tsx
    │   ├── orders/
    │   │   ├── page.tsx
    │   │   └── [id]/page.tsx
    │   └── reports/
    │       └── page.tsx
    ├── components/
    │   ├── Header.tsx
    │   └── ProtectedRoute.tsx
    ├── context/
    │   └── AuthContext.tsx             # Auth state management
    ├── utils/
    │   └── api.ts                      # API client with axios
    ├── styles/
    │   ├── globals.css
    │   ├── Header.module.css
    │   ├── Auth.module.css
    │   ├── Home.module.css
    │   ├── Products.module.css
    │   ├── ProductDetail.module.css
    │   ├── Cart.module.css
    │   ├── Checkout.module.css
    │   ├── Orders.module.css
    │   ├── OrderDetail.module.css
    │   └── Reports.module.css
    ├── package.json
    ├── next.config.js
    ├── tsconfig.json
    └── .env.example
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL
- MongoDB

### Backend Setup

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Create Environment File**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Setup Databases**
   ```bash
   # Create PostgreSQL database
   createdb ecommerce_db

   # Run setup script to create tables and seed data
   node src/config/dbSetup.js
   ```

4. **Start Backend Server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

   Backend will run on `http://localhost:5000`

5. **Run Tests**
   ```bash
   npm test
   ```

6. **API Documentation**
   After starting the server, visit `http://localhost:5000/api-docs` for Swagger documentation

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Create Environment File**
   ```bash
   cp .env.example .env.local
   # Configure NEXT_PUBLIC_API_URL if backend is on different URL
   ```

3. **Start Frontend Server**
   ```bash
   # Development mode
   npm run dev

   # Build for production
   npm run build
   npm start
   ```

   Frontend will run on `http://localhost:3000`

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Products
- `GET /api/products` - List products with pagination, search, filtering
- `GET /api/products/:id` - Get product details
- `GET /api/products/categories` - Get all categories
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/:productId` - Update item quantity
- `DELETE /api/cart/items/:productId` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders/checkout` - Create order from cart
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `PATCH /api/orders/:id/status` - Update order status (admin only)

### Reports
- `GET /api/reports` - Get all reports (admin only)
- `GET /api/reports/daily-revenue` - Daily revenue for last 7 days
- `GET /api/reports/top-spenders` - Top 3 customers by spending
- `GET /api/reports/product-revenue` - Revenue per product
- `GET /api/reports/category-summary` - Sales by category

## 🔐 Security Features

- **Password Hashing**: bcryptjs with 10 salt rounds
- **JWT Authentication**: Secure token-based auth
- **Protected Routes**: Middleware-based route protection
- **Input Validation**: express-validator for all inputs
- **CORS**: Configurable cross-origin resource sharing
- **Role-Based Access**: Admin and customer separation

## 📊 Database Schema

### PostgreSQL (users, orders, transactions)
```sql
-- users table
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  role VARCHAR(50) DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- orders table
CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'pending',
  total_amount DECIMAL(10,2),
  shipping_address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- order_items table
CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT REFERENCES orders(id),
  product_id VARCHAR(255),
  product_name VARCHAR(255),
  quantity INTEGER,
  unit_price DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### MongoDB (products, carts)
```javascript
// products collection
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,
  category: String,
  stock: Number,
  imageUrl: String,
  tags: [String],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// carts collection
{
  _id: ObjectId,
  userId: Number,
  items: [{
    productId: ObjectId,
    quantity: Number,
    price: Number
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing

### Backend Tests
All critical features have been tested:

```bash
# Run all tests
npm test

# Test coverage includes:
# - Authentication (register, login, token validation)
# - Products (CRUD, search, filtering, pagination)
# - Cart (add, update, remove items, clear cart)
# - Orders (checkout, order history, order details, status updates)
# - Reports (daily revenue, top spenders, product revenue, category summary)
```

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Set environment variables
4. Auto-deploy on push

### Backend Deployment (Heroku/AWS)
1. Update database URLs in environment
2. Push to deployment platform
3. Configure PostgreSQL and MongoDB connections
4. Deploy

## 📝 Key Implementation Details

### MVC Architecture
- **Models**: Database interaction layer with SQL and MongoDB models
- **Views**: JSON responses for API (views folder for future template rendering)
- **Controllers**: Business logic layer calling models
- **Routes**: Route definitions delegating to controllers

### Advanced Queries

**SQL Queries (PostgreSQL)**:
- Daily revenue aggregation with date grouping
- Top spenders with user joins and sum aggregation
- Pagination with LIMIT and OFFSET

**MongoDB Queries**:
- Aggregation pipeline for category sales summary
- Advanced indexing on frequently queried fields (name, category)
- Text search implementation

### Performance Optimizations
- Pagination to prevent large dataset transfers
- Database indexes on frequently searched fields
- Transaction support for order creation
- Efficient joins and aggregations

## 📚 Future Enhancements

- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Email notifications
- [ ] Product reviews and ratings
- [ ] Wishlist functionality
- [ ] Inventory management alerts
- [ ] Advanced search with Elasticsearch
- [ ] Caching with Redis
- [ ] Email notifications with SendGrid
- [ ] Two-factor authentication
- [ ] Order tracking with real-time updates

## 📄 License

This project is for educational purposes.

## 🤝 Support

For issues or questions, please refer to the API documentation at `/api-docs` after starting the backend server.

---

**Happy Coding! 🎉**
