# Troubleshooting & Common Issues

## 🔍 Common Issues & Solutions

### Frontend Issues

#### Issue: "Cannot find module '@/styles/[Name].module.css'"
**Status**: ✅ RESOLVED

**Cause**: TypeScript CSS module type declarations missing

**Solution**:
1. Ensure `css.d.ts` exists in root of frontend directory
2. Verify `tsconfig.json` includes `"include": ["css.d.ts", "**/*.ts", "**/*.tsx"]`
3. Ensure `"moduleResolution": "node"`

**Files to Check**:
- `/frontend/css.d.ts` - Should contain CSS module declarations
- `/frontend/tsconfig.json` - Should have correct settings

#### Issue: "Cannot find module '@types/node'"
**Status**: ✅ RESOLVED

**Cause**: Incorrect `moduleResolution` setting

**Solution**:
1. Change `"moduleResolution": "bundler"` to `"moduleResolution": "node"`
2. Install @types/node: `npm install --save-dev @types/node`

#### Issue: CSS not loading in production build
**Symptoms**: Styles disappear after `npm run build`

**Cause**: CSS module imports not properly resolved

**Solution**:
1. Verify CSS module files exist with `.module.css` extension
2. Check import statements match file names exactly
3. Clear `.next` directory: `rm -rf .next`
4. Rebuild: `npm run build`

#### Issue: Build fails with "Isolated modules error"
**Cause**: Re-exports without type annotations

**Solution**:
```typescript
// ❌ Wrong
export { default as MyComponent } from './MyComponent'

// ✅ Correct
import MyComponent from './MyComponent'
export { MyComponent }
```

#### Issue: NextJS Hydration mismatch
**Symptoms**: Content differs between server and client

**Common Cause**: Using browser APIs during SSR

**Solution**:
```typescript
import dynamic from 'next/dynamic'

// Lazy load components that use browser APIs
const CartComponent = dynamic(() => import('@/components/Cart'), {
  ssr: false
})
```

---

### Backend Issues

#### Issue: "Cannot connect to PostgreSQL"
**Symptoms**: 
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solutions**:

```bash
# Check if PostgreSQL is running
pg_isready -h localhost -p 5432

# If not running, start it:
# macOS with Homebrew
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows - Use Services app or:
net start PostgreSQL
```

#### Issue: "FATAL: role 'postgres' does not exist"
**Cause**: PostgreSQL user not created or deleted

**Solution**:
```bash
# Access PostgreSQL as system user
sudo -u postgres psql

# Create role
CREATE ROLE app_user WITH PASSWORD 'password' LOGIN;
GRANT ALL PRIVILEGES ON DATABASE ecommerce_db TO app_user;

# Exit
\q
```

#### Issue: "Cannot connect to MongoDB"
**Symptoms**:
```
MongoServerError: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions**:

```bash
# Check if MongoDB is running
mongosh

# If not, start it:
# macOS with Homebrew
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0
```

#### Issue: JWT Token expires immediately
**Cause**: Incorrect JWT_EXPIRES_IN format

**Solution**:
```bash
# Valid formats:
# '7d' (7 days)
# '24h' (24 hours)  
# '3600' (seconds)

# Update .env
JWT_EXPIRES_IN=7d
```

#### Issue: "Port 5000 already in use"
**Symptoms**:
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution**:
```bash
# Find process using port
lsof -i :5000

# Kill process (replace PID)
kill -9 PID

# Or use different port:
PORT=5001 npm start
```

#### Issue: CORS errors between frontend and backend
**Symptoms**:
```
Access to XMLHttpRequest blocked by CORS policy
```

**Cause**: CORS not properly configured

**Solution**:

Update `backend/src/app.js`:
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
```

Update `.env`:
```
FRONTEND_URL=http://localhost:3000
```

#### Issue: "Cannot find module" for custom models
**Cause**: Incorrect import path

**Solution**:
```javascript
// ❌ Wrong
const User = require('./models/sql/User')

// ✅ Correct (relative path from current file)
const User = require('./models/sql/User.js')

// ✅ Also correct
const User = require('../models/sql/User')
```

---

### Database Issues

#### Issue: PostgreSQL migration fails
**Symptoms**: Tables not created

**Solution**:
```bash
# Manually create schema
cd backend
node src/config/dbSetup.js

# Or manually run queries
psql -U postgres -d ecommerce_db -f schema.sql
```

#### Issue: MongoDB connection timeout
**Symptoms**:
```
MongoServerError: connection timeout
```

**Solutions**:

1. Verify MongoDB is running
2. Check connection string format:
   ```
   mongodb://localhost:27017/ecommerce  // Local
   mongodb+srv://user:pass@cluster.mongodb.net/db  // Atlas
   ```
3. Verify firewall allows port 27017
4. Increase timeout in connection:
   ```javascript
   mongoose.connect(uri, {
     serverSelectionTimeoutMS: 5000,
     connectTimeoutMS: 10000
   })
   ```

#### Issue: Duplicate key error on unique constraint
**Symptoms**:
```sql
duplicate key value violates unique constraint
```

**Solution**:
```bash
# For user email duplicates
psql -U postgres -d ecommerce_db

# Delete duplicate
DELETE FROM users WHERE email = 'duplicate@example.com';

# Retry operation
```

---

### Development Issues

#### Issue: "npm install" fails
**Solutions**:

```bash
# Clear cache
npm cache clean --force

# Delete node_modules and lock file
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

#### Issue: Development server won't start
**Common Causes**:
- Port already in use
- Dependencies not installed
- Environment variables not set

**Solution**:
```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with correct values
npm run dev

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

