# Splitting Monorepo into Separate Applications

This guide provides a step-by-step process to split your current monorepo into separate repositories for better scalability, team management, and independent deployment cycles.

## 🎯 Why Split the Monorepo?

### Current State (Monorepo)
```
auth-startup/
├── backend/          # Node.js API
├── web/             # Next.js web app
├── mobile/          # Flutter mobile app
├── shared/          # Shared utilities
└── docs/            # Documentation
```

### Future State (Multi-repo)
```
├── auth-backend/         # Independent backend service
├── auth-web/            # Independent web application
├── auth-mobile/         # Independent mobile application
├── auth-shared/         # Shared packages/libraries
├── auth-infrastructure/ # DevOps and infrastructure
└── auth-docs/          # Centralized documentation
```

### Benefits of Splitting
- **Independent Deployment** - Deploy each service separately
- **Team Autonomy** - Different teams can work independently
- **Technology Flexibility** - Each service can use different tech stacks
- **Scalability** - Scale services independently based on load
- **Security** - Better access control and security boundaries
- **CI/CD Optimization** - Faster builds and deployments

## 📋 Pre-Split Checklist

### 1. Document Current Dependencies
```bash
# Create dependency map
echo "# Current Dependencies" > dependency-map.md
echo "## Backend Dependencies" >> dependency-map.md
grep -r "import.*shared" backend/ >> dependency-map.md
echo "## Web Dependencies" >> dependency-map.md
grep -r "import.*shared" web/ >> dependency-map.md
echo "## Mobile Dependencies" >> dependency-map.md
grep -r "shared" mobile/lib/ >> dependency-map.md
```

### 2. Identify Shared Code
- **Types/Interfaces** - `shared/types/`
- **Validation Logic** - `shared/utils/validation.ts`
- **Constants** - API endpoints, validation patterns
- **Common Utilities** - Date formatting, string manipulation

### 3. Plan Repository Structure
```
Organization: your-startup
├── auth-backend          # Main API service
├── auth-web             # Web frontend
├── auth-mobile          # Mobile applications
├── auth-shared          # Shared npm packages
├── auth-infrastructure  # Infrastructure as Code
└── auth-docs           # Documentation hub
```

## 🚀 Step-by-Step Splitting Process

### Phase 1: Prepare Shared Packages

#### Step 1.1: Create Shared NPM Package
```bash
# Create new repository for shared code
mkdir auth-shared
cd auth-shared
git init

# Initialize as npm package
npm init -y
```

#### Step 1.2: Setup Shared Package Structure
```bash
mkdir -p src/{types,utils,constants,validators}
mkdir -p dist
mkdir -p __tests__

# Create package.json
cat > package.json << EOF
{
  "name": "@your-startup/auth-shared",
  "version": "1.0.0",
  "description": "Shared utilities and types for auth system",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "jest",
    "prepublishOnly": "npm run build"
  },
  "keywords": ["auth", "shared", "typescript"],
  "author": "Your Startup",
  "license": "MIT",
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "jest": "^29.0.0",
    "@types/jest": "^29.0.0",
    "ts-jest": "^29.0.0"
  },
  "files": [
    "dist/**/*"
  ]
}
EOF
```

#### Step 1.3: Move Shared Code
```bash
# Copy shared types
cp -r ../shared/types/* src/types/
cp -r ../shared/utils/* src/utils/

# Create main export file
cat > src/index.ts << EOF
// Types
export * from './types/auth';
export * from './types/api';

// Utils
export * from './utils/validation';
export * from './utils/constants';

// Constants
export { API_ENDPOINTS, VALIDATION_PATTERNS, AUTH_CONSTANTS } from './types/auth';
EOF
```

#### Step 1.4: Setup TypeScript Configuration
```bash
cat > tsconfig.json << EOF
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "__tests__"]
}
EOF
```

#### Step 1.5: Build and Publish Shared Package
```bash
# Build the package
npm run build

# Test locally (optional)
npm pack

# Publish to npm (or private registry)
npm publish --access public
# OR for private registry
npm publish --registry https://your-private-registry.com
```

### Phase 2: Split Backend Service

#### Step 2.1: Create Backend Repository
```bash
# Create new repository
mkdir auth-backend
cd auth-backend
git init

# Copy backend code
cp -r ../backend/* .
rm -rf node_modules
```

