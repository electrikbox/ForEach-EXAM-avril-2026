import { useParticipants } from "../composables/useSeances";
import type { Session } from "../types";

/**
 * Modal affichant la liste des participants d'une séance.
 * Récupère les participants via le composable useParticipants.
 * @param session - La séance dont on veut voir les participants
 * @param onClose - Callback appelé à la fermeture du modal
 * @returns Le modal avec la liste des participants
 */
export default function ParticipantsModal({ session, onClose }: Readonly<{ session: Session; onClose: () => void }>) {
  const { data: participants, isLoading } = useParticipants(session.id);

  return (
    <div className="modal-backdrop fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="modal-content bg-white rounded-xl border border-dark-100 p-6 w-full max-w-md shadow-xl">
        <h2 className="text-lg font-heading font-bold text-dark-800 mb-1">{session.title}</h2>
        <p className="text-sm text-dark-400 mb-4">
          {session.currentParticipants}/{session.maxParticipants} participants
        </p>

        {isLoading && <p className="text-sm text-dark-400">Chargement...</p>}

        <div className="space-y-2">
          {participants?.map((p) => (
            <div key={p.id} className="flex items-center gap-3 py-2 border-b border-dark-50">
              <div className="w-8 h-8 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center text-xs font-semibold">
                {p.firstName[0]}{p.lastName[0]}
              </div>
              <div>
                <p className="text-sm font-medium text-dark-700">{p.firstName} {p.lastName}</p>
                <p className="text-xs text-dark-400">{p.email}</p>
              </div>
            </div>
          ))}
        </div>

        {participants?.length === 0 && (
          <p className="text-sm text-dark-400 text-center py-4">Aucun participant</p>
        )}

        <button onClick={onClose} className="mt-4 w-full px-4 py-2 rounded-lg border border-dark-200 text-sm text-dark-500 hover:bg-dark-50 cursor-pointer">
          Fermer
        </button>
      </div>
    </div>
  );
}
