import { useMyReservations, useCancelReservation } from "../composables/useReservations";
import { formatDate } from "../utils/date";

export default function MyReservationsPage() {
  const { data: reservations, isLoading } = useMyReservations();
  const cancel = useCancelReservation();

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-dark-800 mb-6">
        Mes réservations
      </h1>

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="space-y-3">
        {reservations?.map((r) => (
          <div key={r.id} className="card-lift p-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading font-semibold text-dark-800">{r.session.title}</h3>
              <p className="text-sm text-dark-400">
                {r.session.coach.appUser.firstName} {r.session.coach.appUser.lastName} · {r.session.duration} min
              </p>
              <p className="text-sm text-dark-400">{formatDate(r.session.dateTime)}</p>
            </div>

            <div className="flex items-center gap-3">
              {r.status === "CONFIRMED" ? (
                <>
                  <span className="badge-confirmed">Confirmée</span>
                  <button
                    onClick={() => cancel.mutate(r.id)}
                    disabled={cancel.isPending}
                    className="text-sm text-dark-400 hover:text-danger transition-colors cursor-pointer"
                  >
                    Annuler
                  </button>
                </>
              ) : (
                <span className="badge-cancelled">Annulée</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {reservations?.length === 0 && (
        <p className="text-center text-dark-400 py-12">Aucune réservation</p>
      )}
    </div>
  );
}
