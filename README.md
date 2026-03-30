# Auth Startup - Phase 1: Authentication System

A scalable, multi-platform authentication system built with modern technologies for startup growth. This is Phase 1 focusing on secure user login with OTP verification.

## 🏗️ Architecture Overview

This project follows a **monorepo structure** designed for scalability:

```
auth-startup/
├── backend/          # Node.js/Express API with PostgreSQL
├── web/             # Next.js web application
├── mobile/          # Flutter mobile app (iOS/Android)
├── shared/          # Shared types and utilities
├── docs/            # Documentation
└── docker-compose.yml # Development environment
```

## 🚀 Features

### ✅ Phase 1 (Current)
- **Secure Authentication**: OTP-based login/signup
- **Multi-Platform**: Web (Next.js) + Mobile (Flutter)
- **Backend API**: RESTful API with PostgreSQL
- **Email/Phone Support**: Users can authenticate with either
- **Security**: PASETO tokens, rate limiting, input validation
- **Modern UI**: Responsive design with Tailwind CSS
- **Type Safety**: Full TypeScript support

### 🔮 Future Phases
- **Phase 2**: Core application features
- **Phase 3**: Scaling and optimization (Redis, microservices)

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: PASETO tokens
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate limiting
- **Notifications**: Nodemailer (email) + Twilio (SMS)

### Web Frontend
- **Framework**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context + React Query
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **UI Components**: Custom components with modern design

### Mobile App
- **Framework**: Flutter 3.10+
- **Language**: Dart
- **State Management**: Provider
- **HTTP Client**: Dio
- **Secure Storage**: Flutter Secure Storage
- **Navigation**: Go Router
- **UI**: Material Design 3

### Shared
- **Types**: TypeScript interfaces
- **Validation**: Shared validation utilities
- **Constants**: API endpoints and patterns

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Flutter 3.10+ (for mobile development)
- Docker & Docker Compose (recommended)

### Option 1: Docker Development (Recommended)

1. **Clone and setup**:
   ```bash
   git clone <repository-url>
   cd auth-startup
   cp backend/.env.example backend/.env
   cp web/.env.example web/.env.local
   ```

2. **Configure environment variables**:
   ```bash
   # Edit backend/.env with your settings
   nano backend/.env
   
   # Edit web/.env.local with your settings
   nano web/.env.local
   ```

3. **Start all services**:
   ```bash
   docker-compose up -d
   ```

4. **Initialize database**:
   ```bash
   docker exec auth-backend npx prisma migrate dev
   ```

### Option 2: Manual Development

1. **Backend Setup**:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Configure your .env file
   npx prisma migrate dev
   npm run dev
   ```

2. **Web Setup**:
   ```bash
   cd web
   npm install
   cp .env.example .env.local
   # Configure your .env.local file
   npm run dev
   ```

3. **Mobile Setup**:
   ```bash
   cd mobile
   flutter pub get
   flutter run
   ```

## 🔧 Configuration

### Backend Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/auth_db"

# Server
PORT=3001
NODE_ENV=development

# PASETO Keys (generate new ones for production)
PASETO_SECRET_KEY="your-secret-key-here"

# OTP Settings
OTP_EXPIRY_MINUTES=5
MAX_OTP_ATTEMPTS=5

# Email Service (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# SMS Service (Twilio)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890
```

### Web Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api

# App Configuration
NEXT_PUBLIC_APP_NAME="Auth App"
NEXT_PUBLIC_APP_VERSION="1.0.0"
```

## 📱 Platform-Specific Setup

### Web Application
- Runs on `http://localhost:3000`
- Responsive design for desktop and mobile browsers
- PWA-ready architecture

### Mobile Application
- **iOS**: Requires Xcode 14+ and iOS 11+
- **Android**: Requires Android SDK 21+ (Android 5.0+)
- **Development**: Use `flutter run` for hot reload

## 🔐 Security Features

- **OTP Verification**: 6-digit codes with 5-minute expiry
- **Rate Limiting**: Prevents brute force attacks
- **PASETO Tokens**: More secure than JWT
- **Input Validation**: Server-side validation with Joi
- **Secure Storage**: Encrypted storage on mobile
- **CORS Protection**: Configured for specific origins
- **Helmet Security**: Security headers for web requests

## 📊 API Documentation

### Authentication Endpoints

#### POST `/api/auth/signup`
Register a new user with email or phone.

```json
{
  "email": "user@example.com",  // Optional
  "phone": "+1234567890"        // Optional (one required)
}
```

#### POST `/api/auth/login`
Login existing user with email or phone.

```json
{
  "email": "user@example.com",  // Optional
  "phone": "+1234567890"        // Optional (one required)
}
```

#### POST `/api/auth/verify-otp`
Verify OTP code and complete authentication.

```json
{
  "userId": "user-id",
  "otpCode": "123456"
}
```

#### POST `/api/auth/resend-otp`
Resend OTP code to user.

```json
{
  "userId": "user-id"
}
```

#### GET `/api/auth/me`
Get authenticated user profile (requires Bearer token).

#### POST `/api/auth/logout`
Logout user and invalidate session.

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test                 # Run all tests
npm run test:watch      # Watch mode
```

### Web Testing
```bash
cd web
npm test                 # Run all tests
npm run test:watch      # Watch mode
```

### Mobile Testing
```bash
cd mobile
flutter test            # Run unit tests
flutter integration_test # Run integration tests
```

## 🚀 Deployment

### Backend Deployment
1. Build the application: `npm run build`
2. Set production environment variables
3. Run database migrations: `npx prisma migrate deploy`
4. Start the server: `npm start`

### Web Deployment
1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or any static hosting
3. Configure environment variables

### Mobile Deployment
1. **iOS**: Build with `flutter build ios` and deploy via App Store Connect
2. **Android**: Build with `flutter build apk` and deploy via Google Play Console

## 📁 Project Structure

### Backend Structure
```
backend/
├── src/
│   ├── controllers/     # Route handlers
│   ├── services/       # Business logic
│   ├── models/         # Database models (Prisma)
│   ├── middleware/     # Express middleware
│   ├── routes/         # API routes
│   ├── utils/          # Utility functions
│   └── server.ts       # App entry point
├── prisma/             # Database schema
├── tests/              # Test files
└── docker/             # Docker configuration
```

### Web Structure
```
web/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Next.js pages
│   ├── hooks/          # Custom React hooks
│   ├── services/       # API services
│   ├── utils/          # Utility functions
│   ├── types/          # TypeScript types
│   └── styles/         # CSS styles
└── public/             # Static assets
```

### Mobile Structure
```
mobile/
├── lib/
│   ├── screens/        # App screens
│   ├── widgets/        # Reusable UI widgets
│   ├── providers/      # State management
│   ├── services/       # API services
│   ├── models/         # Data models
│   └── utils/          # Utility functions
├── android/            # Android-specific code
├── ios/                # iOS-specific code
└── test/               # Test files
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation in the `/docs` folder
- Review the API documentation above

## 🗺️ Roadmap

- [x] **Phase 1**: Authentication system with OTP
- [ ] **Phase 2**: Core application features
- [ ] **Phase 3**: Scaling and optimization
- [ ] **Phase 4**: Advanced features and analytics

---

Built with ❤️ for scalable startup growth.