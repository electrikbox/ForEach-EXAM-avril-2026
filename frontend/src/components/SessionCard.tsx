import { useCreateReservation } from "../composables/useReservations";
import { formatDate } from "../utils/date";
import type { Session } from "../types";

/**
 * Card affichant une séance avec ses infos et un bouton de réservation.
 * Gère l'état complet/passé et les erreurs de réservation.
 * @param session - La séance à afficher
 * @returns La card de séance
 */
export default function SessionCard({ session }: Readonly<{ session: Session }>) {
  const reserve = useCreateReservation();
  const isFull = session.currentParticipants >= session.maxParticipants;
  const isPast = new Date(session.dateTime) <= new Date();

  return (
    <div className="card-lift p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-heading font-semibold text-dark-800">{session.title}</h3>
          <p className="text-sm text-dark-400">
            {session.coach.appUser.firstName} {session.coach.appUser.lastName} · {session.duration} min
          </p>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          isFull
            ? "bg-red-50 text-red-600 border border-red-200"
            : "bg-green-50 text-green-600 border border-green-200"
        }`}>
          {session.currentParticipants}/{session.maxParticipants}
        </span>
      </div>

      {session.description && (
        <p className="text-sm text-dark-500">{session.description}</p>
      )}

      <p className="text-sm text-dark-400">{formatDate(session.dateTime)}</p>

      <button
        onClick={() => reserve.mutate(session.id)}
        disabled={isFull || isPast || reserve.isPending}
        className="btn-sport w-full text-sm"
      >
        {reserve.isPending
          ? "Réservation..."
          : isFull
            ? "Complet"
            : isPast
              ? "Séance passée"
              : "Réserver"}
      </button>

      {reserve.isError && (
        <p className="text-xs text-danger text-center mt-1">
          {reserve.error?.message?.includes("409")
            ? "Déjà réservée ou conflit horaire"
            : "Erreur lors de la réservation"}
        </p>
      )}
    </div>
  );
}
