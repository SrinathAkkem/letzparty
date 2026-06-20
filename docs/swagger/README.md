# LetzParty API Documentation

This directory contains API documentation, including Swagger/OpenAPI specifications.

## Contents

- `openapi.yaml` - OpenAPI 3.0 specification (auto-generated from FastAPI)
- `endpoints/` - Detailed endpoint documentation
- `schemas/` - Request/response schema examples

## Viewing API Documentation

### Interactive Swagger UI

When the backend is running:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Generating Static Documentation

```bash
# From backend directory
# Export OpenAPI spec
curl http://localhost:8000/openapi.json > docs/swagger/openapi.json

# Or use Python
python -c "import json; from main import app; print(json.dumps(app.openapi(), indent=2))" > docs/swagger/openapi.json
```

## API Overview

### Base URL

- **Development**: `http://localhost:8000/api/v1`
- **Production**: `https://api.letzparty.com/api/v1`

### Authentication

All protected endpoints require JWT authentication via Bearer token:

```
Authorization: Bearer <access_token>
```

Obtain tokens via:
- `POST /auth/register`
- `POST /auth/login`

Refresh tokens via:
- `POST /auth/refresh`

### Response Format

All API responses follow this structure:

#### Success Response
```json
{
  "data": { ... },
  "message": "Success"
}
```

#### Error Response
```json
{
  "detail": "Error message",
  "status_code": 400
}
```

### Rate Limiting

- **Anonymous**: 100 requests/hour
- **Authenticated**: 1000 requests/hour
- **Premium**: Unlimited

### Pagination

List endpoints support pagination:

```
GET /endpoint?skip=0&limit=20
```

### Filtering & Sorting

```
GET /endpoint?filter=active&sort=created_at&order=desc
```

## Endpoint Categories

### Authentication (`/auth`)
- User registration, login, phone verification
- Token management (refresh, logout)

### Users (`/users`)
- Profile management
- Contact management
- Search functionality

### Calls (`/calls`)
- Create and join video calls
- Call history and recordings
- Participant management

### Chat (`/chat`)
- Send and receive messages
- Real-time WebSocket support
- Message history

### Memories (`/memories`)
- Upload ephemeral photos/videos
- 7-day auto-expiration
- Share with contacts

### Payments (`/payments`)
- Stripe integration
- Create payment intents
- Transaction history

### Invites (`/invites`)
- Send and manage invitations
- Accept/decline invites
- Invite code generation

### Notifications (`/notifications`)
- Push notification delivery
- Notification preferences
- Read/unread status

## WebSocket Endpoints

### Chat WebSocket
- **URL**: `ws://localhost:8000/api/v1/chat/ws/{call_id}`
- **Auth**: Include JWT token in connection params

### Notifications WebSocket
- **URL**: `ws://localhost:8000/api/v1/notifications/ws`
- **Auth**: Include JWT token in connection params

## Status Codes

- `200` - Success
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `500` - Internal Server Error

## Contact

For API support: api-support@letzparty.com
