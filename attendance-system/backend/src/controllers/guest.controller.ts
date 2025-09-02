import { Request, Response } from 'express';
import prisma from '../prisma';
import { generateQRCodeToken } from '../utils/tokens';
import logger from '../utils/logger';

/**
 * Register a new guest
 */
export const registerGuest = async (req: Request, res: Response) => {
  try {
    const { fullName, email, phone, digitalAddress, carNumber, institutionId } = req.body;

    // Generate QR code token
    const qrCode = generateQRCodeToken(`guest_${Date.now()}`);

    // Create guest
    const guest = await prisma.guest.create({
      data: {
        fullName,
        email: email || null,
        phone: phone || null,
        digitalAddress: digitalAddress || null,
        carNumber: carNumber || null,
        institutionId,
        qrCode,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        qrCode: true,
        isBlacklisted: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      status: 'success',
      data: { guest },
    });
  } catch (error) {
    logger.error('Error registering guest:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while registering the guest',
    });
  }
};

/**
 * Get guest by ID
 */
export const getGuest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const guest = await prisma.guest.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        digitalAddress: true,
        carNumber: true,
        qrCode: true,
        avatarUrl: true,
        isBlacklisted: true,
        notes: true,
        createdAt: true,
        attendances: {
          orderBy: { checkIn: 'desc' },
          take: 10,
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            method: true,
            event: {
              select: {
                id: true,
                title: true,
                location: true,
              },
            },
          },
        },
      },
    });

    if (!guest) {
      return res.status(404).json({
        status: 'error',
        message: 'Guest not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { guest },
    });
  } catch (error) {
    logger.error('Error fetching guest:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while fetching the guest',
    });
  }
};

/**
 * Update guest information
 */
export const updateGuest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { fullName, email, phone, digitalAddress, carNumber, isBlacklisted, notes } = req.body;

    const guest = await prisma.guest.update({
      where: { id },
      data: {
        fullName,
        email: email || null,
        phone: phone || null,
        digitalAddress: digitalAddress || null,
        carNumber: carNumber || null,
        isBlacklisted: isBlacklisted !== undefined ? isBlacklisted : undefined,
        notes: notes !== undefined ? notes : undefined,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        digitalAddress: true,
        carNumber: true,
        isBlacklisted: true,
        notes: true,
        updatedAt: true,
      },
    });

    res.status(200).json({
      status: 'success',
      data: { guest },
    });
  } catch (error) {
    logger.error('Error updating guest:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while updating the guest',
    });
  }
};

/**
 * List guests with pagination and filters
 */
export const listGuests = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, institutionId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (institutionId) {
      where.institutionId = institutionId;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string } },
        { carNumber: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [guests, total] = await Promise.all([
      prisma.guest.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          carNumber: true,
          isBlacklisted: true,
          createdAt: true,
        },
      }),
      prisma.guest.count({ where }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        guests,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error listing guests:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while listing guests',
    });
  }
};
