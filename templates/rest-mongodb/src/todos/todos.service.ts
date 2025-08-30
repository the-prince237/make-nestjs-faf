import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { FilterTodoDto } from './dto/filter-todo.dto';
import { PaginationOptions, PaginatedResponse, UserRole } from '../common/types';

@Injectable()
export class TodosService {
  constructor(private prisma: PrismaService) {}

  async create(createTodoDto: CreateTodoDto, userId: string) {
    return this.prisma.todo.create({
      data: {
        ...createTodoDto,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });
  }

  async findAll(
    options: PaginationOptions = {},
    filters: FilterTodoDto = {},
    userRole?: UserRole,
    userId?: string,
  ) {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = options;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    // If not admin, only show user's todos
    if (userRole !== UserRole.ADMIN && userId) {
      where.userId = userId;
    }

    // Apply filters
    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.priority) {
      where.priority = filters.priority;
    }

    if (filters.completed !== undefined) {
      where.completed = filters.completed;
    }

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.dueDateFrom || filters.dueDateTo) {
      where.dueDate = {};
      if (filters.dueDateFrom) {
        where.dueDate.gte = new Date(filters.dueDateFrom);
      }
      if (filters.dueDateTo) {
        where.dueDate.lte = new Date(filters.dueDateTo);
      }
    }

    if (filters.userId && userRole === UserRole.ADMIN) {
      where.userId = filters.userId;
    }

    const [todos, total] = await Promise.all([
      this.prisma.todo.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      }),
      this.prisma.todo.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    const response: PaginatedResponse<any> = {
      data: todos,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };

    return response;
  }

  async findUserTodos(
    userId: string,
    options: PaginationOptions = {},
    filters: FilterTodoDto = {},
  ) {
    return this.findAll(options, { ...filters, userId }, UserRole.USER, userId);
  }

  async findOne(id: string, userId: string, userRole: UserRole) {
    const todo = await this.prisma.todo.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    // Check if user can access this todo
    if (userRole !== UserRole.ADMIN && todo.userId !== userId) {
      throw new ForbiddenException('You can only access your own todos');
    }

    return todo;
  }

  async update(id: string, updateTodoDto: UpdateTodoDto, userId: string, userRole: UserRole) {
    const todo = await this.findOne(id, userId, userRole);

    // Handle completion logic
    const updateData = { ...updateTodoDto };
    if (updateTodoDto.completed !== undefined) {
      if (updateTodoDto.completed) {
        updateData.completedAt = new Date();
        updateData.status = 'COMPLETED';
      } else {
        updateData.completedAt = null;
        updateData.status = updateTodoDto.status || 'PENDING';
      }
    }

    return this.prisma.todo.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string, userRole: UserRole) {
    const todo = await this.findOne(id, userId, userRole);

    await this.prisma.todo.delete({
      where: { id },
    });

    return { message: `Todo "${todo.title}" has been deleted` };
  }

  async getStatistics(userId?: string, userRole?: UserRole) {
    const where: any = {};
    
    if (userRole !== UserRole.ADMIN && userId) {
      where.userId = userId;
    }

    const [statusStats, priorityStats, totalCount, completedCount, overdueTodos] = await Promise.all([
      this.prisma.todo.groupBy({
        by: ['status'],
        where,
        _count: { status: true },
      }),
      this.prisma.todo.groupBy({
        by: ['priority'],
        where,
        _count: { priority: true },
      }),
      this.prisma.todo.count({ where }),
      this.prisma.todo.count({ where: { ...where, completed: true } }),
      this.prisma.todo.count({
        where: {
          ...where,
          dueDate: { lt: new Date() },
          completed: false,
        },
      }),
    ]);

    return {
      total: totalCount,
      completed: completedCount,
      pending: totalCount - completedCount,
      overdue: overdueTodos,
      completionRate: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
      byStatus: statusStats.reduce((acc, stat) => {
        acc[stat.status.toLowerCase()] = stat._count.status;
        return acc;
      }, {}),
      byPriority: priorityStats.reduce((acc, stat) => {
        acc[stat.priority.toLowerCase()] = stat._count.priority;
        return acc;
      }, {}),
    };
  }
}