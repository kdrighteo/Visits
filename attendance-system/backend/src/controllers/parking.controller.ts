import { Request, Response } from 'express';
import prisma from '../prisma';
import logger from '../utils/logger';

// Add a new parking lot
export const addParkingLot = async (req: Request, res: Response) => {
  try {
    const { label, spotNumber, institutionId } = req.body;

    const parkingLot = await prisma.parkingLot.create({
      data: {
        label,
        spotNumber,
        status: 'AVAILABLE',
        institution: {
          connect: { id: institutionId },
        },
      },
    });

    res.status(201).json({
      status: 'success',
      data: { parkingLot },
    });
  } catch (error) {
    logger.error('Error adding parking lot:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to add parking lot',
    });
  }
};

// Assign parking spot to guest
export const assignParking = async (req: Request, res: Response) => {
  try {
    const { parkingLotId } = req.params;
    const { guestId } = req.body;

    // Check if parking lot exists and is available
    const parkingLot = await prisma.parkingLot.findUnique({
      where: { id: parkingLotId },
    });

    if (!parkingLot) {
      return res.status(404).json({
        status: 'error',
        message: 'Parking lot not found',
      });
    }

    if (parkingLot.status !== 'AVAILABLE') {
      return res.status(400).json({
        status: 'error',
        message: 'Parking spot is not available',
      });
    }

    // Check if guest exists
    const guest = await prisma.guest.findUnique({
      where: { id: guestId },
    });

    if (!guest) {
      return res.status(404).json({
        status: 'error',
        message: 'Guest not found',
      });
    }

    // Update parking lot status
    const updatedParking = await prisma.parkingLot.update({
      where: { id: parkingLotId },
      data: {
        status: 'OCCUPIED',
        currentGuest: {
          connect: { id: guestId },
        },
      },
      include: {
        currentGuest: {
          select: {
            id: true,
            fullName: true,
            carNumber: true,
          },
        },
      },
    });

    res.status(200).json({
      status: 'success',
      data: { parkingLot: updatedParking },
    });
  } catch (error) {
    logger.error('Error assigning parking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to assign parking spot',
    });
  }
};

// Release parking spot
export const releaseParking = async (req: Request, res: Response) => {
  try {
    const { parkingLotId } = req.params;

    // Check if parking lot exists
    const parkingLot = await prisma.parkingLot.findUnique({
      where: { id: parkingLotId },
    });

    if (!parkingLot) {
      return res.status(404).json({
        status: 'error',
        message: 'Parking lot not found',
      });
    }

    if (parkingLot.status === 'AVAILABLE') {
      return res.status(400).json({
        status: 'error',
        message: 'Parking spot is already available',
      });
    }

    // Update parking lot status
    const updatedParking = await prisma.parkingLot.update({
      where: { id: parkingLotId },
      data: {
        status: 'AVAILABLE',
        currentGuest: {
          disconnect: true,
        },
      },
    });

    res.status(200).json({
      status: 'success',
      data: { parkingLot: updatedParking },
    });
  } catch (error) {
    logger.error('Error releasing parking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to release parking spot',
    });
  }
};

// Get parking lot by ID
export const getParkingLot = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const parkingLot = await prisma.parkingLot.findUnique({
      where: { id },
      include: {
        currentGuest: {
          select: {
            id: true,
            fullName: true,
            carNumber: true,
          },
        },
        institution: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!parkingLot) {
      return res.status(404).json({
        status: 'error',
        message: 'Parking lot not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { parkingLot },
    });
  } catch (error) {
    logger.error('Error fetching parking lot:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch parking lot',
    });
  }
};

// List parking lots
export const listParkingLots = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      institutionId, 
      status 
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (institutionId) where.institutionId = institutionId;
    if (status) where.status = status;

    const [parkingLots, total] = await Promise.all([
      prisma.parkingLot.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { label: 'asc' },
        include: {
          currentGuest: {
            select: {
              id: true,
              fullName: true,
              carNumber: true,
            },
          },
        },
      }),
      prisma.parkingLot.count({ where }),
    ]);

    // Get parking statistics
    const availableSpots = await prisma.parkingLot.count({
      where: { ...where, status: 'AVAILABLE' },
    });

    const occupiedSpots = await prisma.parkingLot.count({
      where: { ...where, status: 'OCCUPIED' },
    });

    res.status(200).json({
      status: 'success',
      data: {
        parkingLots,
        statistics: {
          total,
          available: availableSpots,
          occupied: occupiedSpots,
          reserved: total - availableSpots - occupiedSpots, // For future use
        },
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error listing parking lots:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to list parking lots',
    });
  }
};
