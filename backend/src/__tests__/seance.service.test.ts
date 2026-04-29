import type { Session, Reservation, AppUser } from "@prisma/client";
import prismaMock from "../__mocks__/prisma";
import * as seanceService from "../services/seance.service";

type SessionWithCount = Session & {
  _count: { reservations: number };
  coach?: { appUser: { firstName: string; lastName: string } };
};

const baseSession: Session = {
  id: 1,
  title: "Yoga",
  description: null,
  dateTime: new Date(),
  duration: 60,
  maxParticipants: 10,
  coachId: 1,
  createdAt: new Date("2026-01-01"),
};

describe("Seance Service", () => {
  describe("findAll", () => {
    it("devrait retourner les séances paginées avec currentParticipants", async () => {
      const session: SessionWithCount = {
        ...baseSession,
        coach: { appUser: { firstName: "Marie", lastName: "Coach" } },
        _count: { reservations: 3 },
      };
      prismaMock.session.findMany.mockResolvedValue([session]);
      prismaMock.session.count.mockResolvedValue(1);

      const result = await seanceService.findAll();

      expect(result.data).toHaveLength(1);
      expect(result.data[0].currentParticipants).toBe(3);
      expect(result.data[0]._count).toBeUndefined();
      expect(result.page).toBe(1);
      expect(result.totalPages).toBe(1);
      expect(result.total).toBe(1);
    });

    it("devrait retourner la bonne page avec totalPages correct", async () => {
      const sessions = Array.from({ length: 6 }, (_, i) => ({
        ...baseSession,
        id: i + 1,
        coach: { appUser: { firstName: "Marie", lastName: "Coach" } },
        _count: { reservations: 0 },
      }));
      prismaMock.session.findMany.mockResolvedValue(sessions);
      prismaMock.session.count.mockResolvedValue(15);

      const result = await seanceService.findAll(2, 6);

      expect(result.data).toHaveLength(6);
      expect(result.page).toBe(2);
      expect(result.totalPages).toBe(3);
      expect(result.total).toBe(15);
    });
  });

  describe("findByCoach", () => {
    it("devrait retourner uniquement les séances du coach", async () => {
      const session: SessionWithCount = {
        ...baseSession,
        coachId: 5,
        _count: { reservations: 1 },
      };
      prismaMock.session.findMany.mockResolvedValue([session]);

      const result = await seanceService.findByCoach(5);

      expect(prismaMock.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { coachId: 5 } })
      );
      expect(result[0].currentParticipants).toBe(1);
    });
  });

  describe("create", () => {
    it("devrait créer une séance avec le bon coachId", async () => {
      const data = {
        title: "HIIT",
        dateTime: "2026-05-01T10:00:00Z",
        duration: 45,
        maxParticipants: 15,
      };
      prismaMock.session.create.mockResolvedValue({
        ...baseSession,
        ...data,
        dateTime: new Date(data.dateTime),
        coachId: 3,
      });

      await seanceService.create(data, 3);

      expect(prismaMock.session.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          title: "HIIT",
          duration: 45,
          maxParticipants: 15,
          coachId: 3,
        }),
      });
    });
  });

  describe("update", () => {
    it("devrait modifier la séance si le coach est propriétaire", async () => {
      prismaMock.session.findUnique.mockResolvedValue({ ...baseSession, coachId: 3 });
      prismaMock.session.update.mockResolvedValue({ ...baseSession, title: "Yoga avancé", coachId: 3 });

      const result = await seanceService.update(1, { title: "Yoga avancé" }, 3);

      expect(result.title).toBe("Yoga avancé");
    });

    it("devrait lever une erreur si la séance n'existe pas", async () => {
      prismaMock.session.findUnique.mockResolvedValue(null);

      await expect(seanceService.update(999, { title: "X" }, 3))
        .rejects.toThrow("Séance introuvable");
    });

    it("devrait lever une erreur si le coach n'est pas propriétaire", async () => {
      prismaMock.session.findUnique.mockResolvedValue({ ...baseSession, coachId: 5 });

      await expect(seanceService.update(1, { title: "X" }, 3))
        .rejects.toThrow("Accès interdit");
    });
  });

  describe("remove", () => {
    it("devrait supprimer si le coach est propriétaire", async () => {
      prismaMock.session.findUnique.mockResolvedValue({ ...baseSession, coachId: 3 });
      prismaMock.session.delete.mockResolvedValue({ ...baseSession, coachId: 3 });

      await seanceService.remove(1, 3, "COACH");

      expect(prismaMock.session.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });

    it("devrait supprimer si l'utilisateur est ADMIN (même sans être propriétaire)", async () => {
      prismaMock.session.findUnique.mockResolvedValue({ ...baseSession, coachId: 5 });
      prismaMock.session.delete.mockResolvedValue({ ...baseSession, coachId: 5 });

      await seanceService.remove(1, undefined, "ADMIN");

      expect(prismaMock.session.delete).toHaveBeenCalled();
    });

    it("devrait lever une erreur si un coach non-propriétaire tente de supprimer", async () => {
      prismaMock.session.findUnique.mockResolvedValue({ ...baseSession, coachId: 5 });

      await expect(seanceService.remove(1, 3, "COACH"))
        .rejects.toThrow("Accès interdit");
    });
  });

  describe("findParticipants", () => {
    it("devrait retourner les participants si le coach est propriétaire", async () => {
      type ReservationWithUser = Reservation & { appUser: Pick<AppUser, "id" | "email" | "firstName" | "lastName"> };
      const reservation: ReservationWithUser = {
        id: 1,
        appUserId: 10,
        sessionId: 1,
        status: "CONFIRMED",
        createdAt: new Date("2026-01-01"),
        appUser: { id: 10, email: "client@test.fr", firstName: "A", lastName: "B" },
      };
      prismaMock.session.findUnique.mockResolvedValue({ ...baseSession, coachId: 3 });
      prismaMock.reservation.findMany.mockResolvedValue([reservation]);

      const result = await seanceService.findParticipants(1, 3);

      expect(result).toHaveLength(1);
      expect(result[0].email).toBe("client@test.fr");
    });

    it("devrait lever une erreur si le coach n'est pas propriétaire", async () => {
      prismaMock.session.findUnique.mockResolvedValue({ ...baseSession, coachId: 5 });

      await expect(seanceService.findParticipants(1, 3))
        .rejects.toThrow("Accès interdit");
    });
  });
});
