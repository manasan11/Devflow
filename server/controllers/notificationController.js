import Notification from '../models/Notification.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

export const getNotifications = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const notifications = await Notification.find({ recipient: req.user._id })
    .populate('sender', 'fullName username profilePicture')
    .populate('project', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Notification.countDocuments({ recipient: req.user._id });
  const unread = await Notification.countDocuments({ recipient: req.user._id, isRead: false });

  res.json({
    success: true,
    data: { notifications, total, unread, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

export const markAsRead = catchAsync(async (req, res) => {
  const { id } = req.params;
  if (id === 'all') {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { isRead: true }
    );
  } else {
    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipient: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) throw new AppError('Notification not found', 404);
  }

  res.json({ success: true, message: 'Notifications marked as read' });
});

export const deleteNotification = catchAsync(async (req, res) => {
  await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
  res.json({ success: true, message: 'Notification deleted' });
});

export const getUnreadCount = catchAsync(async (req, res) => {
  const count = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.json({ success: true, data: { count } });
});
