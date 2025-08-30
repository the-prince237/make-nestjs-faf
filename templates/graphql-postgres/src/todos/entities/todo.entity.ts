import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { TodoPriority, TodoStatus } from '../../common/types';
import { User } from '../../users/entities/user.entity';

// Register enums for GraphQL
registerEnumType(TodoPriority, {
  name: 'TodoPriority',
  description: 'Priority levels for todos',
});

registerEnumType(TodoStatus, {
  name: 'TodoStatus',
  description: 'Status of todos',
});

@ObjectType()
export class Todo {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  completed: boolean;

  @Field(() => TodoPriority)
  priority: TodoPriority;

  @Field(() => TodoStatus)
  status: TodoStatus;

  @Field({ nullable: true })
  dueDate?: Date;

  @Field({ nullable: true })
  completedAt?: Date;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;

  @Field(() => User)
  user: User;

  @Field()
  userId: string;
}

@ObjectType()
export class TodoEdge {
  @Field(() => Todo)
  node: Todo;

  @Field()
  cursor: string;
}

@ObjectType()
export class PageInfo {
  @Field()
  hasNextPage: boolean;

  @Field()
  hasPreviousPage: boolean;

  @Field({ nullable: true })
  startCursor?: string;

  @Field({ nullable: true })
  endCursor?: string;
}

@ObjectType()
export class TodoConnection {
  @Field(() => [TodoEdge])
  edges: TodoEdge[];

  @Field(() => PageInfo)
  pageInfo: PageInfo;

  @Field()
  totalCount: number;
}

@ObjectType()
export class TodoStatusCount {
  @Field()
  pending: number;

  @Field()
  inProgress: number;

  @Field()
  completed: number;

  @Field()
  cancelled: number;
}

@ObjectType()
export class TodoPriorityCount {
  @Field()
  low: number;

  @Field()
  medium: number;

  @Field()
  high: number;

  @Field()
  urgent: number;
}

@ObjectType()
export class TodoStatistics {
  @Field()
  total: number;

  @Field()
  completed: number;

  @Field()
  pending: number;

  @Field()
  overdue: number;

  @Field()
  completionRate: number;

  @Field(() => TodoStatusCount)
  byStatus: TodoStatusCount;

  @Field(() => TodoPriorityCount)
  byPriority: TodoPriorityCount;
}