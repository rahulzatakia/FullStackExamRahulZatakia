# Deployment Guide

## 🚀 Deployment Options

This guide covers deployment strategies for the full-stack e-commerce application.

---

## 1. Docker Deployment (Recommended)

### Prerequisites
- Docker installed
- Docker Compose installed

### Deploy with Docker Compose

```bash
# Clone/navigate to project
cd /var/www/interviewTest

# Create .env files in backend and frontend
# (Use .env.example as template)

# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Docker Images

- **Backend**: node:18-alpine (minimal size)
- **Frontend**: node:18-alpine + Next.js build
- **PostgreSQL**: postgres:15-alpine
- **MongoDB**: mongo:6.0

### Network Access

Within Docker Compose:
- Backend → Postgres: `postgres:5432`
- Backend → MongoDB: `mongodb:27017`
- Frontend → Backend: `http://backend:5000`

---

## 2. Heroku Deployment

### Backend Deployment

```bash
# Install Heroku CLI
brew tap heroku/brew && brew install heroku

# Login to Heroku
heroku login

# Create new app
heroku create ecommerce-api-myname

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set JWT_SECRET=your_secret_key
heroku config:set FRONTEND_URL=https://ecommerce-myname.herokuapp.com

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Frontend Deployment

**Option A: Vercel (Recommended for Next.js)**

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard
# NEXT_PUBLIC_API_URL=https://ecommerce-api-myname.herokuapp.com/api

# View at: https://ecommerce-myname.vercel.app
```

**Option B: Netlify**

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Build
npm run build

# Deploy
netlify deploy --prod

# Configure environment variables in Netlify dashboard
```

---

## 3. AWS Deployment

### Backend on EC2

```bash
# Launch EC2 instance (Ubuntu 22.04)

# Connect via SSH
ssh -i key.pem ubuntu@your_instance_ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install MongoDB
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Clone repository
git clone your_repo_url
cd repository/backend

# Setup application
npm install
cp .env.example .env

# Configure .env with AWS RDS PostgreSQL credentials

# Start with PM2
npm install -g pm2
pm2 start "npm start" --name "ecommerce-api"
pm2 startup
pm2 save
```

### Frontend on CloudFront + S3

```bash
# Build Next.js app
npm run build

# Create S3 bucket
aws s3 mb s3://ecommerce-frontend-myname

# Upload build
aws s3 sync .next/standalone/public s3://ecommerce-frontend-myname \
  --delete \
  --cache-control max-age=31536000

# Create CloudFront distribution pointing to S3
# Set origin domain: ecommerce-frontend-myname.s3.amazonaws.com
# Enable OAI (Origin Access Identity)
```

---

## 4. DigitalOcean App Platform

```bash
# Connect GitHub repository
# Set up Docker build from repository

# Environment variables
JWT_SECRET: your_secret
MONGO_URI: mongodb+srv://...
PG_HOST: your_db_host
PG_DATABASE: ecommerce_db

# Database setup
# Create PostgreSQL cluster
# Create Managed MongoDB cluster

# Deploy
# Push to GitHub, DigitalOcean auto-deploys
```

---

## 5. Environment Configuration for Production

### Backend (.env for production)

```env
# Security
NODE_ENV=production
JWT_SECRET=<generate-strong-random-key>
JWT_EXPIRES_IN=7d

# Server
PORT=5000

# PostgreSQL (RDS or managed service)
PG_HOST=rds-instance.amazonaws.com
PG_PORT=5432
PG_DATABASE=ecommerce_db
PG_USER=dbuser
PG_PASSWORD=<strong-password>
PG_SSL=true

# MongoDB (Atlas or managed service)
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/ecommerce

# Frontend URL
FRONTEND_URL=https://your-frontend-domain.com

# Logging
LOG_LEVEL=info
```

### Frontend (.env.production.local)

```env
NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api
```

---

## 6. CI/CD Pipeline (GitHub Actions)

### Backend Deployment (.github/workflows/backend.yml)

```yaml
name: Deploy Backend

on:
  push:
    branches: [main]
    paths:
      - 'backend/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Build and push Docker image
        uses: docker/build-push-action@v2
        with:
          context: ./backend
          push: true
          tags: your_registry/ecommerce-api:latest
      
      - name: Deploy to Heroku
        env:
          HEROKU_API_KEY: ${{ secrets.HEROKU_API_KEY }}
        run: |
          heroku container:push web --app your-app-name
          heroku container:release web --app your-app-name
```

### Frontend Deployment (.github/workflows/frontend.yml)

```yaml
name: Deploy Frontend

on:
  push:
    branches: [main]
    paths:
      - 'frontend/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## 7. SSL/TLS Certificates

### Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com

# Certificate location: /etc/letsencrypt/live/yourdomain.com/
```

### AWS Certificate Manager

- Free SSL certificates
- Auto-renewal
- Integrate with CloudFront/ALB

---

## 8. Monitoring & Logging

### Application Monitoring

```bash
# PM2 Plus
pm2 plus

# Sentry (Error tracking)
npm install @sentry/node
```

### Log Aggregation

- **CloudWatch**: For AWS deployments
- **New Relic**: Application monitoring
- **DataDog**: Application performance monitoring

---

## 9. Database Backups

### PostgreSQL Automated Backups

```bash
# AWS RDS: Automatic backups enabled by default
# Retention period: 7-35 days

# Manual backup
pg_dump -h host -U user -d database > backup.sql

# Restore
psql -h host -U user -d database < backup.sql
```

### MongoDB Atlas Backups

- Cloud backups included
- 24-hour retention (free tier)
- Hourly snapshots (M10+)

---

## 10. Security Checklist for Production

- [ ] Change all default passwords
- [ ] Enable HTTPS/SSL
- [ ] Set up firewall rules
- [ ] Enable database encryption
- [ ] Set up automated backups
- [ ] Configure rate limiting
- [ ] Enable CORS for specific domains only
- [ ] Set secure HTTP headers
- [ ] Enable database authentication
- [ ] Rotate JWT secrets regularly
- [ ] Set up monitoring and alerts
- [ ] Enable logging
- [ ] Use environment variables for secrets
- [ ] Disable debug mode
- [ ] Set up DDoS protection

---

## 11. Performance Optimization

### Frontend
- Enable caching headers
- Use CDN for static assets
- Compress images
- Enable Gzip compression

### Backend
- Enable query caching
- Use connection pooling
- Add database indexes
- Enable response compression

---

## 12. Scaling

### Horizontal Scaling

```bash
# Multiple backend instances behind load balancer
# Use managed database services
# Use session store (Redis) for distributed sessions
```

### Vertical Scaling

- Increase server resources
- Upgrade database tier
- Increase memory/CPU

---

## 13. Troubleshooting Deployment

### Application won't start
- Check environment variables
- Check database connectivity
- Review logs (tail -f logs)

### Database errors
- Check connection string
- Verify credentials
- Check firewall rules

### Frontend not loading
- Check NEXT_PUBLIC_API_URL
- Verify backend is accessible
- Check CORS configuration

### Performance issues
- Check database indexes
- Review slow queries
- Monitor server resources

---

## 📞 Deployment Support

For specific deployment issues:
1. Review logs in deployment platform
2. Check environment variables
3. Verify database connectivity
4. Test API endpoints manually

---

**Last Updated:** March 27, 2024
