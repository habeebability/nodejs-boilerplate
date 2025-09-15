# Backend Boilerplate with Prisma & TypeScript

A comprehensive Node.js/Express/Prisma boilerplate with TypeScript for building scalable REST APIs. This boilerplate includes authentication, error handling, validation, and a well-organized project structure.

## 🚀 Features

- **TypeScript** - Full TypeScript support with strict type checking
- **Prisma ORM** - Modern database toolkit with type-safe database access
- **Express.js** - Fast, unopinionated web framework
- **Authentication** - Passport.js with local and Google OAuth strategies
- **Validation** - Request validation using Zod
- **Error Handling** - Centralized error handling with custom error classes
- **Security** - Security best practices and middleware
- **Environment Configuration** - Environment-based configuration management
- **Code Organization** - Clean architecture with separation of concerns

## 📁 Project Structure

```
src/
├── @types/          # TypeScript type definitions
├── config/          # Configuration files
├── controllers/     # Route controllers
├── enums/          # Enumerations and constants
├── middlewares/    # Custom middleware functions
├── models/         # Prisma types and utilities
├── routes/         # Route definitions
├── seeders/        # Database seeders
├── services/       # Business logic layer
├── utils/          # Utility functions
└── validation/     # Request validation schemas
```

## 🛠 Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL, MySQL, or SQLite database

### 1. Clone and Install

```bash
# Clone the boilerplate (or copy the directory)
git clone <your-repo-url>
cd backend-boilerplate-prisma

# Install dependencies
npm install
```

### 2. Environment Configuration

```bash
# Copy environment example file
cp .env.example .env

# Edit .env file with your configuration
```

**Important Environment Variables:**

```env
PORT=8000
NODE_ENV=development

# Database URL for Prisma
DATABASE_URL="postgresql://username:password@localhost:5432/your_database_name"
# Or for MySQL: "mysql://username:password@localhost:3306/your_database_name"
# Or for SQLite: "file:./dev.db"

SESSION_SECRET="your_super_secret_key_here"

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

FRONTEND_ORIGIN=http://localhost:3000
```

### 3. Database Setup

```bash
# Generate Prisma Client
npm run db:generate

# Run migrations (creates the database schema)
npm run db:migrate

# Optional: Seed the database
npm run db:seed

# Optional: Open Prisma Studio (database GUI)
npm run db:studio
```

### 4. Development

```bash
# Start development server with hot reload
npm run dev

# Or build and start production server
npm run build
npm start
```

## 📋 Available Scripts

```json
{
  "dev": "ts-node-dev --files src/index.ts",           // Development server
  "build": "tsc && cp package.json ./dist",            // Build for production
  "start": "node dist/index.js",                       // Start production server
  "db:generate": "prisma generate",                    // Generate Prisma Client
  "db:push": "prisma db push",                         // Push schema to database
  "db:migrate": "prisma migrate dev",                  // Create and apply migrations
  "db:studio": "prisma studio",                        // Open Prisma Studio
  "db:seed": "ts-node src/seeders/role.seeder.ts"     // Seed database
}
```

## 🗄 Database Models

The boilerplate includes example models that you can customize:

```prisma
model User {
  id              String    @id @default(cuid())
  name            String?
  email           String    @unique
  password        String?
  profilePicture  String?
  isActive        Boolean   @default(true)
  lastLogin       DateTime?
  currentWorkspaceId String?
  
  // Relations
  currentWorkspace Workspace? @relation(fields: [currentWorkspaceId], references: [id])
  accounts         Account[]
  workspaces       WorkspaceMember[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}
```

## 🔧 Usage Examples

### Creating a New Model

1. **Update Prisma Schema** (`prisma/schema.prisma`):

```prisma
model Post {
  id        String   @id @default(cuid())
  title     String
  content   String?
  published Boolean  @default(false)
  authorId  String
  
  author    User     @relation(fields: [authorId], references: [id])
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("posts")
}
```

2. **Generate Client and Migrate**:

```bash
npm run db:generate
npm run db:migrate
```

