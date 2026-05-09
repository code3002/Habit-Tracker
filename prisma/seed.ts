import bcrypt from "bcrypt";
import dayjs from "dayjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.trackingLog.deleteMany();
  await prisma.habitTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.habit.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 12);
  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@example.com",
      passwordHash
    }
  });

  const health = await prisma.tag.create({ data: { userId: user.id, name: "health" } });
  const learning = await prisma.tag.create({ data: { userId: user.id, name: "learning" } });

  const walk = await prisma.habit.create({
    data: {
      userId: user.id,
      title: "Morning walk",
      description: "Walk for 20 minutes",
      frequency: "daily",
      reminderTime: "07:30",
      tags: { create: [{ tagId: health.id }] }
    }
  });

  await prisma.habit.create({
    data: {
      userId: user.id,
      title: "Read a chapter",
      description: "Read one chapter from any book",
      frequency: "daily",
      reminderTime: "21:00",
      tags: { create: [{ tagId: learning.id }] }
    }
  });

  await prisma.trackingLog.createMany({
    data: [0, 1, 2].map((daysAgo) => ({
      habitId: walk.id,
      userId: user.id,
      completedDate: dayjs().subtract(daysAgo, "day").startOf("day").toDate()
    }))
  });

  console.log("Seed complete: demo@example.com / password123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
