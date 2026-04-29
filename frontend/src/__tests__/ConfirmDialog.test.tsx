import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import ConfirmDialog from "../components/ConfirmDialog";

describe("ConfirmDialog", () => {
  const defaultProps = {
    open: true,
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
    title: "Supprimer la séance ?",
    description: "Cette action est irréversible.",
  };

  it("devrait afficher le titre et la description quand ouvert", () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(screen.getByText("Supprimer la séance ?")).toBeInTheDocument();
    expect(screen.getByText("Cette action est irréversible.")).toBeInTheDocument();
  });

  it("ne devrait rien afficher quand fermé", () => {
    render(<ConfirmDialog {...defaultProps} open={false} />);

    expect(screen.queryByText("Supprimer la séance ?")).not.toBeInTheDocument();
  });

  it("devrait appeler onConfirm au clic sur le bouton de confirmation", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ConfirmDialog {...defaultProps} onConfirm={onConfirm} />);

    await user.click(screen.getByText("Supprimer"));

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("devrait appeler onCancel au clic sur Annuler", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<ConfirmDialog {...defaultProps} onCancel={onCancel} />);

    await user.click(screen.getByText("Annuler"));

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("devrait afficher un label personnalisé sur le bouton de confirmation", () => {
    render(<ConfirmDialog {...defaultProps} confirmLabel="Confirmer" />);

    expect(screen.getByText("Confirmer")).toBeInTheDocument();
    expect(screen.queryByText("Supprimer")).not.toBeInTheDocument();
  });

  it("devrait désactiver les boutons quand isPending est true", () => {
    render(<ConfirmDialog {...defaultProps} isPending={true} />);

    expect(screen.getByText("Suppression...")).toBeDisabled();
    expect(screen.getByText("Annuler")).toBeDisabled();
  });
});
