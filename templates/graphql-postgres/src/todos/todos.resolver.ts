import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { TodosService } from './todos.service';
import { Todo, TodoConnection, TodoStatistics } from './entities/todo.entity';
import { CreateTodoInput } from './dto/create-todo.input';
import { UpdateTodoInput } from './dto/update-todo.input';
import { FilterTodoInput, PaginationInput } from './dto/filter-todo.input';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { GqlRolesGuard, Roles } from '../auth/guards/gql-roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../common/types';
import { User } from '../users/entities/user.entity';

@Resolver(() => Todo)
@UseGuards(ThrottlerGuard)
export class TodosResolver {
  constructor(private readonly todosService: TodosService) {}

  @Mutation(() => Todo)
  @UseGuards(GqlAuthGuard)
  async createTodo(
    @Args('input') createTodoInput: CreateTodoInput,
    @CurrentUser() user: User,
  ) {
    return this.todosService.create(createTodoInput, user.id);
  }

  @Query(() => TodoConnection)
  @UseGuards(GqlAuthGuard, GqlRolesGuard)
  @Roles(UserRole.ADMIN)
  async todos(
    @Args('pagination', { nullable: true }) pagination?: PaginationInput,
    @Args('filters', { nullable: true }) filters?: FilterTodoInput,
    @CurrentUser() user?: User,
  ) {
    const result = await this.todosService.findAll(
      pagination || {},
      filters || {},
      user.role,
      user.id,
    );

    return {
      edges: result.data.map((todo) => ({
        node: todo,
        cursor: todo.id,
      })),
      pageInfo: {
        hasNextPage: result.meta.hasNextPage,
        hasPreviousPage: result.meta.hasPreviousPage,
        startCursor: result.data[0]?.id,
        endCursor: result.data[result.data.length - 1]?.id,
      },
      totalCount: result.meta.total,
    };
  }

  @Query(() => TodoConnection)
  @UseGuards(GqlAuthGuard)
  async myTodos(
    @Args('pagination', { nullable: true }) pagination?: PaginationInput,
    @Args('filters', { nullable: true }) filters?: FilterTodoInput,
    @CurrentUser() user?: User,
  ) {
    const result = await this.todosService.findUserTodos(
      user.id,
      pagination || {},
      filters || {},
    );

    return {
      edges: result.data.map((todo) => ({
        node: todo,
        cursor: todo.id,
      })),
      pageInfo: {
        hasNextPage: result.meta.hasNextPage,
        hasPreviousPage: result.meta.hasPreviousPage,
        startCursor: result.data[0]?.id,
        endCursor: result.data[result.data.length - 1]?.id,
      },
      totalCount: result.meta.total,
    };
  }

  @Query(() => Todo)
  @UseGuards(GqlAuthGuard)
  async todo(
    @Args('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.todosService.findOne(id, user.id, user.role);
  }

  @Query(() => TodoStatistics)
  @UseGuards(GqlAuthGuard)
  async todoStatistics(@CurrentUser() user: User) {
    return this.todosService.getStatistics(user.id, user.role);
  }

  @Mutation(() => Todo)
  @UseGuards(GqlAuthGuard)
  async updateTodo(
    @Args('id') id: string,
    @Args('input') updateTodoInput: UpdateTodoInput,
    @CurrentUser() user: User,
  ) {
    return this.todosService.update(id, updateTodoInput, user.id, user.role);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteTodo(
    @Args('id') id: string,
    @CurrentUser() user: User,
  ) {
    await this.todosService.remove(id, user.id, user.role);
    return true;
  }

  @Mutation(() => Todo)
  @UseGuards(GqlAuthGuard)
  async toggleTodoCompletion(
    @Args('id') id: string,
    @CurrentUser() user: User,
  ) {
    const todo = await this.todosService.findOne(id, user.id, user.role);
    return this.todosService.update(
      id,
      { completed: !todo.completed },
      user.id,
      user.role,
    );
  }
}