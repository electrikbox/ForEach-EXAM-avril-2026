import type { Config } from "jest";

/**
 * Configuration Jest pour les tests d'intégration.
 * Utilise la vraie BDD (pas de mock Prisma).
 * Les tests sont dans src/__tests__/integration/.
 */
const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: "src",
  testMatch: ["**/__tests__/integration/**/*.test.ts"],
  moduleFileExtensions: ["ts", "js", "json"],
  clearMocks: true,
  setupFiles: ["<rootDir>/../jest.env-setup.ts"],
};

export default config;
