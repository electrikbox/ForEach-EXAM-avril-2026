import { AlertDialog } from "radix-ui";

interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  isPending?: boolean;
}

/**
 * Modal de confirmation réutilisable basée sur Radix AlertDialog.
 * Stylisée avec Tailwind pour correspondre au design system du projet.
 * @param open - Contrôle l'affichage du dialog
 * @param onConfirm - Callback appelé à la confirmation
 * @param onCancel - Callback appelé à l'annulation
 * @param title - Titre du dialog
 * @param description - Description de l'action à confirmer
 * @param confirmLabel - Texte du bouton de confirmation (défaut: "Supprimer")
 * @param isPending - Désactive les boutons pendant le traitement
 * @returns Le dialog de confirmation
 */
export default function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmLabel = "Supprimer",
  isPending = false,
}: Readonly<ConfirmDialogProps>) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="modal-backdrop fixed inset-0 bg-black/40 z-50" />
        <AlertDialog.Content className="modal-content fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl border border-dark-100 p-6 w-full max-w-sm shadow-xl z-50">
          <AlertDialog.Title className="text-lg font-heading font-bold text-dark-800">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="text-sm text-dark-400 mt-2">
            {description}
          </AlertDialog.Description>
          <div className="flex gap-3 mt-6">
            <AlertDialog.Cancel asChild>
              <button
                disabled={isPending}
                className="flex-1 px-4 py-2 rounded-lg border border-dark-200 text-sm text-dark-500 hover:bg-dark-50 cursor-pointer"
              >
                Annuler
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                onClick={onConfirm}
                disabled={isPending}
                className="flex-1 px-4 py-2 rounded-lg bg-danger text-white text-sm font-semibold hover:bg-red-600 cursor-pointer transition-colors"
              >
                {isPending ? "Suppression..." : confirmLabel}
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
