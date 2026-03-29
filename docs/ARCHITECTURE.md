# Architecture & Design Documentation

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                       │
├─────────────────────────────────────────────────────────────────┤
│  React Components (Next.js) | TypeScript | CSS Modules          │
│  - Authentication Pages     - Product Pages  - Cart/Checkout    │
│  - Order Management         - Admin Dashboard - Reports         │
└──────────────────────────────────────────────────────────────────┘
                                  │
                                  │ HTTP/REST API
                                  ▼
┌──────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER (API)                     │
├──────────────────────────────────────────────────────────────────┤
│ Express.js Server                                                │
│ ┌────────────┐  ┌────────────┐  ┌────────────┐                 │
│ │ Routes     │  │ Controllers│  │ Middleware │                 │
│ │ - Auth     │  │ - Auth     │  │ - JWT Auth │                 │
│ │ - Products │  │ - Products │  │ - Validation                │
│ │ - Cart     │  │ - Cart     │  │ - Error Handlers            │
│ │ - Orders   │  │ - Orders   │  │                              │
│ │ - Reports  │  │ - Reports  │  │                              │
│ └────────────┘  └────────────┘  └────────────┘                 │
└──────────────────────────────────────────────────────────────────┘
                    │                    │
                    ▼                    ▼
    ┌──────────────────────────┐  ┌──────────────────────────┐
    │   DATA ACCESS LAYER      │  │   DATA ACCESS LAYER      │
    ├──────────────────────────┤  ├──────────────────────────┤
    │ PostgreSQL Models        │  │ MongoDB Models           │
    │ - User.js                │  │ - Product.js             │
    │ - Order.js               │  │ - Cart.js                │
    │ - OrderItem.js           │  │                          │
    └──────────────────────────┘  └──────────────────────────┘
            │                            │
            ▼                            ▼
    ┌──────────────────────────┐  ┌──────────────────────────┐
    │     PostgreSQL Database  │  │    MongoDB Cluster       │
    │ - Users                  │  │ - Products               │
    │ - Orders                 │  │ - Carts                  │
    │ - Order Items            │  │                          │
    └──────────────────────────┘  └──────────────────────────┘
```

---

## 🔐 Authentication Flow

```
┌──────────────────────────────────────────────────────────────┐
│                      USER AUTHENTICATION FLOW                │
└──────────────────────────────────────────────────────────────┘

1. REGISTRATION
   User Input (name, email, password)
        │
        ▼
   Input Validation (express-validator)
        │
        ▼
   Check for Duplicate Email
        │
        ├─ Exists → Return 409 Conflict
        │
        └─ Not Exists
             │
             ▼
        Hash Password (bcryptjs, 10 salt rounds)
             │
             ▼
        Store in PostgreSQL
             │
             ▼
        Generate JWT Token
             │
             ▼
        Return Token + User Data

2. LOGIN
   User Input (email, password)
        │
        ▼
   Find User in PostgreSQL
        │
        ├─ Not Found → Return 401 Unauthorized
        │
        └─ Found
             │
             ▼
        Verify Password (bcryptjs)
             │
             ├─ Invalid → Return 401 Unauthorized
             │
             └─ Valid
                  │
                  ▼
             Generate JWT Token
                  │
                  ▼
             Return Token + User Data

3. PROTECTED REQUESTS
   Frontend Attaches Token to Header
        │
        ▼
   Express Middleware Extracts Token
        │
        ▼
   Verify JWT Signature & Expiry
        │
        ├─ Invalid/Expired → Return 401 Unauthorized
        │
        └─ Valid
             │
             ▼
        Attach User to Request Object
             │
             ▼
        Proceed to Controller
```

---

## 🛍️ Shopping Cart Flow

```
┌──────────────────────────────────────────────────────────────┐
│                     SHOPPING CART PROCESS                    │
└──────────────────────────────────────────────────────────────┘

1. INITIALIZATION
   User Logs In
        │
        ▼
   Frontend Gets/Creates Cart (via AuthContext)
        │
        ▼
   Cart ID Linked to User ID (MongoDB - userId field)

2. ADD ITEM TO CART
   Frontend: Click "Add to Cart"
        │
        ▼
   Send POST /api/cart/items with productId + quantity
        │
        ▼
   Backend:
        ├─ Fetch Product from MongoDB
        ├─ Validate Product Exists & Is Active
        ├─ Check Stock >= Quantity
        │
        ├─ If All Valid:
        │  ├─ Check if Product Already in Cart
        │  │  ├─ Yes → Update Quantity
        │  │  └─ No → Add New Item
        │  ├─ Save to MongoDB (carts collection)
        │  └─ Calculate Total Price
        │
        └─ Return Updated Cart