#### Issue: Hot reload not working
**Cause**: File watcher limit exceeded

**Solution (Linux)**:
```bash
# Increase file watcher limit
echo fs.inotify.max_user_watches=524288 | \
  sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

#### Issue: TypeScript errors persist after fix
**Solution**:
```bash
# Clear TypeScript cache
rm -rf .next
rm -rf dist
rm -rf .tsc-out

# Reinstall dependencies
rm -rf node_modules
npm install

# Rebuild
npm run build
```

---

### Docker Issues

#### Issue: Docker container won't start
**Symptoms**:
```
Container exited with code 1
```

**Solutions**:

```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs postgres

# Rebuild images
docker-compose build --no-cache

# Replace
docker-compose down -v
docker-compose up
```

#### Issue: Cannot connect between Docker services
**Cause**: Incorrect service names in connection strings

**Solution**:

Within Docker Compose, use service names:
```
✅ postgres:5432       (NOT localhost:5432)
✅ mongodb:27017       (NOT localhost:27017)
✅ backend:5000        (NOT localhost:5000)
```

#### Issue: Volumes not syncing in Docker
**Solution**:
```bash
# Remove and recreate volumes
docker-compose down -v
docker-compose up

# Or check volume permissions
docker exec -it container_name ls -la /app
```

---

### Testing Issues

#### Issue: Tests fail with "Cannot find module"
**Cause**: Jest configuration incorrect

**Solution**:

Check `backend/package.json`:
```json
{
  "jest": {
    "testEnvironment": "node",
    "collectCoverageFrom": ["src/**/*.js"],
    "testMatch": ["**/__tests__/**/*.js", "**/?(*.)+(spec|test).js"]
  }
}
```

#### Issue: MongoDB test database connection fails
**Cause**: MongoDB not running during tests

**Solution**:
```bash
# Start MongoDB before tests
mongosh

# In another terminal
npm test

# Or use in-memory MongoDB for testing
npm install --save-dev mongodb-memory-server
```

---

### Performance Issues

#### Issue: Database queries are slow
**Symptoms**: API responses take > 1 second

**Analysis**:

```sql
-- Check for missing indexes
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 1;

-- Add index if needed
CREATE INDEX idx_orders_user_id ON orders(user_id);
```

**Solutions**:
1. Add indexes on frequently queried columns
2. Use EXPLAIN to analyze query plans
3. Limit result sets with pagination
4. Add caching layer (Redis)

#### Issue: Frontend builds are slow
**Cause**: Large dependencies or missing optimizations

**Solutions**:
```bash
# Analyze bundle size
npm install --save-dev next-bundle-analyzer

# Minify and optimize
npm run build

# Use dynamic imports
import dynamic from 'next/dynamic'
```

---

## 🆘 Debugging Strategies

### Backend Debugging

```javascript
// Add detailed logging
console.log('Variables:', { userId, cartItems, total })

// Use debugger
debugger;
// Then run: node --inspect src/server.js

// Check middleware order
app.use(middleware1)
app.use(middleware2)  // Order matters!
app.use(routes)
```

### Frontend Debugging

```typescript
// Use React DevTools
// Install: React Developer Tools browser extension

// Use Next.js middleware debug
console.log('[middleware]', request.nextUrl.pathname)

// Use Network tab in browser
// Check: Request headers, Response status, Payload

// Use localStorage inspection
localStorage.setItem('debug', 'true')
if (localStorage.getItem('debug')) {
  console.log('Debug mode enabled')
}
```

---

## 📊 Health Checks

### Verify Everything is Running

```bash
# Backend health
curl http://localhost:5000/api/health

# Should return:
# {"status":"OK","message":"E-Commerce API is running"}

# Frontend is accessible
curl http://localhost:3000

# PostgreSQL is running
pg_isready -h localhost -p 5432

# MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Check API docs
curl http://localhost:5000/api-docs | grep -i swagger
```

---

## 📋 Pre-Deployment Checklist

- [ ] All environment variables set correctly
- [ ] Database backups created
- [ ] SSL certificates installed if using HTTPS
- [ ] CORS configured for production domain
- [ ] Error logging configured
- [ ] Rate limiting implemented
- [ ] Security headers configured
- [ ] All tests passing
- [ ] Build successful with no warnings
- [ ] Secrets not committed to git

---

## 🆘 Getting Help

1. **Check logs first**
   ```bash
   # Backend
   tail -f backend/logs.txt
   
   # Docker
   docker-compose logs -f
   ```

2. **Review test output**
   ```bash
   npm test -- --verbose
   ```

3. **Check API documentation**
   - Visit http://localhost:5000/api-docs

4. **Review relevant README**
   - [Backend README](./backend/README.md)
   - [Frontend README](./frontend/README.md)

5. **Search similar issues**
   - GitHub Issues
   - Stack Overflow
   - npm package documentation

---

## 📞 Quick Reference

| Issue | Quick Fix |
|-------|-----------|
| TypeScript errors | `rm -rf .next && npm run build` |
| Port in use | `lsof -i :PORT` then `kill -9 PID` |
| DB connection fails | Verify service running: `pg_isready`, `mongosh` |
| CORS errors | Check FRONTEND_URL in .env |
| Module not found | Check import path and file exists |
| Build fails | Clear cache: `rm -rf node_modules .next` |
| Docker issues | `docker-compose down -v && docker-compose up` |

---

**Last Updated:** March 27, 2024
