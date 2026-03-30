# Development Guide

This guide covers development workflows, best practices, and troubleshooting for the Auth Startup project.

## 🛠️ Development Environment Setup

### Prerequisites Installation

#### Node.js & npm
```bash
# Install Node.js 18+ (recommended: use nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

#### PostgreSQL
```bash
# macOS (using Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Ubuntu/Debian
sudo apt update
sudo apt install postgresql-15 postgresql-contrib

# Create database
createdb auth_db
```

#### Flutter (for mobile development)
```bash
# Download Flutter SDK
git clone https://github.com/flutter/flutter.git -b stable
export PATH="$PATH:`pwd`/flutter/bin"

# Verify installation
flutter doctor
```

### IDE Setup

#### VS Code Extensions
- **Backend**: TypeScript, Prisma, ESLint, Prettier
- **Web**: ES7+ React/Redux/React-Native snippets, Tailwind CSS IntelliSense
- **Mobile**: Flutter, Dart

#### IntelliJ/Android Studio
- Flutter plugin
- Dart plugin

## 🚀 Development Workflows

### Backend Development

#### Starting the Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npx prisma migrate dev
npm run dev
```

#### Database Operations
```bash
# Generate Prisma client
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name migration_name

# Reset database (development only)
npx prisma migrate reset

# View database in Prisma Studio
npx prisma studio
```

#### API Testing
```bash
# Health check
curl http://localhost:3001/health

# Test signup
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

### Web Development

#### Starting the Web App
```bash
cd web
npm install
cp .env.example .env.local
# Edit .env.local with your configuration
npm run dev
```

#### Building and Testing
```bash
# Build for production
npm run build

# Run tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
npm run lint:fix
```

### Mobile Development

#### Starting the Mobile App
```bash
cd mobile
flutter pub get
flutter run
```

#### Platform-Specific Commands
```bash
# iOS (requires macOS and Xcode)
flutter run -d ios
flutter build ios

# Android
flutter run -d android
flutter build apk
flutter build appbundle

# Web (for testing)
flutter run -d chrome
```

#### Flutter Development Tips
```bash
# Hot reload: Press 'r' in terminal
# Hot restart: Press 'R' in terminal
# Quit: Press 'q' in terminal

# Clean build
flutter clean
flutter pub get

# Analyze code
flutter analyze

# Format code
flutter format .
```

## 🔧 Configuration Management

### Environment Variables

#### Backend (.env)
```env
# Required
DATABASE_URL="postgresql://user:pass@localhost:5432/auth_db"
PASETO_SECRET_KEY="generate-a-secure-key"

# Email (choose one)
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# SMS (optional)
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890

# Optional
PORT=3001
NODE_ENV=development
OTP_EXPIRY_MINUTES=5
MAX_OTP_ATTEMPTS=5
```

#### Web (.env.local)
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
NEXT_PUBLIC_APP_NAME="Auth App"
```

#### Mobile (lib/utils/constants.dart)
```dart
// Update baseUrl for different environments
static const String baseUrl = 'http://localhost:3001/api'; // Development
static const String baseUrl = 'https://your-api.com/api';   // Production
```

## 🧪 Testing Strategy

### Backend Testing
```bash
cd backend

# Unit tests
npm test

# Integration tests
npm run test:integration

# Coverage report
npm run test:coverage

# Watch mode
npm run test:watch
```

### Web Testing
```bash
cd web

# Unit tests
npm test

# E2E tests (if configured)
npm run test:e2e

# Component testing
npm run test:components
```

### Mobile Testing
```bash
cd mobile

# Unit tests
flutter test

# Integration tests
flutter test integration_test/

# Widget tests
flutter test test/widget_test.dart
```

## 🐛 Debugging

### Backend Debugging

#### Logs
```bash
# View logs in development
tail -f backend/logs/combined.log
tail -f backend/logs/error.log
```

#### Database Issues
```bash
# Check database connection
npx prisma db pull

# View current schema
npx prisma db seed

# Reset and reseed
npx prisma migrate reset --force
```

#### Common Issues
1. **Port already in use**: Change PORT in .env or kill process
2. **Database connection**: Check DATABASE_URL and PostgreSQL status
3. **OTP not sending**: Verify email/SMS service credentials

### Web Debugging

#### Next.js Issues
```bash
# Clear Next.js cache
rm -rf .next

# Check build errors
npm run build

# Analyze bundle
npm run analyze
```

#### Common Issues
1. **API connection**: Check NEXT_PUBLIC_API_BASE_URL
2. **Hydration errors**: Check server/client rendering differences
3. **Build failures**: Check TypeScript errors

