import bcrypt from "bcrypt";
import prisma from "../utils/prisma";
import { signToken } from "../utils/jwt";

/**
 * Inscrit un nouvel utilisateur avec le rôle CLIENT.
 * Hash le mot de passe avant stockage, vérifie que le rôle CLIENT existe.
 * @param email - Email unique de l'utilisateur
 * @param password - Mot de passe en clair (sera hashé)
 * @param firstName - Prénom
 * @param lastName - Nom de famille
 * @returns L'utilisateur créé (sans le mot de passe)
 */
export async function register(email: string, password: string, firstName: string, lastName: string) {
  const role = await prisma.role.findUnique({ where: { name: "CLIENT" } });
  if (!role) throw new Error("Rôle CLIENT introuvable");

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.appUser.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      roleId: role.id,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      createdAt: true,
    },
  });

  return user;
}

/**
 * Authentifie un utilisateur par email et mot de passe.
 * Vérifie les identifiants et génère un JWT contenant userId, role et coachId.
 * @param email - Email de l'utilisateur
 * @param password - Mot de passe en clair
 * @returns Un objet contenant le token JWT et les infos utilisateur
 */
export async function login(email: string, password: string) {
  const user = await prisma.appUser.findUnique({
    where: { email },
    include: { role: true, coach: true },
  });

  if (!user) throw new Error("Identifiants invalides");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error("Identifiants invalides");

  const token = signToken({
    userId: user.id,
    role: user.role.name,
    coachId: user.coach?.id,
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role.name,
      coachId: user.coach?.id,
    },
  };
}

/**
 * Récupère les infos de l'utilisateur connecté à partir de son ID.
 * Utilisé par le endpoint /me pour restaurer la session.
 * @param userId - ID de l'utilisateur (extrait du JWT)
 * @returns Les infos utilisateur avec son rôle et coachId
 */
export async function me(userId: number) {
  const user = await prisma.appUser.findUnique({
    where: { id: userId },
    include: { role: true, coach: true },
  });

  if (!user) throw new Error("Utilisateur introuvable");

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role.name,
    coachId: user.coach?.id,
  };
}
