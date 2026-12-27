import { api } from './client';

// Send the full conversation history; returns { reply, assessment, workflow }.
export const sendChatMessage = (messages) => api.post('/chatbot/message', { messages });

// Visit summaries the patient chose to save.
export const listVisitSummaries = () => api.get('/chatbot/summaries');
export const saveVisitSummary = (report) => api.post('/chatbot/summaries', report);
export const deleteVisitSummary = (id) => api.delete(`/chatbot/summaries/${id}`);
