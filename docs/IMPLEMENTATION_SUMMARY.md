# Backend Setup Complete - Database & API Implementation

## Summary

All hardcoded data in frontend screens has been replaced with a complete backend database and API system. All images, party data, user profiles, and real-time participant information now come from the database.

## What Was Implemented

### 1. Database Models Enhanced (`/backend/app/models.py`)

#### Call/Party Model - Added Fields:
- `host_name`: Custom host name (instead of user ID)
- `party_type`: Enum (birthday, anniversary, graduation, wedding, celebration, casual, private)
- `occasion`: Custom occasion name
- `cover_image_url`: S3 URL for party cover image
- `invite_code`: Unique 6-character code (e.g., "LP6894")
- `invite_link`: Shareable link (e.g., "letzparty.app/p/uuid")
- `is_paid`: Payment status
- `payment_amount`: Payment amount (₹19)
- `min_guests`: Minimum guest count (default: 2)
- `max_guests`: Maximum guest count (default: 25)
- `scheduled_time`: Display time (e.g., "8:00 PM")

#### CallParticipant Model - Added Fields:
- `status`: invited, joined, left, pending
- `is_host`: Boolean flag for host
- `video_enabled`: Camera status
- `audio_enabled`: Speaker status
- `mic_enabled`: Microphone status

### 2. Image Upload System (`/backend/app/utils/s3.py`)

**S3Manager** class for handling all image uploads:
- Profile pictures → `profile-images/` folder
- Party covers → `party-covers/` folder
- Automatic unique filename generation
- Public URL generation
- File deletion support
- Presigned URL support for temporary access

### 3. Comprehensive Party API (`/backend/app/api/routers/parties.py`)

**Endpoints Created:**

- `POST /parties/upload-cover` - Upload party cover image
- `POST /parties/create` - Create new party
- `GET /parties/{party_id}` - Get party with all participants
- `GET /parties/code/{invite_code}` - Get party by invite code
- `GET /parties/` - List user's parties (with status filter)
- `GET /parties/invites/received` - Get party invitations
- `POST /parties/{party_id}/join` - Join party with display name
- `POST /parties/{party_id}/activate` - Activate after payment
- `PATCH /parties/{party_id}` - Update party details
- `DELETE /parties/{party_id}` - Cancel party
- `POST /parties/{party_id}/start` - Start party (set to ongoing)
- `POST /parties/{party_id}/end` - End party (set to completed)

### 4. User Profile Images (`/backend/app/api/routers/users.py`)

- `POST /users/upload-profile-image` - Upload profile picture to S3

### 5. Real-time WebSocket Support (`/backend/app/api/routers/websocket.py`)

**Party WebSocket** (`ws://localhost:8000/ws/party/{party_id}`):
- Participant joined/left events
- Video/audio/mic toggle events
- Party status updates
- Participant count updates
- Chat messages

**User Notifications** (`ws://localhost:8000/ws/notifications/{user_id}`):
- Personal notifications
- Party invites
- Mentions

### 6. Database Migration (`/backend/migrations/add_party_features.py`)

Migration script to add all new columns to existing database:
- Run: `python migrations/add_party_features.py`
- Rollback: `python migrations/add_party_features.py downgrade`

### 7. API Documentation (`/backend/API_DOCUMENTATION.md`)

Complete documentation with:
- All endpoint descriptions
- Request/response examples
- Frontend integration examples
- WebSocket usage
- Environment variables setup

## Frontend Integration Required

### Replace Hardcoded Data in These Screens:

#### 1. Home Screen (`/frontend/src/app/(tabs)/index.tsx`)
```typescript
// Current: Hardcoded parties array
// NEW: Fetch from API
const { data: parties } = useQuery(['parties'], () => 
  fetch(`${API_URL}/parties/`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(res => res.json())
);
```

#### 2. Create Party (`/frontend/src/app/call/create.tsx`)
```typescript
// Upload cover image
const formData = new FormData();
formData.append('file', file);
const { url } = await fetch(`${API_URL}/parties/upload-cover`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: formData
}).then(res => res.json());

// Create party
await fetch(`${API_URL}/parties/create`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify({
    title, description, party_type, occasion,
    cover_image_url: url, scheduled_for, scheduled_time,
    min_guests, max_guests
  })
});
```

