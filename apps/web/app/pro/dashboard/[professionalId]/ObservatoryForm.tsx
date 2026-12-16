"use client";

import { useEffect, useMemo, useState } from "react";
import { TRADES } from "../../../../config/trades";
import { observationUnit, type ObservationUnit } from "../../../../lib/observatoryRules";

type OwnLine = {
  id: string;
  trade: string;
  work: string;
  unit: ObservationUnit;
  quantity: number;
  amountHt: number;
  department: string;
  quotedOn: string;
  quarter: string;
  quarterClosed: boolean;
};

function authHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("evaltravaux_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function ObservatoryForm({
  professionalId,
  canReply,
  defaultTrade,
}: {
  professionalId: string;
  canReply: boolean;
  defaultTrade?: string;
}) {
  const initial = TRADES.find((trade) => trade.label.toLowerCase() === (defaultTrade ?? "").toLowerCase() || trade.slug === (defaultTrade ?? "").toLowerCase()) ?? TRADES[0];
  const [tradeSlug, setTradeSlug] = useState(initial.slug);

  useEffect(() => {
    const match = TRADES.find((trade) => trade.label.toLowerCase() === (defaultTrade ?? "").toLowerCase() || trade.slug === (defaultTrade ?? "").toLowerCase());
    if (match) setTradeSlug(match.slug);
  }, [defaultTrade]);
  const trade = TRADES.find((item) => item.slug === tradeSlug) ?? TRADES[0];
  const openWorks = useMemo(
    () => trade.workTypes.filter((work) => !trade.prices.find((band) => band.label === work)?.range.includes("€")),
    [trade],
  );
  const [work, setWork] = useState(openWorks[0] ?? "");
  const [quantity, setQuantity] = useState("");
  const [amountHt, setAmountHt] = useState("");
  const [department, setDepartment] = useState("");
  const [quotedOn, setQuotedOn] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [lines, setLines] = useState<OwnLine[]>([]);
  const [sending, setSending] = useState(false);
  const unit = work ? observationUnit(trade.slug, work) : "forfait";

  useEffect(() => {
    setWork(openWorks[0] ?? "");
  }, [tradeSlug, openWorks]);

  const loadLines = () => {
    fetch(`/api/observations?mine=${professionalId}`, { headers: authHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.lines)) setLines(data.lines);
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    loadLines();
  }, [professionalId]);

  const submit = async () => {
    setMessage("");
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/observations", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          professionalId,
          trade: trade.slug,
          work,
          quantity: unit === "forfait" ? 1 : Number(quantity.replace(",", ".")),
          amountHt: Number(amountHt.replace(/\s/g, "").replace(",", ".")),
          department,
          quotedOn,
          consent,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "La ligne n'a pas été enregistrée.");
        return;
      }
      setMessage(data.message || "Ligne enregistrée.");
      setAmountHt("");
      setConsent(false);
      loadLines();
    } finally {
      setSending(false);
    }
  };

  const remove = async (id: string) => {
    setMessage("");
    setError("");
    const res = await fetch("/api/observations", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ professionalId, id }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message || "La ligne n'a pas été retirée.");
      return;
    }
    setLines((current) => current.filter((line) => line.id !== id));
  };

  return (
    <section className="quote-form observatory">
      <div className="quote-form-head">
        <h2>Observatoire des prix</h2>
        <p>Déposez une ligne de devis, sans nom de client ni adresse. La fourchette publique paraît au trimestre clos, à partir de dix artisans distincts pour la même prestation. Un prix officiel n&apos;est pas remplacé.</p>
      </div>
      {!canReply && <p className="quote-error">Le dépôt suit la même règle que l&apos;émission d&apos;un devis.</p>}
      <div className="quote-grid">
        <label>
          Métier
          <select value={trade.slug} onChange={(event) => setTradeSlug(event.target.value)}>
            {TRADES.map((item) => (
              <option key={item.slug} value={item.slug}>{item.label}</option>
            ))}
          </select>
        </label>
        <label>
          Prestation
          <select value={work} onChange={(event) => setWork(event.target.value)} disabled={openWorks.length === 0}>
            {openWorks.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <span>{openWorks.length === 0 ? "Toutes les prestations de ce métier ont un prix officiel." : `Unité retenue : ${unit}.`}</span>
        </label>
        {unit !== "forfait" && (
          <label>
            Quantité ({unit})
            <input inputMode="decimal" value={quantity} placeholder="12" onChange={(event) => setQuantity(event.target.value)} />
          </label>
        )}
        <label>
          Montant hors taxe (€)
          <input inputMode="decimal" value={amountHt} placeholder="1800" onChange={(event) => setAmountHt(event.target.value)} />
          <span>Fourniture et pose, si c&apos;est le périmètre du devis.</span>
        </label>
        <label>
          Département
          <input value={department} placeholder="75" maxLength={3} onChange={(event) => setDepartment(event.target.value.toUpperCase())} />
        </label>
        <label>
          Date du devis
          <input type="date" value={quotedOn} onChange={(event) => setQuotedOn(event.target.value)} />
        </label>
        <label className="span-2 consent-line">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>J&apos;accepte que ce montant hors taxe, sans nom de client ni adresse, alimente l&apos;observatoire EvalTravaux.</span>
        </label>
      </div>
      <button className="home-btn" type="button" disabled={!canReply || sending || openWorks.length === 0} onClick={() => void submit()}>
        {sending ? "Enregistrement…" : "Déposer la ligne"}
      </button>
      {message && <p className="quote-success">{message}</p>}
      {error && <p className="quote-error">{error}</p>}
      {lines.length > 0 && (
        <div className="own-lines">
          {lines.map((line) => (
            <article key={line.id}>
              <strong>{line.work}</strong>
              <p>
                {line.amountHt.toLocaleString("fr-FR")} € HT
                {line.unit === "forfait" ? "" : ` · ${line.quantity.toLocaleString("fr-FR")} ${line.unit}`}
                {" · "}
                {line.department} · {line.quotedOn} · {line.quarter}
                {line.quarterClosed ? " · trimestre affiché" : " · en attente de clôture ou d'un autre trimestre"}
              </p>
              <button className="quote-secondary" type="button" onClick={() => void remove(line.id)}>Retirer</button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
