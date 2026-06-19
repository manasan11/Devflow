import { body } from 'express-validator';

export const createProjectValidation = [
  body('name').trim().notEmpty().withMessage('Project name is required').isLength({ min: 3, max: 100 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('deadline').optional().isISO8601(),
];
