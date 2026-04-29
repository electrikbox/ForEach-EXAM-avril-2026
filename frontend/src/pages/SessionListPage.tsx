import { useState, useMemo } from "react";
import { useSeances, useAllSeances } from "../composables/useSeances";
import { useMyReservations } from "../composables/useReservations";
import SessionCard from "../components/SessionCard";
import SessionDetailModal from "../components/SessionDetailModal";
import type { Session } from "../types";

/**
 * Page de liste des séances avec pagination, filtre par date et recherche.
 * Le filtre date et la recherche réinitialisent la page à 1.
 * @returns La page avec les contrôles de filtre, la grille et la pagination
 */
export default function SessionListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const { data: result, isLoading } = useSeances(page, search || undefined, dateFilter || undefined);
  const { data: allSessions } = useAllSeances();
  const { data: reservations } = useMyReservations();
  const [detail, setDetail] = useState<Session | null>(null);

  const sessions = result?.data ?? [];
  const totalPages = result?.totalPages ?? 1;

  const availableDates = useMemo(() => {
    if (!allSessions) return [];
    const dates = new Set<string>();
    for (const s of allSessions) {
      dates.add(s.dateTime.split("T")[0]);
    }
    return Array.from(dates).sort((a, b) => a.localeCompare(b));
  }, [allSessions]);

  /**
   * Formate une date ISO en label lisible (ex: "Lun 05/05").
   * @param iso - Date au format YYYY-MM-DD
   * @returns Le label formaté
   */
  const formatDateLabel = (iso: string) => {
    const d = new Date(iso + "T00:00:00");
    const days = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
    const day = days[d.getDay()];
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${day} ${dd}/${mm}`;
  };

  /**
   * Met à jour la recherche et réinitialise la pagination.
   * @param value - Le texte de recherche
   */
  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  /**
   * Met à jour le filtre date et réinitialise la pagination.
   * @param value - La date YYYY-MM-DD ou chaîne vide
   */
  const handleDateFilter = (value: string) => {
    setDateFilter(value);
    setPage(1);
  };

  return (
    <div>
      <div className="mb-4 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-heading font-bold text-dark-800">
            Séances disponibles
          </h1>
          {result && (
            <span className="text-sm text-dark-400 hidden sm:block">
              Page {result.page}/{result.totalPages} · {result.total} séance{result.total > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <select
            value={dateFilter}
            onChange={(e) => handleDateFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-dark-200 text-sm text-dark-600 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none cursor-pointer"
          >
            <option value="">Date : toutes</option>
            {availableDates.map((d) => (
              <option key={d} value={d}>{formatDateLabel(d)}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Recherche..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="flex-1 sm:w-48 px-3 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none"
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            reservations={reservations}
            onDetail={setDetail}
          />
        ))}
      </div>

      {!isLoading && sessions.length === 0 && (
        <p className="text-center text-dark-400 py-12">Aucune séance trouvée</p>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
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

      {detail && <SessionDetailModal session={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}
