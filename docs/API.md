# API Documentation

This document provides comprehensive documentation for the Auth Startup API endpoints.

## Base URL

- **Development**: `http://localhost:3001/api`
- **Production**: `https://your-domain.com/api`

## Authentication

The API uses PASETO (Platform-Agnostic Security Tokens) for authentication. After successful OTP verification, include the token in the Authorization header:

```
Authorization: Bearer <your-paseto-token>
```

## Response Format

All API responses follow this standard format:

```json
{
  "success": boolean,
  "message": string,
  "data": object | null
}
```

### Success Response Example
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "user": {
      "id": "clx1234567890",
      "email": "user@example.com",
      "isVerified": true
    }
  }
}
```

### Error Response Example
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

## Health Check

### GET `/health`

Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

## Authentication Endpoints

### POST `/auth/signup`

Register a new user with email or phone number.

**Request Body:**
```json
{
  "email": "user@example.com",    // Optional (required if no phone)
  "phone": "+1234567890"          // Optional (required if no email)
}
```

**Validation Rules:**
- Either `email` or `phone` is required (not both)
- Email must be valid format
- Phone must be in international format (+1234567890)

**Success Response (201):**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "userId": "clx1234567890"
  }
}
```

**Error Responses:**
- `400` - Validation failed
- `409` - User already exists
- `429` - Too many requests
- `500` - Server error

### POST `/auth/login`

Login existing user with email or phone number.

**Request Body:**
```json
{
  "email": "user@example.com",    // Optional (required if no phone)
  "phone": "+1234567890"          // Optional (required if no email)
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "userId": "clx1234567890"
  }
}
```

**Error Responses:**
- `400` - Validation failed
- `404` - User not found
- `429` - Too many requests
- `500` - Server error

### POST `/auth/verify-otp`

Verify OTP code and complete authentication.

**Request Body:**
```json
{
  "userId": "clx1234567890",
  "otpCode": "123456"
}
```

**Validation Rules:**
- `userId` is required
- `otpCode` must be exactly 6 digits
- OTP must not be expired (5 minutes)
- Maximum 5 attempts per OTP

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "token": "v3.local.encrypted-paseto-token...",
    "user": {
      "id": "clx1234567890",
      "email": "user@example.com",
      "phone": null,
      "isVerified": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400` - Invalid or expired OTP
- `400` - Maximum attempts exceeded
- `404` - User not found
- `500` - Server error

### POST `/auth/resend-otp`

Resend OTP code to user.

**Request Body:**
```json
{
  "userId": "clx1234567890"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP resent successfully"
}
```

**Error Responses:**
- `400` - Validation failed
- `404` - User not found
- `429` - Too many requests (rate limited)
- `500` - Server error

### GET `/auth/me`

Get authenticated user profile.

**Headers:**
```
Authorization: Bearer <paseto-token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "clx1234567890",
      "email": "user@example.com",
      "phone": null,
      "isVerified": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401` - Invalid or expired token
- `404` - User not found
- `500` - Server error

### POST `/auth/logout`

Logout user and invalidate session.

**Headers:**
```
Authorization: Bearer <paseto-token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Error Responses:**
- `401` - Invalid token
- `500` - Server error

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Window**: 15 minutes (900 seconds)
- **Limit**: 5 requests per IP per window for auth endpoints
- **Headers**: Rate limit info in response headers
  - `RateLimit-Limit`: Maximum requests allowed
  - `RateLimit-Remaining`: Remaining requests in window
  - `RateLimit-Reset`: Time when window resets

**Rate Limit Exceeded Response (429):**
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

## Error Codes

| Code | Description |
|------|-------------|
| 200  | Success |
| 201  | Created |
| 400  | Bad Request - Validation failed |
| 401  | Unauthorized - Invalid/missing token |
| 403  | Forbidden - Access denied |
| 404  | Not Found - Resource doesn't exist |
| 409  | Conflict - Resource already exists |
| 429  | Too Many Requests - Rate limited |
| 500  | Internal Server Error |

## Data Models

### User Model
```typescript
interface User {
  id: string;           // Unique identifier (CUID)
  email?: string;       // Email address (optional)
  phone?: string;       // Phone number (optional)
  isVerified: boolean;  // Verification status
  createdAt: string;    // ISO 8601 timestamp
}
```

### OTP Model (Internal)
```typescript
interface OTP {
  id: string;           // Unique identifier
  userId: string;       // Associated user ID
  otpCode: string;      // Hashed OTP code
  expiresAt: string;    // Expiration timestamp
  attemptsCount: number; // Number of attempts
  isUsed: boolean;      // Whether OTP was used
  createdAt: string;    // Creation timestamp
}
```

## Security Features

### Input Validation
- All inputs are validated using Joi schemas
- SQL injection prevention through Prisma ORM
- XSS protection through input sanitization

### Authentication Security
- PASETO tokens (more secure than JWT)
- Token expiration (7 days default)
- Session management with database storage
- Secure password hashing (bcrypt)

### Rate Limiting
- IP-based rate limiting
- Endpoint-specific limits
- Exponential backoff for repeated violations

### CORS Configuration
- Restricted to allowed origins
- Credentials support for authenticated requests
- Preflight request handling

## Testing the API

### Using cURL

**Signup:**
```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

**Verify OTP:**
```bash
curl -X POST http://localhost:3001/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-id", "otpCode": "123456"}'
```

**Get Profile:**
```bash
curl -X GET http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer your-token-here"
```

### Using Postman

1. Import the API collection (if available)
2. Set base URL to `http://localhost:3001/api`
3. For authenticated endpoints, add Authorization header
4. Use environment variables for tokens

### Response Time Expectations

- Health check: < 10ms
- Authentication endpoints: < 200ms
- Database queries: < 100ms
- OTP sending: < 2000ms (depends on email/SMS provider)

## Webhooks (Future)

Future versions may include webhook support for:
- User registration events
- Login events
- Security alerts
- OTP delivery status

## API Versioning

Currently using v1 (implicit). Future versions will use URL versioning:
- `/api/v1/auth/login`
- `/api/v2/auth/login`

## SDK Support (Future)

Planned SDK support for:
- JavaScript/TypeScript
- Python
- PHP
- Go

## Support

For API support:
- Check this documentation
- Review error messages and status codes
- Create an issue in the repository
- Contact the development team