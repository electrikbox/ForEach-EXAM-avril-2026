import { beforeEach } from "@jest/globals";
import { PrismaClient } from "@prisma/client";
import { mockDeep, mockReset } from "jest-mock-extended";

/**
 * Mock profond du PrismaClient pour les tests unitaires.
 * Permet de simuler toutes les méthodes Prisma sans toucher à la BDD.
 * Réinitialisé automatiquement avant chaque test via beforeEach.
 * @returns Instance mockée de PrismaClient
 */
const prismaMock = mockDeep<PrismaClient>();

beforeEach(() => {
  mockReset(prismaMock);
});

export default prismaMock;
