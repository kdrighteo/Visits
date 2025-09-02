import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import config from './config';
import prisma from './prisma';

// Import routes
import authRoutes from './routes/auth.routes';
import guestRoutes from './routes/guest.routes';
import attendanceRoutes from './routes/attendance.routes';
import eventRoutes from './routes/event.routes';
import parkingRoutes from './routes/parking.routes';

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares() {
    // Security headers
    this.app.use(helmet());
    
    // Enable CORS
    this.app.use(cors({
      origin: config.cors.origin,
      credentials: true,
    }));

    // Request logging
    if (config.nodeEnv === 'development') {
      this.app.use(morgan('dev'));
    } else {
      this.app.use(morgan('combined', {
        stream: {
          write: (message: string) => logger.info(message.trim()),
        },
      }));
    }

    // Body parser
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Compression
    this.app.use(compression());
  }

  private initializeRoutes() {
    // Health check endpoint
    this.app.get('/health', (req: Request, res: Response) => {
      res.status(200).json({ status: 'ok', timestamp: new Date() });
    });

    // API routes
    this.app.use('/api/v1/auth', authRoutes);
    this.app.use('/api/v1/guests', guestRoutes);
    this.app.use('/api/v1/attendances', attendanceRoutes);
    this.app.use('/api/v1/events', eventRoutes);
    this.app.use('/api/v1/parking', parkingRoutes);

    // 404 handler
    this.app.use((req: Request, res: Response) => {
      res.status(404).json({
        status: 'error',
        message: 'Not Found',
      });
    });
  }

  private initializeErrorHandling() {
    this.app.use(errorHandler);
  }

  public listen(port: number) {
    this.app.listen(port, () => {
      logger.info(`Server is running on port ${port}`);
    });
  }
}

export default App;
