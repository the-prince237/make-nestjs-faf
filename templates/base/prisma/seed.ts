import { PrismaClient, UserRole, TodoPriority, TodoStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data in development
  if (process.env.NODE_ENV === 'development') {
    await prisma.refreshToken.deleteMany();
    await prisma.todo.deleteMany();
    await prisma.user.deleteMany();
    console.log('🗑️  Cleaned existing data');
  }

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedPassword,
      role: UserRole.ADMIN,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    },
  });

  const regularUser = await prisma.user.create({
    data: {
      email: 'user@example.com',
      name: 'John Doe',
      password: hashedPassword,
      role: UserRole.USER,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    },
  });

  const anotherUser = await prisma.user.create({
    data: {
      email: 'jane@example.com',
      name: 'Jane Smith',
      password: hashedPassword,
      role: UserRole.USER,
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
    },
  });

  console.log('👥 Created users');

  // Create todos for admin user
  await prisma.todo.createMany({
    data: [
      {
        title: 'Setup CI/CD Pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment',
        priority: TodoPriority.HIGH,
        status: TodoStatus.IN_PROGRESS,
        userId: adminUser.id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      },
      {
        title: 'Code Review: User Authentication',
        description: 'Review the JWT implementation and security measures',
        priority: TodoPriority.MEDIUM,
        status: TodoStatus.PENDING,
        userId: adminUser.id,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      },
      {
        title: 'Update API Documentation',
        description: 'Add new endpoints to Swagger documentation',
        priority: TodoPriority.LOW,
        status: TodoStatus.COMPLETED,
        completed: true,
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        userId: adminUser.id,
      },
    ],
  });

  // Create todos for regular user
  await prisma.todo.createMany({
    data: [
      {
        title: 'Learn NestJS',
        description: 'Complete the official NestJS tutorial and build a sample API',
        priority: TodoPriority.HIGH,
        status: TodoStatus.IN_PROGRESS,
        userId: regularUser.id,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      },
      {
        title: 'Setup Development Environment',
        description: 'Install Node.js, PostgreSQL, and configure VS Code',
        priority: TodoPriority.URGENT,
        status: TodoStatus.COMPLETED,
        completed: true,
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        userId: regularUser.id,
      },
      {
        title: 'Read TypeScript Handbook',
        description: 'Study advanced TypeScript concepts and best practices',
        priority: TodoPriority.MEDIUM,
        status: TodoStatus.PENDING,
        userId: regularUser.id,
        dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
      },
      {
        title: 'Practice Problem Solving',
        description: 'Solve 5 algorithm problems on LeetCode',
        priority: TodoPriority.LOW,
        status: TodoStatus.PENDING,
        userId: regularUser.id,
      },
    ],
  });

  // Create todos for another user
  await prisma.todo.createMany({
    data: [
      {
        title: 'Design Database Schema',
        description: 'Create ERD for the new project and optimize relationships',
        priority: TodoPriority.HIGH,
        status: TodoStatus.COMPLETED,
        completed: true,
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        userId: anotherUser.id,
      },
      {
        title: 'Write Unit Tests',
        description: 'Achieve 80% test coverage for the user module',
        priority: TodoPriority.MEDIUM,
        status: TodoStatus.IN_PROGRESS,
        userId: anotherUser.id,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      },
      {
        title: 'Team Meeting Preparation',
        description: 'Prepare slides for the sprint review meeting',
        priority: TodoPriority.URGENT,
        status: TodoStatus.PENDING,
        userId: anotherUser.id,
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
      },
    ],
  });

  console.log('📝 Created todos');

  // Print summary
  const userCount = await prisma.user.count();
  const todoCount = await prisma.todo.count();

  console.log('✅ Seeding completed successfully!');
  console.log(`👥 Total users: ${userCount}`);
  console.log(`📝 Total todos: ${todoCount}`);
  console.log('\n🔑 Login credentials:');
  console.log('Admin: admin@example.com / password123');
  console.log('User: user@example.com / password123');
  console.log('User: jane@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });