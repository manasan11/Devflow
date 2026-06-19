import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const protect = catchAsync(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw new AppError('Not authorized, no token provided', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user || !req.user.isActive) {
      throw new AppError('User not found or deactivated', 401);
    }

    req.user.lastActive = new Date();
    await req.user.save({ validateBeforeSave: false });

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw new AppError('Not authorized, token invalid or expired', 401);
    }
    throw error;
  }
});

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError('Not authorized for this action', 403);
    }
    next();
  };
};

export const projectAccess = (requiredRole) => {
  return catchAsync(async (req, res, next) => {
    const projectId = req.params.projectId || req.params.id || req.body.project;
    const project = await (await import('../models/Project.js')).default.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const member = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );

    if (!member && project.createdBy.toString() !== req.user._id.toString()) {
      throw new AppError('Not a member of this project', 403);
    }

    const roleHierarchy = { owner: 0, admin: 1, manager: 2, developer: 3, tester: 4, viewer: 5 };
    const userRole = member ? member.role : 'owner';

    if (requiredRole && roleHierarchy[userRole] > roleHierarchy[requiredRole]) {
      throw new AppError('Insufficient permissions', 403);
    }

    req.project = project;
    req.memberRole = userRole;
    next();
  });
};
