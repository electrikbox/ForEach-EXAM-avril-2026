import { useState, useMemo } from "react";
import { useAllSeances, useDeleteSeance } from "../composables/useSeances";
import { formatDate } from "../utils/date";
import { FiTrash2 } from "react-icons/fi";
import ConfirmDialog from "../components/ConfirmDialog";

const PAGE_SIZE = 15;

/**
 * Page admin de supervision des séances avec recherche et pagination.
 * Tableau sur desktop, cartes empilées sur mobile.
 * @returns La page avec la liste paginée des séances
 */
export default function AdminSessionsPage() {
  const { data: sessions = [], isLoading } = useAllSeances();
  const deleteSeance = useDeleteSeance();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null);

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteSeance.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  };

  const filtered = useMemo(() =>
    sessions.filter((s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.coach.appUser.lastName.toLowerCase().includes(search.toLowerCase()) ||
      s.coach.appUser.firstName.toLowerCase().includes(search.toLowerCase())
    ),
  [sessions, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /**
   * Met à jour la recherche et réinitialise la pagination.
   * @param value - Le texte de recherche
   */
  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-heading font-bold text-dark-800">Supervision des séances</h1>
        <span className="text-sm text-dark-400">{filtered.length} séance{filtered.length > 1 ? "s" : ""}</span>
      </div>

      <input
        type="text"
        placeholder="Rechercher par titre ou coach..."
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none mb-4"
      />

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Desktop : tableau */}
      <div className="hidden sm:block bg-white rounded-xl border border-dark-100 overflow-hidden">
        <table className="w-full text-sm table-fixed">
          <thead>
            <tr className="border-b border-dark-100 bg-dark-50/50">
              <th className="text-left px-4 py-3 font-medium text-dark-500 w-[25%]">Titre</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500 w-[20%]">Coach</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500 w-[25%]">Date</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500 w-[10%]">Durée</th>
              <th className="text-left px-4 py-3 font-medium text-dark-500 w-[10%]">Inscrits</th>
              <th className="px-4 py-3 w-[10%]"></th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((s) => (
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

      {/* Mobile : cartes */}
      <div className="sm:hidden space-y-3">
        {paginated.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-dark-100 p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-heading font-semibold text-dark-800">{s.title}</h3>
                <p className="text-sm text-dark-400">
                  {s.coach.appUser.firstName} {s.coach.appUser.lastName} · {s.duration} min
                </p>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${
                s.currentParticipants >= s.maxParticipants
                  ? "bg-red-50 text-red-600 border border-red-200"
                  : "bg-green-50 text-green-600 border border-green-200"
              }`}>
                {s.currentParticipants}/{s.maxParticipants}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-dark-400">{formatDate(s.dateTime)}</p>
              <button
                onClick={() => setDeleteTarget({ id: s.id, title: s.title })}
                className="p-1.5 rounded-sm border border-dark-200 text-dark-400 hover:border-danger hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && !isLoading && (
        <p className="text-center text-dark-400 py-8">Aucune séance trouvée</p>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg border border-dark-200 text-sm text-dark-500 hover:bg-dark-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Précédent
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium cursor-pointer ${
                p === page
                  ? "bg-brand-500 text-white"
                  : "border border-dark-200 text-dark-500 hover:bg-dark-50"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg border border-dark-200 text-sm text-dark-500 hover:bg-dark-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Suivant
          </button>
        </div>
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
