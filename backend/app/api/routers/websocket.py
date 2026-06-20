from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, List
from uuid import UUID
import json
from datetime import datetime

from app.core.database import get_session
from app.models import CallParticipant, User
from sqlalchemy import select

router = APIRouter()

# Store active connections: party_id -> list of websockets
active_connections: Dict[str, List[WebSocket]] = {}

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, party_id: str):
        await websocket.accept()
        if party_id not in self.active_connections:
            self.active_connections[party_id] = []
        self.active_connections[party_id].append(websocket)

    def disconnect(self, websocket: WebSocket, party_id: str):
        if party_id in self.active_connections:
            if websocket in self.active_connections[party_id]:
                self.active_connections[party_id].remove(websocket)
            if not self.active_connections[party_id]:
                del self.active_connections[party_id]

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast_to_party(self, message: dict, party_id: str):
        """Broadcast message to all participants in a party"""
        if party_id in self.active_connections:
            message_json = json.dumps(message)
            for connection in self.active_connections[party_id]:
                try:
                    await connection.send_text(message_json)
                except:
                    pass

manager = ConnectionManager()

@router.websocket("/party/{party_id}")
async def party_websocket(websocket: WebSocket, party_id: str):
    """WebSocket connection for real-time party updates"""
    await manager.connect(websocket, party_id)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message = json.loads(data)
            
            event_type = message.get("type")
            
            if event_type == "participant_joined":
                # Broadcast to all participants
                await manager.broadcast_to_party({
                    "type": "participant_joined",
                    "user_id": message.get("user_id"),
                    "username": message.get("username"),
                    "display_name": message.get("display_name"),
                    "profile_image_url": message.get("profile_image_url"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
            
            elif event_type == "participant_left":
                await manager.broadcast_to_party({
                    "type": "participant_left",
                    "user_id": message.get("user_id"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
            
            elif event_type == "video_toggle":
                await manager.broadcast_to_party({
                    "type": "video_toggle",
                    "user_id": message.get("user_id"),
                    "enabled": message.get("enabled"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
            
            elif event_type == "audio_toggle":
                await manager.broadcast_to_party({
                    "type": "audio_toggle",
                    "user_id": message.get("user_id"),
                    "enabled": message.get("enabled"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
            
            elif event_type == "mic_toggle":
                await manager.broadcast_to_party({
                    "type": "mic_toggle",
                    "user_id": message.get("user_id"),
                    "enabled": message.get("enabled"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
            
            elif event_type == "status_update":
                # Party status changed (started, ended, etc.)
                await manager.broadcast_to_party({
                    "type": "status_update",
                    "status": message.get("status"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
            
            elif event_type == "participant_count_update":
                await manager.broadcast_to_party({
                    "type": "participant_count_update",
                    "count": message.get("count"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
            
            elif event_type == "chat_message":
                # Handle chat message
                await manager.broadcast_to_party({
                    "type": "chat_message",
                    "user_id": message.get("user_id"),
                    "username": message.get("username"),
                    "content": message.get("content"),
                    "timestamp": datetime.utcnow().isoformat()
                }, party_id)
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, party_id)
        # Optionally broadcast that someone disconnected
        await manager.broadcast_to_party({
            "type": "participant_disconnected",
            "timestamp": datetime.utcnow().isoformat()
        }, party_id)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket, party_id)

@router.websocket("/notifications/{user_id}")
async def user_notifications(websocket: WebSocket, user_id: str):
    """WebSocket for user-specific notifications"""
    await websocket.accept()
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle user-specific events
            # (party invites, mentions, etc.)
            await websocket.send_text(json.dumps({
                "type": "notification",
                "data": message,
                "timestamp": datetime.utcnow().isoformat()
            }))
    
    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error: {e}")
