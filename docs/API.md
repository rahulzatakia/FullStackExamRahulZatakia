# API Documentation & Endpoints

## 📚 Interactive API Documentation

The API includes Swagger documentation that you can access at:
```
http://localhost:5000/api-docs
```

This guide provides detailed reference for all endpoints.

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Get Token
1. Register: `POST /api/auth/register`
2. Login: `POST /api/auth/login`
3. Token returned in response
4. Store token in localStorage (Frontend handles this)
5. Token attached automatically to all requests

---

## 📋 API Endpoints Reference

### 🔑 Authentication Endpoints

#### Register New User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "message": "User registered successfully.",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "message": "Login successful.",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Get Current User Profile
```http
GET /api/auth/me
Authorization: Bearer <token>

Response: 200 OK
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "customer",
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

### 🛍️ Product Endpoints

#### List Products (with Search & Filter)
```http
GET /api/products?page=1&limit=12&search=laptop&category=Electronics
Authorization: Optional

Response: 200 OK
{
  "products": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Gaming Laptop",
      "description": "High-performance gaming laptop",
      "price": 1299.99,
      "category": "Electronics",
      "stock": 15,
      "imageUrl": "https://...",
      "isActive": true
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 12
}
```

**Query Parameters:**
- `page` (default: 1): Page number for pagination
- `limit` (default: 12): Items per page
- `search`: Search by name or description
- `category`: Filter by category
- `sort`: Sort field (default: createdAt)
- `order`: Sort order (asc/desc, default: desc)

#### Get Product Details
```http
GET /api/products/507f1f77bcf86cd799439011
Authorization: Optional

Response: 200 OK
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Gaming Laptop",
  "description": "High-performance gaming laptop",
  "price": 1299.99,
  "category": "Electronics",
  "stock": 15,
  "imageUrl": "https://...",
  "tags": ["gaming", "laptop", "high-performance"],
  "isActive": true
}
```

#### Get Categories
```http
GET /api/products/categories
Authorization: Optional

Response: 200 OK
{
  "categories": [
    "Electronics",
    "Footwear",
    "Sports",
    "Kitchen",
    "Bags",
    "Home",
    "Stationery",
    "Accessories"
  ]
}
```

#### Create Product (Admin Only)
```http
POST /api/products
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "category": "Electronics",
  "stock": 100,
  "imageUrl": "https://...",
  "tags": ["tag1", "tag2"]
}

Response: 201 Created
```

#### Update Product (Admin Only)
```http
PUT /api/products/507f1f77bcf86cd799439011
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 89.99,
  "stock": 50
}

Response: 200 OK
```

#### Delete Product (Admin Only)
```http
DELETE /api/products/507f1f77bcf86cd799439011
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "message": "Product deleted successfully."
}
```

---

### 🛒 Cart Endpoints

#### Get User Cart
```http
GET /api/cart
Authorization: Bearer <token>

Response: 200 OK
{
  "items": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "name": "Gaming Laptop",
      "price": 1299.99,
      "quantity": 1,
      "imageUrl": "https://..."
    }
  ],
  "totalPrice": 1299.99
}
```

#### Add Item to Cart
```http
POST /api/cart/items
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "507f1f77bcf86cd799439011",
  "quantity": 1
}

Response: 200 OK
{
  "items": [...],
  "totalPrice": 1299.99
}
```

**Validation:**
- Product must exist and be active
- Quantity cannot exceed available stock
- Quantity must be positive

#### Update Item Quantity
```http
PUT /api/cart/items/507f1f77bcf86cd799439011
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 2
}

Response: 200 OK
{
  "items": [...],
  "totalPrice": 2599.98
}
```

#### Remove Item from Cart
```http
DELETE /api/cart/items/507f1f77bcf86cd799439011
Authorization: Bearer <token>

Response: 200 OK
{
  "items": [...],
  "totalPrice": 0
}
```

#### Clear Cart
```http
DELETE /api/cart
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Cart cleared successfully."
}
```

---

### 📦 Order Endpoints

#### Create Order (Checkout)
```http
POST /api/orders/checkout
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddress": "123 Main St, New York, NY 10001"
}

