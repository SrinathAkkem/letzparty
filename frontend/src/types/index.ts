export interface User {
  id: string;
  phone: string;
  username: string;
  email?: string;
  displayName?: string;
  profileImageUrl?: string;
  isVerified: boolean;
  createdAt?: string;
}

export interface Party {
  id: string;
  title: string;
  description?: string;
  hostId: string;
  code: string;
  isActive: boolean;
  startTime: string;
  endTime?: string;
  maxParticipants?: number;
  participantCount: number;
  settings?: PartySettings;
}

export interface PartySettings {
  allowChat: boolean;
  allowMusic: boolean;
  allowRecording: boolean;
  maxDuration: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  partyId: string;
}

export interface Memory {
  id: string;
  userId: string;
  partyId: string;
  mediaUrl: string;
  mediaType: 'photo' | 'video';
  expiresAt: string;
  createdAt: string;
}

export interface WishBoardItem {
  id: string;
  userId: string;
  partyId: string;
  message: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  userId: string;
  contactUserId: string;
  contactName: string;
  contactImage?: string;
  addedAt: string;
}

export interface Invite {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  partyId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface CallRecord {
  id: string;
  partyId: string;
  startTime: string;
  endTime: string;
  duration: number;
  recordingUrl?: string;
  participants: string[];
}

export interface Notification {
  id: string;
  userId: string;
  type: 'call' | 'message' | 'invite' | 'alert';
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: string;
}
