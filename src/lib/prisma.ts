/* eslint-disable @typescript-eslint/no-explicit-any */
// Prisma Client Singleton for Next.js and MySQL Database

let prismaInstance: any = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const prismaPkg = require("@prisma/client");
  const PrismaClientClass = prismaPkg.PrismaClient;
  if (PrismaClientClass) {
    const globalForPrisma = globalThis as unknown as {
      prisma: any | undefined;
    };
    prismaInstance =
      globalForPrisma.prisma ??
      new PrismaClientClass({
        log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
      });

    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = prismaInstance;
    }
  }
} catch (e) {
  console.warn("PrismaClient initialization notice: @prisma/client not yet generated.", e);
}

export const prisma: any = prismaInstance || {};
