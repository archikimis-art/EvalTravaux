"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const TOKEN_KEY = "evaltravaux_token";
const ROLE_KEY = "evaltravaux_role";

type Summary = { leads: number; professionals: number; purchases: number };

type LeadRow = {
  id: string;
  title: string;
  trade: string;
  city: string;
  postalCode?: string | null;
  contactFirstName?: string | null;
  contactLastName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  status: string;
  createdAt: string;
  professionalsNotified: number;
  purchases: number;
};

type ProRow = {
  id: string;
  companyName: string;
  trade: string;
  city: string;
  email: string;
  documentsValid: boolean;
  creditBalance: number;
  leadsAssigned: number;
  leadsPurchased: number;
  createdAt: string;
};

function authHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function AdminClient() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [professionals, setProfessionals] = useState<ProRow[]>([]);

  const loadData = useCallback(async () => {
    const headers = authHeaders();
    const [summaryRes, leadsRes, prosRes] = await Promise.all([
      fetch(`${API_URL}/api/admin/summary`, { headers }),
      fetch(`${API_URL}/api/admin/leads?limit=100`, { headers }),
      fetch(`${API_URL}/api/admin/professionals?limit=200`, { headers }),
    ]);
    if (summaryRes.status === 401 || summaryRes.status === 403) {
      setAuthed(false);
      return;
    }
    if (!summaryRes.ok || !leadsRes.ok || !prosRes.ok) {
      setError("Impossible de charger les données admin.");
      return;
    }
    setSummary(await summaryRes.json());
    setLeads(await leadsRes.json());
    setProfessionals(await prosRes.json());
    setAuthed(true);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const role = localStorage.getItem(ROLE_KEY);
    if (token && role === "ADMIN") {
      void loadData().finally(() => setReady(true));
    } else {
      setReady(true);
    }
  }, [loadData]);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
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
        setError(data.message || "Identifiants incorrects.");
        return;
      }
      if (data.user?.role !== "ADMIN" || !data.access_token) {
        setError("Ce compte n'a pas les droits administrateur.");
        return;
      }
      localStorage.setItem(TOKEN_KEY, data.access_token);
      localStorage.setItem(ROLE_KEY, "ADMIN");
      await loadData();
    } catch {
      setError("Connexion au serveur impossible.");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    setAuthed(false);
    setSummary(null);
    setLeads([]);
    setProfessionals([]);
  };

  if (!ready) {
    return (
      <div className="home">
        <SiteHeader />
        <main className="dash">
          <p>Chargement…</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="home">
        <SiteHeader />
        <main className="auth-main">
          <form className="quote-form" onSubmit={login}>
            <div className="quote-form-head">
              <h1>Administration</h1>
              <p>Demandes de devis et artisans inscrits. Accès réservé.</p>
            </div>
            <label>
              E-mail admin
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              Mot de passe
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {error && <p className="quote-error">{error}</p>}
            <button className="home-btn" type="submit" disabled={loading}>
              {loading ? "Connexion…" : "Se connecter"}
            </button>
          </form>
          <p className="auth-note">
            Compte créé via les variables <code>ADMIN_EMAIL</code> / <code>ADMIN_PASSWORD</code> au seed de l&apos;API.
          </p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="home">
      <SiteHeader />
      <main className="dash">
        <div className="dash-head">
          <div>
            <h1>Administration</h1>
            <p>Supervision du démarrage : demandes et inscriptions pro.</p>
          </div>
          <button className="quote-secondary" type="button" onClick={logout}>
            Déconnexion
          </button>
        </div>

        <div className="dash-stats">
          <article className="dash-stat">
            <span>Demandes</span>
            <strong>{summary?.leads ?? 0}</strong>
          </article>
          <article className="dash-stat">
            <span>Artisans inscrits</span>
            <strong>{summary?.professionals ?? 0}</strong>
          </article>
          <article className="dash-stat">
            <span>Ouvertures payantes</span>
            <strong>{summary?.purchases ?? 0}</strong>
          </article>
          <article className="dash-stat">
            <span>Alerte e-mail</span>
            <strong style={{ fontSize: "1rem" }}>ADMIN_NOTIFY_EMAIL</strong>
          </article>
        </div>

        <div className="dash-grid" style={{ marginTop: 24 }}>
          <article className="quote-card">
            <h2>Dernières demandes de devis</h2>
            {leads.length === 0 && <p>Aucune demande pour l&apos;instant.</p>}
            {leads.map((lead) => (
              <div className="lead-row" key={lead.id}>
                <strong>{lead.title}</strong>
                <p>
                  {lead.trade} · {[lead.city, lead.postalCode].filter(Boolean).join(" ")} · {lead.status}
                </p>
                <p>
                  {[lead.contactFirstName, lead.contactLastName].filter(Boolean).join(" ") || "Sans nom"}
                  {lead.contactEmail ? ` · ${lead.contactEmail}` : ""}
                  {lead.contactPhone ? ` · ${lead.contactPhone}` : ""}
                </p>
                <p>
                  {lead.budgetMin != null || lead.budgetMax != null
                    ? `Budget ${(lead.budgetMin ?? 0).toLocaleString("fr-FR")} – ${(lead.budgetMax ?? 0).toLocaleString("fr-FR")} €`
                    : "Budget non renseigné"}
                  {" · "}
                  {lead.professionalsNotified} pro(s) notifié(s)
                  {" · "}
                  {new Date(lead.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
            ))}
          </article>

          <article className="quote-card">
            <h2>Artisans inscrits</h2>
            {professionals.length === 0 && <p>Aucun compte professionnel.</p>}
            {professionals.map((pro) => (
              <div className="lead-row" key={pro.id}>
                <strong>{pro.companyName}</strong>
                <p>
                  {pro.trade} · {pro.city}
                </p>
                <p>{pro.email}</p>
                <p>
                  Crédits {pro.creditBalance} · Demandes {pro.leadsAssigned} · Ouvertes {pro.leadsPurchased}
                  {pro.documentsValid ? " · Docs OK" : " · Docs à vérifier"}
                  {" · "}
                  {new Date(pro.createdAt).toLocaleDateString("fr-FR")}
                </p>
                <p>
                  <Link href={`/artisans/${pro.id}`}>Vitrine publique</Link>
                </p>
              </div>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
