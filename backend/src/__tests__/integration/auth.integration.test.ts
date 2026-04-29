import request from "supertest";
import app from "../../app";
import { cleanDatabase, seedRoles, disconnectPrisma } from "./setup";

beforeAll(async () => {
  await seedRoles();
});

beforeEach(async () => {
  await cleanDatabase();
});

afterAll(async () => {
  await cleanDatabase();
  await disconnectPrisma();
});

describe("POST /api/auth/register", () => {
  const validUser = {
    email: "integration@test.fr",
    password: "password123",
    firstName: "Test",
    lastName: "User",
  };

  it("devrait inscrire un nouvel utilisateur (201)", async () => {
    const res = await request(app).post("/api/auth/register").send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.email).toBe("integration@test.fr");
    expect(res.body.password).toBeUndefined();
  });

  it("devrait refuser si un champ est manquant (400)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "test@test.fr" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/requis/i);
  });

  it("devrait refuser un mot de passe trop court (400)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validUser, password: "abc" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/8 caractères/);
  });

  it("devrait refuser un email déjà utilisé (409)", async () => {
    await request(app).post("/api/auth/register").send(validUser);
    const res = await request(app).post("/api/auth/register").send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/déjà utilisé/);
  });
});

describe("POST /api/auth/login", () => {
  const user = {
    email: "login@test.fr",
    password: "password123",
    firstName: "Login",
    lastName: "Test",
  };

  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(user);
  });

  it("devrait connecter un utilisateur et retourner un cookie (200)", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: user.password });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.role).toBe("CLIENT");
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("devrait refuser un email inconnu (401)", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "inconnu@test.fr", password: "password123" });

    expect(res.status).toBe(401);
  });

  it("devrait refuser un mauvais mot de passe (401)", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: "mauvaismdp" });

    expect(res.status).toBe(401);
  });

  it("devrait refuser si champs manquants (400)", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/auth/me", () => {
  it("devrait retourner les infos de l'utilisateur connecté (200)", async () => {
    const user = {
      email: "me@test.fr",
      password: "password123",
      firstName: "Me",
      lastName: "Test",
    };
    await request(app).post("/api/auth/register").send(user);
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: user.password });

    const cookie = loginRes.headers["set-cookie"];

    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(user.email);
  });

  it("devrait refuser sans token (401)", async () => {
    const res = await request(app).get("/api/auth/me");

    expect(res.status).toBe(401);
  });
});

describe("POST /api/auth/logout", () => {
  it("devrait supprimer le cookie et retourner 200", async () => {
    const res = await request(app).post("/api/auth/logout");

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/déconnexion/i);
  });
});
