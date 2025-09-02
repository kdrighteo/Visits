import { PrismaClient } from './generated/prisma';

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// Connect to the database
prisma.$connect()
  .then(() => {
    console.log('Successfully connected to the database');
  })
  .catch((error: Error) => {
    console.error('Failed to connect to the database:', error);
    process.exit(1);
  });

// Handle process termination
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

export default prisma;
