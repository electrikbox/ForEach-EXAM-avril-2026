import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { Role, AppUser, Coach } from "@prisma/client";
import prismaMock from "../__mocks__/prisma";
import * as authService from "../services/auth.service";

type AppUserWithRoleAndCoach = AppUser & { role: Role; coach: Coach | null };

const mockRole: Role = { id: 1, name: "CLIENT" };

const baseMockUser: AppUser = {
  id: 1,
  email: "test@test.fr",
  password: "",
  firstName: "Jean",
  lastName: "Dupont",
  roleId: 1,
  createdAt: new Date("2026-01-01"),
};

describe("Auth Service", () => {
  describe("register", () => {
    it("devrait créer un utilisateur avec le rôle CLIENT", async () => {
      prismaMock.role.findUnique.mockResolvedValue(mockRole);
      prismaMock.appUser.create.mockResolvedValue(baseMockUser);

      const result = await authService.register("test@test.fr", "password123", "Jean", "Dupont");

      expect(prismaMock.role.findUnique).toHaveBeenCalledWith({ where: { name: "CLIENT" } });
      expect(prismaMock.appUser.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: "test@test.fr",
            firstName: "Jean",
            lastName: "Dupont",
            roleId: 1,
          }),
        })
      );
      expect(result.email).toBe("test@test.fr");
    });

    it("devrait hasher le mot de passe avant stockage", async () => {
      prismaMock.role.findUnique.mockResolvedValue(mockRole);
      prismaMock.appUser.create.mockResolvedValue(baseMockUser);

      await authService.register("test@test.fr", "password123", "Jean", "Dupont");

      const call = prismaMock.appUser.create.mock.calls[0][0];
      const storedPassword = call.data.password;
      expect(storedPassword).not.toBe("password123");
      expect(await bcrypt.compare("password123", storedPassword)).toBe(true);
    });

    it("devrait lever une erreur si le rôle CLIENT n'existe pas", async () => {
      prismaMock.role.findUnique.mockResolvedValue(null);

      await expect(authService.register("test@test.fr", "pass1234", "A", "B"))
        .rejects.toThrow("Rôle CLIENT introuvable");
    });
  });

  describe("login", () => {
    const mockUser: AppUserWithRoleAndCoach = {
      ...baseMockUser,
      password: "",
      role: { id: 1, name: "CLIENT" },
      coach: null,
    };

    beforeEach(async () => {
      mockUser.password = await bcrypt.hash("password123", 10);
    });

    it("devrait retourner un token et les infos utilisateur", async () => {
      prismaMock.appUser.findUnique.mockResolvedValue(mockUser);

      const result = await authService.login("test@test.fr", "password123");

      expect(result.token).toBeDefined();
      expect(result.user.email).toBe("test@test.fr");
      expect(result.user.role).toBe("CLIENT");
      const decoded = jwt.decode(result.token) as { userId: number; role: string };
      expect(decoded.userId).toBe(1);
      expect(decoded.role).toBe("CLIENT");
    });

    it("devrait lever une erreur si l'email n'existe pas", async () => {
      prismaMock.appUser.findUnique.mockResolvedValue(null);

      await expect(authService.login("fake@test.fr", "password123"))
        .rejects.toThrow("Identifiants invalides");
    });

    it("devrait lever une erreur si le mot de passe est incorrect", async () => {
      prismaMock.appUser.findUnique.mockResolvedValue(mockUser);

      await expect(authService.login("test@test.fr", "mauvaismdp"))
        .rejects.toThrow("Identifiants invalides");
    });
  });

  describe("me", () => {
    it("devrait retourner les infos utilisateur", async () => {
      const mockUser: AppUserWithRoleAndCoach = {
        ...baseMockUser,
        role: { id: 1, name: "CLIENT" },
        coach: null,
      };
      prismaMock.appUser.findUnique.mockResolvedValue(mockUser);

      const result = await authService.me(1);

      expect(result.email).toBe("test@test.fr");
      expect(result.role).toBe("CLIENT");
    });

    it("devrait lever une erreur si l'utilisateur n'existe pas", async () => {
      prismaMock.appUser.findUnique.mockResolvedValue(null);

      await expect(authService.me(999)).rejects.toThrow("Utilisateur introuvable");
    });
  });
});
