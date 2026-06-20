# LetzParty Backend

FastAPI-based REST API backend for LetzParty video conferencing and social platform.

## Tech Stack

- **Framework**: FastAPI 0.104.1
- **Language**: Python 3.11+
- **Database**: PostgreSQL 16 with SQLAlchemy 2.0 (async)
- **Cache/Sessions**: Redis 7
- **Authentication**: JWT (python-jose)
- **Video SDK**: Agora RTC
- **Payments**: Stripe
- **SMS/Voice**: Twilio
- **Cloud Storage**: AWS S3 (boto3)
- **WebSockets**: Native FastAPI WebSockets support

## Prerequisites

- Python 3.11+
- PostgreSQL 16
- Redis 7
- Docker & Docker Compose (optional, for local development)

## Installation

### Using Docker Compose (Recommended)

```bash
# From project root
docker-compose up -d
```

This starts PostgreSQL, Redis, and the backend service.

### Manual Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up database
# Create PostgreSQL database: letzparty_db

# Run migrations
alembic upgrade head

# Start server
uvicorn main:app --reload
```

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   └── routers/      # API route handlers
│   ├── core/
│   │   ├── config.py     # Settings and environment config
│   │   └── database.py   # Database setup and session management
│   ├── middleware/       # Custom middleware (logging, errors)
│   ├── models.py         # SQLAlchemy database models
│   ├── schemas/          # Pydantic request/response schemas
│   ├── services/         # Business logic layer
│   └── utils/            # Utility functions (auth, validators)
├── tests/                # Pytest test suite
├── main.py               # Application entry point
├── requirements.txt      # Python dependencies
└── Dockerfile            # Docker container definition
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
# App
DEBUG=True
SECRET_KEY=your-secret-key-here

# Database
DATABASE_URL=postgresql+asyncpg://letzparty:password@localhost:5432/letzparty_db

# Redis
REDIS_URL=redis://localhost:6379

# Video (Agora)
AGORA_APP_ID=your_agora_app_id
AGORA_APP_CERTIFICATE=your_agora_certificate

# AWS
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_S3_BUCKET=letzparty-media
AWS_REGION=us-east-1

# Payments (Stripe)
STRIPE_SECRET_KEY=your_stripe_secret
STRIPE_PUBLISHABLE_KEY=your_stripe_public

# Email
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_email_password

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login with phone/password
- `POST /api/v1/auth/verify-phone` - Verify phone with OTP
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user

### Users
- `GET /api/v1/users/{user_id}` - Get user profile
- `PUT /api/v1/users/{user_id}` - Update user profile
- `GET /api/v1/users/search/users` - Search users
- `GET /api/v1/users/{user_id}/contacts` - Get user contacts
- `POST /api/v1/users/{user_id}/contacts` - Add contact
- `DELETE /api/v1/users/{user_id}/contacts/{contact_id}` - Remove contact

### Calls
- `POST /api/v1/calls` - Create new call
- `GET /api/v1/calls/{call_id}` - Get call details
- `POST /api/v1/calls/{call_id}/join` - Join call
- `POST /api/v1/calls/{call_id}/leave` - Leave call
- `GET /api/v1/calls/history` - Get call history

### Chat
- `POST /api/v1/chat/{call_id}/messages` - Send message
- `GET /api/v1/chat/{call_id}/messages` - Get messages
- `WS /api/v1/chat/ws/{call_id}` - WebSocket for real-time chat

### Memories
- `POST /api/v1/memories` - Upload memory
- `GET /api/v1/memories` - Get user memories
- `DELETE /api/v1/memories/{memory_id}` - Delete memory

### Payments
- `POST /api/v1/payments/create-intent` - Create payment intent
- `GET /api/v1/payments/{payment_id}` - Get payment status

### Invites
- `POST /api/v1/invites` - Create invite
- `GET /api/v1/invites` - Get user invites
- `POST /api/v1/invites/{invite_id}/accept` - Accept invite

## Database Models

- **User**: User accounts with authentication
- **Call**: Video call sessions
- **CallParticipant**: Participants in calls
- **Message**: Chat messages
- **Invite**: User invitations
- **Memory**: Ephemeral photo/video memories
- **Contact**: User contact relationships
- **Payment**: Payment transactions

## Testing

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app tests/

# Run specific test file
pytest tests/test_auth.py
```

## Development

```bash
# Run development server with auto-reload
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Format code
black .

# Lint code
flake8

# Type checking
mypy .
```

## API Documentation

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## Deployment

See the infrastructure documentation for deployment guides.

## License

Proprietary - All rights reserved
