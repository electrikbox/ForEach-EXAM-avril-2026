import { useState } from "react";
import { useMySeances, useDeleteSeance } from "../composables/useSeances";
import { formatDate } from "../utils/date";
import CreateSessionForm from "../components/CreateSessionForm";
import ParticipantsModal from "../components/ParticipantsModal";
import type { Session } from "../types";

export default function CoachPlanningPage() {
  const { data: sessions, isLoading } = useMySeances();
  const deleteSeance = useDeleteSeance();
  const [showCreate, setShowCreate] = useState(false);
  const [viewParticipants, setViewParticipants] = useState<Session | null>(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-dark-800">Mon planning</h1>
        <button onClick={() => setShowCreate(true)} className="btn-sport text-sm">
          + Nouvelle séance
        </button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="space-y-3">
        {sessions?.map((s) => (
          <div key={s.id} className="card-lift p-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading font-semibold text-dark-800">{s.title}</h3>
              <p className="text-sm text-dark-400">{formatDate(s.dateTime)} · {s.duration} min</p>
              <p className="text-sm text-dark-400">
                {s.currentParticipants}/{s.maxParticipants} inscrits
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewParticipants(s)}
                className="text-sm text-brand-600 hover:underline cursor-pointer"
              >
                Participants
              </button>
              <button
                onClick={() => deleteSeance.mutate(s.id)}
                className="text-sm text-dark-400 hover:text-danger transition-colors cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      {sessions?.length === 0 && (
        <p className="text-center text-dark-400 py-12">Aucune séance créée</p>
      )}

      {showCreate && <CreateSessionForm onClose={() => setShowCreate(false)} />}
      {viewParticipants && <ParticipantsModal session={viewParticipants} onClose={() => setViewParticipants(null)} />}
    </div>
  );
}
