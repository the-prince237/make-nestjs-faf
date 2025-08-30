# make-nestjs-faf 🚀

> Create NestJS APIs fast as fuck!

An ultra-fast CLI generator to create complete NestJS APIs with authentication, database, Docker, and much more!

## ✨ Features

- 🏗️ **NestJS** with TypeScript
- 🔐 **Full JWT authentication** with roles
- 🗄️ **Database**: PostgreSQL or MongoDB with Prisma
- 🔗 **REST API** or **GraphQL**
- 🐳 **Docker** ready with docker-compose
- 🚀 **GitHub Actions** CI/CD
- 📚 **Automatic documentation**
- 📝 **Complete Todo List API** with user relations
- ✅ **Pre-configured tests** (Jest)
- 🔍 **Linting** and formatting (ESLint + Prettier)
- 📊 **Health checks** and monitoring

## 🚀 Installation

```bash
# Global installation
npm install -g make-nestjs-faf

# Or use with npx
npx make-nestjs-faf my-awesome-api
```

## 📖 Usage

### Interactive mode

```bash
make-nestjs-faf
# or
mnf
```

### With arguments

```bash
make-nestjs-faf my-api --database postgres --api rest
```

### Available options

```bash
make-nestjs-faf [project-name] [options]

Options:
  -d, --database <type>  Database (postgres|mongodb)
  -a, --api <type>       API type (rest|graphql)
  --no-auth              Disable authentication
  --no-docker            Disable Docker
  --no-ci                Disable GitHub Actions
  -h, --help             Help
  -V, --version          Version
```

## 🎯 Usage examples

```bash
# Create a REST API with PostgreSQL
make-nestjs-faf todo-app --database postgres --api rest

# Create a GraphQL API with MongoDB
make-nestjs-faf blog-api --database mongodb --api graphql

# Full API with all options
make-nestjs-faf enterprise-api -d postgres -a graphql
```

## 🏗️ Generated project structure

```
my-app/
├── src/
│   ├── auth/              # Authentication module
│   ├── users/             # User management
│   ├── todos/             # Todo API (example)
│   ├── common/            # Shared utilities
│   ├── config/            # Configuration
│   └── main.ts            # Entry point
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Test data
├── docker-compose.yml     # Docker configuration
├── Dockerfile             # Production image
├── .github/workflows/     # GitHub Actions CI/CD
└── README.md              # Documentation
```

## 🔐 Authentication

Authentication includes:

- **User registration** and **login**
- **JWT** with refresh tokens
- **User roles** (USER, ADMIN)
- **Guards** to protect routes
- **Validation middleware**

### Generated auth endpoints

```
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/profile
```

## 📝 Todo List API

Example of a complete API with:

- **Full CRUD** for todos
- **Relations** with users
- **Filters** and **pagination**
- **User statistics**
- **Priorities** and **statuses**

### Generated todos endpoints

```
GET    /api/v1/todos           # All todos (Admin)
GET    /api/v1/todos/my        # My todos
GET    /api/v1/todos/stats     # Statistics
POST   /api/v1/todos           # Create a todo
GET    /api/v1/todos/:id       # Get todo by ID
PUT    /api/v1/todos/:id       # Update a todo
DELETE /api/v1/todos/:id       # Delete a todo
```

## 🐳 Docker

```bash
# Development
docker-compose up -d

# Production
docker-compose -f docker-compose.prod.yml up -d
```

## 🧪 Tests

```bash
npm run test         # Unit tests
npm run test:e2e     # E2E tests
npm run test:cov     # Coverage
```

## 🚀 Deployment

The project includes:

- **GitHub Actions** for CI/CD
- **Optimized multi-stage Dockerfile**
- **Integrated health checks**
- **Database backup scripts**

## 🤝 Contribution

1. Fork the project
2. Create a branch (`git checkout -b feature/amazing-feature`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT © [Your Name]

## 🙏 Acknowledgements

- **NestJS** team for the amazing framework
- **Prisma** for the type-safe ORM
- The **TypeScript** community

---

Created with ❤️ for developers who want to go **fast as fuck**! 🚀