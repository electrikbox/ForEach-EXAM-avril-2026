import { useMemo, useState } from "react";
import { useMyReservations, useCancelReservation } from "../composables/useReservations";
import { formatDate } from "../utils/date";
import { FiTrash2 } from "react-icons/fi";
import ConfirmDialog from "../components/ConfirmDialog";

/**
 * Page "Mes réservations" du client.
 * Affiche uniquement les réservations confirmées.
 * @returns La page avec la liste des réservations confirmées
 */
export default function MyReservationsPage() {
  const { data: reservations, isLoading } = useMyReservations();
  const cancel = useCancelReservation();
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null);

  const handleCancel = () => {
    if (!deleteTarget) return;
    cancel.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  };

  const confirmed = useMemo(() => {
    if (!reservations) return [];
    return reservations.filter((r) => r.status === "CONFIRMED");
  }, [reservations]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-dark-800">
          Mes réservations
        </h1>
        <span className="text-sm text-dark-400">
          {confirmed.length} réservation{confirmed.length > 1 ? "s" : ""}
        </span>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="space-y-3">
        {confirmed.map((r) => (
          <div key={r.id} className="card-lift p-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading font-semibold text-dark-800">{r.session.title}</h3>
              <p className="text-sm text-dark-400">
                {r.session.coach.appUser.firstName} {r.session.coach.appUser.lastName} · {r.session.duration} min
              </p>
              <p className="text-sm text-dark-400">{formatDate(r.session.dateTime)}</p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-200">
                Confirmée
              </span>
              <button
                onClick={() => setDeleteTarget({ id: r.id, title: r.session.title })}
                disabled={cancel.isPending}
                className="p-1.5 rounded-sm border border-dark-200 text-dark-400 hover:border-danger hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {!isLoading && confirmed.length === 0 && (
        <p className="text-center text-dark-400 py-12">
          Aucune réservation
        </p>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={handleCancel}
        onCancel={() => setDeleteTarget(null)}
        title="Annuler la réservation"
        description={`Êtes-vous sûr de vouloir annuler votre réservation pour « ${deleteTarget?.title} » ?`}
        confirmLabel="Annuler la réservation"
        isPending={cancel.isPending}
      />
    </div>
  );
}
