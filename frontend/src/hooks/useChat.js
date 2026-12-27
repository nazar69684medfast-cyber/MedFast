import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listChats, listMessages, sendMessage, createChat } from '../api/chat';

export function useChats() {
  return useQuery({ queryKey: ['chats'], queryFn: listChats });
}

// Poll the open conversation so new messages from the other side show up.
export function useMessages(chatId) {
  return useQuery({
    queryKey: ['chat-messages', chatId],
    queryFn: () => listMessages(chatId),
    enabled: !!chatId,
    refetchInterval: chatId ? 4000 : false,
  });
}

export function useSendMessage(chatId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content) => sendMessage(chatId, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['chat-messages', chatId] });
      qc.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

export function useCreateChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (doctorUserId) => createChat(doctorUserId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['chats'] }),
  });
}
