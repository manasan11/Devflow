import Invitation from '../models/Invitation.js';
import Project from '../models/Project.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const acceptInvitation = catchAsync(async (req, res) => {
  const { token } = req.params;

  const invitation = await Invitation.findOne({ token, status: 'pending' });
  if (!invitation) throw new AppError('Invalid or expired invitation', 400);

  const project = await Project.findById(invitation.project);
  if (!project) throw new AppError('Project not found', 404);

  const isMember = project.members.some((m) => m.user.toString() === req.user._id.toString());
  if (!isMember) {
    project.members.push({ user: req.user._id, role: invitation.role });
    await project.save();
  }

  invitation.status = 'accepted';
  await invitation.save();

  res.json({
    success: true,
    data: { projectName: project.name },
    message: 'Invitation accepted',
  });
});

export const declineInvitation = catchAsync(async (req, res) => {
  const { token } = req.params;

  const invitation = await Invitation.findOne({ token, status: 'pending' });
  if (!invitation) throw new AppError('Invalid or expired invitation', 400);

  invitation.status = 'declined';
  await invitation.save();

  res.json({ success: true, message: 'Invitation declined' });
});
