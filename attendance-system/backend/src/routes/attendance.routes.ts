import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { 
  checkInGuest, 
  checkOutGuest, 
  getAttendance, 
  listAttendance 
} from '../controllers/attendance.controller';
import { validateRequest } from '../middleware/validateRequest';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// Apply authentication middleware to all routes
router.use(requireAuth);

// Check in a guest
router.post(
  '/check-in',
  [
    body('guestId').isUUID().withMessage('Valid guest ID is required'),
    body('eventId').optional().isUUID().withMessage('Valid event ID is required'),
    body('method')
      .optional()
      .isIn(['QR_CODE', 'FACE_RECOGNITION', 'MANUAL', 'INVITATION'])
      .withMessage('Invalid check-in method'),
    body('notes').optional().trim(),
  ],
  validateRequest,
  checkInGuest
);

// Check out a guest
router.post(
  '/:attendanceId/check-out',
  [
    param('attendanceId').isUUID().withMessage('Valid attendance ID is required'),
  ],
  validateRequest,
  checkOutGuest
);

// Get attendance by ID
router.get(
  '/:id',
  [
    param('id').isUUID().withMessage('Valid attendance ID is required'),
  ],
  validateRequest,
  getAttendance
);

// List attendance records
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('guestId').optional().isUUID().withMessage('Valid guest ID is required'),
    query('eventId').optional().isUUID().withMessage('Valid event ID is required'),
  ],
  validateRequest,
  listAttendance
);

export default router;
