import Message from '../models/Message.js';
import catchAsync from '../utils/catchAsync.js';

export const getMessages = catchAsync(async (req, res) => {
  const { projectId } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const messages = await Message.find({ project: projectId })
    .populate('sender', 'fullName username profilePicture')
    .populate('readBy', 'fullName username')
    .populate('replyTo')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Message.countDocuments({ project: projectId });

  res.json({
    success: true,
    data: {
      messages: messages.reverse(),
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    },
  });
});

export const sendMessage = catchAsync(async (req, res) => {
  const messageData = {
    ...req.body,
    project: req.params.projectId,
    sender: req.user._id,
  };

  if (req.file) {
    messageData.messageType = req.file.mimetype.startsWith('image') ? 'image' : 'file';
    messageData.attachments = [{
      name: req.file.originalname,
      url: req.file.path,
      type: req.file.mimetype,
      size: req.file.size,
    }];
  }

  const message = await Message.create(messageData);
  const populated = await Message.findById(message._id)
    .populate('sender', 'fullName username profilePicture');

  res.status(201).json({ success: true, data: { message: populated } });
});

export const deleteMessage = catchAsync(async (req, res) => {
  await Message.findByIdAndDelete(req.params.messageId);
  res.json({ success: true, message: 'Message deleted' });
});

export const editMessage = catchAsync(async (req, res) => {
  const message = await Message.findByIdAndUpdate(
    req.params.messageId,
    { content: req.body.content, isEdited: true },
    { new: true }
  );
  res.json({ success: true, data: { message } });
});

export const pinMessage = catchAsync(async (req, res) => {
  const message = await Message.findByIdAndUpdate(
    req.params.messageId,
    { isPinned: req.body.isPinned },
    { new: true }
  );
  res.json({ success: true, data: { message } });
});
