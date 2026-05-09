import { HabitWithTags, habitRepository } from "../repositories/habit.repository";
import { CreateHabitInput, ListHabitQuery, UpdateHabitInput } from "../schemas/habit.schema";
import { ApiError } from "../utils/ApiError";
import { calculateStreak } from "./tracking.service";
import { trackingRepository } from "../repositories/tracking.repository";

const serializeHabit = async (habit: HabitWithTags) => {
  const logs = await trackingRepository.findForHabit(habit.id, habit.userId);

  return {
    id: habit.id,
    title: habit.title,
    description: habit.description,
    frequency: habit.frequency,
    reminderTime: habit.reminderTime,
    tags: habit.tags.map((habitTag) => habitTag.tag.name),
    streak: calculateStreak(
      logs.map((log) => log.completedDate),
      habit.frequency
    ),
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt
  };
};

export const habitService = {
  async create(userId: string, input: CreateHabitInput) {
    const habit = await habitRepository.create(userId, input);
    return serializeHabit(habit);
  },

  async list(userId: string, query: ListHabitQuery) {
    const result = await habitRepository.listForUser(userId, query);
    const habits = await Promise.all(result.items.map(serializeHabit));

    return {
      data: habits,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / query.limit)
      }
    };
  },

  async getById(id: string, userId: string) {
    const habit = await habitRepository.findByIdForUser(id, userId);
    if (!habit) {
      throw new ApiError(404, "Habit not found");
    }
    return serializeHabit(habit);
  },

  async update(id: string, userId: string, input: UpdateHabitInput) {
    const habit = await habitRepository.update(id, userId, input);
    if (!habit) {
      throw new ApiError(404, "Habit not found");
    }
    return serializeHabit(habit);
  },

  async delete(id: string, userId: string) {
    const deleted = await habitRepository.delete(id, userId);
    if (!deleted) {
      throw new ApiError(404, "Habit not found");
    }
  }
};
