"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TRADES } from "../../../config/trades";
import { FREE_UNTIL_LISTED_ARTISANS } from "../../../lib/monetization";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const EMPLOYEE_OPTIONS = [
  "Sans salarié",
  "1 à 2",
  "3 à 5",
  "6 à 10",
  "Plus de 10",
];

export default function ProInscriptionPage() {
  const router = useRouter();
  const [activity, setActivity] = useState("plombier");
  const [postalCode, setPostalCode] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [employees, setEmployees] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cgu, setCgu] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("activite");
    if (asked && TRADES.some((trade) => trade.slug === asked)) {
      setActivity(asked);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!cgu) {
      setError("Vous devez accepter les Conditions Générales d'Utilisation.");
      return;
    }
    if (!companyName.trim() || !firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
      setError("Tous les champs obligatoires doivent être renseignés.");
      return;
    }
    const city = postalCode.trim() ? postalCode.trim() : "À préciser";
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
          trade: activity,
          city,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Erreur lors de l'inscription.");
        return;
      }
      if (data.access_token) {
        if (typeof window !== "undefined") {
          localStorage.setItem("evaltravaux_token", data.access_token);
          if (data.professionalId) {
            localStorage.setItem("evaltravaux_professionalId", data.professionalId);
          }
        }
        if (data.professionalId) {
          router.push(`/pro/dashboard/${data.professionalId}`);
        } else {
          router.push("/");
        }
      }
    } catch {
      setError("Erreur de connexion. Vérifiez que le service est disponible.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <SiteHeader audience="artisan" ctaHref="#compte" />
      <div className="pro-layout">
          <form id="compte" className="quote-form" onSubmit={handleSubmit}>
            <div className="quote-form-head">
              <h1>Créer l&apos;espace de votre entreprise</h1>
              <p>Artisans, entreprises et architectes : les champs marqués d&apos;une étoile sont obligatoires.</p>
            </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Votre activité principale *</label>
                <select
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                  required
                >
                  {TRADES.map((trade) => (
                    <option key={trade.slug} value={trade.slug}>
                      {trade.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Ville ou code postal *</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                  placeholder="Ex : Paris ou 75001"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Nom de votre société *</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                  placeholder="Ex : SARL Dupont Rénovation"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Nombre de salariés</label>
                <select
                  value={employees}
                  onChange={(e) => setEmployees(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                >
                  <option value="">Sélectionnez</option>
                  {EMPLOYEE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">Votre prénom *</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                    placeholder="Prénom"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">Votre nom *</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                    placeholder="Nom"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Votre numéro de téléphone</label>
                <div className="flex rounded-xl border-2 border-slate-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-orange-400/30 focus-within:border-orange-400">
                  <span className="flex items-center px-4 bg-slate-50 text-slate-600 text-sm font-medium">+33</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="flex-1 px-4 py-3 text-slate-800 outline-none"
                    placeholder="6 12 34 56 78"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Votre e-mail *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                  placeholder="contact@votresociete.fr"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Mot de passe *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cgu}
                    onChange={(e) => setCgu(e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-orange-500 focus:ring-orange-400"
                  />
                  <span className="text-sm text-slate-700">
                    J&apos;ai lu et j&apos;accepte les{" "}
                    <Link href="/cgu" className="text-orange-600 font-medium hover:underline">
                      Conditions Générales d&apos;Utilisation
                    </Link>{" "}
                    et les{" "}
                    <Link href="/cgv" className="text-orange-600 font-medium hover:underline">
                      Conditions Générales de Vente
                    </Link>
                  </span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-orange-500 focus:ring-orange-400"
                  />
                  <span className="text-sm text-slate-700">
                    Je profite des conseils et bons plans d&apos;EvalTravaux
                  </span>
                </label>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button className="home-btn" type="submit" disabled={loading}>
                {loading ? "Inscription…" : "Créer mon espace"}
              </button>
            </form>
        <aside className="quote-card">
          <h2>Pour votre entreprise</h2>
          <div className="pro-points">
            <div>
              <strong>Les demandes de votre métier</strong>
              <p>Vous ne voyez que l&apos;activité choisie : plomberie, toiture, façade, chauffage ou une autre. L&apos;inscription est immédiate. Recevoir ces demandes de devis est gratuit tant que moins de {FREE_UNTIL_LISTED_ARTISANS} artisans et professionnels sont publiés.</p>
            </div>
            <div>
              <strong>Vous choisissez le chantier</strong>
              <p>La ville, le type de travaux et la description sont lisibles avant votre réponse. Vous chiffrez, ou vous passez.</p>
            </div>
            <div>
              <strong>Le prix vient de vous</strong>
              <p>L&apos;estimation montrée au particulier est une fourchette. Le seul prix engagé est celui de votre devis.</p>
            </div>
            <div>
              <strong>Votre page publique</strong>
              <p>Un chantier réalisé ou le site de l&apos;entreprise, et le SIRET pour le badge RGE, servent à la vitrine. Ils ne bloquent ni l&apos;inscription ni la réponse.</p>
            </div>
          </div>
          <p className="auth-note">
            Déjà inscrit ? <Link href="/login">Se connecter</Link>
          </p>
        </aside>
      </div>
      <SiteFooter />
    </div>
  );
}
