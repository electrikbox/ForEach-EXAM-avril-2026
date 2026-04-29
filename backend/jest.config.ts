import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: "src",
  testMatch: ["**/__tests__/**/*.test.ts", "!**/__tests__/integration/**"],
  moduleFileExtensions: ["ts", "js", "json"],
  clearMocks: true,
  moduleNameMapper: {
    "^../utils/prisma$": "<rootDir>/__mocks__/prisma",
    "^../../utils/prisma$": "<rootDir>/__mocks__/prisma",
  },
};

export default config;
