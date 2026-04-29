import { useMemo, useState } from "react";
import { useMyReservations, useCancelReservation, useCreateReservation } from "../composables/useReservations";
import { formatDate } from "../utils/date";
import ConfirmDialog from "../components/ConfirmDialog";
import type { Reservation } from "../types";

type FilterStatus = "ALL" | "CONFIRMED" | "CANCELLED";

/**
 * Page "Mes réservations" du client.
 * Affiche toutes les réservations avec filtres par statut.
 * Les annulées sont grisées avec un bouton pour re-réserver.
 * @returns La page avec les filtres et la liste des réservations
 */
export default function MyReservationsPage() {
  const { data: reservations, isLoading } = useMyReservations();
  const cancel = useCancelReservation();
  const rebook = useCreateReservation();
  const [filter, setFilter] = useState<FilterStatus>("ALL");
  const [cancelTarget, setCancelTarget] = useState<{ id: number; title: string } | null>(null);
  const [rebookError, setRebookError] = useState<string | null>(null);

  const handleCancel = () => {
    if (!cancelTarget) return;
    cancel.mutate(cancelTarget.id, { onSuccess: () => setCancelTarget(null) });
  };

  /**
   * Tente de re-réserver une séance annulée.
   * Affiche un message d'erreur si la séance est complète ou en conflit.
   * @param reservation - La réservation annulée à réactiver
   */
  const handleRebook = (reservation: Reservation) => {
    setRebookError(null);
    rebook.mutate(reservation.sessionId, {
      onError: (error) => {
        const msg = error.message;
        if (msg.includes("409")) {
          setRebookError(`Impossible de re-réserver « ${reservation.session.title} » : séance complète ou conflit horaire.`);
        } else {
          setRebookError(`Erreur lors de la re-réservation de « ${reservation.session.title} ».`);
        }
      },
    });
  };

  const filtered = useMemo(() => {
    if (!reservations) return [];
    if (filter === "ALL") return reservations;
    return reservations.filter((r) => r.status === filter);
  }, [reservations, filter]);

  const totalCount = reservations?.length ?? 0;

  const filterButtons: { label: string; value: FilterStatus }[] = [
    { label: "Toutes", value: "ALL" },
    { label: "Confirmée", value: "CONFIRMED" },
    { label: "Annulée", value: "CANCELLED" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-heading font-bold text-dark-800">
          Mes réservations
        </h1>
        <span className="text-sm text-dark-400">
          {totalCount} réservation{totalCount > 1 ? "s" : ""}
        </span>
      </div>

      <div className="flex gap-2 mb-6">
        {filterButtons.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              filter === f.value
                ? "bg-brand-500 text-white"
                : "border border-dark-200 text-dark-500 hover:bg-dark-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {rebookError && (
        <div className="mb-4 text-sm text-danger bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {rebookError}
        </div>
      )}

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((r) => {
          const isCancelled = r.status === "CANCELLED";
          return (
            <div
              key={r.id}
              className={`card-lift p-4 flex items-center justify-between ${isCancelled ? "opacity-50" : ""}`}
            >
              <div>
                <h3 className={`font-heading font-semibold text-dark-800 ${isCancelled ? "line-through" : ""}`}>
                  {r.session.title}
                </h3>
                <p className="text-sm text-dark-400">
                  {r.session.coach.appUser.firstName} {r.session.coach.appUser.lastName} · {r.session.duration} min
                </p>
                <p className="text-sm text-dark-400">{formatDate(r.session.dateTime)}</p>
              </div>

              <div className="flex items-center gap-3">
                {isCancelled ? (
                  <>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-50 text-red-500 border border-red-200">
                      Annulée
                    </span>
                    <button
                      onClick={() => handleRebook(r)}
                      disabled={rebook.isPending}
                      className="px-3 py-1.5 rounded-lg border border-brand-200 text-sm text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
                    >
                      {rebook.isPending ? "..." : "Re-réserver"}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-200">
                      Confirmée
                    </span>
                    <button
                      onClick={() => setCancelTarget({ id: r.id, title: r.session.title })}
                      disabled={cancel.isPending}
                      className="px-3 py-1.5 rounded-lg border border-dark-200 text-sm text-dark-500 hover:border-danger hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Annuler
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!isLoading && filtered.length === 0 && (
        <p className="text-center text-dark-400 py-12">
          Aucune réservation
        </p>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
        title="Annuler la réservation"
        description={`Êtes-vous sûr de vouloir annuler votre réservation pour « ${cancelTarget?.title} » ?`}
        confirmLabel="Annuler la réservation"
        isPending={cancel.isPending}
      />
    </div>
  );
}
