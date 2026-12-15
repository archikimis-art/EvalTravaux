"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteFooter, SiteHeader } from "../../../components/SiteChrome";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

type Summary = {
  leadsReceived?: number;
  leadsPurchased?: number;
  conversionRate?: number;
  creditsBalance?: number;
  averageRating?: number;
  ratingCount?: number;
  companyName?: string;
  trade?: string;
  city?: string;
};

type LeadItem = {
  id: string;
  title: string;
  city: string;
  trade: string;
  createdAt: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  status: string;
  contactEmail?: string | null;
  contactPhone?: string | null;
};

function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("evaltravaux_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function DashboardClient({ professionalId }: { professionalId: string }) {
  const searchParams = useSearchParams();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [paymentPending, setPaymentPending] = useState(false);
  const [buyCreditsLoading, setBuyCreditsLoading] = useState<number | null>(null);
  const [leads, setLeads] = useState<LeadItem[]>([]);

  const fetchSummary = () => {
    const headers = getAuthHeaders();
    if (!headers.Authorization) return;
    fetch(`${API_URL}/api/dashboard/professionals/${professionalId}/summary`, { headers })
      .then((res) => {
        if (res.status === 401 || res.status === 403) setUnauth(true);
        return res.ok ? res.json() : null;
      })
      .then(setSummary);

    fetch(`${API_URL}/api/dashboard/professionals/${professionalId}/leads`, { headers })
      .then((res) => {
        if (res.status === 401 || res.status === 403) setUnauth(true);
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (Array.isArray(data)) setLeads(data);
      });
  };

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("evaltravaux_token") : null;
    if (!token) {
      setUnauth(true);
      setLoading(false);
      return;
    }
    fetchSummary();
    setLoading(false);
  }, [professionalId]);

  useEffect(() => {
    const payment = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");
    if (payment === "success" && sessionId && !paymentPending) {
      setPaymentPending(true);
      const headers = getAuthHeaders();
      fetch(`${API_URL}/api/credits/confirm-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ professionalId, sessionId }),
      })
        .then((res) => res.ok && res.json())
        .then(() => {
          fetchSummary();
          window.history.replaceState({}, "", window.location.pathname);
        })
        .finally(() => setPaymentPending(false));
    }
  }, [searchParams, professionalId, paymentPending]);

  const handleLogout = () => {
    localStorage.removeItem("evaltravaux_token");
    localStorage.removeItem("evaltravaux_professionalId");
    window.location.href = "/";
  };

  const handleBuyCredits = async (packSize: 50 | 100 | 200) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const successUrl = `${origin}/pro/dashboard/${professionalId}?payment=success&session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${origin}/pro/dashboard/${professionalId}?payment=cancelled`;
    setBuyCreditsLoading(packSize);
    try {
      const res = await fetch(`${API_URL}/api/credits/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          professionalId,
          packSize,
          successUrl,
          cancelUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.url) window.location.href = data.url;
    } finally {
      setBuyCreditsLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="home">
        <SiteHeader />
        <main className="auth-main"><p>Chargement de l&apos;espace…</p></main>
      </div>
    );
  }

  if (unauth) {
    return (
      <div className="home">
        <SiteHeader />
        <main className="auth-main">
          <div className="quote-form">
            <div className="quote-form-head">
              <h1>Espace artisan</h1>
              <p>Connectez-vous pour voir les demandes qui vous sont destinées.</p>
            </div>
            <Link className="home-btn" href="/login">Se connecter</Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const company = [summary?.companyName, summary?.trade, summary?.city].filter(Boolean).join(" · ");

  return (
    <div className="home">
      <SiteHeader />
      <main className="dash">
        <header className="dash-head">
          <div>
            <h1>Espace artisan</h1>
            <p>{company || "Vos demandes, vos crédits, votre note."}</p>
          </div>
          <button className="quote-secondary" type="button" onClick={handleLogout}>Déconnexion</button>
        </header>

        <section className="dash-stats">
          <article className="dash-stat"><span>Demandes reçues</span><strong>{summary?.leadsReceived ?? 0}</strong></article>
          <article className="dash-stat"><span>Demandes acceptées</span><strong>{summary?.leadsPurchased ?? 0}</strong></article>
          <article className="dash-stat"><span>Crédits</span><strong>{summary?.creditsBalance ?? 0}</strong></article>
          <article className="dash-stat"><span>Note</span><strong>{summary?.averageRating ? summary.averageRating.toFixed(1) : "–"}</strong></article>
        </section>

        <section className="dash-grid">
          <article className="quote-card">
            <h2>Demandes</h2>
            {leads.length === 0 && <p>Aucune demande pour le moment. Elles apparaîtront ici dès qu&apos;un particulier décrit un chantier de votre métier.</p>}
            {leads.map((lead) => (
              <div className="lead-row" key={lead.id}>
                <strong>{lead.title}</strong>
                <p>{lead.trade} · {lead.city} · {lead.status}</p>
                <p>
                  {lead.budgetMin || lead.budgetMax
                    ? `${(lead.budgetMin ?? 0).toLocaleString("fr-FR")} € – ${(lead.budgetMax ?? 0).toLocaleString("fr-FR")} €`
                    : "Budget non précisé"}
                  {" · "}
                  {new Date(lead.createdAt).toLocaleDateString("fr-FR")}
                </p>
                {lead.contactEmail && <p>{lead.contactEmail}</p>}
                {lead.contactPhone && <p>{lead.contactPhone}</p>}
              </div>
            ))}
          </article>
          <article className="quote-card">
            <h2>Crédits</h2>
            <p>Un crédit sert à ouvrir une demande. {summary?.ratingCount ?? 0} avis pour l&apos;instant.</p>
            <div className="dash-packs">
              {([50, 100, 200] as const).map((size) => (
                <button key={size} className="quote-secondary" type="button" onClick={() => handleBuyCredits(size)} disabled={buyCreditsLoading !== null}>
                  {buyCreditsLoading === size ? "Redirection…" : `${size} crédits · ${size === 50 ? "80" : size === 100 ? "140" : "240"} €`}
                </button>
              ))}
            </div>
            {paymentPending && <p>Enregistrement du paiement…</p>}
          </article>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
