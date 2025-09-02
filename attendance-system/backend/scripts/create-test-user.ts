import { PrismaClient } from '../src/generated/prisma';
import bcrypt from 'bcryptjs';
import { config } from 'dotenv';

// Load environment variables
config();

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    // Check if the test user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'admin@example.com' },
    });

    if (existingUser) {
      console.log('Test user already exists');
      return;
    }

    // Create a test institution
    const institution = await prisma.institution.create({
      data: {
        name: 'Test Institution',
        type: 'school',
      },
    });

    // Create a test user
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'ADMIN' as const,
        institutionId: institution.id,
      },
    });

    console.log('Test user created successfully:', user);
  } catch (error) {
    console.error('Error creating test user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();
