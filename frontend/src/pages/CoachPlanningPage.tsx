import { useState } from "react";
import { useMySeances, useDeleteSeance } from "../composables/useSeances";
import { formatDate } from "../utils/date";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import CreateSessionForm from "../components/CreateSessionForm";
import ParticipantsModal from "../components/ParticipantsModal";
import ConfirmDialog from "../components/ConfirmDialog";
import type { Session } from "../types";

export default function CoachPlanningPage() {
  const { data: sessions, isLoading } = useMySeances();
  const deleteSeance = useDeleteSeance();
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Session | null>(null);
  const [viewParticipants, setViewParticipants] = useState<Session | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null);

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
                onClick={() => setEditTarget(s)}
                className="p-1.5 rounded-sm border border-dark-200 text-dark-400 hover:border-brand-500 hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
              >
                <FiEdit2 size={14} />
              </button>
              <button
                onClick={() => setDeleteTarget(s)}
                className="p-1.5 rounded-sm border border-dark-200 text-dark-400 hover:border-danger hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {sessions?.length === 0 && (
        <p className="text-center text-dark-400 py-12">Aucune séance créée</p>
      )}

      {showCreate && <CreateSessionForm onClose={() => setShowCreate(false)} />}
      {editTarget && <CreateSessionForm session={editTarget} onClose={() => setEditTarget(null)} />}
      {viewParticipants && <ParticipantsModal session={viewParticipants} onClose={() => setViewParticipants(null)} />}

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={() => {
          if (deleteTarget) deleteSeance.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
        }}
        onCancel={() => setDeleteTarget(null)}
        title="Supprimer la séance"
        description={`Êtes-vous sûr de vouloir supprimer « ${deleteTarget?.title} » ?`}
        isPending={deleteSeance.isPending}
      />
    </div>
  );
}
