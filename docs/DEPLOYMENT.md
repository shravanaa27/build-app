# Deployment Guide

This guide covers deployment strategies for all components of the Auth Startup project across different environments.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Frontend  │    │   Mobile Apps   │    │   Admin Panel   │
│   (Next.js)     │    │   (Flutter)     │    │   (Future)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Load Balancer │
                    │   (Nginx/ALB)   │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Backend API   │
                    │   (Node.js)     │
                    └─────────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   PostgreSQL    │    │     Redis       │    │   File Storage  │
│   (Primary DB)  │    │   (Cache/Queue) │    │   (S3/MinIO)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Deployment Options

### Option 1: Docker Compose (Recommended for Development)
```bash
# Clone and configure
git clone <repository-url>
cd auth-startup
cp backend/.env.example backend/.env
cp web/.env.example web/.env.local

# Deploy
docker-compose up -d
```

### Option 2: Cloud Deployment (Production)
- **Backend**: Railway, Render, or AWS ECS
- **Web**: Vercel, Netlify, or AWS Amplify
- **Database**: Railway PostgreSQL, AWS RDS, or Supabase
- **Mobile**: App Store & Google Play Store

## 🔧 Environment Configuration

### Development Environment
```env
# Backend (.env)
NODE_ENV=development
DATABASE_URL=postgresql://user:pass@localhost:5432/auth_db
PASETO_SECRET_KEY=dev-secret-key
ALLOWED_ORIGINS=http://localhost:3000

# Web (.env.local)
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
NODE_ENV=development
```

### Staging Environment
```env
# Backend
NODE_ENV=staging
DATABASE_URL=postgresql://user:pass@staging-db:5432/auth_db
PASETO_SECRET_KEY=staging-secret-key
ALLOWED_ORIGINS=https://staging.yourapp.com

# Web
NEXT_PUBLIC_API_BASE_URL=https://api-staging.yourapp.com/api
NODE_ENV=production
```

### Production Environment
```env
# Backend
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-db:5432/auth_db
PASETO_SECRET_KEY=super-secure-production-key
ALLOWED_ORIGINS=https://yourapp.com,https://www.yourapp.com

# Web
NEXT_PUBLIC_API_BASE_URL=https://api.yourapp.com/api
NODE_ENV=production
```

## 🐳 Docker Deployment

### Production Docker Compose
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: auth_db
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/auth_db
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

  web:
    build:
      context: ./web
      dockerfile: Dockerfile.prod
    environment:
      NEXT_PUBLIC_API_BASE_URL: https://api.yourapp.com/api
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl
    depends_on:
      - backend
      - web
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### Production Dockerfile (Backend)
```dockerfile
# backend/Dockerfile.prod
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

FROM node:18-alpine AS runner

WORKDIR /app
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

COPY --from=builder /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN npm run build
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

CMD ["npm", "start"]
```

## ☁️ Cloud Deployment

### Backend Deployment

#### Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway link
railway up
```

#### Render
```yaml
# render.yaml
services:
  - type: web
    name: auth-backend
    env: node
    buildCommand: npm install && npm run build
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        fromDatabase:
          name: auth-db
          property: connectionString
```

#### AWS ECS (with Terraform)
```hcl
# main.tf
resource "aws_ecs_cluster" "auth_cluster" {
  name = "auth-cluster"
}

resource "aws_ecs_task_definition" "auth_backend" {
  family                   = "auth-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = 256
  memory                   = 512

  container_definitions = jsonencode([
    {
      name  = "auth-backend"
      image = "your-registry/auth-backend:latest"
      portMappings = [
        {
          containerPort = 3001
          hostPort      = 3001
        }
      ]
      environment = [
        {
          name  = "NODE_ENV"
          value = "production"
        }
      ]
    }
  ])
}
```

### Web Frontend Deployment

#### Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd web
vercel --prod
```

#### Netlify
```toml
# netlify.toml
[build]
  base = "web/"
  command = "npm run build"
  publish = ".next"

[build.environment]
  NEXT_PUBLIC_API_BASE_URL = "https://api.yourapp.com/api"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### AWS Amplify
```yaml
# amplify.yml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - cd web
        - npm install
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: web/.next
    files:
      - '**/*'
  cache:
    paths:
      - web/node_modules/**/*
```

### Database Deployment

#### Managed PostgreSQL (Recommended)
- **Railway**: Built-in PostgreSQL
- **Supabase**: PostgreSQL with additional features
- **AWS RDS**: Fully managed PostgreSQL
- **Google Cloud SQL**: Managed PostgreSQL

#### Self-hosted PostgreSQL
```bash
# Using Docker
docker run -d \
  --name postgres \
  -e POSTGRES_DB=auth_db \
  -e POSTGRES_USER=auth_user \
  -e POSTGRES_PASSWORD=secure_password \
  -v postgres_data:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:15-alpine
```

## 📱 Mobile App Deployment

### iOS Deployment (App Store)

#### Prerequisites
- Apple Developer Account ($99/year)
- Xcode 14+ on macOS
- iOS Distribution Certificate
- App Store Connect access

#### Build and Deploy
```bash
cd mobile

# Build for iOS
flutter build ios --release

# Archive and upload (via Xcode)
# 1. Open ios/Runner.xcworkspace in Xcode
# 2. Select "Any iOS Device" as target
# 3. Product → Archive
# 4. Upload to App Store Connect
# 5. Submit for review
```

#### Automated iOS Deployment (Fastlane)
```ruby
# ios/fastlane/Fastfile
default_platform(:ios)

platform :ios do
  desc "Build and upload to App Store"
  lane :release do
    build_app(
      workspace: "Runner.xcworkspace",
      scheme: "Runner",
      export_method: "app-store"
    )
    upload_to_app_store(
      skip_metadata: true,
      skip_screenshots: true
    )
  end
