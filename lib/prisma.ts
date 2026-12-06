import { PrismaClient } from "@prisma/client";

// ONE shared Prisma Client for the whole app.
// In dev, Next.js reloads files a lot, so we keep the client on globalThis.
// Without this, every hot reload would open a brand new database connection.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
