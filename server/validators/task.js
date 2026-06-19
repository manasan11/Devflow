import { body } from 'express-validator';

export const createTaskValidation = [
  body('title').trim().notEmpty().withMessage('Task title is required').isLength({ min: 2, max: 200 }),
  body('project').notEmpty().withMessage('Project is required').isMongoId(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('assignedTo').optional().isMongoId(),
  body('deadline').optional().isISO8601(),
];
