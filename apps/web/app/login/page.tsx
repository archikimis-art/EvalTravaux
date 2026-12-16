"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Email ou mot de passe incorrect.");
        return;
      }
      if (data.access_token) {
        localStorage.setItem("evaltravaux_token", data.access_token);
        if (data.user?.role) {
          localStorage.setItem("evaltravaux_role", data.user.role);
        }
        if (data.user?.role === "ADMIN") {
          router.push("/admin");
        } else if (data.professionalId) {
          localStorage.setItem("evaltravaux_professionalId", data.professionalId);
          router.push(`/pro/dashboard/${data.professionalId}`);
        } else {
          router.push("/");
        }
      }
    } catch {
      setError("La connexion au serveur a échoué. Réessayez dans un instant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <SiteHeader audience="artisan" />
      <main className="auth-main">
        <form className="quote-form" onSubmit={handleSubmit}>
          <div className="quote-form-head">
            <h1>Connexion</h1>
            <p>Espace artisan ou administration. Les particuliers envoient une demande sans compte.</p>
          </div>
          <label>
            E-mail
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr" />
          </label>
          <label>
            Mot de passe
            <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="quote-error">{error}</p>}
          <button className="home-btn" type="submit" disabled={loading}>
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>
        <p className="auth-note">
          Pas encore d&apos;espace artisan ? <Link href="/pro/inscription">Créer un compte</Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
