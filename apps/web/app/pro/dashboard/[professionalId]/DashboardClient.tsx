"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteFooter, SiteHeader } from "../../../components/SiteChrome";
import { FREE_UNTIL_LISTED_ARTISANS } from "../../../../lib/monetization";
import { ObservatoryForm } from "./ObservatoryForm";
import { VitrineForm } from "./VitrineForm";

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
  validationStatus?: string;
};

type LeadItem = {
  id: string;
  title: string;
  city: string;
  postalCode?: string;
  trade: string;
  createdAt: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  status: string;
  contactFirstName?: string | null;
  contactLastName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  streetAddress?: string | null;
  contactLocked?: boolean;
  reply?: string;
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
  const [canReply, setCanReply] = useState(false);
  const [kbisValid, setKbisValid] = useState(false);
  const [freePhase, setFreePhase] = useState(true);
  const [listedArtisans, setListedArtisans] = useState(0);
  const [freeUntil, setFreeUntil] = useState(FREE_UNTIL_LISTED_ARTISANS);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [replyState, setReplyState] = useState<string>("");

  const fetchSummary = () => {
    const headers = getAuthHeaders();
    if (!headers.Authorization) return;
    fetch(`${API_URL}/api/dashboard/professionals/${professionalId}/summary`, { headers })
      .then((res) => {
        if (res.status === 401 || res.status === 403) setUnauth(true);
        return res.ok ? res.json() : null;
      })
      .then(setSummary)
      .catch(() => undefined);

    fetch(`/api/artisans/requests?professionalId=${professionalId}`, { headers })
      .then((res) => {
        if (res.status === 401 || res.status === 403) setUnauth(true);
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (!data) return;
        setCanReply(Boolean(data.canReply));
        setKbisValid(Boolean(data.kbisValid));
        if (Array.isArray(data.leads)) {
          setLeads(data.leads);
          const known: Record<string, string> = {};
          for (const lead of data.leads) {
            if (lead.reply) known[lead.id] = lead.reply;
          }
          setReplies(known);
        }
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    fetch("/api/monetization")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setFreePhase(Boolean(data.free));
        setListedArtisans(Number(data.listed) || 0);
        setFreeUntil(Number(data.threshold) || FREE_UNTIL_LISTED_ARTISANS);
      })
      .catch(() => undefined);
  }, []);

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

  const sendReply = async (leadId: string) => {
    setReplyState("");
    const res = await fetch("/api/artisans/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ professionalId, leadId, message: replies[leadId] ?? "" }),
    });
    const data = await res.json().catch(() => ({}));
    setReplyState(res.ok ? "Devis émis." : (data.message || "Le devis n'a pas été émis."));
  };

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
        <SiteHeader audience="artisan" ctaHref="#demandes" />
        <main className="auth-main"><p>Chargement de l&apos;espace…</p></main>
      </div>
    );
  }

  if (unauth) {
    return (
      <div className="home">
        <SiteHeader audience="artisan" ctaHref="#demandes" />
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
      <SiteHeader audience="artisan" ctaHref="#demandes" />
      <main className="dash">
        <header className="dash-head">
          <div>
            <h1>Espace artisan</h1>
            <p>{company || "Vos demandes, vos crédits, votre note."}</p>
            {summary?.validationStatus === "PENDING" && (
              <p>Votre dossier est en attente de validation. La vitrine publique s&apos;ouvre après examen.</p>
            )}
            {summary?.validationStatus === "REJECTED" && (
              <p>Votre dossier n&apos;a pas été retenu. Écrivez à contact@evaltravaux.fr pour en parler.</p>
            )}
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
          <article id="demandes" className="quote-card">
            <h2>Demandes de travaux</h2>
            {canReply ? (
              <p className="quote-success">Extrait Kbis en cours de validité. Vous pouvez émettre un devis et voir les coordonnées.</p>
            ) : (
              <p className="quote-error">
                {kbisValid
                  ? "L'assurance n'est pas en cours de validité. Le devis ne peut pas être émis."
                  : "L'extrait Kbis n'est pas en cours de validité. Le devis ne peut pas être émis."}
              </p>
            )}
            {leads.length === 0 && <p>Aucune demande pour le moment. Elles apparaîtront ici dès qu&apos;un particulier décrit un chantier de votre métier.</p>}
            {leads.map((lead) => (
              <div className="lead-row" key={lead.id}>
                <strong>{lead.title}</strong>
                <p>{lead.trade} · {lead.city}{lead.postalCode ? ` ${lead.postalCode}` : ""} · {lead.status}</p>
                <p>
                  {lead.budgetMin || lead.budgetMax
                    ? `${(lead.budgetMin ?? 0).toLocaleString("fr-FR")} € – ${(lead.budgetMax ?? 0).toLocaleString("fr-FR")} €`
                    : "Budget non précisé"}
                  {" · "}
                  {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString("fr-FR") : ""}
                </p>
                {canReply ? (
                  <>
                    {(lead.contactFirstName || lead.contactLastName) && <p>{[lead.contactFirstName, lead.contactLastName].filter(Boolean).join(" ")}</p>}
                    {lead.contactPhone && <p>{lead.contactPhone}</p>}
                    {lead.contactEmail && <p>{lead.contactEmail}</p>}
                    {lead.streetAddress && <p>{lead.streetAddress}</p>}
                    <label className="reply-box">
                      Devis au particulier
                      <textarea value={replies[lead.id] ?? ""} onChange={(event) => setReplies((current) => ({ ...current, [lead.id]: event.target.value }))} placeholder="Montant, délai et ce qui est compris." />
                    </label>
                    <button className="quote-secondary" type="button" onClick={() => void sendReply(lead.id)}>Émettre le devis</button>
                  </>
                ) : (
                  <p className="lead-lock">
                    {kbisValid
                      ? "Devis bloqué tant que l'assurance n'est pas en cours de validité."
                      : "Devis bloqué tant que l'extrait Kbis n'est pas en cours de validité."}
                  </p>
                )}
              </div>
            ))}
            {replyState && <p>{replyState}</p>}
          </article>
          <article className="quote-card">
            <h2>{freePhase ? "Phase gratuite" : "Crédits"}</h2>
            {freePhase ? (
              <p>{listedArtisans} artisan{listedArtisans > 1 ? "s" : ""} publié{listedArtisans > 1 ? "s" : ""} sur {freeUntil}. Ouvrir une demande ne coûte rien. Les packs de crédits seront proposés ensuite. Le site se finance aussi par la publicité.</p>
            ) : (
              <>
                <p>Un crédit sert à ouvrir une demande. {summary?.ratingCount ?? 0} avis pour l&apos;instant.</p>
                <div className="dash-packs">
                  {([50, 100, 200] as const).map((size) => (
                    <button key={size} className="quote-secondary" type="button" onClick={() => handleBuyCredits(size)} disabled={buyCreditsLoading !== null}>
                      {buyCreditsLoading === size ? "Redirection…" : `${size} crédits · ${size === 50 ? "80" : size === 100 ? "140" : "240"} €`}
                    </button>
                  ))}
                </div>
              </>
            )}
            {paymentPending && <p>Enregistrement du paiement…</p>}
          </article>
        </section>

        <ObservatoryForm professionalId={professionalId} canReply={canReply} defaultTrade={summary?.trade} />

        <VitrineForm
          professionalId={professionalId}
          defaultCompany={summary?.companyName}
          defaultTrade={summary?.trade}
          defaultCity={summary?.city}
          onSaved={setCanReply}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