3. UPDATE QUANTITY
   Frontend: Change Item Quantity
        │
        ▼
   Send PUT /api/cart/items/:productId
        │
        ▼
   Backend Updates MongoDB Cart Document
        │
        ▼
   Recalculate Total Price
        │
        ▼
   Return Updated Cart

4. REMOVE ITEM
   Frontend: Click Remove
        │
        ▼
   Send DELETE /api/cart/items/:productId
        │
        ▼
   Backend Removes Item from MongoDB
        │
        ▼
   Return Updated Cart

5. CHECKOUT
   Frontend: Click "Checkout"
        │
        ▼
   Redirect to Checkout Page
        │
        ▼
   Display Order Summary (from Cart API)
        │
        ▼
   User Enters Shipping Address
        │
        ▼
   Send POST /api/orders/checkout
        │
        └─ (See Order Creation Flow Below)
```

---

## 📦 Order Creation Flow (Database Transaction)

```
┌──────────────────────────────────────────────────────────────┐
│                   ORDER CREATION PROCESS                     │
│            (ATOMIC TRANSACTION - All or Nothing)             │
└──────────────────────────────────────────────────────────────┘

1. VALIDATION PHASE
   Get Cart from MongoDB
        │
        ├─ Cart Empty? → Return 400 Bad Request
        │
        └─ Validate Each Item:
             ├─ Product Exists? → Must be Yes
             ├─ Product Active? → Must be Yes
             └─ Stock >= Quantity? → Must be Yes

2. TRANSACTION BEGIN (PostgreSQL)
   
   BEGIN TRANSACTION;

3. CREATE ORDER (PostgreSQL)
   INSERT INTO orders (user_id, status, total_amount, shipping_address)
   VALUES (user_id, 'pending', cart_total, address)
   RETURNING order_id

4. CREATE ORDER ITEMS (PostgreSQL)
   For Each Cart Item:
     INSERT INTO order_items 
       (order_id, product_id, quantity, unit_price)
     VALUES (order_id, product_id, qty, price)

5. DECREMENT PRODUCT STOCK (MongoDB)
   For Each Cart Item:
     UPDATE products
     SET stock = stock - quantity
     WHERE _id = product_id

6. CLEAR CART (MongoDB)
   DELETE FROM carts
   WHERE user_id = user_id

7. COMMIT TRANSACTION

   COMMIT;

   ├─ If All Steps Succeed:
   │  └─ Return 201 Created + Order ID
   │
   └─ If Any Step Fails:
      └─ ROLLBACK (Undo All Changes)
         └─ Return 500 Server Error

8. RESPONSE
   {
     "orderId": 123,
     "total": 1299.99,
     "items": 2,
     "message": "Order created successfully"
   }
```

---

## 📊 Report Generation Flow

```
┌──────────────────────────────────────────────────────────────┐
│                   ANALYTICS REPORTS FLOW                     │
└──────────────────────────────────────────────────────────────┘

DAILY REVENUE REPORT (SQL Query)
   SELECT DATE(created_at) as date, 
          SUM(total_amount) as revenue
   FROM orders
   WHERE created_at >= NOW() - INTERVAL '7 days'
     AND status = 'delivered'
   GROUP BY DATE(created_at)
   ORDER BY date DESC

TOP SPENDERS REPORT (SQL Query)
   SELECT u.name, 
          SUM(o.total_amount) as total
   FROM orders o
   JOIN users u ON o.user_id = u.id
   WHERE o.status = 'delivered'
   GROUP BY o.user_id
   ORDER BY total DESC
   LIMIT 3

PRODUCT REVENUE REPORT (SQL Query)
   SELECT oi.product_name,
          SUM(oi.quantity * oi.unit_price) as revenue
   FROM order_items oi
   JOIN orders o ON oi.order_id = o.id
   WHERE o.status = 'delivered'
   GROUP BY oi.product_id
   ORDER BY revenue DESC

CATEGORY SUMMARY REPORT (MongoDB Aggregation)
   db.products.aggregate([
     { $match: { isActive: true } },
     { $group: { 
         _id: "$category",
         totalSales: { $sum: "$stock" }
       }
     },
     { $sort: { totalSales: -1 } }
   ])
```

---

## 🔄 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    DATA FLOW DIAGRAM                        │
└─────────────────────────────────────────────────────────────┘

Frontend (React/TypeScript)
    │ useAuth() Context
    │ 1. Stores JWT Token
    │ 2. Stores User Info
    │ 3. Manages Auth State
    │
    ▼
Axios API Client
    │ 1. Adds Authorization Header with JWT
    │ 2. Handles Request/Response Errors
    │ 3. Implements Retry Logic
    │
    ▼
Express.js Server
    │ 1. Route Matching
    │ 2. Middleware Pipeline
    │ 3. Validation
    │ 4. Authentication Check
    │
    ▼
Controllers
    │ 1. Parse Request Data
    │ 2. Call Model Methods
    │ 3. Format Response
    │
    ▼
Models
    │ 1. Execute Database Queries
    │ 2. Handle Data Transformation
    │
    ├──────────────────┬──────────────────┐
    ▼                  ▼                  ▼
PostgreSQL         MongoDB         External APIs
    │                  │
    ├─ users          ├─ products
    ├─ orders         ├─ carts
    └─ order_items
    
Response Flows Back Through Same Path
    Models → Controllers → Express → Axios → Frontend State → UI Render
```

