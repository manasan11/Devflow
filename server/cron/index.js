import Task from '../models/Task.js';
import Session from '../models/Session.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const runDailyChecks = async () => {
  try {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const tasksWithDeadline = await Task.find({
      deadline: { $gte: now, $lte: tomorrow },
      status: { $nin: ['completed', 'cancelled'] },
    }).populate('assignedTo project');

    for (const task of tasksWithDeadline) {
      if (task.assignedTo) {
        await Notification.create({
          recipient: task.assignedTo._id,
          type: 'deadline_reminder',
          title: 'Deadline Approaching',
          message: `Task "${task.title}" is due soon`,
          link: `/projects/${task.project._id}/tasks/${task._id}`,
          project: task.project._id,
          task: task._id,
        });
      }
    }

    const expiredSessions = await Session.find({
      expiresAt: { $lt: now },
      isValid: true,
    });

    if (expiredSessions.length > 0) {
      await Session.updateMany(
        { _id: { $in: expiredSessions.map((s) => s._id) } },
        { isValid: false }
      );
    }

    console.log(`Daily checks completed: ${tasksWithDeadline.length} reminders, ${expiredSessions.length} sessions cleaned`);
  } catch (error) {
    console.error('Daily check error:', error.message);
  }
};

const runHourlyCleanup = async () => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    await Notification.deleteMany({
      isRead: true,
      createdAt: { $lt: weekAgo },
    });
  } catch (error) {
    console.error('Cleanup error:', error.message);
  }
};

const startCronJobs = () => {
  runDailyChecks();
  setInterval(runDailyChecks, 24 * 60 * 60 * 1000);

  runHourlyCleanup();
  setInterval(runHourlyCleanup, 60 * 60 * 1000);

  console.log('Cron jobs started');
};

export default startCronJobs;
