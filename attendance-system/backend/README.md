# Attendance & Guest Management System - Backend

## Overview
This is the backend service for the Attendance & Guest Management System. It provides RESTful APIs for managing guests, events, attendance, and parking.

## Features
- User authentication and authorization
- Guest management
- Event management
- Attendance tracking
- Parking management
- Role-based access control
- Email notifications

## Tech Stack
- Node.js
- TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- JWT for authentication
- Winston for logging
- Jest for testing

## Prerequisites
- Node.js (v16 or later)
- npm or yarn
- PostgreSQL (v12 or later)
- Redis (for rate limiting and caching)

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd attendance-system/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Update the values in `.env` with your configuration

4. **Database setup**
   - Make sure PostgreSQL is running
   - Run database migrations:
     ```bash
     npx prisma migrate dev
     ```
   - Seed initial data (optional):
     ```bash
     npx prisma db seed
     ```

5. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

## Available Scripts

- `dev`: Start the development server with hot-reload
- `build`: Build the TypeScript code
- `start`: Start the production server
- `lint`: Lint the codebase
- `test`: Run tests
- `test:watch`: Run tests in watch mode
- `prisma:generate`: Generate Prisma Client
- `prisma:migrate`: Run database migrations
- `prisma:studio`: Open Prisma Studio

## API Documentation

### Authentication

#### Register a new user
```http
POST /api/v1/auth/register
```

#### Login
```http
POST /api/v1/auth/login
```

#### Refresh token
```http
POST /api/v1/auth/refresh-token
```

#### Forgot password
```http
POST /api/v1/auth/forgot-password
```

#### Reset password
```http
POST /api/v1/auth/reset-password
```

### Guests

#### Register a new guest
```http
POST /api/v1/guests
```

#### Get guest by ID
```http
GET /api/v1/guests/:id
```

#### Update guest
```http
PATCH /api/v1/guests/:id
```

#### List guests
```http
GET /api/v1/guests
```

### Events

#### Create a new event
```http
POST /api/v1/events
```

#### Get event by ID
```http
GET /api/v1/events/:id
```

#### Update event
```http
PUT /api/v1/events/:id
```

#### Delete event
```http
DELETE /api/v1/events/:id
```

#### List events
```http
GET /api/v1/events
```

### Attendance

#### Check in a guest
```http
POST /api/v1/attendances/check-in
```

#### Check out a guest
```http
POST /api/v1/attendances/:attendanceId/check-out
```

#### Get attendance by ID
```http
GET /api/v1/attendances/:id
```

#### List attendance records
```http
GET /api/v1/attendances
```

### Parking

#### Add a new parking lot
```http
POST /api/v1/parking
```

#### Assign parking spot to guest
```http
POST /api/v1/parking/:parkingLotId/assign
```

#### Release parking spot
```http
POST /api/v1/parking/:parkingLotId/release
```

#### Get parking lot by ID
```http
GET /api/v1/parking/:id
```

#### List parking lots
```http
GET /api/v1/parking
```

## Error Handling

All error responses follow the same format:

```json
{
  "status": "error",
  "message": "Error message"
}
```

## Logging

Logs are stored in the `logs` directory with daily rotation. The following log levels are used:

- `error`: Logs errors that caused the application to crash
- `warn`: Logs warnings for potential issues
- `info`: Logs general application flow
- `http`: Logs HTTP requests
- `debug`: Logs debug information

## Testing

To run tests:

```bash
npm test
# or
yarn test
```

## Deployment

### Prerequisites
- Docker
- Docker Compose
- AWS CLI (if deploying to AWS)

### Local Deployment with Docker

1. Build the Docker image:
   ```bash
   docker-compose build
   ```

2. Start the services:
   ```bash
   docker-compose up -d
   ```

3. Run database migrations:
   ```bash
   docker-compose exec backend npx prisma migrate deploy
   ```

### Production Deployment

1. Set up environment variables in your production environment
2. Build the production Docker image:
   ```bash
   docker build -t attendance-system-backend .
   ```
3. Run the container:
   ```bash
   docker run -d -p 3000:3000 --env-file .env attendance-system-backend
   ```

## Contributing

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Write tests for your changes
5. Run tests and make sure they pass
6. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
