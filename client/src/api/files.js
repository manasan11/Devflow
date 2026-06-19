import API from './axios';

export const filesApi = {
  getFiles: (projectId, params) => API.get(`/files/${projectId}`, { params }),
  upload: (projectId, formData) =>
    API.post(`/files/${projectId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id) => API.delete(`/files/${id}`),
};
