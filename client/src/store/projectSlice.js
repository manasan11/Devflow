import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentProject: null,
  projects: [],
  loading: false,
};

const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setCurrentProject: (state, action) => {
      state.currentProject = action.payload;
    },
    setProjects: (state, action) => {
      state.projects = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const { setCurrentProject, setProjects, setLoading } = projectSlice.actions;
export default projectSlice.reducer;
