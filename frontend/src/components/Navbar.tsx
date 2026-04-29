import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";
import { FiCalendar, FiList, FiUsers, FiLogOut } from "react-icons/fi";
import Logo from "./Logo";

/**
 * Barre de navigation principale avec bottom bar mobile.
 * Desktop : navbar horizontale classique en haut.
 * Mobile : barre fixe en bas avec icônes.
 * @returns La navbar desktop et la bottom bar mobile
 */
export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-brand-600 underline underline-offset-4 decoration-brand-500"
        : "text-dark-500 hover:text-dark-700"
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center gap-0.5 text-[11px] transition-colors ${
      isActive ? "text-brand-600" : "text-dark-400"
    }`;

  return (
    <>
      {/* Desktop navbar */}
      <nav className="hidden sm:block sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-dark-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo fontSize={22} />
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

      {/* Mobile top bar (logo only) */}
      <nav className="sm:hidden sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-dark-100">
        <div className="px-4 h-12 flex items-center justify-between">
          <Logo fontSize={18} />
          {user?.role === "ADMIN" && (
            <span className="bg-purple-100 text-purple-700 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded">
              Admin
            </span>
          )}
        </div>
      </nav>

      {/* Mobile bottom bar */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-dark-100 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around h-14">
          {user?.role === "CLIENT" && (
            <>
              <NavLink to="/sessions" className={mobileLinkClass}>
                <FiCalendar size={20} />
                <span>Séances</span>
              </NavLink>
              <NavLink to="/my-reservations" className={mobileLinkClass}>
                <FiList size={20} />
                <span>Réservations</span>
              </NavLink>
            </>
          )}
          {user?.role === "COACH" && (
            <NavLink to="/coach/planning" className={mobileLinkClass}>
              <FiCalendar size={20} />
              <span>Planning</span>
            </NavLink>
          )}
          {user?.role === "ADMIN" && (
            <>
              <NavLink to="/admin/users" className={mobileLinkClass}>
                <FiUsers size={20} />
                <span>Utilisateurs</span>
              </NavLink>
              <NavLink to="/admin/sessions" className={mobileLinkClass}>
                <FiCalendar size={20} />
                <span>Séances</span>
              </NavLink>
            </>
          )}
          <button onClick={handleLogout} className="flex flex-col items-center gap-0.5 text-[11px] text-dark-400 cursor-pointer">
            <FiLogOut size={20} />
            <span>Quitter</span>
          </button>
        </div>
      </nav>
    </>
  );
}
