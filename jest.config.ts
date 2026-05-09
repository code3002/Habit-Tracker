import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  clearMocks: true,
  setupFiles: ["<rootDir>/tests/helpers/setupEnv.ts"],
  testMatch: ["<rootDir>/tests/**/*.test.ts"]
};

export default config;
