import { Request, Response } from 'express';
import prisma from '../prisma';
import logger from '../utils/logger';

// Create a new event
export const createEvent = async (req: Request, res: Response) => {
  try {
    const { title, description, startTime, endTime, location, isRecurring = false, institutionId } = req.body;

    const event = await prisma.event.create({
      data: {
        title,
        description: description || null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        location: location || null,
        isRecurring,
        institution: {
          connect: { id: institutionId },
        },
      },
    });

    res.status(201).json({
      status: 'success',
      data: { event },
    });
  } catch (error) {
    logger.error('Error creating event:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create event',
    });
  }
};

// Get event by ID
export const getEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
          },
        },
        attendances: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            guest: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { event },
    });
  } catch (error) {
    logger.error('Error fetching event:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch event',
    });
  }
};

// Update event
export const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, startTime, endTime, location, isRecurring } = req.body;

    const event = await prisma.event.update({
      where: { id },
      data: {
        title,
        description: description !== undefined ? description : undefined,
        startTime: startTime ? new Date(startTime) : undefined,
        endTime: endTime ? new Date(endTime) : undefined,
        location: location !== undefined ? location : undefined,
        isRecurring: isRecurring !== undefined ? isRecurring : undefined,
      },
    });

    res.status(200).json({
      status: 'success',
      data: { event },
    });
  } catch (error) {
    logger.error('Error updating event:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update event',
    });
  }
};

// Delete event
export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.event.delete({
      where: { id },
    });

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    logger.error('Error deleting event:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete event',
    });
  }
};

// List events
export const listEvents = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      institutionId,
      startDate,
      endDate,
      upcoming = 'true'
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (institutionId) where.institutionId = institutionId;
    
    // Filter by date range
    if (startDate || endDate) {
      where.OR = [];
      
      if (startDate) {
        where.OR.push({
          startTime: { gte: new Date(startDate as string) },
        });
      }
      
      if (endDate) {
        where.OR.push({
          endTime: { lte: new Date(endDate as string) },
        });
      }
    }
    
    // Filter upcoming/past events
    if (upcoming === 'true') {
      where.startTime = { gte: new Date() };
    } else if (upcoming === 'false') {
      where.endTime = { lt: new Date() };
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { startTime: 'asc' },
        include: {
          _count: {
            select: { attendances: true },
          },
        },
      }),
      prisma.event.count({ where }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        events,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error listing events:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to list events',
    });
  }
};
