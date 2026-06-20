# LetzParty Backend API Documentation

Base URL: `http://localhost:8000/api/v1`
WebSocket URL: `ws://localhost:8000/ws`

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### Register
`POST /auth/register`
```json
{
  "phone": "+1234567890",
  "username": "john_doe",
  "password": "securepassword123"
}
```

### Login
`POST /auth/login`
```json
{
  "phone": "+1234567890",
  "password": "securepassword123"
}
```

Response:
```json
{
  "access_token": "...",
  "refresh_token": "...",
  "token_type": "bearer"
}
```

## Parties

### Create Party
`POST /parties/create`
```json
{
  "title": "Priya's Birthday Bash",
  "description": "Join us for a fun birthday celebration",
  "party_type": "birthday",
  "occasion": "Birthday",
  "host_name": "Me",
  "cover_image_url": "https://...",
  "scheduled_for": "2026-03-20T20:00:00",
  "scheduled_time": "8:00 PM",
  "min_guests": 2,
  "max_guests": 25
}
```

Response:
```json
{
  "id": "uuid",
  "title": "Priya's Birthday Bash",
  "invite_code": "LP6894",
  "invite_link": "letzparty.app/p/uuid",
  "status": "scheduled",
  ...
}
```

### Get Party
`GET /parties/{party_id}`

Response includes full party details with participants:
```json
{
  "id": "uuid",
  "title": "Priya's Birthday Bash",
  "cover_image_url": "https://...",
  "status": "ongoing",
  "participant_count": 7,
  "participants": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "username": "kalyan",
      "display_name": "kalyan N.",
      "profile_image_url": "https://...",
      "status": "joined",
      "is_host": true,
      "video_enabled": true,
      "audio_enabled": true,
      "mic_enabled": true,
      "joined_at": "2026-03-20T20:00:00"
    }
  ]
}
```

### Get Party by Invite Code
`GET /parties/code/{invite_code}`

Example: `GET /parties/code/LP6894`

### List User's Parties
`GET /parties/?status_filter=ongoing`

Query params:
- `status_filter` (optional): `scheduled`, `ongoing`, `completed`, `cancelled`

### Get Party Invites
`GET /parties/invites/received`

Returns parties the user is invited to.

### Join Party
`POST /parties/{party_id}/join`
```json
{
  "display_name": "Durga bhavani"
}
```

Response:
```json
{
  "party_id": "uuid",
  "agora_token": "...",
  "channel_name": "party_abc123",
  "party": { ... }
}
```

### Upload Party Cover Image
`POST /parties/upload-cover`

Form data:
- `file`: Image file (multipart/form-data)

Response:
```json
{
  "url": "https://s3.amazonaws.com/..."
}
```

### Update Party
`PATCH /parties/{party_id}`
```json
{
  "title": "Updated Title",
  "description": "Updated description"
}
```

### Activate Party (After Payment)
`POST /parties/{party_id}/activate`

### Start Party
`POST /parties/{party_id}/start`

Changes status to `ongoing`.

### End Party
`POST /parties/{party_id}/end`

Changes status to `completed`.

### Delete/Cancel Party
`DELETE /parties/{party_id}`

## Users

### Upload Profile Image
`POST /users/upload-profile-image`

Form data:
- `file`: Image file (multipart/form-data)

Response:
```json
{
  "url": "https://s3.amazonaws.com/..."
}
```

### Get User Profile
`GET /users/{user_id}`

### Update User Profile
`PUT /users/{user_id}`
```json
{
  "display_name": "New Name",
  "bio": "Updated bio",
  "profile_image_url": "https://..."
}
```

### Search Users
`GET /users/search/users?q=john&limit=10`

## WebSocket Connections

### Party Real-time Updates
`ws://localhost:8000/ws/party/{party_id}`

Send messages:
```json
{
  "type": "participant_joined",
  "user_id": "uuid",
  "username": "john_doe",
  "display_name": "John Doe",
  "profile_image_url": "https://..."
}
```

```json
{
  "type": "video_toggle",
  "user_id": "uuid",
  "enabled": true
}
```

```json
{
  "type": "audio_toggle",
  "user_id": "uuid",
  "enabled": false
}
```

```json
{
  "type": "mic_toggle",
  "user_id": "uuid",
  "enabled": true
}
```

Receive messages:
```json
{
  "type": "participant_joined",
  "user_id": "uuid",
  "username": "john_doe",
  "display_name": "John Doe",
  "profile_image_url": "https://...",
  "timestamp": "2026-03-20T20:00:00"
}
```

### User Notifications
`ws://localhost:8000/ws/notifications/{user_id}`

## Frontend Integration

### Replacing Hardcoded Data

#### Home Screen (`/frontend/src/app/(tabs)/index.tsx`)
Replace:
```typescript
// OLD:
const parties = [
  { id: 1, name: "Priya's Birthday Bash", ... }
];

// NEW:
const { data: parties } = useQuery(['parties'], async () => {
  const response = await fetch(`${API_URL}/parties/`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.json();
});
```

#### Create Party Screen (`/frontend/src/app/call/create.tsx`)
```typescript
// Upload cover image
const uploadCover = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API_URL}/parties/upload-cover`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  
  const { url } = await response.json();
  return url;
};

// Create party
const createParty = async (data) => {
  const response = await fetch(`${API_URL}/parties/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  
  return response.json();
};
```

#### Party Lobby (`/frontend/src/app/party/lobby.tsx`)
```typescript
// Get my invites
const { data: invites } = useQuery(['invites'], async () => {
  const response = await fetch(`${API_URL}/parties/invites/received`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.json();
});
```

#### Pre-Join Screen (`/frontend/src/app/call/[id].tsx`)
```typescript
// Get party details
const { data: party } = useQuery(['party', id], async () => {
  const response = await fetch(`${API_URL}/parties/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.json();
});

// Join party
const joinParty = async (displayName: string) => {
  const response = await fetch(`${API_URL}/parties/${id}/join`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ display_name: displayName })
  });
  
  return response.json();
};

// WebSocket connection
const ws = new WebSocket(`ws://localhost:8000/ws/party/${id}`);

ws.onopen = () => {
  ws.send(JSON.stringify({
    type: 'participant_joined',
    user_id: currentUser.id,
    username: currentUser.username,
    display_name: displayName,
    profile_image_url: currentUser.profile_image_url
  }));
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'participant_joined') {
    // Update participant list
    setParticipants([...participants, data]);
  } else if (data.type === 'video_toggle') {
    // Update participant video status
  }
};
```

## Environment Variables

Create `.env` file in backend:
```
# App
DEBUG=True
SECRET_KEY=your-secret-key

# Database
DATABASE_URL=postgresql+asyncpg://user:pass@localhost/letzparty

# Redis
REDIS_URL=redis://localhost:6379

# AWS S3
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=letzparty-media
AWS_REGION=us-east-1

# Agora
AGORA_APP_ID=your-app-id
AGORA_APP_CERTIFICATE=your-certificate

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Twilio
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890
```

## Running the Backend

1. Install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Run migrations:
```bash
python migrations/add_party_features.py
```

3. Start server:
```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API Documentation (Swagger): http://localhost:8000/docs