Response: 201 Created
{
  "orderId": 1,
  "total": 1299.99,
  "items": 1,
  "message": "Order created successfully."
}
```

**Validation:**
- Cart must not be empty
- All products must be in stock
- Shipping address required

#### Get User Orders
```http
GET /api/orders
Authorization: Bearer <token>

Response: 200 OK
{
  "orders": [
    {
      "id": 1,
      "status": "pending",
      "totalAmount": 1299.99,
      "createdAt": "2024-01-15T10:30:00Z",
      "itemCount": 1
    }
  ]
}
```

#### Get Order Details
```http
GET /api/orders/1
Authorization: Bearer <token>

Response: 200 OK
{
  "id": 1,
  "userId": 5,
  "status": "pending",
  "totalAmount": 1299.99,
  "shippingAddress": "123 Main St, New York, NY 10001",
  "items": [
    {
      "productName": "Gaming Laptop",
      "quantity": 1,
      "unitPrice": 1299.99,
      "subtotal": 1299.99
    }
  ],
  "createdAt": "2024-01-15T10:30:00Z"
}
```

#### Update Order Status (Admin Only)
```http
PATCH /api/orders/1/status
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "confirmed"
}

Response: 200 OK
{
  "message": "Order status updated successfully.",
  "order": {...}
}
```

**Allowed Statuses:** pending, confirmed, shipped, delivered, cancelled

---

### 📊 Report Endpoints (Admin Only)

#### Get All Reports
```http
GET /api/reports
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "dailyRevenue": [...],
  "topSpenders": [...],
  "productRevenue": [...],
  "categorySummary": [...]
}
```

#### Daily Revenue (Last 7 Days)
```http
GET /api/reports/daily-revenue
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "data": [
    {
      "date": "2024-01-09",
      "revenue": 5250.00
    },
    {
      "date": "2024-01-10",
      "revenue": 3100.50
    }
  ]
}
```

#### Top Spenders
```http
GET /api/reports/top-spenders
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "data": [
    {
      "name": "John Doe",
      "total": 5250.00
    },
    {
      "name": "Jane Smith",
      "total": 3100.50
    }
  ]
}
```

#### Product Revenue
```http
GET /api/reports/product-revenue
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "data": [
    {
      "name": "Gaming Laptop",
      "revenue": 3899.97
    },
    {
      "name": "USB Cable",
      "revenue": 450.00
    }
  ]
}
```

#### Category Summary
```http
GET /api/reports/category-summary
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "data": [
    {
      "category": "Electronics",
      "sales": 12500.50
    },
    {
      "category": "Accessories",
      "sales": 3200.25
    }
  ]
}
```

---

## 🔄 Common Request/Response Patterns

### Success Response
```json
{
  "data": {...},
  "message": "Success message"
}
```

### Error Response
```json
{
  "error": "Error description",
  "statusCode": 400
}
```

### Validation Error Response
```json
{
  "errors": [
    {
      "msg": "Invalid email",
      "param": "email",
      "location": "body"
    }
  ]
}
```

---

## 📝 Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - No/invalid token |
| 403 | Forbidden - Insufficient privileges |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 500 | Server Error |

---

## 🔗 Rate Limiting

Currently, no rate limiting is implemented. In production, consider:
- 100 requests per hour for public endpoints
- 1000 requests per hour for authenticated endpoints
- Different limits for admin endpoints

---

## 🔐 Security Notes

- Always use HTTPS in production
- Store JWT tokens securely
- Never expose sensitive data in responses
- Validate all user inputs
- Use strong passwords (min 6 characters)
- Rotate JWT_SECRET regularly
- Keep dependencies updated

---

## 📞 Support

For issues or questions:
1. Check Swagger documentation: `/api-docs`
2. Review error messages
3. Check console logs
4. Review test files for examples

---

**Last Updated:** March 27, 2024
