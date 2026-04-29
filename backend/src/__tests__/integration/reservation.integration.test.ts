import request from "supertest";
import app from "../../app";
import prisma from "../../utils/prisma";
import { cleanDatabase, seedRoles, disconnectPrisma } from "./setup";

let clientCookie: string[];
let clientUserId: number;
let coachId: number;

/**
 * Inscrit un client et récupère son cookie d'auth.
 * Utilisé dans le beforeEach pour avoir un client connecté.
 * @returns void (met à jour clientCookie et clientUserId)
 */
async function loginAsClient() {
  const user = {
    email: "client@test.fr",
    password: "password123",
    firstName: "Client",
    lastName: "Test",
  };
  await request(app).post("/api/auth/register").send(user);
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: user.email, password: user.password });
  clientCookie = [res.headers["set-cookie"]].flat();
  clientUserId = res.body.user.id;
}

/**
 * Crée un coach en BDD et retourne son ID.
 * Inscrit un utilisateur, le promeut COACH, crée le profil coach.
 * @returns L'ID du coach créé
 */
async function createCoach(): Promise<number> {
  const coachRole = await prisma.role.findUnique({ where: { name: "COACH" } });
  const user = await prisma.appUser.create({
    data: {
      email: "coach@test.fr",
      password: "hashed",
      firstName: "Coach",
      lastName: "Test",
      roleId: coachRole!.id,
    },
  });
  const coach = await prisma.coach.create({
    data: { appUserId: user.id, specialty: "Fitness" },
  });
  return coach.id;
}

/**
 * Crée une séance de test en BDD pour un coach donné.
 * @param overrides - Champs à surcharger (dateTime, maxParticipants, etc.)
 * @returns L'ID de la séance créée
 */
async function createSession(overrides: Record<string, any> = {}): Promise<number> {
  const session = await prisma.session.create({
    data: {
      title: "Yoga",
      dateTime: new Date(Date.now() + 86400000),
      duration: 60,
      maxParticipants: 2,
      coachId,
      ...overrides,
    },
  });
  return session.id;
}

beforeAll(async () => {
  await seedRoles();
});

beforeEach(async () => {
  await cleanDatabase();
  coachId = await createCoach();
  await loginAsClient();
});

afterAll(async () => {
  await cleanDatabase();
  await disconnectPrisma();
});

describe("POST /api/reservations", () => {
  it("devrait créer une réservation (201)", async () => {
    const sessionId = await createSession();

    const res = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("CONFIRMED");
  });

  it("devrait refuser sans seanceId (400)", async () => {
    const res = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({});

    expect(res.status).toBe(400);
  });

  it("devrait refuser une séance inexistante (404)", async () => {
    const res = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: 99999 });

    expect(res.status).toBe(404);
  });

  it("devrait refuser si la séance est complète (409)", async () => {
    const sessionId = await createSession({ maxParticipants: 1 });

    // Premier client réserve
    await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    // Deuxième client
    const user2 = {
      email: "client2@test.fr",
      password: "password123",
      firstName: "Autre",
      lastName: "Client",
    };
    await request(app).post("/api/auth/register").send(user2);
    const login2 = await request(app)
      .post("/api/auth/login")
      .send({ email: user2.email, password: user2.password });

    const res = await request(app)
      .post("/api/reservations")
      .set("Cookie", login2.headers["set-cookie"])
      .send({ seanceId: sessionId });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/complète/i);
  });

  it("devrait refuser un doublon de réservation (409)", async () => {
    const sessionId = await createSession();

    await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    const res = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/déjà réservé/i);
  });

  it("devrait refuser sans authentification (401)", async () => {
    const sessionId = await createSession();

    const res = await request(app)
      .post("/api/reservations")
      .send({ seanceId: sessionId });

    expect(res.status).toBe(401);
  });

  it("devrait refuser une séance passée (409)", async () => {
    const sessionId = await createSession({
      dateTime: new Date(Date.now() - 86400000),
    });

    const res = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    expect(res.status).toBe(409);
  });
});

describe("GET /api/reservations", () => {
  it("devrait retourner les réservations du client (200)", async () => {
    const sessionId = await createSession();
    await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    const res = await request(app)
      .get("/api/reservations")
      .set("Cookie", clientCookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].status).toBe("CONFIRMED");
  });

  it("devrait retourner un tableau vide si aucune réservation (200)", async () => {
    const res = await request(app)
      .get("/api/reservations")
      .set("Cookie", clientCookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });
});

describe("PATCH /api/reservations/:id/cancel", () => {
  it("devrait annuler une réservation (200)", async () => {
    const sessionId = await createSession();
    const createRes = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    const res = await request(app)
      .patch(`/api/reservations/${createRes.body.id}/cancel`)
      .set("Cookie", clientCookie);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("CANCELLED");
  });

  it("devrait refuser d'annuler une réservation déjà annulée (409)", async () => {
    const sessionId = await createSession();
    const createRes = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    await request(app)
      .patch(`/api/reservations/${createRes.body.id}/cancel`)
      .set("Cookie", clientCookie);

    const res = await request(app)
      .patch(`/api/reservations/${createRes.body.id}/cancel`)
      .set("Cookie", clientCookie);

    expect(res.status).toBe(409);
  });

  it("devrait refuser d'annuler la réservation d'un autre client (403)", async () => {
    const sessionId = await createSession();
    const createRes = await request(app)
      .post("/api/reservations")
      .set("Cookie", clientCookie)
      .send({ seanceId: sessionId });

    // Deuxième client
    const user2 = {
      email: "autre@test.fr",
      password: "password123",
      firstName: "Autre",
      lastName: "Client",
    };
    await request(app).post("/api/auth/register").send(user2);
    const login2 = await request(app)
      .post("/api/auth/login")
      .send({ email: user2.email, password: user2.password });

    const res = await request(app)
      .patch(`/api/reservations/${createRes.body.id}/cancel`)
      .set("Cookie", login2.headers["set-cookie"]);

    expect(res.status).toBe(403);
  });
});
