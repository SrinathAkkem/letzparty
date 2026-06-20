import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, PartyWebSocket } from '@/services/api';
import { useAuthStore } from '@/store/auth';

interface ChatMessage {
  id: string;
  user_id: string;
  user_name: string;
  avatar_color: string;
  message: string;
  timestamp: string;
  reactions?: { emoji: string; count: number }[];
  is_own: boolean;
}

export default function ChatScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [message, setMessage] = useState('');
  const [ws, setWs] = useState<PartyWebSocket | null>(null);

  // Fetch party details
  const { data: party } = useQuery({
    queryKey: ['party', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.parties.get(id);
      return response.data;
    },
    enabled: !!id,
  });

  // Fetch messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['messages', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.messages.get(id);
      return response.data.map((msg: any) => ({
        ...msg,
        is_own: msg.user_id === user?.id,
      }));
    },
    enabled: !!id,
    refetchInterval: 3000, // Refetch every 3 seconds
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!id) throw new Error('Party ID required');
      const response = await api.messages.send(id, content);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['messages', id]);
    },
  });

  // Fetch party details
  const { data: party } = useQuery({
    queryKey: ['party', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.parties.get(id);
      return response.data;
    },
    enabled: !!id,
  });

  // Fetch messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['messages', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.messages.get(id);
      return response.data.map((msg: any) => ({
        ...msg,
        is_own: msg.user_id === user?.id,
      }));
    },
    enabled: !!id,
    refetchInterval: 3000, // Refetch every 3 seconds
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!id) throw new Error('Party ID required');
      const response = await api.messages.send(id, content);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['messages', id]);
    },
  });

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message.trim());
    setMessage('');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 1);
  };

  const reactionEmojis = ['❤️', '👍', '😂', '🎉', '🔥', '👏', '🎂'];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <StatusBar style="dark" />
      
      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTime}>9:41</Text>
        <View style={styles.statusIcons}>
          <Ionicons name="wifi" size={12} color={Colors.dark} />
          <Ionicons name="battery-full" size={16} color={Colors.dark} />
        </View>
      </View>

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={16} color={Colors.dark} />
          </Pressable>
          <View style={styles.topBarInfo}>
            <Text style={styles.topBarTitle}>{party?.name || 'Party Chat'}</Text>
            <Text style={styles.topBarSubtitle}>{messages.length} messages</Text>
          </View>
        </View>
        <Pressable>
          <Ionicons name="ellipsis-horizontal" size={20} color="#AAAAAA" />
        </Pressable>
      </View>

      {/* Chat Messages */}
      <ScrollView style={styles.chatScroll} contentContainerStyle={styles.chatScrollContent}>
        {messages.map((msg, index) => (
          <View key={msg.id} style={styles.chatMessage}>
            {!msg.is_own ? (
              // Other user's message
              <>
                <View style={[styles.msgAvatar, { backgroundColor: msg.avatar_color }]}>
                  <Text style={styles.msgAvatarText}>{getInitials(msg.user_name)}</Text>
                </View>
                <View style={styles.msgContent}>
                  <Text style={styles.msgUsername}>{msg.user_name}</Text>
                  <View style={styles.msgBubbleOther}>
                    <Text style={styles.msgTextOther}>{msg.message}</Text>
                  </View>
                </View>
              </>
            ) : (
              // Own message
              <>
                <View style={styles.msgContentOwn}>
                  <View style={styles.msgBubbleOwn}>
                    <Text style={styles.msgTextOwn}>{msg.message}</Text>
                  </View>
                </View>
                <View style={[styles.msgAvatarOwn, { backgroundColor: msg.avatar_color }]}>
                  <Text style={styles.msgAvatarText}>{getInitials(msg.user_name)}</Text>
                </View>
              </>
            )}
            
            {/* Reactions */}
            {msg.reactions && msg.reactions.length > 0 && (
              <View style={[styles.reactionsContainer, msg.is_own && styles.reactionsContainerOwn]}>
                {msg.reactions.map((reaction, idx) => (
                  <View key={idx} style={styles.reactionPill}>
                    <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                    <Text style={styles.reactionCount}>{reaction.count}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
        
        {/* Quick Reactions */}
        <View style={styles.quickReactions}>
          {reactionEmojis.map((emoji, index) => (
            <Pressable key={index} style={styles.reactionButton}>
              <Text style={styles.quickReactionEmoji}>{emoji}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Chat Input Bar */}
      <View style={styles.inputBar}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#757575"
            value={message}
            onChangeText={setMessage}
            multiline
          />
        </View>
        <Pressable style={styles.sendButton} onPress={handleSendMessage}>
          <Ionicons name="send" size={18} color={Colors.white} />
        </Pressable>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navBar}>
          <Pressable style={styles.navItem}>
            <Ionicons name="chatbubble" size={20} color={Colors.primary} />
            <Text style={[styles.navLabel, { color: Colors.primary }]}>Chat</Text>
          </Pressable>

          <Pressable style={styles.navItem} onPress={() => router.push(`/party/wishes/${id}` as any)}>
            <Ionicons name="gift-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Wishes</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <Ionicons name="color-filter-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Filters</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <Ionicons name="musical-notes-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Music</Text>
          </Pressable>
        </View>

        <Pressable style={styles.createButton} onPress={() => router.push('/call/create')}>
          <Ionicons name="add" size={28} color={Colors.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 12,
    height: 49,
    backgroundColor: Colors.white,
  },
  statusTime: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 14,
    fontWeight: Typography.weights.bold as any,
    color: Colors.dark,
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 0.8,
    borderBottomColor: '#EEEEEE',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarInfo: {
    flex: 1,
  },
  topBarTitle: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 15,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.dark,
  },
  topBarSubtitle: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 11,
    fontWeight: Typography.weights.normal as any,
    color: Colors.textSecondary,
  },
  chatScroll: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  chatScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 11,
    paddingBottom: 20,
    backgroundColor: 'transparent',
    backgroundImage: 'linear-gradient(162deg, #FFD9C3 12.25%, #FFEBDF 17.79%)',
  },
  chatMessage: {
    flexDirection: 'row',
    marginBottom: 15,
    position: 'relative',
  },
  msgAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30.5,
  },
  msgAvatarOwn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 11.5,
  },
  msgAvatarText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 12,
    fontWeight: Typography.weights.bold as any,
    color: Colors.white,
  },
  msgContent: {
    flex: 1,
    marginLeft: 8,
  },
  msgContentOwn: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 8,
  },
  msgUsername: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 11,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.dark,
    marginBottom: 4,
  },
  msgBubbleOther: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  msgBubbleOwn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    maxWidth: '80%',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  msgTextOther: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 13,
    fontWeight: Typography.weights.normal as any,
    color: Colors.dark,
    lineHeight: 18,
  },
  msgTextOwn: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 13,
    fontWeight: Typography.weights.normal as any,
    color: Colors.white,
    lineHeight: 18,
  },
  reactionsContainer: {
    position: 'absolute',
    bottom: -25,
    left: 45,
    flexDirection: 'row',
    gap: 4,
  },
  reactionsContainerOwn: {
    left: 'auto',
    right: 45,
  },
  reactionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  reactionEmoji: {
    fontSize: 14,
  },
  reactionCount: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 10,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.dark,
  },
  quickReactions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  reactionButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickReactionEmoji: {
    fontSize: 18,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: Colors.white,
    borderTopWidth: 0.8,
    borderTopColor: '#EEEEEE',
    gap: 10,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: '#FFF3EB',
    borderWidth: 0.5,
    borderColor: '#FF7629',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  input: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 13,
    fontWeight: Typography.weights.normal as any,
    color: Colors.dark,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  bottomNav: {
    paddingHorizontal: 22,
    paddingBottom: 6,
    backgroundColor: Colors.white,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.white,
    borderRadius: 3000,
    paddingVertical: 11,
    paddingHorizontal: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navLabel: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 11,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.textSecondary,
  },
  createButton: {
    position: 'absolute',
    bottom: 64,
    right: 22,
    width: 63.24,
    height: 63.24,
    borderRadius: 31.62,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
