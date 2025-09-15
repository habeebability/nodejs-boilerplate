import { User as PrismaUser } from "@prisma/client";

declare global {
  namespace Express {
    interface User extends PrismaUser {
      // Additional properties can be added here if needed
    }
  }
}

// You can extend this file with other global type definitions as needed
export {};
