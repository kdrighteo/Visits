import { Request, Response } from 'express';
import prisma from '../prisma';
import logger from '../utils/logger';

// Check in a guest
export const checkInGuest = async (req: Request, res: Response) => {
  try {
    const { guestId, eventId, method = 'MANUAL', notes } = req.body;
    
    // Create attendance record
    const data: any = {
      guest: { connect: { id: guestId } },
      checkIn: new Date(),
      method,
      notes: notes || null,
    };
    
    if (eventId) {
      data.event = { connect: { id: eventId } };
    }
    
    if (req.currentUser?.id) {
      data.checkedInBy = { connect: { id: req.currentUser.id } };
    }
    
    const attendance = await prisma.attendance.create({
      data,
      include: {
        guest: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatarUrl: true,
          },
        },
      },
    });

    res.status(201).json({
      status: 'success',
      data: { attendance },
    });
  } catch (error) {
    logger.error('Error checking in guest:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check in guest',
    });
  }
};

// Check out a guest
export const checkOutGuest = async (req: Request, res: Response) => {
  try {
    const { attendanceId } = req.params;
    
    const updateData: any = {
      checkOut: new Date(),
    };
    
    if (req.currentUser?.id) {
      updateData.checkedOutBy = { connect: { id: req.currentUser.id } };
    }
    
    const attendance = await prisma.attendance.update({
      where: { id: attendanceId },
      data: updateData,
      include: {
        guest: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    res.status(200).json({
      status: 'success',
      data: { attendance },
    });
  } catch (error) {
    logger.error('Error checking out guest:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check out guest',
    });
  }
};

// Get attendance by ID
export const getAttendance = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const attendance = await prisma.attendance.findUnique({
      where: { id },
      include: {
        guest: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        event: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!attendance) {
      return res.status(404).json({
        status: 'error',
        message: 'Attendance record not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { attendance },
    });
  } catch (error) {
    logger.error('Error fetching attendance:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch attendance',
    });
  }
};

// List attendance records
export const listAttendance = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, guestId, eventId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    
    const where: any = {};
    if (guestId) where.guestId = guestId;
    if (eventId) where.eventId = eventId;

    const [records, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { checkIn: 'desc' },
        include: {
          guest: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
      }),
      prisma.attendance.count({ where }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        records,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error listing attendance:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to list attendance',
    });
  }
};
