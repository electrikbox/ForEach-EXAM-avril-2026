import prisma from "../utils/prisma";

/**
 * Récupère la liste de toutes les séances avec les infos du coach.
 * Inclut le nombre de réservations confirmées pour chaque séance.
 * @returns Tableau de séances avec coach et nombre de participants
 */
export async function findAll() {
  const sessions = await prisma.session.findMany({
    include: {
      coach: { include: { appUser: { select: { firstName: true, lastName: true } } } },
      _count: { select: { reservations: { where: { status: "CONFIRMED" } } } },
    },
    orderBy: { dateTime: "asc" },
  });

  return sessions.map((s) => ({
    ...s,
    currentParticipants: s._count.reservations,
    _count: undefined,
  }));
}

/**
 * Récupère les séances d'un coach spécifique.
 * @param coachId - ID du coach dans la table coach
 * @returns Tableau de séances du coach avec nombre de participants
 */
export async function findByCoach(coachId: number) {
  const sessions = await prisma.session.findMany({
    where: { coachId },
    include: {
      _count: { select: { reservations: { where: { status: "CONFIRMED" } } } },
    },
    orderBy: { dateTime: "asc" },
  });

  return sessions.map((s) => ({
    ...s,
    currentParticipants: s._count.reservations,
    _count: undefined,
  }));
}

/**
 * Récupère une séance par son ID avec les infos du coach.
 * @param id - ID de la séance
 * @returns La séance trouvée ou null
 */
export async function findById(id: number) {
  const session = await prisma.session.findUnique({
    where: { id },
    include: {
      coach: { include: { appUser: { select: { firstName: true, lastName: true } } } },
      _count: { select: { reservations: { where: { status: "CONFIRMED" } } } },
    },
  });

  if (!session) return null;

  return {
    ...session,
    currentParticipants: session._count.reservations,
    _count: undefined,
  };
}

/**
 * Crée une nouvelle séance pour un coach.
 * @param data - Titre, description, dateTime, durée, maxParticipants
 * @param coachId - ID du coach créateur
 * @returns La séance créée
 */
export async function create(
  data: { title: string; description?: string; dateTime: string; duration: number; maxParticipants: number },
  coachId: number
) {
  return prisma.session.create({
    data: {
      title: data.title,
      description: data.description,
      dateTime: new Date(data.dateTime),
      duration: data.duration,
      maxParticipants: data.maxParticipants,
      coachId,
    },
  });
}

/**
 * Met à jour une séance existante.
 * Vérifie que le coach est bien le propriétaire de la séance.
 * @param id - ID de la séance à modifier
 * @param data - Champs à mettre à jour
 * @param coachId - ID du coach (vérification propriétaire)
 * @returns La séance mise à jour
 */
export async function update(
  id: number,
  data: { title?: string; description?: string; dateTime?: string; duration?: number; maxParticipants?: number },
  coachId: number
) {
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) throw Object.assign(new Error("Séance introuvable"), { code: "NOT_FOUND" });
  if (session.coachId !== coachId) throw Object.assign(new Error("Accès interdit"), { code: "FORBIDDEN" });

  return prisma.session.update({
    where: { id },
    data: {
      ...data,
      dateTime: data.dateTime ? new Date(data.dateTime) : undefined,
    },
  });
}

/**
 * Supprime une séance par son ID.
 * Le coach propriétaire ou un admin peut supprimer.
 * @param id - ID de la séance à supprimer
 * @param coachId - ID du coach (si coach)
 * @param role - Rôle de l'utilisateur
 * @returns void
 */
export async function remove(id: number, coachId: number | undefined, role: string) {
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session) throw Object.assign(new Error("Séance introuvable"), { code: "NOT_FOUND" });
  if (role !== "ADMIN" && session.coachId !== coachId) {
    throw Object.assign(new Error("Accès interdit"), { code: "FORBIDDEN" });
  }

  await prisma.session.delete({ where: { id } });
}

/**
 * Récupère les participants d'une séance (réservations confirmées).
 * Seul le coach propriétaire peut voir ses participants.
 * @param sessionId - ID de la séance
 * @param coachId - ID du coach (vérification propriétaire)
 * @returns Liste des participants avec leurs infos
 */
export async function findParticipants(sessionId: number, coachId: number) {
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) throw Object.assign(new Error("Séance introuvable"), { code: "NOT_FOUND" });
  if (session.coachId !== coachId) throw Object.assign(new Error("Accès interdit"), { code: "FORBIDDEN" });

  const reservations = await prisma.reservation.findMany({
    where: { sessionId, status: "CONFIRMED" },
    include: {
      appUser: { select: { id: true, email: true, firstName: true, lastName: true } },
    },
  });

  return reservations.map((r) => r.appUser);
}