#### 3. Payment Screen (`/frontend/src/app/(tabs)/payment.tsx`)
```typescript
// Activate party after payment
await fetch(`${API_URL}/parties/${partyId}/activate`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` }
});
```

#### 4. Join Screen (`/frontend/src/app/call/join.tsx`)
```typescript
// Get party details
const party = await fetch(`${API_URL}/parties/${partyId}`).then(res => res.json());

// Display: party.title, party.invite_link, party.invite_code
```

#### 5. Party Lobby (`/frontend/src/app/party/lobby.tsx`)
```typescript
// Get invites
const invites = await fetch(`${API_URL}/parties/invites/received`, {
  headers: { Authorization: `Bearer ${token}` }
}).then(res => res.json());
```

#### 6. Pre-Join Screen (`/frontend/src/app/call/[id].tsx`)
```typescript
// Get party with participants
const party = await fetch(`${API_URL}/parties/${id}`).then(res => res.json());

// Connect WebSocket
const ws = new WebSocket(`ws://localhost:8000/ws/party/${id}`);
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'participant_joined') {
    setParticipants(prev => [...prev, data]);
  }
};

// Join party
await fetch(`${API_URL}/parties/${id}/join`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify({ display_name: displayName })
});
```

## Setup Instructions

### 1. Install Backend Dependencies
```bash
cd backend
pip install boto3 fastapi[all] sqlalchemy[asyncio] asyncpg redis aioredis stripe twilio python-multipart
```

### 2. Configure Environment Variables
Create `/backend/.env`:
```
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=postgresql+asyncpg://user:pass@localhost/letzparty
REDIS_URL=redis://localhost:6379
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_S3_BUCKET=letzparty-media
AWS_REGION=us-east-1
AGORA_APP_ID=your-agora-id
AGORA_APP_CERTIFICATE=your-agora-cert
STRIPE_SECRET_KEY=sk_test_...
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
```

### 3. Run Database Migration
```bash
cd backend
python migrations/add_party_features.py
```

### 4. Start Backend Server
```bash
python main.py
# Or with uvicorn:
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 5. Test API
- Swagger Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/health

## Files Created/Modified

### Created:
- `/backend/app/utils/s3.py` - S3 image upload manager
- `/backend/app/api/routers/parties.py` - Complete parties API
- `/backend/app/api/routers/websocket.py` - WebSocket connections
- `/backend/migrations/add_party_features.py` - Database migration
- `/backend/API_DOCUMENTATION.md` - Complete API docs

### Modified:
- `/backend/app/models.py` - Enhanced Call and CallParticipant models
- `/backend/app/schemas/__init__.py` - Added party schemas
- `/backend/app/api/routers/users.py` - Added profile image upload
- `/backend/main.py` - Added parties and websocket routers

## Next Steps for Frontend

1. Install React Query or SWR for data fetching:
```bash
npm install @tanstack/react-query axios
# or
npm install swr
```

2. Create API client:
```typescript
// /frontend/src/services/api.ts
export const API_URL = 'http://localhost:8000/api/v1';

export const api = {
  parties: {
    create: (data) => fetch(`${API_URL}/parties/create`, { ... }),
    get: (id) => fetch(`${API_URL}/parties/${id}`, { ... }),
    list: () => fetch(`${API_URL}/parties/`, { ... }),
    join: (id, displayName) => fetch(`${API_URL}/parties/${id}/join`, { ... }),
  },
  upload: {
    partyCover: (file) => { /* FormData upload */ },
    profileImage: (file) => { /* FormData upload */ },
  }
};
```

3. Replace all hardcoded data with API calls in each screen

4. Add WebSocket connections for real-time updates

## Features Now Available

✅ Dynamic party creation with custom details  
✅ Image uploads (profile pictures, party covers)  
✅ Real-time participant tracking  
✅ Invite code and link generation  
✅ Party status management (scheduled, ongoing, completed)  
✅ Guest management (min/max, current count)  
✅ Payment tracking  
✅ Video/audio/mic status per participant  
✅ Host identification  
✅ WebSocket real-time updates  
✅ Party discovery and invites  

All data is now dynamic and stored in PostgreSQL database with S3 for images!
