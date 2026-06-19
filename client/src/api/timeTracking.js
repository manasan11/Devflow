import API from './axios';

export const timeTrackingApi = {
  getEntries: (taskId) => API.get(`/time-tracking/${taskId}`),
  startTimer: (taskId, description) => API.post(`/time-tracking/${taskId}/start`, { description }),
  stopTimer: (taskId) => API.post(`/time-tracking/${taskId}/stop`),
  addManualEntry: (taskId, data) => API.post(`/time-tracking/${taskId}/manual`, data),
};
