# LetzParty

Video conferencing and social celebration platform - Stay together, Celebrate together.

## Overview

LetzParty is a comprehensive video calling and social networking platform that combines real-time video communication with ephemeral memories, AI-powered filters, and social features. Built with React Native (Expo) for mobile and FastAPI for the backend.

## Features

- 🎥 **HD Video Calls**: High-quality video conferencing powered by Agora RTC
- 💬 **Real-time Chat**: In-call and direct messaging with WebSocket support
- 📸 **Memories**: 7-day ephemeral photo and video sharing
- 🎨 **AI Filters**: Real-time video filters and effects
- 🎵 **Background Music**: Add music to your celebrations
- 👥 **Contact Management**: Organize friends and favorites
- 🎁 **Wish Board**: Share wishes and gifts with friends
- 💳 **Premium Features**: Stripe-powered subscription and payments
- 🔔 **Push Notifications**: Stay updated with real-time alerts
- 📱 **Cross-platform**: iOS, Android, and Web support

## Repository Structure

```
letzparty-production/
├── frontend/          # React Native mobile app (Expo)
├── backend/           # FastAPI Python backend
├── infrastructure/    # Infrastructure as Code (IaC)
├── docs/              # API documentation and guides
│   └── swagger/       # OpenAPI/Swagger specifications
└── docker-compose.yml # Local development environment
```

## Quick Start

### Prerequisites

- **Frontend**: Node.js 18+, Expo CLI
- **Backend**: Python 3.11+, PostgreSQL 16, Redis 7
- **Optional**: Docker & Docker Compose

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd letzparty-production

# Start all services
docker-compose up -d

# Backend API will be available at http://localhost:8000
# Frontend development server: cd frontend && npm start
```

### Manual Setup

#### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
alembic upgrade head

# Start server
uvicorn main:app --reload
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm start

# Run on iOS/Android
npm run ios
npm run android
```

## Tech Stack

### Frontend
- **Framework**: React Native with Expo SDK 56
- **Language**: TypeScript
- **Navigation**: Expo Router
- **State**: Zustand, React Query
- **Styling**: NativeWind (Tailwind)
- **Video**: Agora RTC SDK

### Backend
- **Framework**: FastAPI 0.104
- **Language**: Python 3.11
- **Database**: PostgreSQL 16 (async SQLAlchemy)
- **Cache**: Redis 7
- **Authentication**: JWT (python-jose)
- **Storage**: AWS S3
- **Payments**: Stripe
- **SMS**: Twilio

### Infrastructure
- **Cloud**: AWS (ECS, RDS, ElastiCache, S3, CloudFront)
- **IaC**: Terraform (planned)
- **CI/CD**: GitHub Actions (planned)
- **Monitoring**: CloudWatch

## Environment Variables

### Backend (.env)

```env
DEBUG=True
SECRET_KEY=your-secret-key

DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/letzparty_db
REDIS_URL=redis://localhost:6379

AGORA_APP_ID=your_agora_app_id
AGORA_APP_CERTIFICATE=your_agora_certificate

AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_S3_BUCKET=letzparty-media

STRIPE_SECRET_KEY=your_stripe_secret
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
```

### Frontend (.env)

```env
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
EXPO_PUBLIC_AGORA_APP_ID=your_agora_app_id
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_public_key
```

## API Documentation

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI Spec**: http://localhost:8000/openapi.json

## Development

### Running Tests

#### Backend
```bash
cd backend
pytest
pytest --cov=app tests/
```

#### Frontend
```bash
cd frontend
npm test
npm run test:coverage
```

### Code Quality

#### Backend
```bash
black .        # Format code
flake8         # Lint code
mypy .         # Type checking
```

#### Frontend
```bash
npm run lint           # ESLint
npm run type-check     # TypeScript
```

## Deployment

See [infrastructure/README.md](infrastructure/README.md) for deployment guides and infrastructure setup.

## Project Structure

### Frontend (`/frontend`)
```
src/
├── app/              # Expo Router pages
├── components/       # Reusable UI components
├── constants/        # Theme and design tokens
├── hooks/            # Custom React hooks
├── services/         # API services
├── store/            # State management
└── types/            # TypeScript definitions
```

### Backend (`/backend`)
```
app/
├── api/routers/      # API endpoints
├── core/             # Core configuration
├── models.py         # Database models
├── schemas/          # Pydantic schemas
├── services/         # Business logic
└── utils/            # Utilities
```

## Database Schema

- **users**: User accounts and profiles
- **calls**: Video call sessions
- **call_participants**: Call participation records
- **messages**: Chat messages
- **contacts**: User contact relationships
- **memories**: Ephemeral media content
- **invites**: User invitations
- **payments**: Payment transactions

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Coding Standards

- Follow existing code style and conventions
- Write comprehensive tests for new features
- Update documentation for API changes
- Use TypeScript/type hints for type safety
- Follow REST API best practices

## License

Proprietary - All rights reserved

## Support

- **Email**: support@letzparty.com
- **API Issues**: api-support@letzparty.com

## Roadmap

- [ ] AI-powered video enhancement
- [ ] Multi-party conference rooms (100+ participants)
- [ ] Recording and transcription
- [ ] Screen sharing and collaboration tools
- [ ] Virtual backgrounds and AR effects
- [ ] Calendar integration
- [ ] Web app version
- [ ] Desktop apps (macOS, Windows)

---

Built with ❤️ by the LetzParty Team
