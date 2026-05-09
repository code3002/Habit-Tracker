import { prisma } from "../../src/config/prisma";
import { hasRealDatabaseUrl } from "./testApp";

export const resetDatabase = async () => {
  if (!hasRealDatabaseUrl()) {
    return;
  }

  await prisma.trackingLog.deleteMany();
  await prisma.habitTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.habit.deleteMany();
  await prisma.user.deleteMany();
};

export const disconnectDatabase = async () => {
  await prisma.$disconnect();
};
