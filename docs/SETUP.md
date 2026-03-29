# Installation & Setup Guide

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v16 or higher ([Download](https://nodejs.org/))
- **npm** or **yarn**: comes with Node.js
- **PostgreSQL**: v12 or higher ([Download](https://www.postgresql.org/download/))
- **MongoDB**: v4.4 or higher ([Download](https://www.mongodb.com/try/download/community))
- **Docker** (optional): For containerized deployment ([Download](https://www.docker.com/products/docker-desktop))

## 🚀 Quick Start

### Option 1: Docker (Recommended - Fastest)

```bash
# Navigate to project root
cd /var/www/interviewTest

# Start all services with one command
docker-compose up

# Wait for services to initialize (about 30 seconds)
# Then access:
# - Frontend: http://localhost:3000
# - Backend: http://localhost:5000
# - API Docs: http://localhost:5000/api-docs
```

### Option 2: Manual Setup

#### Step 1: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env

# Edit .env with your database credentials
# Update these values:
# PG_HOST=localhost
# PG_PORT=5432
# PG_DATABASE=ecommerce_db
# PG_USER=postgres
# PG_PASSWORD=your_password
# MONGO_URI=mongodb://localhost:27017/ecommerce

# Create PostgreSQL database
createdb ecommerce_db

# Setup database schema and seed data
node src/config/dbSetup.js

# Start backend server
npm run dev
# Server will run on http://localhost:5000
```

#### Step 2: Frontend Setup (in a new terminal)

```bash
cd frontend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env.local

# Edit .env.local if backend is on different URL
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Start frontend development server
npm run dev
# App will open on http://localhost:3000
```

## 🗄️ Database Setup (Manual)

### PostgreSQL Setup

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ecommerce_db;

# Create user (if not exists)
CREATE USER app_user WITH PASSWORD 'secure_password';

# Grant privileges
ALTER ROLE app_user WITH CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE ecommerce_db TO app_user;

# Exit
\q
```

### MongoDB Setup

```bash
# MongoDB typically runs locally on port 27017
# If you don't have MongoDB running:

# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0

# Or install MongoDB Community Edition locally
# https://docs.mongodb.com/manual/installation/
```

## 📁 Project Structure

```
interviewTest/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── models/       # Database models
│   │   ├── controllers/  # Business logic
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth & validation
│   │   ├── config/       # Database setup
│   │   └── tests/        # Test suites
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
│
├── frontend/            # Next.js + React + TypeScript
│   ├── app/            # Next.js pages
│   ├── components/     # Reusable components
│   ├── context/        # React contexts
│   ├── utils/          # Utility functions
│   ├── styles/         # CSS modules
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml   # Multi-container orchestration
└── README.md
```

## ✅ Verification Checklist

After installation, verify everything is working:

### Backend
```bash
# Check PostgreSQL connection
pg_isready -h localhost -p 5432

# Check MongoDB connection
mongosh --eval "db.adminCommand('ping')"

# Backend should return 200 OK
curl http://localhost:5000/api/health
# Should return: {"status":"OK","message":"E-Commerce API is running"}

# Check Swagger docs
open http://localhost:5000/api-docs
```

### Frontend
```bash
# Clear Next.js cache if needed
rm -rf .next

# Rebuild
npm run build

# Check for TypeScript errors
npx tsc --noEmit
```

## 🧪 Testing

### Run Backend Tests

```bash
cd backend
npm test

# Run specific test
npm test -- auth.test.js

# With coverage
npm test -- --coverage
```

### Test Critical Features

1. **Authentication**
   - Register: http://localhost:3000/auth/register
   - Login: http://localhost:3000/auth/login

2. **Shopping**
   - Browse products: http://localhost:3000/products
   - Add to cart
   - Checkout

3. **Admin Features**
   - Login with admin account
   - View reports: http://localhost:3000/reports

## 🔧 Troubleshooting

### "Cannot connect to PostgreSQL"
```bash
# Check if PostgreSQL is running
pg_isready

# If not, start it
# macOS with Homebrew
brew services start postgresql

# Linux
sudo service postgresql start

# Windows: Use Services app to start PostgreSQL
```

### "Cannot connect to MongoDB"
```bash
# Check if MongoDB is running
mongosh

# If not, start it
# macOS with Homebrew
brew services start mongodb-community

# Using Docker
docker start mongodb
```

### Frontend CSS errors
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

### Port already in use
```bash
# Find process using port 3000
lsof -i :3000

# Find process using port 5000
lsof -i :5000

# Kill process (replace PID)
kill -9 PID
```

### TypeScript errors in frontend
```bash
# Verify types are installed
npm install @types/node @types/react @types/react-dom

# Clear TypeScript cache
rm -rf .next

# Rebuild
npm run build
```

## 📦 Environment Variables

### Backend (.env)
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# PostgreSQL
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_db
PG_USER=postgres
PG_PASSWORD=postgres

# MongoDB
MONGO_URI=mongodb://localhost:27017/ecommerce

# CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🚀 Build for Production

### Backend
```bash
cd backend
npm run build  # If applicable
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## 📚 Next Steps

1. Read [API Documentation](/backend/README.md)
2. Read [Frontend Documentation](/frontend/README.md)
3. Check [Project Summary](/PROJECT_SUMMARY.md)
4. Review [Deployment Guide](/DEPLOYMENT.md)

## 💡 Tips

- Use `.env.example` as a template for `.env` files
- Keep `.env` files out of version control (see `.gitignore`)
- Always restart servers after changing environment variables
- Use `npm install` after pulling new changes to get updated dependencies

## 🆘 Getting Help

- Check logs: `tail -f backend/logs.txt`
- Review test output: `npm test`
- Check Swagger docs: http://localhost:5000/api-docs/
- Review error messages in browser console (Frontend)

---

**Setup complete! Happy coding! 🎉**
