import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginPage from "../pages/LoginPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

/**
 * Wrapper de rendu qui fournit les providers nécessaires (Router, QueryClient).
 * @param ui - Le composant React à rendre
 * @returns Le résultat du render de testing-library
 */
function renderWithProviders(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe("LoginPage", () => {
  it("devrait afficher le formulaire de connexion", () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Mot de passe")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Se connecter" })).toBeInTheDocument();
  });

  it("devrait afficher le titre et la description", () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByText("Connexion")).toBeInTheDocument();
    expect(screen.getByText(/Accédez à votre espace/)).toBeInTheDocument();
  });

  it("devrait avoir un lien vers la page d'inscription", () => {
    renderWithProviders(<LoginPage />);

    const link = screen.getByRole("link", { name: "Créer un compte" });
    expect(link).toHaveAttribute("href", "/register");
  });

  it("devrait afficher les comptes de test", () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByText("admin@sportify.fr")).toBeInTheDocument();
    expect(screen.getByText("marie.dupont@sportify.fr")).toBeInTheDocument();
    expect(screen.getByText("sophie.martin@mail.fr")).toBeInTheDocument();
  });

  it("devrait permettre de saisir email et mot de passe", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    const emailInput = screen.getByLabelText("Email");
    const passwordInput = screen.getByLabelText("Mot de passe");

    await user.type(emailInput, "test@test.fr");
    await user.type(passwordInput, "password123");

    expect(emailInput).toHaveValue("test@test.fr");
    expect(passwordInput).toHaveValue("password123");
  });

  it("devrait avoir les champs requis (validation HTML)", () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByLabelText("Email")).toBeRequired();
    expect(screen.getByLabelText("Mot de passe")).toBeRequired();
  });
});