---

## 📈 Scalability Considerations

### Current Architecture Limitations
- Single database instance
- No caching layer
- Synchronous operations
- No message queue

### Scaling Strategies

1. **Horizontal Scaling**
   - Multiple API servers behind load balancer
   - Separate database from API servers
   - Use managed database services (AWS RDS, MongoDB Atlas)

2. **Caching Layer**
   - Add Redis for session management
   - Cache frequently accessed products
   - Cache category lists

3. **Async Processing**
   - Use message queues (RabbitMQ, Redis)
   - Process reports asynchronously
   - Send email notifications asynchronously

4. **Database Optimization**
   - Read replicas for reports
   - Connection pooling
   - Query optimization

---

## 🔒 Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                          │
└─────────────────────────────────────────────────────────────┘

Layer 1: HTTPS/TLS
    └─ All data encrypted in transit

Layer 2: Authentication
    └─ JWT Tokens with expiry
    └─ Secure password hashing (bcryptjs)

Layer 3: Authorization
    └─ Role-based access control (Admin, Customer)
    └─ Protected route middleware

Layer 4: Input Validation
    └─ express-validator on all endpoints
    └─ Type checking with TypeScript

Layer 5: Database Security
    └─ Parameterized queries (prevents SQL injection)
    └─ Database users with limited permissions
    └─ Connection string encryption

Layer 6: Rate Limiting
    └─ IP-based rate limiting (to be implemented)
    └─ Per-user request limits

Layer 7: Audit Logging
    └─ Log all sensitive operations
    └─ Track user actions
```

---

## 🗄️ Database Schema Design

### PostgreSQL (Relational Data)

```sql
users
├─ id (PK)
├─ name
├─ email (UNIQUE)
├─ password (HASHED)
├─ role (ENUM: customer, admin)
└─ timestamps

orders
├─ id (PK)
├─ user_id (FK → users)
├─ status (ENUM: pending, confirmed, shipped, delivered, cancelled)
├─ total_amount
├─ shipping_address
└─ timestamps

order_items
├─ id (PK)
├─ order_id (FK → orders)
├─ product_id
├─ product_name
├─ quantity
├─ unit_price
└─ generated subtotal
```

### MongoDB (Flexible Data)

```javascript
products: {
  _id: ObjectId,
  name: String (indexed),
  description: String,
  price: Number,
  category: String (indexed),
  stock: Number,
  imageUrl: String,
  tags: [String],
  isActive: Boolean,
  timestamps
}

carts: {
  _id: ObjectId,
  userId: Number (indexed),
  items: [
    {
      productId: ObjectId,
      quantity: Number,
      price: Number
    }
  ],
  timestamps
}
```

---

## 🎯 Design Patterns Used

### 1. MVC Pattern
- **Models**: Database interaction
- **Views**: JSON responses
- **Controllers**: Business logic

### 2. Repository Pattern
- Models act as repositories
- Database agnostic controllers

### 3. Middleware Pattern
- Authentication middleware
- Validation middleware
- Error handling middleware

### 4. Context Pattern (Frontend)
- AuthContext for global auth state
- useAuth hook for consuming auth context

### 5. API Client Pattern
- Centralized API client with interceptors
- Automatic JWT token attachment

---

## 🧪 Testing Strategy

```
Unit Tests
    ├─ Model tests (database queries)
    ├─ Utility function tests
    └─ Validation tests

Integration Tests
    ├─ API endpoint tests
    ├─ Database transaction tests
    ├─ Authentication flow tests
    └─ Cart & Order workflow tests

E2E Tests (Manual/Cypress)
    ├─ User registration flow
    ├─ Product browsing flow
    ├─ Complete checkout flow
    └─ Order history flow
```

---

## 📋 API Response Standards

```javascript
// Success Response
{
  "data": { /* actual data */ },
  "message": "Success message"
}

// Error Response
{
  "error": "Error description",
  "statusCode": 400,
  "details": { /* optional detailed info */ }
}

// List Response with Pagination
{
  "data": [ /* items */ ],
  "total": 100,
  "page": 1,
  "limit": 12,
  "pages": 9
}
```

---

**Last Updated:** March 27, 2024
