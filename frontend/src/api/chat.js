import { api } from './client';

// Chats are keyed by USER ids on the backend:
// - createChat expects the doctor's USER id (not the doctor entity id).
// - ChatResponseDto.patientId / doctorId and MessageResponseDto.senderId are USER ids.
export const listChats = () => api.get('/chats');

export const createChat = (doctorUserId) => api.post('/chats', { doctorId: doctorUserId });

export const listMessages = async (chatId, { page = 0, size = 100 } = {}) => {
  const data = await api.get(`/chats/${chatId}/messages`, { params: { page, size } });
  const content = (data && data.content) || [];
  // Backend order is not guaranteed; show oldest first.
  return [...content].sort((a, b) => {
    const t = new Date(a.createdAt) - new Date(b.createdAt);
    return t !== 0 ? t : a.id - b.id;
  });
};

export const sendMessage = (chatId, content) =>
  api.post(`/chats/${chatId}/messages`, { content });
