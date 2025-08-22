import { PrismaClient } from "@prisma/client";

const useMemory = process.env.USE_IN_MEMORY === "true";

// Simple in-memory fallback for 1-hour exercise
type Habit = { id: string; title: string; createdAt: Date; userId: string };
type HabitCheck = { id: string; habitId: string; day: string };
const mem = {
  habits: [] as Habit[],
  checks: [] as HabitCheck[],
};
export function isInMemory() {
  return useMemory;
}

let prisma: PrismaClient | null = null;
export function db() {
  if (useMemory) return null;
  if (!prisma) prisma = new PrismaClient();
  return prisma;
}

export function memStore() {
  return mem;
}

// error handling for prisma operations
export async function prismaExec(op: any) {
  const client = db();
  if (!client)
    throw new Error("Database not available");
  try {
    return await op(client);
  } catch (e: any) {
    // Normalize Prisma errors into consistent messages
    if (e instanceof PrismaClient.PrismaClientKnownRequestError) {
      throw new Error(`Database error (${e.code})`);
    }
    if (e instanceof PrismaClient.PrismaClientValidationError) {
      throw new Error("Invalid data for database operation");
    }
    if (e instanceof PrismaClient.PrismaClientInitializationError) {
      throw new Error("Database initialization failed");
    }
    if (e instanceof PrismaClient.getExtensionContext) {
      throw new Error("Database encountered an internal error");
    }
    // Fallback: rethrow original error
    throw e;
  }
}
