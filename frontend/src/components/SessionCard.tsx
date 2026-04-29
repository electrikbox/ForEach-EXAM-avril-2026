import { useCreateReservation, useCancelReservation } from "../composables/useReservations";
import { FiX } from "react-icons/fi";
import { formatDate } from "../utils/date";
import type { Session, Reservation } from "../types";

interface SessionCardProps {
  session: Session;
  reservations?: Reservation[];
  onDetail: (session: Session) => void;
}

/**
 * Card affichant une séance avec ses infos et un bouton de réservation.
 * Affiche "Réservé" si le client a une réservation confirmée.
 * La zone infos est cliquable pour ouvrir le détail, les actions sont séparées.
 * @param session - La séance à afficher
 * @param reservations - Les réservations du client (pour vérifier si déjà réservé)
 * @param onDetail - Callback pour ouvrir le détail de la séance
 * @returns La card de séance
 */
export default function SessionCard({ session, reservations, onDetail }: Readonly<SessionCardProps>) {
  const reserve = useCreateReservation();
  const cancelReservation = useCancelReservation();
  const isFull = session.currentParticipants >= session.maxParticipants;
  const isPast = new Date(session.dateTime) <= new Date();
  const confirmedReservation = reservations?.find(
    (r) => r.sessionId === session.id && r.status === "CONFIRMED"
  );
  const isReserved = !!confirmedReservation;

  const start = new Date(session.dateTime).getTime();
  const end = start + session.duration * 60_000;
  const hasConflict = reservations?.some((r) => {
    if (r.sessionId === session.id || r.status !== "CONFIRMED") return false;
    const rStart = new Date(r.session.dateTime).getTime();
    const rEnd = rStart + r.session.duration * 60_000;
    return start < rEnd && rStart < end;
  });

  const cannotReserve = isFull || isPast || hasConflict || reserve.isPending;
  const buttonLabel = reserve.isPending
    ? "Réservation..."
    : isFull ? "Complet" : isPast ? "Séance passée" : hasConflict ? "Conflit horaire" : "Réserver";

  return (
    <article className="card-lift flex flex-col h-full overflow-hidden">
      <button
        type="button"
        className="p-5 pb-0 text-left cursor-pointer flex-1"
        onClick={() => onDetail(session)}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-heading font-semibold text-dark-800">{session.title}</h3>
            <p className="text-sm text-dark-400">
              {session.coach.appUser.firstName} {session.coach.appUser.lastName} · {session.duration} min
            </p>
          </div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${
            isFull
              ? "bg-red-50 text-red-600 border border-red-200"
              : "bg-green-50 text-green-600 border border-green-200"
          }`}>
            {session.currentParticipants}/{session.maxParticipants}
          </span>
        </div>

        {session.description && (
          <p className="text-sm text-dark-500 line-clamp-2 mb-3">{session.description}</p>
        )}

        <p className="text-sm text-dark-400 mb-4">{formatDate(session.dateTime)}</p>
      </button>

      <div className="px-5 pb-5 relative">
        {isReserved ? (
          <div className="flex gap-2">
            <div className="flex-1 text-center py-2.5 rounded-lg bg-green-50 text-green-700 text-sm font-semibold border border-green-200">
              Réservé
            </div>
            <button
              onClick={() => cancelReservation.mutate(confirmedReservation!.id)}
              disabled={cancelReservation.isPending}
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-dark-200 text-dark-400 hover:text-danger hover:border-danger transition-colors cursor-pointer shrink-0"
            >
              <FiX size={18} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => reserve.mutate(session.id)}
            disabled={cannotReserve}
            className="btn-sport w-full text-sm"
          >
            {buttonLabel}
          </button>
        )}

        {reserve.isError && (
          <p className="absolute left-0 right-0 -bottom-5 text-xs text-danger text-center">
            {reserve.error?.message?.includes("409")
              ? "Déjà réservée ou conflit horaire"
              : "Erreur lors de la réservation"}
          </p>
        )}
      </div>
    </article>
  );
}
