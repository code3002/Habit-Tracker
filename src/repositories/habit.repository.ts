import { HabitFrequency, Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";

const habitInclude = {
  tags: {
    include: {
      tag: true
    }
  }
} satisfies Prisma.HabitInclude;

export type HabitWithTags = Prisma.HabitGetPayload<{ include: typeof habitInclude }>;

const normalizeTags = (tags?: string[]): string[] =>
  Array.from(new Set((tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean)));

const replaceHabitTags = async (tx: Prisma.TransactionClient, habitId: string, userId: string, tags?: string[]) => {
  if (tags === undefined) {
    return;
  }

  const names = normalizeTags(tags);
  await tx.habitTag.deleteMany({ where: { habitId } });

  for (const name of names) {
    const tag = await tx.tag.upsert({
      where: { userId_name: { userId, name } },
      update: {},
      create: { userId, name }
    });

    await tx.habitTag.create({
      data: {
        habitId,
        tagId: tag.id
      }
    });
  }
};

export const habitRepository = {
  async create(
    userId: string,
    data: {
      title: string;
      description?: string;
      frequency: HabitFrequency;
      reminderTime?: string;
      tags?: string[];
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const habit = await tx.habit.create({
        data: {
          userId,
          title: data.title,
          description: data.description,
          frequency: data.frequency,
          reminderTime: data.reminderTime
        }
      });

      await replaceHabitTags(tx, habit.id, userId, data.tags);
      return tx.habit.findUniqueOrThrow({ where: { id: habit.id }, include: habitInclude });
    });
  },

  findByIdForUser(id: string, userId: string) {
    return prisma.habit.findFirst({
      where: { id, userId },
      include: habitInclude
    });
  },

  async listForUser(userId: string, query: { tag?: string; page: number; limit: number }) {
    const where: Prisma.HabitWhereInput = {
      userId,
      ...(query.tag
        ? {
            tags: {
              some: {
                tag: {
                  userId,
                  name: query.tag.toLowerCase()
                }
              }
            }
          }
        : {})
    };

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await prisma.$transaction([
      prisma.habit.findMany({
        where,
        include: habitInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit
      }),
      prisma.habit.count({ where })
    ]);

    return { items, total };
  },

  async update(
    id: string,
    userId: string,
    data: {
      title?: string;
      description?: string | null;
      frequency?: HabitFrequency;
      reminderTime?: string | null;
      tags?: string[];
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.habit.findFirst({ where: { id, userId } });
      if (!existing) {
        return null;
      }

      await tx.habit.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          frequency: data.frequency,
          reminderTime: data.reminderTime
        }
      });

      await replaceHabitTags(tx, id, userId, data.tags);
      return tx.habit.findUniqueOrThrow({ where: { id }, include: habitInclude });
    });
  },

  async delete(id: string, userId: string) {
    const result = await prisma.habit.deleteMany({ where: { id, userId } });
    return result.count > 0;
  }
};
