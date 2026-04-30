import { formatDate } from "../utils/date";
import { getSessionImage } from "../utils/sessionImage";
import type { Session } from "../types";

interface SessionDetailModalProps {
  session: Session;
  onClose: () => void;
}

/**
 * Modal affichant les détails complets d'une séance.
 * @param session - La séance à afficher
 * @param onClose - Callback appelé à la fermeture
 * @returns Le modal de détail
 */
export default function SessionDetailModal({ session, onClose }: Readonly<SessionDetailModalProps>) {
  const isFull = session.currentParticipants >= session.maxParticipants;

  return (
    <div className="modal-backdrop fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="modal-content bg-white rounded-xl border border-dark-100 w-full max-w-md shadow-xl overflow-hidden">
        <img
          src={getSessionImage(session.title)}
          alt={session.title}
          className="w-full h-48 object-cover"
        />

        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-lg font-heading font-bold text-dark-800">{session.title}</h2>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              isFull
                ? "bg-red-50 text-red-600 border border-red-200"
                : "bg-green-50 text-green-600 border border-green-200"
            }`}>
              {session.currentParticipants}/{session.maxParticipants}
            </span>
          </div>

          {session.description && (
            <p className="text-sm text-dark-500 mb-4">{session.description}</p>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-400">Coach</span>
              <span className="text-dark-700 font-medium">
                {session.coach.appUser.firstName} {session.coach.appUser.lastName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Date</span>
              <span className="text-dark-700">{formatDate(session.dateTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Durée</span>
              <span className="text-dark-700">{session.duration} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Places</span>
              <span className="text-dark-700">
                {session.maxParticipants - session.currentParticipants} disponible(s)
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-6 w-full px-4 py-2 rounded-lg border border-dark-200 text-sm text-dark-500 hover:bg-dark-50 cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