#### Step 2.2: Update Backend Dependencies
```bash
# Update package.json to use shared package
npm install @your-startup/auth-shared@latest

# Update imports in backend code
find src -name "*.ts" -exec sed -i 's|../shared/|@your-startup/auth-shared|g' {} \;
```

#### Step 2.3: Update Backend Code
```typescript
// Before (monorepo)
import { User, AuthResponse } from '../shared/types/auth';
import { ValidationUtils } from '../shared/utils/validation';

// After (separate repo)
import { User, AuthResponse, ValidationUtils } from '@your-startup/auth-shared';
```

#### Step 2.4: Setup Backend CI/CD
```yaml
# .github/workflows/deploy.yml
name: Deploy Backend

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Run linting
        run: npm run lint

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to production
        run: |
          # Your deployment script here
          echo "Deploying backend to production"
```

### Phase 3: Split Web Application

#### Step 3.1: Create Web Repository
```bash
mkdir auth-web
cd auth-web
git init

# Copy web code
cp -r ../web/* .
rm -rf node_modules .next
```

#### Step 3.2: Update Web Dependencies
```bash
# Install shared package
npm install @your-startup/auth-shared@latest

# Update imports
find src -name "*.ts" -name "*.tsx" -exec sed -i 's|../shared/|@your-startup/auth-shared|g' {} \;
```

#### Step 3.3: Update Web Code
```typescript
// Before
import { User, AuthResponse } from '../shared/types/auth';

// After
import { User, AuthResponse } from '@your-startup/auth-shared';
```

#### Step 3.4: Setup Web CI/CD
```yaml
# .github/workflows/deploy.yml
name: Deploy Web App

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build application
        run: npm run build
        env:
          NEXT_PUBLIC_API_BASE_URL: ${{ secrets.API_BASE_URL }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

### Phase 4: Split Mobile Application

#### Step 4.1: Create Mobile Repository
```bash
mkdir auth-mobile
cd auth-mobile
git init

