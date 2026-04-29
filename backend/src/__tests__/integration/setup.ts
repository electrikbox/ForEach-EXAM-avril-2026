import prisma from "../../utils/prisma";

/**
 * Nettoie toutes les tables de la BDD dans le bon ordre (FK).
 * Utilisé entre les suites de tests d'intégration pour repartir d'un état propre.
 * @returns void
 */
export async function cleanDatabase() {
  await prisma.reservation.deleteMany();
  await prisma.session.deleteMany();
  await prisma.coach.deleteMany();
  await prisma.appUser.deleteMany();
}

/**
 * Vérifie que les rôles de base existent en BDD.
 * Les crée s'ils sont absents (idempotent).
 * @returns void
 */
export async function seedRoles() {
  const roles = ["ADMIN", "COACH", "CLIENT"];
  for (const name of roles) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
}

/**
 * Déconnecte Prisma après tous les tests.
 * Empêche les connexions pendantes qui bloquent Jest.
 * @returns void
 */
export async function disconnectPrisma() {
  await prisma.$disconnect();
}
