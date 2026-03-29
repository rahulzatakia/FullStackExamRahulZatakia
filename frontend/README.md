# E-Commerce Frontend

A modern Next.js TypeScript frontend for a complete e-commerce platform with server-side rendering, dynamic routing, and secure authentication.

## 🎨 Features

- **Server-Side Rendering**: Product listing page optimized for SEO
- **Dynamic Routes**: Product detail pages with Next.js dynamic routing
- **TypeScript**: Full type-safety across the application
- **Authentication**: JWT-based user authentication with context API
- **Responsive Design**: Mobile-friendly UI with CSS modules
- **Shopping Experience**: Full cart and checkout workflow
- **Order Management**: View orders and detailed order information
- **Admin Dashboard**: Analytics and reports (admin-only)
- **Real-time Updates**: Seamless cart and user state management

## 📋 Tech Stack

- **Framework**: Next.js 14 with React 18
- **Language**: TypeScript
- **Styling**: CSS Modules
- **HTTP Client**: Axios with interceptors
- **State Management**: React Context API
- **Authentication**: JWT tokens stored in localStorage

## 🚀 Quick Start

### Prerequisites
- Node.js v16+
- Backend API running on `http://localhost:5000`

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

   Frontend will run on `http://localhost:3000`

4. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 📁 Directory Structure

```
app/                      # Next.js App Router
├── page.tsx              # Home page
├── layout.tsx            # Root layout
├── auth/
│   ├── login/page.tsx
│   └── register/page.tsx
├── products/
│   ├── page.tsx          # Product listing (SSR)
│   └── [id]/page.tsx     # Product detail (dynamic)
├── cart/page.tsx
├── checkout/page.tsx
├── orders/
│   ├── page.tsx
│   └── [id]/page.tsx
└── reports/page.tsx

components/               # Reusable components
├── Header.tsx
└── ProtectedRoute.tsx

context/                  # React Context
└── AuthContext.tsx

utils/                    # Utilities
└── api.ts               # Axios API client

styles/                  # CSS Modules
├── globals.css
├── Header.module.css
├── Auth.module.css
└── ...

next.config.js           # Next.js configuration
tsconfig.json            # TypeScript config
```

## 🔑 Key Features

### 1. SSR Product Listing
- Server-side rendering for SEO optimization
- Pagination support
- Real-time search and filtering
- Category-based browsing

### 2. Authentication System
- Secure login/registration
- JWT token management
- Protected routes
- Role-based access (admin/customer)
- Automatic logout on token expiry

### 3. Shopping Cart
- Add/remove products
- Update quantities
- Real-time total calculation
- Persistent cart via API

### 4. Checkout Process
- Shipping address form
- Order summary
- One-click checkout
- Order confirmation

### 5. Order Management
- Order history listing
- Detailed order view
- Order status tracking
- Item-wise breakdown

### 6. Admin Reports
- Daily revenue analytics
- Top spenders list
- Product revenue breakdown
- Category-wise sales summary

## 🔗 API Integration

### API Client Setup (`utils/api.ts`)
```typescript
// Axios instance with interceptors
// Automatically adds JWT token to all requests
// Base URL configurable via environment
```

### Authentication Flow
1. User registers/logs in
2. Token stored in localStorage
3. Token attached to all API requests
4. User state managed via Context
5. Protected routes check authentication

## 🎨 Styling

- **CSS Modules**: Scoped component styles
- **Global CSS**: Base styles and utilities
- **Responsive Design**: Mobile-first approach
- **Theme Colors**:
  - Primary: #007bff (Blue)
  - Success: #28a745 (Green)
  - Danger: #dc3545 (Red)

## 🔒 Security

- **Token Storage**: localStorage (consider secure cookies for production)
- **Protected Routes**: Components verify authentication
- **Role-Based Access**: Admin features protected
- **Input Validation**: Form validation on client-side
- **CORS**: Configured for backend origin

## ⚙️ Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 📱 Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🧪 Testing

Frontend is tested through API integration:
1. Authentication flows
2. Product browsing and searching
3. Cart operations
4. Checkout process
5. Order viewing
6. Admin access

Run backend tests to verify API contracts.

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect repository to Vercel
3. Set `NEXT_PUBLIC_API_URL` environment variable
4. Auto-deploy on push

### Self-Hosted
```bash
npm run build
npm start
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📝 Pages

### Public Pages
- `/` - Home page with features
- `/products` - Product listing (SSR)
- `/products/[id]` - Product details
- `/auth/login` - Login form
- `/auth/register` - Registration form

### Protected Pages
- `/cart` - Shopping cart
- `/checkout` - Checkout process
- `/orders` - Order history
- `/orders/[id]` - Order details
- `/reports` - Admin analytics

## 🔌 API Dependencies

Frontend expects these backend endpoints:

**Auth**
- POST `/auth/register`
- POST `/auth/login`
- GET `/auth/me`

**Products**
- GET `/products`
- GET `/products/:id`
- GET `/products/categories`

**Cart**
- GET `/cart`
- POST `/cart/items`
- PUT `/cart/items/:productId`
- DELETE `/cart/items/:productId`
- DELETE `/cart`

**Orders**
- POST `/orders/checkout`
- GET `/orders`
- GET `/orders/:id`

**Reports**
- GET `/reports` (admin)

## 🐛 Troubleshooting

### API Connection Issues
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Ensure backend is running on correct port
- Verify CORS configuration in backend

### Authentication Issues
- Check JWT token in localStorage (DevTools)
- Verify token hasn't expired
- Check server JWT_SECRET matches

### Build Issues
- Clear `.next` folder: `rm -rf .next`
- Clear node_modules: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npx tsc --noEmit`

## 📚 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Context API](https://react.dev/reference/react/useContext)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Axios Documentation](https://axios-http.com/)

---

**Happy Shopping! 🛍️**
