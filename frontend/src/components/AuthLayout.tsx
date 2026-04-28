import { Outlet } from "react-router-dom";
import Logo from "./Logo";

/**
 * Layout de route pour les pages d'authentification (login, register).
 * Affiche le logo centré et rend le formulaire enfant via Outlet.
 * Le logo reste monté lors de la navigation entre login et register.
 * @returns Le layout auth avec l'Outlet
 */
export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo fontSize={32} />
          </div>
        </div>
        <div className="min-h-[600px]">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