3. **Create Service** (`src/services/post.service.ts`):

```typescript
import { prisma } from "../config/database.config";
import { BadRequestException } from "../utils/appError";

export const createPostService = async (data: {
  title: string;
  content?: string;
  authorId: string;
}) => {
  const post = await prisma.post.create({
    data,
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return { post };
};

export const getPostsService = async () => {
  const posts = await prisma.post.findMany({
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return { posts };
};
```

4. **Create Controller** (`src/controllers/post.controller.ts`):

```typescript
import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { HTTPSTATUS } from "../config/http.config";
import { createPostService, getPostsService } from "../services/post.service";

export const createPostController = asyncHandler(
  async (req: Request, res: Response) => {
    const { title, content } = req.body;
    const authorId = req.user?.id;

    const { post } = await createPostService({
      title,
      content,
      authorId,
    });

    return res.status(HTTPSTATUS.CREATED).json({
      message: "Post created successfully",
      post,
    });
  }
);

export const getPostsController = asyncHandler(
  async (req: Request, res: Response) => {
    const { posts } = await getPostsService();

    return res.status(HTTPSTATUS.OK).json({
      message: "Posts fetched successfully",
      posts,
    });
  }
);
```

5. **Create Routes** (`src/routes/post.route.ts`):

```typescript
import { Router } from "express";
import { createPostController, getPostsController } from "../controllers/post.controller";

const postRoutes = Router();

postRoutes.get("/", getPostsController);
postRoutes.post("/", createPostController);

export default postRoutes;
```

6. **Add to Main Router** (`src/index.ts`):

```typescript
import postRoutes from "./routes/post.route";

// Add this line with your other routes
app.use(`${BASE_PATH}/posts`, isAuthenticated, postRoutes);
```

### Creating Validation Schemas

Create validation schemas using Zod in `src/validation/`:

```typescript
// src/validation/post.validation.ts
import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().min(1).max(255),
  content: z.string().optional(),
});

export const updatePostSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.string().optional(),
  published: z.boolean().optional(),
});
```

## 🔐 Authentication

The boilerplate includes Passport.js authentication with:

- **Local Strategy** (email/password)
- **Google OAuth 2.0**
- **Session management**

### Protecting Routes

```typescript
import isAuthenticated from "./middlewares/isAuthenticated.middleware";

// Protected route
app.use(`${BASE_PATH}/protected`, isAuthenticated, protectedRoutes);
```

### Accessing Current User

```typescript
export const someController = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUser = req.user; // Available after authentication
    // Your logic here
  }
);
```

## 🎯 Key Concepts

### Service Layer Pattern

Services contain business logic and database operations:

```typescript
// Good: Logic in service
export const updateUserService = async (userId: string, data: UserUpdateInput) => {
  // Validation, business logic, database operations
  const user = await prisma.user.update({
    where: { id: userId },
    data,
  });
  return { user };
};
```

### Error Handling

Use custom error classes for consistent error handling:

```typescript
import { BadRequestException, NotFoundException } from "../utils/appError";

// In your service
if (!user) {
  throw new NotFoundException("User not found");
}

if (existingEmail) {
  throw new BadRequestException("Email already exists");
}
```

### Type Safety with Prisma

```typescript
// Use Prisma-generated types
import { User, Post } from '@prisma/client';

// Create custom types
type UserWithPosts = User & {
  posts: Post[];
};

// Use in service functions
export const getUserWithPosts = async (userId: string): Promise<UserWithPosts> => {
  // Implementation
};
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Environment Variables

Ensure these are set in production:
- `NODE_ENV=production`
- `DATABASE_URL` (your production database)
- `SESSION_SECRET` (strong secret key)

### Database Migrations

```bash
# Deploy migrations to production database
npx prisma migrate deploy
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🛟 Support

For questions and support:
- Check the [Prisma documentation](https://www.prisma.io/docs)
- Review the [Express.js documentation](https://expressjs.com/)
- Open an issue in this repository

---

**Happy coding! 🎉**
