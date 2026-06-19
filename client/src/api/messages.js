import API from './axios';

export const messagesApi = {
  getMessages: (projectId, params) => API.get(`/messages/${projectId}`, { params }),
  sendMessage: (projectId, data) =>
    API.post(`/messages/${projectId}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteMessage: (messageId) => API.delete(`/messages/${messageId}`),
  editMessage: (messageId, data) => API.put(`/messages/${messageId}`, data),
  pinMessage: (messageId, isPinned) => API.put(`/messages/${messageId}/pin`, { isPinned }),
};
