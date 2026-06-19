import File from '../models/File.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import { logActivity } from '../services/activityService.js';

export const uploadFile = catchAsync(async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded', 400);

  const file = await File.create({
    name: req.file.originalname,
    originalName: req.file.originalname,
    url: req.file.path,
    publicId: req.file.filename,
    type: req.file.mimetype,
    size: req.file.size,
    project: req.params.projectId,
    uploadedBy: req.user._id,
    folder: req.body.folder || 'general',
    tags: req.body.tags ? JSON.parse(req.body.tags) : [],
  });

  await logActivity({
    project: file.project,
    user: req.user._id,
    action: 'uploaded',
    entity: 'file',
    entityId: file._id,
    details: { name: file.name, type: file.type },
  });

  res.status(201).json({ success: true, data: { file } });
});

export const getFiles = catchAsync(async (req, res) => {
  const { projectId } = req.params;
  const { type, search, folder, page = 1, limit = 20 } = req.query;
  const query = { project: projectId };

  if (type) query.type = { $regex: type, $options: 'i' };
  if (folder) query.folder = folder;
  if (search) {
    query.$text = { $search: search };
  }

  const files = await File.find(query)
    .populate('uploadedBy', 'fullName username profilePicture')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await File.countDocuments(query);

  res.json({
    success: true,
    data: { files, total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

export const deleteFile = catchAsync(async (req, res) => {
  await File.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'File deleted' });
});
