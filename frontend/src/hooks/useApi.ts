import { useQuery, useMutation, UseQueryResult, UseMutationResult } from '@tanstack/react-query';
import { apiClient } from '@/services/api';
import { Party, Message, Contact, Invite, CallRecord } from '@/types';

export const useParties = (): UseQueryResult<Party[], Error> => {
  return useQuery({
    queryKey: ['parties'],
    queryFn: async () => {
      const response = await apiClient.get('/parties');
      return response.data;
    },
  });
};

export const useParty = (partyId: string): UseQueryResult<Party, Error> => {
  return useQuery({
    queryKey: ['party', partyId],
    queryFn: async () => {
      const response = await apiClient.get(`/parties/${partyId}`);
      return response.data;
    },
    enabled: !!partyId,
  });
};

export const useCreateParty = (): UseMutationResult<Party, Error, Partial<Party>> => {
  return useMutation({
    mutationFn: async (data: Partial<Party>) => {
      const response = await apiClient.post('/parties', data);
      return response.data;
    },
  });
};

export const useJoinParty = (): UseMutationResult<Party, Error, { code: string }> => {
  return useMutation({
    mutationFn: async ({ code }: { code: string }) => {
      const response = await apiClient.post(`/parties/join`, { code });
      return response.data;
    },
  });
};

export const useMessages = (partyId: string): UseQueryResult<Message[], Error> => {
  return useQuery({
    queryKey: ['messages', partyId],
    queryFn: async () => {
      const response = await apiClient.get(`/messages?partyId=${partyId}`);
      return response.data;
    },
    enabled: !!partyId,
  });
};

export const useSendMessage = (): UseMutationResult<
  Message,
  Error,
  { partyId: string; content: string }
> => {
  return useMutation({
    mutationFn: async ({ partyId, content }: { partyId: string; content: string }) => {
      const response = await apiClient.post('/messages', { partyId, content });
      return response.data;
    },
  });
};

export const useContacts = (): UseQueryResult<Contact[], Error> => {
  return useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      const response = await apiClient.get('/contacts');
      return response.data;
    },
  });
};

export const useAddContact = (): UseMutationResult<Contact, Error, { contactId: string }> => {
  return useMutation({
    mutationFn: async ({ contactId }: { contactId: string }) => {
      const response = await apiClient.post('/contacts', { contactId });
      return response.data;
    },
  });
};

export const useInvites = (): UseQueryResult<Invite[], Error> => {
  return useQuery({
    queryKey: ['invites'],
    queryFn: async () => {
      const response = await apiClient.get('/invites');
      return response.data;
    },
  });
};

export const useSendInvite = (): UseMutationResult<
  Invite,
  Error,
  { recipientId: string; partyId: string }
> => {
  return useMutation({
    mutationFn: async ({
      recipientId,
      partyId,
    }: {
      recipientId: string;
      partyId: string;
    }) => {
      const response = await apiClient.post('/invites', { recipientId, partyId });
      return response.data;
    },
  });
};

export const useCallHistory = (): UseQueryResult<CallRecord[], Error> => {
  return useQuery({
    queryKey: ['callHistory'],
    queryFn: async () => {
      const response = await apiClient.get('/call-records');
      return response.data;
    },
  });
};
