import API from './axios';

export const usersApi = {
  getUsers: (params) => API.get('/users', { params }),
  getUser: (id) => API.get(`/users/${id}`),
  updateProfile: (data) => API.put('/users/profile', data),
  updateProfilePicture: (formData) =>
    API.put('/users/profile/picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteAccount: () => API.delete('/users/account'),
};
