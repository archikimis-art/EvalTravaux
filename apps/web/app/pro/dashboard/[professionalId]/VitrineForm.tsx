"use client";

import { useEffect, useState } from "react";
import { TRADES } from "../../../../config/trades";

type Insurance = { kind: "DECENNALE" | "RC_PRO"; insurer: string; policyNumber: string; expiresAt: string; documentUrl: string };
type Work = { title: string; city: string; year: string; summary: string; url: string };
type Qualification = { code: "QUALIBAT" | "QUALIFELEC" | "QUALITENR" | "HANDIBAT" | "AUTRE"; label: string; expiresAt: string; proofUrl: string };

const EMPTY_WORK: Work = { title: "", city: "", year: String(new Date().getFullYear()), summary: "", url: "" };
const EMPTY_INSURANCE = (kind: Insurance["kind"]): Insurance => ({ kind, insurer: "", policyNumber: "", expiresAt: "", documentUrl: "" });

function authHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("evaltravaux_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function VitrineForm({
  professionalId,
  defaultCompany,
  defaultTrade,
  defaultCity,
  onSaved,
}: {
  professionalId: string;
  defaultCompany?: string;
  defaultTrade?: string;
  defaultCity?: string;
  onSaved?: (ready: boolean) => void;
}) {
  const [companyName, setCompanyName] = useState(defaultCompany ?? "");
  const [trade, setTrade] = useState(defaultTrade ?? "electricien");
  const [city, setCity] = useState(defaultCity ?? "");
  const [siret, setSiret] = useState("");
  const [website, setWebsite] = useState("");
  const [kbisIssuedAt, setKbisIssuedAt] = useState("");
  const [kbisUrl, setKbisUrl] = useState("");
  const [insurances, setInsurances] = useState<Insurance[]>([EMPTY_INSURANCE("DECENNALE"), EMPTY_INSURANCE("RC_PRO")]);
  const [works, setWorks] = useState<Work[]>([{ ...EMPTY_WORK }]);
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [listed, setListed] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (defaultCompany) setCompanyName((current) => current || defaultCompany);
    if (defaultTrade) setTrade((current) => current || defaultTrade);
    if (defaultCity) setCity((current) => current || defaultCity);
  }, [defaultCompany, defaultTrade, defaultCity]);

  useEffect(() => {
    const headers = authHeaders();
    if (!headers.Authorization) return;
    fetch(`/api/artisans?mine=${professionalId}`, { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const record = data?.record;
        if (!record) return;
        setCompanyName(record.companyName ?? "");
        setTrade(record.trade || "electricien");
        setCity(record.city ?? "");
        setSiret(record.siret ?? "");
        setWebsite(record.website ?? "");
        setKbisIssuedAt(record.kbis?.issuedAt ?? "");
        setKbisUrl(record.kbis?.documentUrl ?? "");
        const known = new Map<string, Insurance>((record.insurances ?? []).map((item: Insurance) => [item.kind, item]));
        setInsurances([
          known.get("DECENNALE") ?? EMPTY_INSURANCE("DECENNALE"),
          known.get("RC_PRO") ?? EMPTY_INSURANCE("RC_PRO"),
        ]);
        setWorks(record.works?.length ? record.works.map((item: Work) => ({ ...EMPTY_WORK, ...item, year: String(item.year) })) : [{ ...EMPTY_WORK }]);
        setQualifications(record.qualifications ?? []);
        setListed(Boolean(data.listed));
        setReasons(data.reasons ?? []);
      })
      .catch(() => undefined);
  }, [professionalId]);

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/artisans", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          id: professionalId,
          companyName,
          trade,
          city,
          siret,
          website,
          kbis: { issuedAt: kbisIssuedAt, documentUrl: kbisUrl },
          insurances: insurances.filter((item) => item.insurer || item.documentUrl || item.expiresAt),
          works: works.filter((item) => item.title).map((item) => ({ ...item, year: Number(item.year) })),
          qualifications,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Enregistrement impossible.");
      setListed(Boolean(data.listed));
      setReasons(data.reasons ?? []);
      onSaved?.(Boolean(data.canReply));
      setMessage(data.canReply
        ? "Extrait Kbis en cours de validité : vous pouvez émettre un devis."
        : "Enregistré. Le devis reste bloqué tant que l'extrait Kbis ou l'attestation n'est plus en cours de validité.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  const updateInsurance = (index: number, patch: Partial<Insurance>) => {
    setInsurances((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  return (
    <section className="quote-card vitrine">
      <h2>Vitrine vérifiée</h2>
      <p>L&apos;inscription est déjà faite. Pour émettre un devis, l&apos;extrait Kbis doit être en cours de validité, ainsi que l&apos;attestation. Le chantier, le site et le RGE servent à la page publique.</p>

      <div className="quote-grid">
        <label>Entreprise<input value={companyName} onChange={(event) => setCompanyName(event.target.value)} /></label>
        <label>Métier
          <select value={trade} onChange={(event) => setTrade(event.target.value)}>
            {TRADES.map((item) => <option key={item.slug} value={item.slug}>{item.label}</option>)}
          </select>
        </label>
        <label>Ville<input value={city} onChange={(event) => setCity(event.target.value)} /></label>
        <label>SIRET (14 chiffres)<input value={siret} inputMode="numeric" placeholder="82454695600023" onChange={(event) => setSiret(event.target.value)} /></label>
        <label className="span-2">Site internet<input value={website} placeholder="https://…" onChange={(event) => setWebsite(event.target.value)} /></label>
      </div>

      <h3>Extrait Kbis en cours de validité</h3>
      <p>La date imprimée sur l&apos;extrait du greffe. Il reste en cours de validité pendant 3 mois. Passé ce délai, le devis ne peut plus être émis.</p>
      <div className="quote-grid">
        <label>Date de l&apos;extrait<input type="date" value={kbisIssuedAt} onChange={(event) => setKbisIssuedAt(event.target.value)} /></label>
        <label>Lien du Kbis<input value={kbisUrl} placeholder="https://…" onChange={(event) => setKbisUrl(event.target.value)} /></label>
      </div>

      <h3>Assurances</h3>
      {insurances.map((item, index) => (
        <div className="quote-grid" key={item.kind}>
          <p className="span-2 vitrine-kind">{item.kind === "DECENNALE" ? "Décennale" : "Responsabilité civile professionnelle"}</p>
          <label>Assureur<input value={item.insurer} onChange={(event) => updateInsurance(index, { insurer: event.target.value })} /></label>
          <label>N° de police<input value={item.policyNumber} onChange={(event) => updateInsurance(index, { policyNumber: event.target.value })} /></label>
          <label>Fin de validité<input type="date" value={item.expiresAt} onChange={(event) => updateInsurance(index, { expiresAt: event.target.value })} /></label>
          <label>Lien de l&apos;attestation<input value={item.documentUrl} placeholder="https://…" onChange={(event) => updateInsurance(index, { documentUrl: event.target.value })} /></label>
        </div>
      ))}

      <h3>Chantiers réalisés</h3>
      {works.map((work, index) => (
        <div className="quote-grid" key={`work-${index}`}>
          <label>Titre<input value={work.title} onChange={(event) => setWorks((current) => current.map((item, i) => i === index ? { ...item, title: event.target.value } : item))} /></label>
          <label>Ville<input value={work.city} onChange={(event) => setWorks((current) => current.map((item, i) => i === index ? { ...item, city: event.target.value } : item))} /></label>
          <label>Année<input value={work.year} onChange={(event) => setWorks((current) => current.map((item, i) => i === index ? { ...item, year: event.target.value } : item))} /></label>
          <label>Lien<input value={work.url} placeholder="https://…" onChange={(event) => setWorks((current) => current.map((item, i) => i === index ? { ...item, url: event.target.value } : item))} /></label>
          <label className="span-2">Ce qui a été fait<textarea value={work.summary} onChange={(event) => setWorks((current) => current.map((item, i) => i === index ? { ...item, summary: event.target.value } : item))} /></label>
        </div>
      ))}
      {works.length < 4 && (
        <button className="quote-secondary" type="button" onClick={() => setWorks((current) => [...current, { ...EMPTY_WORK }])}>Ajouter un chantier</button>
      )}

      <h3>Autres qualifications</h3>
      <p>Qualibat, Qualifelec, Qualit&apos;EnR ou Handibat. Elles s&apos;affichent tant que la date de fin n&apos;est pas passée. Le RGE, lui, n&apos;est pas saisi ici : il est lu dans l&apos;annuaire.</p>
      {qualifications.map((item, index) => (
        <div className="quote-grid" key={`qual-${index}`}>
          <label>Qualification
            <select value={item.code} onChange={(event) => setQualifications((current) => current.map((row, i) => i === index ? { ...row, code: event.target.value as Qualification["code"] } : row))}>
              <option value="QUALIBAT">Qualibat</option>
              <option value="QUALIFELEC">Qualifelec</option>
              <option value="QUALITENR">Qualit&apos;EnR</option>
              <option value="HANDIBAT">Handibat</option>
              <option value="AUTRE">Autre</option>
            </select>
          </label>
          <label>Intitulé<input value={item.label} onChange={(event) => setQualifications((current) => current.map((row, i) => i === index ? { ...row, label: event.target.value } : row))} /></label>
          <label>Fin de validité<input type="date" value={item.expiresAt} onChange={(event) => setQualifications((current) => current.map((row, i) => i === index ? { ...row, expiresAt: event.target.value } : row))} /></label>
          <label>Justificatif<input value={item.proofUrl} placeholder="https://…" onChange={(event) => setQualifications((current) => current.map((row, i) => i === index ? { ...row, proofUrl: event.target.value } : row))} /></label>
        </div>
      ))}
      {qualifications.length < 6 && (
        <button className="quote-secondary" type="button" onClick={() => setQualifications((current) => [...current, { code: "QUALIBAT", label: "", expiresAt: "", proofUrl: "" }])}>Ajouter une qualification</button>
      )}

      <div className="quote-actions">
        <button className="home-btn" type="button" onClick={() => void save()} disabled={saving}>{saving ? "Vérification…" : "Enregistrer le dossier"}</button>
        {listed && <a href={`/artisans/${professionalId}`}>Voir la vitrine</a>}
      </div>
      {message && <p>{message}</p>}
      {reasons.length > 0 && (
        <ul className="vitrine-reasons">
          {reasons.map((reason) => <li key={reason}>{reason}</li>)}
        </ul>
      )}
    </section>
  );
}
