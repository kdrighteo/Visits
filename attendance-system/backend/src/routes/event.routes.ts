import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { 
  createEvent, 
  getEvent, 
  updateEvent, 
  deleteEvent, 
  listEvents 
} from '../controllers/event.controller';
import { validateRequest } from '../middleware/validateRequest';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// Apply authentication middleware to all routes
router.use(requireAuth);

// Create a new event
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
    body('startTime').isISO8601().withMessage('Valid start time is required'),
    body('endTime').isISO8601().withMessage('Valid end time is required'),
    body('location').optional().trim(),
    body('isRecurring').optional().isBoolean(),
    body('institutionId').isUUID().withMessage('Valid institution ID is required'),
  ],
  validateRequest,
  createEvent
);

// Get event by ID
router.get(
  '/:id',
  [
    param('id').isUUID().withMessage('Valid event ID is required'),
  ],
  validateRequest,
  getEvent
);

// Update event
router.put(
  '/:id',
  [
    param('id').isUUID().withMessage('Valid event ID is required'),
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().trim(),
    body('startTime').optional().isISO8601().withMessage('Valid start time is required'),
    body('endTime').optional().isISO8601().withMessage('Valid end time is required'),
    body('location').optional().trim(),
    body('isRecurring').optional().isBoolean(),
  ],
  validateRequest,
  updateEvent
);

// Delete event
router.delete(
  '/:id',
  [
    param('id').isUUID().withMessage('Valid event ID is required'),
  ],
  validateRequest,
  deleteEvent
);

// List events
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('institutionId').optional().isUUID().withMessage('Valid institution ID is required'),
    query('startDate').optional().isISO8601().withMessage('Valid start date is required'),
    query('endDate').optional().isISO8601().withMessage('Valid end date is required'),
    query('upcoming').optional().isIn(['true', 'false']).withMessage('Upcoming must be true or false'),
  ],
  validateRequest,
  listEvents
);

export default router;
