import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

/**
 * Barre de navigation principale.
 * Affiche les liens selon le rôle de l'utilisateur connecté.
 * Le lien actif est souligné en orange via la classe NavLink.
 */
export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-brand-600 underline underline-offset-4 decoration-brand-500"
        : "text-dark-500 hover:text-dark-700"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-dark-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center text-white font-heading font-bold text-sm">
            S
          </div>
          <span className="font-heading font-semibold text-dark-800">
            Sportify Pro
          </span>
          {user?.role === "ADMIN" && (
            <span className="bg-purple-100 text-purple-700 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded">
              Admin
            </span>
          )}
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4">
            {user?.role === "CLIENT" && (
              <>
                <NavLink to="/sessions" className={linkClass}>Séances</NavLink>
                <NavLink to="/my-reservations" className={linkClass}>Mes réservations</NavLink>
              </>
            )}
            {user?.role === "COACH" && (
              <NavLink to="/coach/planning" className={linkClass}>Mon planning</NavLink>
            )}
            {user?.role === "ADMIN" && (
              <>
                <NavLink to="/admin/users" className={linkClass}>Utilisateurs</NavLink>
                <NavLink to="/admin/sessions" className={linkClass}>Séances</NavLink>
              </>
            )}
          </div>

          {user && (
            <div className="w-8 h-8 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center text-xs font-semibold">
              {user.firstName[0]}{user.lastName[0]}
            </div>
          )}
          <button
            onClick={handleLogout}
            className="text-sm text-dark-400 hover:text-danger transition-colors cursor-pointer"
          >
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
}
