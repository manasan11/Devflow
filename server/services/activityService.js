import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({ project, task, user, action, entity, entityId, details, metadata }) => {
  try {
    await ActivityLog.create({ project, task, user, action, entity, entityId, details, metadata });
  } catch (error) {
    console.error('Activity log error:', error.message);
  }
};

export const getProjectActivity = async (projectId, page = 1, limit = 20) => {
  return ActivityLog.find({ project: projectId })
    .populate('user', 'fullName username profilePicture')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};
