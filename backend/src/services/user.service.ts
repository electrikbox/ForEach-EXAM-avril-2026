import bcrypt from "bcrypt";
import prisma from "../utils/prisma";

/**
 * Récupère la liste de tous les utilisateurs avec leur rôle.
 * Exclut le mot de passe des résultats.
 * @returns Tableau d'utilisateurs avec id, email, nom, prénom, rôle et date de création
 */
export async function findAll() {
  return prisma.appUser.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: { select: { name: true } },
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Récupère un utilisateur par son ID avec son rôle.
 * Exclut le mot de passe du résultat.
 * @param id - ID de l'utilisateur
 * @returns L'utilisateur trouvé ou null
 */
export async function findById(id: number) {
  return prisma.appUser.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: { select: { id: true, name: true } },
      createdAt: true,
    },
  });
}

/**
 * Met à jour un utilisateur existant.
 * Accepte roleName pour changer le rôle (résolution de l'ID côté serveur).
 * Si un nouveau mot de passe est fourni, il est hashé avant stockage.
 * @param id - ID de l'utilisateur à modifier
 * @param data - Champs à mettre à jour (email, firstName, lastName, roleName, password)
 * @returns L'utilisateur mis à jour (sans mot de passe)
 */
export async function update(id: number, data: { email?: string; firstName?: string; lastName?: string; roleName?: string; password?: string }) {
  const updateData: any = {};

  if (data.email) updateData.email = data.email;
  if (data.firstName) updateData.firstName = data.firstName;
  if (data.lastName) updateData.lastName = data.lastName;
  if (data.roleName) {
    const role = await prisma.role.findUnique({ where: { name: data.roleName } });
    if (!role) throw Object.assign(new Error("Rôle introuvable"), { code: "NOT_FOUND" });
    updateData.roleId = role.id;

    if (data.roleName === "COACH") {
      // Créer le profil coach si promotion vers COACH et pas encore de profil
      const existingCoach = await prisma.coach.findUnique({ where: { appUserId: id } });
      if (!existingCoach) {
        await prisma.coach.create({ data: { appUserId: id, specialty: "" } });
      }
    } else {
      // Supprimer le profil coach si rétrogradation depuis COACH
      await prisma.coach.deleteMany({ where: { appUserId: id } });
    }
  }
  if (data.password) updateData.password = await bcrypt.hash(data.password, 10);

  return prisma.appUser.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: { select: { name: true } },
      createdAt: true,
    },
  });
}

/**
 * Supprime un utilisateur par son ID.
 * La suppression cascade sur les réservations et le profil coach associés.
 * @param id - ID de l'utilisateur à supprimer
 * @returns L'utilisateur supprimé
 */
export async function remove(id: number) {
  return prisma.appUser.delete({ where: { id } });
}
