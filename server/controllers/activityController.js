import ActivityLog from '../models/ActivityLog.js';
import catchAsync from '../utils/catchAsync.js';

export const getProjectActivity = catchAsync(async (req, res) => {
  const { projectId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const activities = await ActivityLog.find({ project: projectId })
    .populate('user', 'fullName username profilePicture')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await ActivityLog.countDocuments({ project: projectId });

  res.json({
    success: true,
    data: { activities, total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});
