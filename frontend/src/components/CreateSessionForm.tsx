import { useState } from "react";
import { useCreateSeance, useUpdateSeance } from "../composables/useSeances";
import type { Session } from "../types";

interface SessionFormProps {
  onClose: () => void;
  session?: Session;
}

/**
 * Modal de création ou d'édition d'une séance (coach).
 * Si une session est passée en prop, pré-remplit les champs pour l'édition.
 * @param onClose - Callback appelé à la fermeture du modal
 * @param session - Séance à éditer (optionnel, mode création si absent)
 * @returns Le modal de formulaire
 */
export default function CreateSessionForm({ onClose, session }: Readonly<SessionFormProps>) {
  const create = useCreateSeance();
  const update = useUpdateSeance();
  const isEdit = !!session;

  const toLocalDatetime = (iso: string) => {
    const d = new Date(iso);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const minDateTime = now.toISOString().slice(0, 16);

  const [title, setTitle] = useState(session?.title ?? "");
  const [description, setDescription] = useState(session?.description ?? "");
  const [dateTime, setDateTime] = useState(session ? toLocalDatetime(session.dateTime) : "");
  const [duration, setDuration] = useState(session?.duration ?? 60);
  const [maxParticipants, setMaxParticipants] = useState(session?.maxParticipants ?? 10);

  const mutation = isEdit ? update : create;

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = { title, description: description || undefined, dateTime: new Date(dateTime).toISOString(), duration, maxParticipants };

    if (isEdit) {
      update.mutate({ id: session.id, data }, { onSuccess: onClose });
    } else {
      create.mutate(data, { onSuccess: onClose });
    }
  };

  const inputClass = "w-full px-3 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none";

  return (
    <div className="modal-backdrop fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="modal-content bg-white rounded-xl border border-dark-100 p-6 w-full max-w-md shadow-xl">
        <h2 className="text-lg font-heading font-bold text-dark-800 mb-4">
          {isEdit ? "Modifier la séance" : "Nouvelle séance"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-dark-600 mb-1">Titre</label>
            <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              className={inputClass} required />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-dark-600 mb-1">Description</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)}
              className={inputClass} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dateTime" className="block text-sm font-medium text-dark-600 mb-1">Date et heure</label>
              <input id="dateTime" type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)}
                className={inputClass} min={minDateTime} required />
            </div>
            <div>
              <label htmlFor="duration" className="block text-sm font-medium text-dark-600 mb-1">Durée (min)</label>
              <input id="duration" type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))}
                className={inputClass} min={15} required />
            </div>
          </div>
          <div>
            <label htmlFor="maxParticipants" className="block text-sm font-medium text-dark-600 mb-1">Participants max</label>
            <input id="maxParticipants" type="number" value={maxParticipants} onChange={(e) => setMaxParticipants(Number(e.target.value))}
              className={inputClass} min={1} required />
          </div>

          {mutation.isError && (
            <p className="text-xs text-danger">
              {isEdit ? "Erreur lors de la modification" : "Erreur lors de la création"}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-dark-200 text-sm text-dark-500 hover:bg-dark-50 cursor-pointer">
              Annuler
            </button>
            <button type="submit" disabled={mutation.isPending} className="btn-sport flex-1 text-sm">
              {mutation.isPending ? (isEdit ? "Modification..." : "Création...") : (isEdit ? "Modifier" : "Créer")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
