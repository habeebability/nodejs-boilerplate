# Quick Start Guide

Get up and running with the Backend Boilerplate in 5 minutes!

## Prerequisites

- Node.js (v18+)
- PostgreSQL/MySQL/SQLite database
- npm or yarn

## 1. Install Dependencies

```bash
npm install
```

## 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env` with your database URL:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/your_database"
SESSION_SECRET="your-super-secret-key"
```

## 3. Setup Database

```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Optional: Seed database
npm run db:seed
```

## 4. Start Development Server

```bash
npm run dev
```

Server will start at `http://localhost:8000`

## 5. Test the API

### Health Check
```bash
curl http://localhost:8000/health
```

### Create a User (Example)
```bash
curl -X POST http://localhost:8000/api/user \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "password": "password123"}'
```

## Next Steps

1. Customize the Prisma schema (`prisma/schema.prisma`)
2. Add your models, controllers, and services
3. Update authentication as needed
4. Deploy to your preferred platform

Happy coding! 🚀
