import API from './axios';

export const searchApi = {
  globalSearch: (params) => API.get('/search', { params }),
};
