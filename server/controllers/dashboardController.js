import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';
import catchAsync from '../utils/catchAsync.js';

export const getDashboard = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const [
    projects,
    taskStats,
    todayTasks,
    upcomingDeadlines,
    recentNotifications,
    recentActivities,
    weeklyProductivity,
  ] = await Promise.all([
    Project.find({
      $or: [{ createdBy: userId }, { 'members.user': userId }],
      isArchived: false,
    })
      .populate('createdBy', 'fullName username profilePicture')
      .sort({ updatedAt: -1 })
      .limit(5),

    Task.aggregate([
      {
        $lookup: {
          from: 'projects',
          localField: 'project',
          foreignField: '_id',
          as: 'project',
        },
      },
      { $unwind: '$project' },
      {
        $match: {
          $or: [
            { 'project.createdBy': userId },
            { 'project.members.user': userId },
          ],
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),

    Task.find({
      assignedTo: userId,
      deadline: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lte: new Date(new Date().setHours(23, 59, 59, 999)),
      },
    }).limit(10),

    Task.find({
      $or: [{ assignedTo: userId }, { createdBy: userId }],
      deadline: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      status: { $nin: ['completed', 'cancelled'] },
    })
      .populate('project', 'name')
      .sort({ deadline: 1 })
      .limit(10),

    Notification.find({ recipient: userId, isRead: false })
      .sort({ createdAt: -1 })
      .limit(5),

    ActivityLog.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(10),

    Task.aggregate([
      {
        $lookup: {
          from: 'projects',
          localField: 'project',
          foreignField: '_id',
          as: 'project',
        },
      },
      { $unwind: '$project' },
      {
        $match: {
          $or: [
            { 'project.createdBy': userId },
            { 'project.members.user': userId },
          ],
          updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const totalTasks = taskStats.reduce((acc, curr) => acc + curr.count, 0);
  const completedTasks = taskStats.find((s) => s._id === 'completed')?.count || 0;
  const pendingTasks = totalTasks - completedTasks;

  res.json({
    success: true,
    data: {
      projects,
      taskStats,
      totalTasks,
      completedTasks,
      pendingTasks,
      todayTasks,
      upcomingDeadlines,
      recentNotifications,
      recentActivities,
      weeklyProductivity,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    },
  });
});

export const getAnalytics = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const monthlyProgress = await Task.aggregate([
    {
      $lookup: {
        from: 'projects',
        localField: 'project',
        foreignField: '_id',
        as: 'project',
      },
    },
    { $unwind: '$project' },
    {
      $match: {
        $or: [
          { 'project.createdBy': userId },
          { 'project.members.user': userId },
        ],
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
        },
      },
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 },
  ]);

  const productivity = await ActivityLog.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
    { $limit: 30 },
  ]);

  res.json({
    success: true,
    data: { monthlyProgress, productivity },
  });
});
