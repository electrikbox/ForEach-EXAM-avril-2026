import { useState } from "react";
import { useSeances, useDeleteSeance } from "../composables/useSeances";
import { formatDate } from "../utils/date";
import { FiTrash2 } from "react-icons/fi";
import ConfirmDialog from "../components/ConfirmDialog";

export default function AdminSessionsPage() {
  const { data: sessions, isLoading } = useSeances();
  const deleteSeance = useDeleteSeance();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null);

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteSeance.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  };

  const filtered = sessions?.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.coach.appUser.lastName.toLowerCase().includes(search.toLowerCase()) ||
    s.coach.appUser.firstName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-dark-800">Supervision des séances</h1>
        <span className="text-sm text-dark-400">{sessions?.length ?? 0} séances</span>
      </div>

      <input
        type="text"
        placeholder="Rechercher par titre ou coach..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none mb-4"
      />

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="bg-white rounded-xl border border-dark-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-100 bg-dark-50/50">
              <th className="text-left px-4 py-3 font-medium text-dark-500">Titre</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500">Coach</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500">Date</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500">Durée</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500">Inscrits</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered?.map((s) => (
              <tr key={s.id} className="border-b border-dark-50 hover:bg-dark-50/30">
                <td className="px-4 py-3 font-medium text-dark-800">{s.title}</td>
                <td className="px-4 py-3 text-dark-500">
                  {s.coach.appUser.firstName} {s.coach.appUser.lastName}
                </td>
                <td className="px-4 py-3 text-dark-500">{formatDate(s.dateTime)}</td>
                <td className="px-4 py-3 text-dark-500">{s.duration} min</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    s.currentParticipants >= s.maxParticipants
                      ? "bg-red-50 text-red-600 border border-red-200"
                      : "bg-green-50 text-green-600 border border-green-200"
                  }`}>
                    {s.currentParticipants}/{s.maxParticipants}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setDeleteTarget({ id: s.id, title: s.title })}
                    className="p-1.5 rounded-sm border border-dark-200 text-dark-400 hover:border-danger hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered?.length === 0 && (
        <p className="text-center text-dark-400 py-8">Aucune séance trouvée</p>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title="Supprimer la séance"
        description={`Êtes-vous sûr de vouloir supprimer « ${deleteTarget?.title} » ? Les réservations associées seront également supprimées.`}
        isPending={deleteSeance.isPending}
      />
    </div>
  );
}
