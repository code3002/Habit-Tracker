import { Request, Response } from "express";
import { ListHabitQuery } from "../schemas/habit.schema";
import { habitService } from "../services/habit.service";
import { trackingService } from "../services/tracking.service";
import { ApiError } from "../utils/ApiError";

const userIdFrom = (req: Request): string => {
  if (!req.user?.userId) {
    throw new ApiError(401, "Authentication required");
  }
  return req.user.userId;
};

const habitIdFrom = (req: Request): string => req.params.id as string;

export const habitController = {
  async create(req: Request, res: Response) {
    const habit = await habitService.create(userIdFrom(req), req.body);
    res.status(201).json({ success: true, data: habit });
  },

  async list(req: Request, res: Response) {
    const result = await habitService.list(userIdFrom(req), req.query as unknown as ListHabitQuery);
    res.status(200).json({ success: true, ...result });
  },

  async getById(req: Request, res: Response) {
    const habit = await habitService.getById(habitIdFrom(req), userIdFrom(req));
    res.status(200).json({ success: true, data: habit });
  },

  async update(req: Request, res: Response) {
    const habit = await habitService.update(habitIdFrom(req), userIdFrom(req), req.body);
    res.status(200).json({ success: true, data: habit });
  },

  async delete(req: Request, res: Response) {
    await habitService.delete(habitIdFrom(req), userIdFrom(req));
    res.status(200).json({ success: true, message: "Habit deleted successfully" });
  },

  async track(req: Request, res: Response) {
    const result = await trackingService.trackToday(habitIdFrom(req), userIdFrom(req));
    res.status(201).json({ success: true, ...result });
  },

  async history(req: Request, res: Response) {
    const result = await trackingService.history(habitIdFrom(req), userIdFrom(req));
    res.status(200).json({ success: true, data: result });
  }
};
