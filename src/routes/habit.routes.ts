import { Router } from "express";
import { habitController } from "../controllers/habit.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { createHabitSchema, habitIdSchema, listHabitsSchema, updateHabitSchema } from "../schemas/habit.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const habitRoutes = Router();

habitRoutes.use(requireAuth);

/**
 * @openapi
 * /habits:
 *   post:
 *     summary: Create a habit
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Habit created
 *   get:
 *     summary: List habits for the current user
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: tag
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Habit list
 */
habitRoutes.post("/", validate(createHabitSchema), asyncHandler(habitController.create));
habitRoutes.get("/", validate(listHabitsSchema), asyncHandler(habitController.list));

/**
 * @openapi
 * /habits/{id}:
 *   get:
 *     summary: Get habit details
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Habit details
 *   put:
 *     summary: Update a habit
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Habit updated
 *   delete:
 *     summary: Delete a habit
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Habit deleted
 */
habitRoutes.get("/:id", validate(habitIdSchema), asyncHandler(habitController.getById));
habitRoutes.put("/:id", validate(habitIdSchema.merge(updateHabitSchema)), asyncHandler(habitController.update));
habitRoutes.delete("/:id", validate(habitIdSchema), asyncHandler(habitController.delete));

/**
 * @openapi
 * /habits/{id}/track:
 *   post:
 *     summary: Mark a habit as completed today
 *     tags: [Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       201:
 *         description: Habit tracked
 */
habitRoutes.post("/:id/track", validate(habitIdSchema), asyncHandler(habitController.track));

/**
 * @openapi
 * /habits/{id}/history:
 *   get:
 *     summary: Get the last seven days of habit history
 *     tags: [Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Habit history
 */
habitRoutes.get("/:id/history", validate(habitIdSchema), asyncHandler(habitController.history));