end
```

### Android Deployment (Google Play)

#### Prerequisites
- Google Play Developer Account ($25 one-time)
- Android signing key
- Google Play Console access

#### Build and Deploy
```bash
cd mobile

# Generate signing key (first time only)
keytool -genkey -v -keystore ~/upload-keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias upload

# Configure signing (android/key.properties)
storePassword=your-store-password
keyPassword=your-key-password
keyAlias=upload
storeFile=/path/to/upload-keystore.jks

# Build for Android
flutter build appbundle --release

# Upload to Google Play Console
# 1. Go to Google Play Console
# 2. Select your app
# 3. Go to Release → Production
# 4. Upload build/app/outputs/bundle/release/app-release.aab
# 5. Submit for review
```

#### Automated Android Deployment (Fastlane)
```ruby
# android/fastlane/Fastfile
default_platform(:android)

platform :android do
  desc "Build and upload to Google Play"
  lane :release do
    gradle(
      task: "bundle",
      build_type: "Release"
    )
    upload_to_play_store(
      track: "production",
      aab: "../build/app/outputs/bundle/release/app-release.aab"
    )
  end
end
```

## 🔒 Security Configuration

### SSL/TLS Setup

#### Let's Encrypt (Free SSL)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourapp.com -d www.yourapp.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

#### Nginx Configuration
```nginx
# nginx.conf
server {
    listen 80;
    server_name yourapp.com www.yourapp.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourapp.com www.yourapp.com;

    ssl_certificate /etc/letsencrypt/live/yourapp.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourapp.com/privkey.pem;

    # Web frontend
    location / {
        proxy_pass http://web:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Backend API
    location /api {
        proxy_pass http://backend:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Environment Security
```bash
# Generate secure secrets
openssl rand -base64 32  # For PASETO_SECRET_KEY
openssl rand -hex 16     # For session secrets

# Set proper file permissions
chmod 600 .env
chmod 600 docker-compose.yml
```

## 📊 Monitoring & Logging

### Application Monitoring

#### Backend Monitoring
```javascript
// backend/src/utils/monitoring.js
import winston from 'winston';

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

#### Health Checks
```bash
# Backend health check
curl -f http://localhost:3001/health || exit 1

# Database health check
pg_isready -h localhost -p 5432 -U auth_user

# Web health check
curl -f http://localhost:3000 || exit 1
```

### Log Management

#### Centralized Logging (ELK Stack)
```yaml
# docker-compose.logging.yml
version: '3.8'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.5.0
    environment:
      - discovery.type=single-node
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:8.5.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf

  kibana:
    image: docker.elastic.co/kibana/kibana:8.5.0
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch
```

## 🔄 CI/CD Pipeline

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Test Backend
        run: |
          cd backend
          npm install
          npm test
      
      - name: Test Web
        run: |
          cd web
          npm install
          npm test

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway login --token ${{ secrets.RAILWAY_TOKEN }}
          railway up --service backend

  deploy-web:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          cd web
          vercel --token ${{ secrets.VERCEL_TOKEN }} --prod

  deploy-mobile:
    needs: test
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.10.0'
      
      - name: Build iOS
        run: |
          cd mobile
          flutter build ios --release --no-codesign
      
      - name: Build Android
        run: |
          cd mobile
          flutter build appbundle --release
```

## 🚨 Disaster Recovery

### Backup Strategy
```bash
# Database backup
pg_dump -h localhost -U auth_user auth_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Automated daily backups
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h $DB_HOST -U $DB_USER $DB_NAME > /backups/backup_$DATE.sql
aws s3 cp /backups/backup_$DATE.sql s3://your-backup-bucket/
```

### Recovery Procedures
```bash
# Restore from backup
psql -h localhost -U auth_user -d auth_db < backup_20240101_120000.sql

# Point-in-time recovery (if using WAL-E or similar)
wal-e backup-fetch /var/lib/postgresql/data LATEST
```

## 📈 Scaling Considerations

### Horizontal Scaling
- Load balancer (Nginx, AWS ALB)
- Multiple backend instances
- Database read replicas
- CDN for static assets

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Implement caching (Redis)
- Connection pooling

### Auto-scaling (AWS)
```hcl
# Auto Scaling Group
resource "aws_autoscaling_group" "backend" {
  name                = "auth-backend-asg"
  vpc_zone_identifier = var.subnet_ids
  target_group_arns   = [aws_lb_target_group.backend.arn]
  health_check_type   = "ELB"

  min_size         = 2
  max_size         = 10
  desired_capacity = 3

  launch_template {
    id      = aws_launch_template.backend.id
    version = "$Latest"
  }
}
```

## 🔍 Troubleshooting Deployment

### Common Issues

#### Backend Won't Start
```bash
# Check logs
docker logs auth-backend

# Common fixes
- Verify DATABASE_URL format
- Check PostgreSQL connection
- Ensure all environment variables are set
- Run database migrations
```

#### Web App Build Fails
```bash
# Check Next.js build
cd web
npm run build

# Common fixes
- Verify API_BASE_URL is set
- Check for TypeScript errors
- Clear .next cache
- Update dependencies
```

#### Mobile App Won't Build
```bash
# Flutter doctor
flutter doctor -v

# Common fixes
- Update Flutter SDK
- Clear build cache: flutter clean
- Check platform-specific requirements
- Verify signing configuration
```

#### Database Connection Issues
```bash
# Test connection
psql -h hostname -U username -d database_name

# Common fixes
- Check firewall rules
- Verify connection string
- Ensure database is running
- Check SSL requirements
```

For additional support, refer to the platform-specific documentation or create an issue in the repository.