# Copy mobile code
cp -r ../mobile/* .
rm -rf build .dart_tool
```

#### Step 4.2: Create Dart Package for Shared Code
```bash
# Create shared Dart package
mkdir -p packages/auth_shared/lib
cd packages/auth_shared

# Create pubspec.yaml
cat > pubspec.yaml << EOF
name: auth_shared
description: Shared utilities for auth mobile app
version: 1.0.0

environment:
  sdk: '>=3.0.0 <4.0.0'
  flutter: ">=3.10.0"

dependencies:
  flutter:
    sdk: flutter
  http: ^1.1.2
  equatable: ^2.0.5

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.1
EOF
```

#### Step 4.3: Move Shared Dart Code
```bash
# Copy models and utilities
cp -r ../../mobile/lib/models/* lib/models/
cp -r ../../mobile/lib/utils/* lib/utils/

# Create main export file
cat > lib/auth_shared.dart << EOF
library auth_shared;

// Models
export 'models/user.dart';
export 'models/api_response.dart';

// Utils
export 'utils/constants.dart';
export 'utils/validators.dart';
EOF
```

#### Step 4.4: Update Mobile App Dependencies
```yaml
# pubspec.yaml
dependencies:
  flutter:
    sdk: flutter
  auth_shared:
    path: packages/auth_shared
  # ... other dependencies
```

#### Step 4.5: Update Mobile Imports
```dart
// Before
import '../models/user.dart';
import '../utils/constants.dart';

// After
import 'package:auth_shared/auth_shared.dart';
```

### Phase 5: Infrastructure Repository

#### Step 5.1: Create Infrastructure Repository
```bash
mkdir auth-infrastructure
cd auth-infrastructure
git init

# Create directory structure
mkdir -p {terraform,kubernetes,docker,scripts}
```

#### Step 5.2: Move Infrastructure Code
```bash
# Move Docker files
cp ../docker-compose.yml docker/
cp ../backend/Dockerfile docker/backend/
cp ../web/Dockerfile docker/web/

# Create Terraform configuration
mkdir -p terraform/{environments,modules}
```

#### Step 5.3: Create Terraform Modules
```hcl
# terraform/modules/backend/main.tf
resource "aws_ecs_service" "backend" {
  name            = var.service_name
  cluster         = var.cluster_id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = var.desired_count

  load_balancer {
    target_group_arn = var.target_group_arn
    container_name   = "backend"
    container_port   = 3001
  }
}

resource "aws_ecs_task_definition" "backend" {
  family                   = var.service_name
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.cpu
  memory                   = var.memory

  container_definitions = jsonencode([
    {
      name  = "backend"
      image = var.image_uri
      portMappings = [
        {
          containerPort = 3001
          hostPort      = 3001
        }
      ]
      environment = var.environment_variables
    }
  ])
}
```

### Phase 6: Documentation Repository

#### Step 6.1: Create Documentation Hub
```bash
mkdir auth-docs
cd auth-docs
git init

# Create documentation structure
mkdir -p {api,deployment,development,architecture}
```

#### Step 6.2: Move Documentation
```bash
# Copy existing docs
cp -r ../docs/* .

# Create main README
cat > README.md << EOF
# Auth System Documentation

Welcome to the Auth System documentation hub.

## Repositories

- [Backend API](https://github.com/your-org/auth-backend)
- [Web Application](https://github.com/your-org/auth-web)
- [Mobile Application](https://github.com/your-org/auth-mobile)
- [Shared Libraries](https://github.com/your-org/auth-shared)
- [Infrastructure](https://github.com/your-org/auth-infrastructure)

## Documentation

- [API Documentation](./api/README.md)
- [Deployment Guide](./deployment/README.md)
- [Development Guide](./development/README.md)
- [Architecture Overview](./architecture/README.md)
EOF
```

## 🔄 Migration Strategy

### Phase 1: Parallel Development (Weeks 1-2)
1. Create shared package repository
2. Publish shared package to npm
3. Keep monorepo as source of truth
4. Test shared package integration

### Phase 2: Backend Migration (Week 3)
1. Create backend repository
2. Update backend to use shared package
3. Setup CI/CD for backend
4. Deploy backend from new repository
5. Update DNS/load balancer if needed

### Phase 3: Frontend Migration (Week 4)
1. Create web repository
2. Update web app to use shared package
3. Setup CI/CD for web
4. Deploy web from new repository

### Phase 4: Mobile Migration (Week 5)
1. Create mobile repository
2. Create Dart shared package
3. Update mobile app dependencies
4. Test and deploy mobile apps

### Phase 5: Infrastructure Migration (Week 6)
1. Create infrastructure repository
2. Move all DevOps code
3. Update CI/CD pipelines
4. Test infrastructure deployments

### Phase 6: Documentation & Cleanup (Week 7)
1. Create documentation repository
2. Update all README files
3. Archive monorepo
4. Update team access permissions

## 🛠️ Tools and Scripts for Migration

### Automated Import Replacement Script
```bash
#!/bin/bash
# replace-imports.sh

REPO_PATH=$1
SHARED_PACKAGE_NAME="@your-startup/auth-shared"

echo "Replacing imports in $REPO_PATH"

# Replace TypeScript/JavaScript imports
find "$REPO_PATH" -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" | \
  xargs sed -i.bak "s|import.*from ['\"]\.\.\/shared\/\([^'\"]*\)['\"]|import { } from '$SHARED_PACKAGE_NAME'|g"

# Replace require statements
find "$REPO_PATH" -name "*.js" | \
  xargs sed -i.bak "s|require(['\"]\.\.\/shared\/\([^'\"]*\)['\"])|require('$SHARED_PACKAGE_NAME')|g"

echo "Import replacement complete"
```

### Dependency Analyzer Script
```bash
#!/bin/bash
# analyze-dependencies.sh

echo "Analyzing dependencies across repositories..."

for repo in backend web mobile; do
  echo "=== $repo Dependencies ==="
  if [ -f "$repo/package.json" ]; then
    jq '.dependencies, .devDependencies' "$repo/package.json"
  fi
  if [ -f "$repo/pubspec.yaml" ]; then
    grep -A 20 "dependencies:" "$repo/pubspec.yaml"
  fi
  echo ""
done
```

### Repository Setup Script
```bash
#!/bin/bash
# setup-repositories.sh

GITHUB_ORG="your-org"
REPOS=("auth-backend" "auth-web" "auth-mobile" "auth-shared" "auth-infrastructure" "auth-docs")

for repo in "${REPOS[@]}"; do
  echo "Creating repository: $repo"
  
  # Create GitHub repository (requires gh CLI)
  gh repo create "$GITHUB_ORG/$repo" --private --description "Auth system - $repo"
  
  # Clone and setup
  git clone "https://github.com/$GITHUB_ORG/$repo.git"
  cd "$repo"
  
  # Create basic structure
  touch README.md
  echo "# $repo" > README.md
  git add README.md
  git commit -m "Initial commit"
  git push origin main
  
  cd ..
done
```

## 📊 Monitoring Split Success

### Metrics to Track
1. **Build Times** - Should be faster for individual repos
2. **Deployment Frequency** - Should increase with independent deployments
3. **Team Velocity** - Should improve with reduced conflicts
4. **Bug Resolution Time** - Should decrease with focused repositories

### Health Checks Post-Split
```bash
#!/bin/bash
# health-check.sh

SERVICES=("backend" "web" "mobile")
ENDPOINTS=("https://api.yourapp.com/health" "https://yourapp.com" "mobile-app-store-link")

for i in "${!SERVICES[@]}"; do
  service="${SERVICES[$i]}"
  endpoint="${ENDPOINTS[$i]}"
  
  echo "Checking $service at $endpoint"
  
  if [[ $service == "mobile" ]]; then
    echo "Manual check required for mobile apps"
  else
    response=$(curl -s -o /dev/null -w "%{http_code}" "$endpoint")
    if [ "$response" = "200" ]; then
      echo "✅ $service is healthy"
    else
      echo "❌ $service returned $response"
    fi
  fi
done
```

## 🚨 Rollback Plan

### If Issues Arise During Split

#### Quick Rollback Steps
1. **Revert DNS/Load Balancer** - Point back to monorepo deployments
2. **Rollback Shared Package** - Use local imports temporarily
3. **Emergency Deployment** - Deploy from monorepo if needed

#### Rollback Script
```bash
#!/bin/bash
# emergency-rollback.sh

echo "Emergency rollback initiated..."

# Revert to monorepo deployment
cd monorepo
docker-compose up -d

# Update load balancer (example with AWS)
aws elbv2 modify-target-group --target-group-arn $TG_ARN --targets Id=$MONOREPO_INSTANCE

echo "Rollback complete. Services running from monorepo."
```

## 📈 Future Scaling Opportunities

### After Successful Split

#### Microservices Evolution
```
auth-backend → 
├── auth-service      # Authentication only
├── user-service      # User management
├── notification-service  # Email/SMS
└── analytics-service # Usage analytics
```

#### Team Structure
```
├── Backend Team      → auth-backend, auth-infrastructure
├── Frontend Team     → auth-web
├── Mobile Team       → auth-mobile
├── DevOps Team       → auth-infrastructure
└── Platform Team     → auth-shared, cross-cutting concerns
```

#### Technology Flexibility
- **Backend**: Could migrate to Go, Python, or other languages
- **Web**: Could add React Native Web, or other frameworks
- **Mobile**: Could add native iOS/Android apps
- **Database**: Could split into multiple databases per service

## ✅ Post-Split Checklist

### Technical Verification
- [ ] All services deploy independently
- [ ] Shared package is properly versioned
- [ ] CI/CD pipelines are working
- [ ] Monitoring and logging are configured
- [ ] Database migrations work correctly
- [ ] API contracts are maintained

### Team Process Updates
- [ ] Update development workflows
- [ ] Create new repository access permissions
- [ ] Update documentation links
- [ ] Train team on new processes
- [ ] Establish inter-team communication protocols

### Business Continuity
- [ ] No service downtime during migration
- [ ] All features working as expected
- [ ] Performance metrics maintained
- [ ] Security posture unchanged
- [ ] Backup and recovery procedures updated

## 🎯 Success Metrics

### 3 Months Post-Split
- **Deployment Frequency**: 2x increase
- **Build Time**: 50% reduction per service
- **Team Velocity**: 30% increase
- **Bug Resolution**: 40% faster
- **Feature Development**: More parallel development

### 6 Months Post-Split
- **Independent Scaling**: Services scale based on demand
- **Technology Adoption**: Teams can adopt new technologies independently
- **Team Autonomy**: Reduced cross-team dependencies
- **Innovation**: Faster experimentation and feature rollout

---

This migration will transform your startup from a monolithic structure to a scalable, team-friendly microservices architecture. The key is to do it gradually and maintain service quality throughout the process.

**Remember**: The goal is not just to split the code, but to enable your startup to scale both technically and organizationally as you grow! 🚀