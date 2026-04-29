import { useState } from "react";
import { useSeances } from "../composables/useSeances";
import { useMyReservations } from "../composables/useReservations";
import SessionCard from "../components/SessionCard";
import SessionDetailModal from "../components/SessionDetailModal";
import type { Session } from "../types";

export default function SessionListPage() {
  const { data: sessions, isLoading } = useSeances();
  const { data: reservations } = useMyReservations();
  const [detail, setDetail] = useState<Session | null>(null);

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-dark-800 mb-6">
        Séances disponibles
      </h1>

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sessions?.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            reservations={reservations}
            onDetail={setDetail}
          />
        ))}
      </div>

      {sessions?.length === 0 && (
        <p className="text-center text-dark-400 py-12">Aucune séance disponible</p>
      )}

      {detail && <SessionDetailModal session={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}
