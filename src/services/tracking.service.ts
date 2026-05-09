import { Prisma } from "@prisma/client";
import dayjs from "dayjs";
import { habitRepository } from "../repositories/habit.repository";
import { trackingRepository } from "../repositories/tracking.repository";
import { ApiError } from "../utils/ApiError";
import { dateKey, lastSevenDays, periodKey, previousPeriod, todayDateOnly } from "../utils/date";

export const calculateStreak = (
  completedDates: Date[],
  frequency: "daily" | "weekly",
  from: Date = todayDateOnly()
): number => {
  const completedPeriods = new Set(completedDates.map((date) => periodKey(date, frequency)));
  let cursor = from;
  let streak = 0;

  while (completedPeriods.has(periodKey(cursor, frequency))) {
    streak += 1;
    cursor = previousPeriod(cursor, frequency);
  }

  return streak;
};

export const trackingService = {
  async trackToday(habitId: string, userId: string) {
    const habit = await habitRepository.findByIdForUser(habitId, userId);
    if (!habit) {
      throw new ApiError(404, "Habit not found");
    }

    const completedDate = todayDateOnly();

    try {
      const log = await trackingRepository.create(habitId, userId, completedDate);
      const logs = await trackingRepository.findForHabit(habitId, userId);
      return {
        message: "Habit marked as completed",
        log,
        streak: calculateStreak(
          logs.map((item) => item.completedDate),
          habit.frequency
        )
      };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ApiError(409, "Habit already completed today");
      }
      throw error;
    }
  },

  async history(habitId: string, userId: string) {
    const habit = await habitRepository.findByIdForUser(habitId, userId);
    if (!habit) {
      throw new ApiError(404, "Habit not found");
    }

    const days = lastSevenDays();
    const logs = await trackingRepository.findForHabitSince(habitId, userId, days[0]);
    const completed = new Set(logs.map((log) => dateKey(log.completedDate)));
    const allLogs = await trackingRepository.findForHabit(habitId, userId);

    return {
      habitId,
      history: days.map((date) => ({
        date: dayjs(date).format("YYYY-MM-DD"),
        completed: completed.has(dateKey(date))
      })),
      streak: calculateStreak(
        allLogs.map((log) => log.completedDate),
        habit.frequency
      )
    };
  }
};
