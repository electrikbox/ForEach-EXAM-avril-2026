import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

/**
 * Layout principal de l'application.
 * Contient la navbar sticky en haut et le contenu des pages via Outlet.
 * Utilise key sur le main pour relancer l'animation fadeSlideUp à chaque changement de route.
 */
export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#fafaf9]">
      <Navbar />
      <main key={location.pathname} className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-20 sm:pb-6 animate-enter">
        <Outlet />
      </main>
    </div>
  );
}
