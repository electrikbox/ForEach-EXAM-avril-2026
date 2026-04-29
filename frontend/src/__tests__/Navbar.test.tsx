import { render, screen } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";
import Navbar from "../components/Navbar";
import type { AuthUser } from "../types";

/**
 * Rend la Navbar avec le MemoryRouter nécessaire pour NavLink.
 * @returns Le résultat du render de testing-library
 */
function renderNavbar() {
  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );
}

const clientUser: AuthUser = {
  id: 1,
  email: "client@test.fr",
  firstName: "Sophie",
  lastName: "Martin",
  role: "CLIENT",
};

const coachUser: AuthUser = {
  id: 2,
  email: "coach@test.fr",
  firstName: "Marie",
  lastName: "Dupont",
  role: "COACH",
  coachId: 1,
};

const adminUser: AuthUser = {
  id: 3,
  email: "admin@test.fr",
  firstName: "Admin",
  lastName: "User",
  role: "ADMIN",
};

describe("Navbar", () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isAuthenticated: false });
  });

  it("devrait afficher les liens CLIENT quand connecté en tant que client", () => {
    useAuthStore.setState({ user: clientUser, isAuthenticated: true });
    renderNavbar();

    const seancesLinks = screen.getAllByText("Séances");
    expect(seancesLinks.length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/réservations/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText("Mon planning")).not.toBeInTheDocument();
    expect(screen.queryByText("Utilisateurs")).not.toBeInTheDocument();
  });

  it("devrait afficher le lien COACH quand connecté en tant que coach", () => {
    useAuthStore.setState({ user: coachUser, isAuthenticated: true });
    renderNavbar();

    expect(screen.getAllByText(/planning/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText("Séances")).not.toBeInTheDocument();
    expect(screen.queryByText("Mes réservations")).not.toBeInTheDocument();
  });

  it("devrait afficher les liens ADMIN quand connecté en tant qu'admin", () => {
    useAuthStore.setState({ user: adminUser, isAuthenticated: true });
    renderNavbar();

    const utilisateursLinks = screen.getAllByText("Utilisateurs");
    expect(utilisateursLinks.length).toBeGreaterThanOrEqual(1);
    const seancesLinks = screen.getAllByText("Séances");
    expect(seancesLinks.length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText("Mon planning")).not.toBeInTheDocument();
    expect(screen.queryByText("Mes réservations")).not.toBeInTheDocument();
  });

  it("devrait afficher les initiales de l'utilisateur", () => {
    useAuthStore.setState({ user: clientUser, isAuthenticated: true });
    renderNavbar();

    expect(screen.getByText("SM")).toBeInTheDocument();
  });

  it("devrait afficher le badge Admin pour un admin", () => {
    useAuthStore.setState({ user: adminUser, isAuthenticated: true });
    renderNavbar();

    const badges = screen.getAllByText("Admin");
    expect(badges.length).toBeGreaterThanOrEqual(1);
  });

  it("devrait afficher le bouton de déconnexion", () => {
    useAuthStore.setState({ user: clientUser, isAuthenticated: true });
    renderNavbar();

    expect(screen.getByText("Déconnexion")).toBeInTheDocument();
  });
});
