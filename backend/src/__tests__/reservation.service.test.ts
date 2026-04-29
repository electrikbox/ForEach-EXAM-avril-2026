import type { Session, Reservation } from "@prisma/client";
import prismaMock from "../__mocks__/prisma";
import * as reservationService from "../services/reservation.service";

type SessionWithCount = Session & { _count: { reservations: number } };

const futureDate = new Date(Date.now() + 86400000);

const mockSession: SessionWithCount = {
  id: 1,
  title: "Yoga",
  description: null,
  dateTime: futureDate,
  duration: 60,
  maxParticipants: 2,
  coachId: 1,
  createdAt: new Date("2026-01-01"),
  _count: { reservations: 0 },
};

const confirmedReservation: Reservation = {
  id: 1,
  appUserId: 10,
  sessionId: 1,
  status: "CONFIRMED",
  createdAt: new Date("2026-01-01"),
};

describe("Reservation Service", () => {
  describe("create", () => {
    it("devrait créer une réservation sur une séance disponible", async () => {
      prismaMock.session.findUnique.mockResolvedValue(mockSession);
      prismaMock.reservation.findUnique.mockResolvedValue(null);
      prismaMock.reservation.findFirst.mockResolvedValue(null);
      prismaMock.reservation.create.mockResolvedValue(confirmedReservation);

      const result = await reservationService.create(10, 1);

      expect(result.status).toBe("CONFIRMED");
      expect(prismaMock.reservation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { appUserId: 10, sessionId: 1, status: "CONFIRMED" },
        })
      );
    });

    it("devrait lever une erreur si la séance est introuvable", async () => {
      prismaMock.session.findUnique.mockResolvedValue(null);

      await expect(reservationService.create(10, 999))
        .rejects.toThrow("Séance introuvable");
    });

    it("devrait lever une erreur si la séance est passée", async () => {
      const pastSession: SessionWithCount = {
        ...mockSession,
        dateTime: new Date(Date.now() - 86400000),
      };
      prismaMock.session.findUnique.mockResolvedValue(pastSession);

      await expect(reservationService.create(10, 1))
        .rejects.toThrow("Impossible de réserver une séance passée");
    });

    it("devrait lever une erreur si la séance est complète (maxParticipants atteint)", async () => {
      const fullSession: SessionWithCount = {
        ...mockSession,
        _count: { reservations: 2 },
      };
      prismaMock.session.findUnique.mockResolvedValue(fullSession);

      await expect(reservationService.create(10, 1))
        .rejects.toThrow("Séance complète");
    });

    it("devrait lever une erreur si le client a déjà réservé cette séance", async () => {
      prismaMock.session.findUnique.mockResolvedValue(mockSession);
      prismaMock.reservation.findUnique.mockResolvedValue(confirmedReservation);

      await expect(reservationService.create(10, 1))
        .rejects.toThrow("Vous avez déjà réservé cette séance");
    });

    it("devrait réactiver une réservation annulée au lieu d'en créer une nouvelle", async () => {
      const cancelledReservation: Reservation = {
        ...confirmedReservation,
        id: 5,
        status: "CANCELLED",
      };
      prismaMock.session.findUnique.mockResolvedValue(mockSession);
      prismaMock.reservation.findUnique.mockResolvedValue(cancelledReservation);
      prismaMock.reservation.findFirst.mockResolvedValue(null);
      prismaMock.reservation.update.mockResolvedValue({
        ...cancelledReservation,
        status: "CONFIRMED",
      });

      const result = await reservationService.create(10, 1);

      expect(result.status).toBe("CONFIRMED");
      expect(prismaMock.reservation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 5 },
          data: { status: "CONFIRMED" },
        })
      );
      expect(prismaMock.reservation.create).not.toHaveBeenCalled();
    });

    it("devrait lever une erreur en cas de conflit horaire", async () => {
      type ReservationWithSession = Reservation & { session: Session };
      const conflicting: ReservationWithSession = {
        ...confirmedReservation,
        id: 2,
        sessionId: 2,
        session: {
          ...mockSession,
          id: 2,
          dateTime: new Date(futureDate.getTime() - 30 * 60000),
          duration: 90,
        },
      };
      prismaMock.session.findUnique.mockResolvedValue(mockSession);
      prismaMock.reservation.findUnique.mockResolvedValue(null);
      prismaMock.reservation.findFirst.mockResolvedValue(conflicting);

      await expect(reservationService.create(10, 1))
        .rejects.toThrow("Conflit horaire avec une autre séance");
    });
  });

  describe("findByClient", () => {
    it("devrait retourner les réservations du client", async () => {
      const reservations: Reservation[] = [
        { ...confirmedReservation },
        { ...confirmedReservation, id: 2, sessionId: 2, status: "CANCELLED" },
      ];
      prismaMock.reservation.findMany.mockResolvedValue(reservations);

      const result = await reservationService.findByClient(10);

      expect(result).toHaveLength(2);
      expect(prismaMock.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { appUserId: 10 } })
      );
    });
  });

  describe("cancel", () => {
    it("devrait annuler une réservation confirmée", async () => {
      prismaMock.reservation.findUnique.mockResolvedValue(confirmedReservation);
      prismaMock.reservation.update.mockResolvedValue({
        ...confirmedReservation,
        status: "CANCELLED",
      });

      const result = await reservationService.cancel(1, 10);

      expect(result.status).toBe("CANCELLED");
    });

    it("devrait lever une erreur si la réservation n'existe pas", async () => {
      prismaMock.reservation.findUnique.mockResolvedValue(null);

      await expect(reservationService.cancel(999, 10))
        .rejects.toThrow("Réservation introuvable");
    });

    it("devrait lever une erreur si le client n'est pas propriétaire", async () => {
      prismaMock.reservation.findUnique.mockResolvedValue({
        ...confirmedReservation,
        appUserId: 20,
      });

      await expect(reservationService.cancel(1, 10))
        .rejects.toThrow("Accès interdit");
    });

    it("devrait lever une erreur si la réservation est déjà annulée", async () => {
      prismaMock.reservation.findUnique.mockResolvedValue({
        ...confirmedReservation,
        status: "CANCELLED",
      });

      await expect(reservationService.cancel(1, 10))
        .rejects.toThrow("Réservation déjà annulée");
    });
  });
});
