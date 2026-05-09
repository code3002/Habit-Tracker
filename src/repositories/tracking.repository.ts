import { prisma } from "../config/prisma";

export const trackingRepository = {
  create(habitId: string, userId: string, completedDate: Date) {
    return prisma.trackingLog.create({
      data: {
        habitId,
        userId,
        completedDate
      }
    });
  },

  findForHabit(habitId: string, userId: string) {
    return prisma.trackingLog.findMany({
      where: { habitId, userId },
      orderBy: { completedDate: "desc" }
    });
  },

  findForHabitSince(habitId: string, userId: string, since: Date) {
    return prisma.trackingLog.findMany({
      where: {
        habitId,
        userId,
        completedDate: { gte: since }
      },
      orderBy: { completedDate: "asc" }
    });
  }
};
