import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { 
  addParkingLot, 
  assignParking, 
  releaseParking, 
  getParkingLot, 
  listParkingLots 
} from '../controllers/parking.controller';
import { validateRequest } from '../middleware/validateRequest';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// Apply authentication middleware to all routes
router.use(requireAuth);

// Add a new parking lot
router.post(
  '/',
  [
    body('label').trim().notEmpty().withMessage('Label is required'),
    body('spotNumber').trim().notEmpty().withMessage('Spot number is required'),
    body('institutionId').isUUID().withMessage('Valid institution ID is required'),
  ],
  validateRequest,
  addParkingLot
);

// Assign parking spot to guest
router.post(
  '/:parkingLotId/assign',
  [
    param('parkingLotId').isUUID().withMessage('Valid parking lot ID is required'),
    body('guestId').isUUID().withMessage('Valid guest ID is required'),
  ],
  validateRequest,
  assignParking
);

// Release parking spot
router.post(
  '/:parkingLotId/release',
  [
    param('parkingLotId').isUUID().withMessage('Valid parking lot ID is required'),
  ],
  validateRequest,
  releaseParking
);

// Get parking lot by ID
router.get(
  '/:id',
  [
    param('id').isUUID().withMessage('Valid parking lot ID is required'),
  ],
  validateRequest,
  getParkingLot
);

// List parking lots
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('institutionId').optional().isUUID().withMessage('Valid institution ID is required'),
    query('status').optional().isIn(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE']).withMessage('Invalid status'),
  ],
  validateRequest,
  listParkingLots
);

export default router;
