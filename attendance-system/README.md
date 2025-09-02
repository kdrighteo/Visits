# Attendance & Guest Management System

A comprehensive solution for managing guest attendance, check-ins, and access control across institutions, meetings, and events.

## Features

- Guest registration with digital profiles
- QR code-based check-in/check-out
- Facial recognition for repeat visitors
- Real-time notifications
- Analytics and reporting
- Role-based access control
- Multi-platform support (Web + Mobile)
- Offline mode with sync

## Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT + OTP
- **Frontend**: React.js (Web), React Native (Mobile)
- **Storage**: AWS S3 (for media)
- **Infrastructure**: Docker, AWS ECS

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 14+

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
3. Set up environment variables (copy .env.example to .env)
4. Start the development environment:
   ```bash
   docker-compose up -d
   npm run dev
   ```

## Project Structure

```
attendance-system/
├── backend/           # Backend API server
├── frontend/          # Web frontend
├── mobile/            # Mobile app (future)
├── docs/              # Documentation
└── scripts/           # Utility scripts
```

## License

MIT
