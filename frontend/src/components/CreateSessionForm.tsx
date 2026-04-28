import { useState } from "react";
import { useCreateSeance } from "../composables/useSeances";

/**
 * Modal de création d'une nouvelle séance (coach).
 * Affiche un formulaire avec titre, description, date, durée et max participants.
 * @param onClose - Callback appelé à la fermeture du modal
 * @returns Le modal de création
 */
export default function CreateSessionForm({ onClose }: Readonly<{ onClose: () => void }>) {
  const create = useCreateSeance();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [maxParticipants, setMaxParticipants] = useState(10);

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    create.mutate(
      { title, description: description || undefined, dateTime: new Date(dateTime).toISOString(), duration, maxParticipants },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="modal-backdrop fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="modal-content bg-white rounded-xl border border-dark-100 p-6 w-full max-w-md shadow-xl">
        <h2 className="text-lg font-heading font-bold text-dark-800 mb-4">Nouvelle séance</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-dark-600 mb-1">Titre</label>
            <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none" required />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-dark-600 mb-1">Description</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dateTime" className="block text-sm font-medium text-dark-600 mb-1">Date et heure</label>
              <input id="dateTime" type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none" required />
            </div>
            <div>
              <label htmlFor="duration" className="block text-sm font-medium text-dark-600 mb-1">Durée (min)</label>
              <input id="duration" type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none" min={15} required />
            </div>
          </div>
          <div>
            <label htmlFor="maxParticipants" className="block text-sm font-medium text-dark-600 mb-1">Participants max</label>
            <input id="maxParticipants" type="number" value={maxParticipants} onChange={(e) => setMaxParticipants(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none" min={1} required />
          </div>

          {create.isError && (
            <p className="text-xs text-danger">Erreur lors de la création</p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-dark-200 text-sm text-dark-500 hover:bg-dark-50 cursor-pointer">
              Annuler
            </button>
            <button type="submit" disabled={create.isPending} className="btn-sport flex-1 text-sm">
              {create.isPending ? "Création..." : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
