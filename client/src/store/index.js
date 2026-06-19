import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import themeReducer from './themeSlice';
import projectReducer from './projectSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    project: projectReducer,
  },
});
