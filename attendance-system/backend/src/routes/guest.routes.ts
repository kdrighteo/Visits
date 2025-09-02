import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { 
  registerGuest, 
  getGuest, 
  updateGuest, 
  listGuests 
} from '../controllers/guest.controller';
import { validateRequest } from '../middleware/validateRequest';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// Apply authentication middleware to all routes
router.use(requireAuth);

// Register a new guest
router.post(
  '/',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('phone').optional().isMobilePhone('any').withMessage('Please provide a valid phone number'),
    body('digitalAddress').optional().trim(),
    body('carNumber').optional().trim(),
    body('institutionId').isUUID().withMessage('Valid institution ID is required'),
  ],
  validateRequest,
  registerGuest
);

// Get guest by ID
router.get(
  '/:id',
  [
    param('id').isUUID().withMessage('Valid guest ID is required'),
  ],
  validateRequest,
  getGuest
);

// Update guest
router.patch(
  '/:id',
  [
    param('id').isUUID().withMessage('Valid guest ID is required'),
    body('fullName').optional().trim().notEmpty().withMessage('Full name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('phone').optional().isMobilePhone('any').withMessage('Please provide a valid phone number'),
    body('digitalAddress').optional().trim(),
    body('carNumber').optional().trim(),
    body('isBlacklisted').optional().isBoolean(),
    body('notes').optional().trim(),
  ],
  validateRequest,
  updateGuest
);

// List guests with pagination and search
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('search').optional().trim(),
    query('institutionId').optional().isUUID().withMessage('Valid institution ID is required'),
  ],
  validateRequest,
  listGuests
);

export default router;
