import request from "supertest";
import { createApp } from "../../src/app";

export const app = createApp();
export const api = request(app);

export const hasRealDatabaseUrl = (): boolean => !process.env.DATABASE_URL?.includes("USER:PASSWORD@HOST");
