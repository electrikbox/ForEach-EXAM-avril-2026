import { useState } from "react";
import { Link } from "react-router-dom";
import { useRegister } from "../composables/useRegister";

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const register = useRegister();

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    register.mutate({ email, password, firstName, lastName });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
      <div className="w-full max-w-md animate-enter">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-brand-500 rounded-xl flex items-center justify-center text-white font-heading font-bold text-xl mx-auto mb-3">
            S
          </div>
          <h1 className="text-2xl font-heading font-bold text-dark-800">
            Inscription
          </h1>
          <p className="text-sm text-dark-400 mt-1">
            Créez votre compte Sportify Pro
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-dark-100 p-6 space-y-4"
        >
          {register.isError && (
            <div className="text-sm text-danger bg-red-50 border border-red-200 rounded-lg px-4 py-2">
              {register.error?.message?.includes("409")
                ? "Cet email est déjà utilisé"
                : "Erreur lors de l'inscription"}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-dark-600 mb-1">
                Prénom
              </label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none"
                required
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-dark-600 mb-1">
                Nom
              </label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-dark-200 text-sm focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 outline-none"
                required
              />
            </div>
          </div>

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
              minLength={8}
              required
            />
            <p className="text-xs text-dark-300 mt-1">Minimum 8 caractères</p>
          </div>

          <button
            type="submit"
            disabled={register.isPending}
            className="btn-sport w-full"
          >
            {register.isPending ? "Inscription..." : "Créer mon compte"}
          </button>

          <p className="text-sm text-center text-dark-400">
            Déjà un compte ?{" "}
            <Link to="/login" className="text-brand-600 hover:underline">
              Se connecter
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
