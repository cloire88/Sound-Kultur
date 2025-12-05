const { PrismaClient } = require('@prisma/client');

// Singleton instance of Prisma Client
let prisma;

/**
 * Get Prisma Client instance
 * Uses singleton pattern to avoid multiple connections
 */
function getPrismaClient() {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
  }
  return prisma;
}

/**
 * Disconnect Prisma Client
 */
async function disconnectPrisma() {
  if (prisma) {
    await prisma.$disconnect();
  }
}

module.exports = {
  getPrismaClient,
  disconnectPrisma,
};