### Mobile Debugging

#### Flutter Issues
```bash
# Clean and rebuild
flutter clean
flutter pub get
flutter run

# Check dependencies
flutter pub deps

# Doctor check
flutter doctor -v
```

#### Platform-Specific Issues

**iOS**:
```bash
# Clean iOS build
cd ios && rm -rf build/ && cd ..
flutter clean
flutter run -d ios
```

**Android**:
```bash
# Clean Android build
cd android && ./gradlew clean && cd ..
flutter clean
flutter run -d android
```

## 📦 Package Management

### Backend Dependencies
```bash
# Add production dependency
npm install package-name

# Add development dependency
npm install -D package-name

# Update dependencies
npm update

# Audit security
npm audit
npm audit fix
```

### Web Dependencies
```bash
# Add dependency
npm install package-name

# Add dev dependency
npm install -D package-name

# Update Next.js
npm install next@latest react@latest react-dom@latest
```

### Mobile Dependencies
```bash
# Add dependency
flutter pub add package_name

# Add dev dependency
flutter pub add -d package_name

# Update dependencies
flutter pub upgrade

# Get dependencies
flutter pub get
```

## 🔄 Git Workflow

### Branch Strategy
```bash
# Main branches
main          # Production-ready code
develop       # Integration branch

# Feature branches
feature/auth-system
feature/user-profile
bugfix/otp-validation
hotfix/security-patch
```

### Commit Convention
```bash
# Format: type(scope): description
git commit -m "feat(auth): add OTP verification"
git commit -m "fix(web): resolve login form validation"
git commit -m "docs(readme): update installation guide"

# Types: feat, fix, docs, style, refactor, test, chore
```

### Pre-commit Hooks
```bash
# Install husky (if not already done)
npm install -D husky
npx husky install

# Add pre-commit hook
npx husky add .husky/pre-commit "npm run lint && npm test"
```

## 🚀 Deployment

### Development Deployment
```bash
# Using Docker Compose
docker-compose up -d

# Check services
docker-compose ps
docker-compose logs backend
docker-compose logs web
```

### Production Deployment

#### Backend (Node.js)
```bash
# Build
npm run build

# Start with PM2
npm install -g pm2
pm2 start dist/server.js --name auth-backend
pm2 save
pm2 startup
```

#### Web (Vercel)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

#### Mobile (App Stores)
```bash
# iOS
flutter build ios --release
# Upload to App Store Connect

# Android
flutter build appbundle --release
# Upload to Google Play Console
```

## 📊 Monitoring & Logging

### Backend Monitoring
```bash
# PM2 monitoring
pm2 monit

# Logs
pm2 logs auth-backend

# Restart
pm2 restart auth-backend
```

### Database Monitoring
```bash
# PostgreSQL stats
SELECT * FROM pg_stat_activity;

# Connection count
SELECT count(*) FROM pg_stat_activity;
```

### Performance Monitoring
- **Backend**: Winston logs + external monitoring (DataDog, New Relic)
- **Web**: Vercel Analytics or Google Analytics
- **Mobile**: Firebase Analytics or Crashlytics

## 🔒 Security Best Practices

### Environment Security
- Never commit `.env` files
- Use strong, unique secrets for production
- Rotate secrets regularly
- Use environment-specific configurations

### Code Security
- Keep dependencies updated
- Run security audits regularly
- Validate all inputs
- Use HTTPS in production
- Implement rate limiting
- Log security events

### Database Security
- Use connection pooling
- Implement proper indexing
- Regular backups
- Monitor for unusual activity

## 📚 Additional Resources

- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Next.js Documentation](https://nextjs.org/docs)
- [Flutter Documentation](https://flutter.dev/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Prisma Documentation](https://www.prisma.io/docs/)

## 🆘 Troubleshooting

### Common Error Solutions

#### "Port 3001 already in use"
```bash
# Find and kill process
lsof -ti:3001 | xargs kill -9
# Or change port in backend/.env
```

#### "Database connection failed"
```bash
# Check PostgreSQL status
brew services list | grep postgresql
# Restart if needed
brew services restart postgresql@15
```

#### "Flutter command not found"
```bash
# Add to PATH
export PATH="$PATH:/path/to/flutter/bin"
# Add to ~/.bashrc or ~/.zshrc
```

#### "Prisma client not generated"
```bash
cd backend
npx prisma generate
npm run build
```

For more specific issues, check the logs and error messages, or create an issue in the repository.