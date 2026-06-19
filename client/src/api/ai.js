import API from './axios';

export const aiApi = {
  chat: (data) => API.post('/ai/chat', data),
};
