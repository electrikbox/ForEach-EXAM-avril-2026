import prisma from "../utils/prisma";

/**
 * Crée une réservation pour un client sur une séance.
 * Si une réservation annulée existe déjà, la repasse en CONFIRMED.
 * Vérifie les règles métier : séance future, places disponibles, pas de conflit horaire.
 * @param clientId - ID de l'utilisateur (client)
 * @param sessionId - ID de la séance à réserver
 * @returns La réservation créée ou réactivée avec les infos de la séance
 */
export async function create(clientId: number, sessionId: number) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      _count: { select: { reservations: { where: { status: "CONFIRMED" } } } },
    },
  });

  if (!session) {
    throw Object.assign(new Error("Séance introuvable"), { code: "NOT_FOUND" });
  }

  if (new Date(session.dateTime) <= new Date()) {
    throw Object.assign(new Error("Impossible de réserver une séance passée"), { code: "CONFLICT" });
  }

  if (session._count.reservations >= session.maxParticipants) {
    throw Object.assign(new Error("Séance complète"), { code: "CONFLICT" });
  }

  // Vérifier si une réservation existe déjà pour ce client/séance
  const existing = await prisma.reservation.findUnique({
    where: { appUserId_sessionId: { appUserId: clientId, sessionId } },
  });

  if (existing?.status === "CONFIRMED") {
    throw Object.assign(new Error("Vous avez déjà réservé cette séance"), { code: "CONFLICT" });
  }

  // Vérifier conflit horaire : le client a-t-il une réservation sur le même créneau ?
  const sessionEnd = new Date(session.dateTime.getTime() + session.duration * 60000);

  const conflicting = await prisma.reservation.findFirst({
    where: {
      appUserId: clientId,
      status: "CONFIRMED",
      session: {
        id: { not: sessionId },
        dateTime: { lt: sessionEnd },
      },
    },
    include: { session: true },
  });

  if (conflicting) {
    const otherEnd = new Date(
      conflicting.session.dateTime.getTime() + conflicting.session.duration * 60000
    );
    if (otherEnd > session.dateTime) {
      throw Object.assign(new Error("Conflit horaire avec une autre séance"), { code: "CONFLICT" });
    }
  }

  const includeSession = {
    session: {
      include: { coach: { include: { appUser: { select: { firstName: true, lastName: true } } } } },
    },
  };

  // Si réservation annulée existante → réactiver
  if (existing) {
    return prisma.reservation.update({
      where: { id: existing.id },
      data: { status: "CONFIRMED" },
      include: includeSession,
    });
  }

  return prisma.reservation.create({
    data: {
      appUserId: clientId,
      sessionId,
      status: "CONFIRMED",
    },
    include: includeSession,
  });
}

/**
 * Récupère toutes les réservations d'un client.
 * Inclut les infos de la séance et du coach.
 * @param clientId - ID de l'utilisateur (client)
 * @returns Tableau de réservations avec séance et coach
 */
export async function findByClient(clientId: number) {
  return prisma.reservation.findMany({
    where: { appUserId: clientId },
    include: {
      session: {
        include: { coach: { include: { appUser: { select: { firstName: true, lastName: true } } } } },
      },
    },
    orderBy: { session: { dateTime: "asc" } },
  });
}

/**
 * Annule une réservation d'un client.
 * Vérifie que la réservation appartient au client et qu'elle est encore confirmée.
 * @param reservationId - ID de la réservation à annuler
 * @param clientId - ID du client (vérification propriétaire)
 * @returns La réservation mise à jour avec statut CANCELLED
 */
export async function cancel(reservationId: number, clientId: number) {
  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
  });

  if (!reservation) throw Object.assign(new Error("Réservation introuvable"), { code: "NOT_FOUND" });
  if (reservation.appUserId !== clientId) throw Object.assign(new Error("Accès interdit"), { code: "FORBIDDEN" });
  if (reservation.status === "CANCELLED") {
    throw Object.assign(new Error("Réservation déjà annulée"), { code: "CONFLICT" });
  }

  return prisma.reservation.update({
    where: { id: reservationId },
    data: { status: "CANCELLED" },
  });
}
