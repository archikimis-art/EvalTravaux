"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TRADES } from "../../config/trades";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

const LEAD_STATUS: Record<string, string> = {
  NEW: "Nouvelle",
  QUALIFIED: "Qualifiée",
  ASSIGNED: "Transmise",
  IN_PROGRESS: "En cours",
  COMPLETED: "Terminée",
  CLOSED: "Clôturée",
};

const PRO_STATUS: Record<string, string> = {
  PENDING: "En attente",
  APPROVED: "Validé",
  REJECTED: "Refusé",
};

function tradeName(slug: string): string {
  return TRADES.find((item) => item.slug === slug)?.label ?? slug;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const TOKEN_KEY = "evaltravaux_token";
const ROLE_KEY = "evaltravaux_role";

type Summary = { leads: number; professionals: number; purchases: number; pendingPros?: number };

type LeadRow = {
  id: string;
  trackingNumber?: string | null;
  title: string;
  trade: string;
  city: string;
  postalCode?: string | null;
  contactFirstName?: string | null;
  contactLastName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  estimateMin?: number | null;
  estimateMax?: number | null;
  status: string;
  createdAt: string;
  professionalsNotified: number;
};

type ProRow = {
  id: string;
  companyName: string;
  trade: string;
  city: string;
  email: string;
  siret?: string | null;
  phone?: string | null;
  website?: string | null;
  validationStatus: string;
  createdAt: string;
};

function authHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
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
  const [leadFilter, setLeadFilter] = useState("");
  const [proFilter, setProFilter] = useState("");
  const [leadQuery, setLeadQuery] = useState("");
  const [proQuery, setProQuery] = useState("");

  const loadData = useCallback(async () => {
    const headers = authHeaders();
    const [summaryRes, leadsRes, prosRes] = await Promise.all([
      fetch(`${API_URL}/api/admin/summary`, { headers }),
      fetch(`${API_URL}/api/admin/leads?limit=200`, { headers }),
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

  const updateLead = async (id: string, status: string) => {
    const res = await fetch(`${API_URL}/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) await loadData();
  };

  const updatePro = async (pro: ProRow, validationStatus: string) => {
    const res = await fetch(`${API_URL}/api/admin/professionals/${pro.id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ validationStatus }),
    });
    if (!res.ok) return;
    await fetch("/api/admin/publish", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        id: pro.id,
        approved: validationStatus === "APPROVED",
        companyName: pro.companyName,
        trade: pro.trade,
        city: pro.city,
        siret: pro.siret,
        website: pro.website,
      }),
    });
    await loadData();
  };

  const visibleLeads = useMemo(() => {
    const q = leadQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (leadFilter && lead.status !== leadFilter) return false;
      if (!q) return true;
      return [lead.trackingNumber, lead.title, lead.city, lead.contactEmail, lead.contactPhone, lead.trade]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [leads, leadFilter, leadQuery]);

  const visiblePros = useMemo(() => {
    const q = proQuery.trim().toLowerCase();
    return professionals.filter((pro) => {
      if (proFilter && pro.validationStatus !== proFilter) return false;
      if (!q) return true;
      return [pro.companyName, pro.email, pro.city, pro.siret, pro.trade].filter(Boolean).join(" ").toLowerCase().includes(q);
    });
  }, [professionals, proFilter, proQuery]);

  if (!ready) {
    return (
      <div className="home">
        <SiteHeader />
        <main className="dash"><p>Chargement…</p></main>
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
              <p>Demandes de devis et inscriptions professionnelles.</p>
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
            <p>Demandes reçues et dossiers professionnels.</p>
          </div>
          <button className="quote-secondary" type="button" onClick={logout}>Déconnexion</button>
        </div>

        <div className="dash-stats">
          <article className="dash-stat"><span>Demandes</span><strong>{summary?.leads ?? 0}</strong></article>
          <article className="dash-stat"><span>Inscriptions pro</span><strong>{summary?.professionals ?? 0}</strong></article>
          <article className="dash-stat"><span>En attente</span><strong>{summary?.pendingPros ?? 0}</strong></article>
          <article className="dash-stat"><span>Ouvertures</span><strong>{summary?.purchases ?? 0}</strong></article>
        </div>

        <article className="quote-card" style={{ marginTop: 24 }}>
          <h2>Demandes de devis</h2>
          <div className="admin-filters">
            <input value={leadQuery} onChange={(e) => setLeadQuery(e.target.value)} placeholder="Filtrer : suivi, ville, e-mail…" />
            <select value={leadFilter} onChange={(e) => setLeadFilter(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="NEW">Nouvelle</option>
              <option value="QUALIFIED">Qualifiée</option>
              <option value="ASSIGNED">Transmise</option>
              <option value="CLOSED">Clôturée</option>
            </select>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Suivi</th>
                  <th>Demande</th>
                  <th>Contact</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {visibleLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td>{lead.trackingNumber || lead.id.slice(0, 8)}</td>
                    <td>
                      <strong>{tradeName(lead.trade)}</strong>
                      <div>{[lead.city, lead.postalCode].filter(Boolean).join(" ")}</div>
                      <div>{new Date(lead.createdAt).toLocaleString("fr-FR")}</div>
                    </td>
                    <td>
                      {[lead.contactFirstName, lead.contactLastName].filter(Boolean).join(" ")}
                      <div>{lead.contactPhone}</div>
                      <div>{lead.contactEmail}</div>
                    </td>
                    <td>
                      <select value={lead.status} onChange={(e) => void updateLead(lead.id, e.target.value)}>
                        {Object.entries(LEAD_STATUS).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visibleLeads.length === 0 && <p>Aucune demande pour ce filtre.</p>}
          </div>
        </article>

        <article className="quote-card" style={{ marginTop: 16 }}>
          <h2>Inscriptions professionnelles</h2>
          <div className="admin-filters">
            <input value={proQuery} onChange={(e) => setProQuery(e.target.value)} placeholder="Filtrer : entreprise, SIRET, ville…" />
            <select value={proFilter} onChange={(e) => setProFilter(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="PENDING">En attente</option>
              <option value="APPROVED">Validé</option>
              <option value="REJECTED">Refusé</option>
            </select>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Entreprise</th>
                  <th>Contact</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visiblePros.map((pro) => (
                  <tr key={pro.id}>
                    <td>
                      <strong>{pro.companyName}</strong>
                      <div>{tradeName(pro.trade)} · {pro.city}</div>
                      <div>{pro.siret || "SIRET non renseigné"}</div>
                    </td>
                    <td>
                      <div>{pro.email}</div>
                      <div>{pro.phone}</div>
                    </td>
                    <td>{PRO_STATUS[pro.validationStatus] ?? pro.validationStatus}</td>
                    <td className="admin-actions">
                      {pro.validationStatus !== "APPROVED" && (
                        <button className="home-btn" type="button" onClick={() => void updatePro(pro, "APPROVED")}>
                          Approuver
                        </button>
                      )}
                      {pro.validationStatus !== "REJECTED" && (
                        <button className="quote-secondary" type="button" onClick={() => void updatePro(pro, "REJECTED")}>
                          Refuser
                        </button>
                      )}
                      {pro.validationStatus === "APPROVED" && <Link href={`/artisans/${pro.id}`}>Vitrine</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visiblePros.length === 0 && <p>Aucune inscription pour ce filtre.</p>}
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
