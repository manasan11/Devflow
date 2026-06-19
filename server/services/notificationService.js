import Notification from '../models/Notification.js';

export const createNotification = async ({ recipient, type, title, message, link, project, task, sender }) => {
  try {
    const notification = await Notification.create({
      recipient, type, title, message, link, project, task, sender,
    });
    return notification;
  } catch (error) {
    console.error('Notification creation error:', error.message);
  }
};

export const notifyProjectMembers = async (projectId, excludeUserId, notificationData) => {
  const Project = (await import('../models/Project.js')).default;
  const project = await Project.findById(projectId);

  if (!project) return;

  const notifications = project.members
    .filter((m) => m.user.toString() !== excludeUserId?.toString())
    .map((member) => ({
      recipient: member.user,
      ...notificationData,
      project: projectId,
    }));

  try {
    await Notification.insertMany(notifications);
  } catch (error) {
    console.error('Bulk notification error:', error.message);
  }
};
