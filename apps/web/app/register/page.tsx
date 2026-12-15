"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TRADES } from "../../config/trades";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [trade, setTrade] = useState(TRADES[0].slug);
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          role: "PROFESSIONAL",
          companyName: companyName.trim(),
          trade,
          city: city.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Erreur lors de l’inscription.");
        return;
      }
      if (data.access_token) {
        localStorage.setItem("evaltravaux_token", data.access_token);
        if (data.professionalId) {
          localStorage.setItem("evaltravaux_professionalId", data.professionalId);
          router.push(`/pro/dashboard/${data.professionalId}`);
          return;
        }
      }
      router.push("/login");
    } catch {
      setError("La connexion au serveur a échoué. Réessayez dans un instant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <SiteHeader audience="artisan" ctaHref="#compte" />
      <main className="auth-main">
        <form id="compte" className="quote-form" onSubmit={handleSubmit}>
          <div className="quote-form-head">
            <h1>Compte artisan</h1>
            <p>Vous recevez les demandes de votre métier, dans votre ville.</p>
          </div>
          <label>
            Société
            <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="SARL Dupont" />
          </label>
          <div className="quote-grid">
            <label>
              Métier
              <select value={trade} onChange={(e) => setTrade(e.target.value)}>
                {TRADES.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ville
              <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lyon" />
            </label>
          </div>
          <label>
            E-mail
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr" />
          </label>
          <label>
            Mot de passe
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="quote-error">{error}</p>}
          <button className="home-btn" type="submit" disabled={loading}>
            {loading ? "Création…" : "Créer mon espace"}
          </button>
        </form>
        <p className="auth-note">
          Déjà inscrit ? <Link href="/login">Se connecter</Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
