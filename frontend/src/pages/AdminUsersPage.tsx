import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import { useUsers, useUpdateUser, useDeleteUser } from "../composables/useUsers";
import ConfirmDialog from "../components/ConfirmDialog";

export default function AdminUsersPage() {
  const { data: users, isLoading, isError } = useUsers();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

  const roleBadge = (role: string) => {
    const styles: Record<string, string> = {
      CLIENT: "bg-blue-50 text-blue-700 border-blue-200",
      COACH: "bg-brand-50 text-brand-700 border-brand-200",
      ADMIN: "bg-purple-50 text-purple-700 border-purple-200",
    };
    return `text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${styles[role] || ""}`;
  };

  const handleRoleChange = (userId: number, roleName: string) => {
    updateUser.mutate({ id: userId, data: { roleName } });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteUser.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  };

  const filtered = users?.filter(
    (u) =>
      u.firstName.toLowerCase().includes(search.toLowerCase()) ||
      u.lastName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <p className="text-center py-12 text-dark-400">Chargement...</p>;
  if (isError) return <p className="text-center py-12 text-danger">Erreur de chargement</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-heading font-bold text-dark-800">
            Utilisateurs
          </h1>
          <p className="text-sm text-dark-400">{users?.length} utilisateurs</p>
        </div>
        <input
          type="text"
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none w-64"
        />
      </div>

      <div className="bg-white rounded-xl border border-dark-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-dark-50">
              <th className="text-left px-4 py-3 font-mono uppercase tracking-wider text-xs text-dark-400">
                Nom
              </th>
              <th className="text-left px-4 py-3 font-mono uppercase tracking-wider text-xs text-dark-400">
                Email
              </th>
              <th className="text-left px-4 py-3 font-mono uppercase tracking-wider text-xs text-dark-400">
                Rôle
              </th>
              <th className="text-right px-4 py-3 font-mono uppercase tracking-wider text-xs text-dark-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered?.map((user) => (
              <tr
                key={user.id}
                className="border-b border-dark-50 hover:bg-brand-50/30"
              >
                <td className="px-4 py-3 text-sm text-dark-700">
                  {user.firstName} {user.lastName}
                </td>
                <td className="px-4 py-3 text-sm text-dark-500">
                  {user.email}
                </td>
                <td className="px-4 py-3">
                  <span className={roleBadge(user.role.name)}>
                    {user.role.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <select
                      value={user.role.name}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="text-xs border border-dark-200 rounded-sm px-2 py-1 outline-none focus:ring-2 focus:ring-brand-500/30"
                    >
                      <option value="CLIENT">Client</option>
                      <option value="COACH">Coach</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                    <button
                      onClick={() =>
                        setDeleteTarget({ id: user.id, name: `${user.firstName} ${user.lastName}` })
                      }
                      className="p-1.5 rounded-sm border border-dark-200 text-dark-400 hover:border-danger hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered?.length === 0 && (
          <p className="text-center py-12 text-dark-300">
            Aucun utilisateur trouvé
          </p>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title="Supprimer l'utilisateur"
        description={`Êtes-vous sûr de vouloir supprimer ${deleteTarget?.name} ? Cette action est irréversible.`}
        isPending={deleteUser.isPending}
      />
    </div>
  );
}
