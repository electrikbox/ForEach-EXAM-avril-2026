import { useState } from "react";
import { Link } from "react-router-dom";
import { useLogin } from "../composables/useLogin";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <>
      <h1 className="text-2xl font-heading font-bold text-dark-800 text-center">
        Connexion
      </h1>
      <p className="text-sm text-dark-400 mt-1 text-center mb-6">
        Accédez à votre espace Sportify Pro
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-dark-100 p-6 space-y-4 shadow-md"
      >
        {login.isError && (
          <div className="text-sm text-danger bg-red-50 border border-red-200 rounded-lg px-4 py-2">
            {login.error?.message?.includes("401")
              ? "Identifiants invalides"
              : "Erreur de connexion"}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-dark-600 mb-1">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-dark-600 mb-1">
            Mot de passe
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={login.isPending}
          className="btn-sport w-full"
        >
          {login.isPending ? "Connexion..." : "Se connecter"}
        </button>

        <p className="text-sm text-center text-dark-400">
          Pas de compte ?{" "}
          <Link to="/register" className="text-brand-600 hover:underline">
            Créer un compte
          </Link>
        </p>
      </form>

      <div className="mt-6 bg-white rounded-xl border border-dark-100 p-4">
        <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
          Comptes de test
        </p>
        <div className="space-y-1 text-xs text-dark-500">
          <p><span className="font-medium">Admin :</span> admin@sportify.fr</p>
          <p><span className="font-medium">Coach :</span> marie.dupont@sportify.fr</p>
          <p><span className="font-medium">Client :</span> sophie.martin@mail.fr</p>
          <p className="text-dark-300 mt-1">Mot de passe : password123</p>
        </div>
      </div>
    </>
  );
}
