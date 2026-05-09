import dayjs from "dayjs";

export const todayDateOnly = (): Date => dayjs().startOf("day").toDate();

export const toDateOnly = (date: Date): Date => dayjs(date).startOf("day").toDate();

export const lastSevenDays = (from = todayDateOnly()): Date[] =>
  Array.from({ length: 7 }, (_, index) => dayjs(from).subtract(6 - index, "day").startOf("day").toDate());

export const dateKey = (date: Date): string => dayjs(date).format("YYYY-MM-DD");

export const periodKey = (date: Date, frequency: "daily" | "weekly"): string =>
  frequency === "daily" ? dateKey(date) : dayjs(date).startOf("week").format("YYYY-MM-DD");

export const previousPeriod = (date: Date, frequency: "daily" | "weekly"): Date =>
  frequency === "daily" ? dayjs(date).subtract(1, "day").toDate() : dayjs(date).subtract(1, "week").toDate();
