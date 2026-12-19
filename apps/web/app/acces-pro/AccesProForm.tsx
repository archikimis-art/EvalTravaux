"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { TRADES } from "../../config/trades";
import { FREE_UNTIL_LISTED_ARTISANS } from "../../lib/monetization";
import { isEmail, normalizeFrPhone, normalizeSiret } from "../../lib/intake";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

function AccesProFormInner() {
  const router = useRouter();
  const search = useSearchParams();
  const initialTrade = TRADES.some((item) => item.slug === search.get("activite"))
    ? String(search.get("activite"))
    : "plombier";

  const [companyName, setCompanyName] = useState("");
  const [siret, setSiret] = useState("");
  const [trade, setTrade] = useState(initialTrade);
  const [extraTrade, setExtraTrade] = useState("");
  const [city, setCity] = useState("");
  const [zones, setZones] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [password, setPassword] = useState("");
  const [rgeDeclared, setRgeDeclared] = useState(false);
  const [rgeNumber, setRgeNumber] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!companyName.trim()) return setError("Indiquez la raison sociale.");
    if (!normalizeSiret(siret)) return setError("Le SIRET doit comporter 14 chiffres valides.");
    if (!city.trim()) return setError("Indiquez une ville ou un département d'intervention.");
    if (!normalizeFrPhone(phone)) return setError("Indiquez un numéro de téléphone français.");
    if (!isEmail(email)) return setError("Indiquez une adresse e-mail valide.");
    if (password.trim().length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (!consent) return setError("Le consentement CGU / RGPD est obligatoire.");

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          role: "PROFESSIONAL",
          companyName: companyName.trim(),
          trade,
          city: city.trim(),
          siret,
          phone,
          website: website.trim() || undefined,
          extraTrades: extraTrade ? [extraTrade] : [],
          interventionZones: zones.trim() || city.trim(),
          rgeDeclared,
          rgeNumber: rgeDeclared ? rgeNumber.trim() : undefined,
          rgpdConsent: true,
          companyWebsite: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Inscription impossible.");
        return;
      }
      if (data.access_token) {
        localStorage.setItem("evaltravaux_token", data.access_token);
        if (data.professionalId) localStorage.setItem("evaltravaux_professionalId", data.professionalId);
        localStorage.setItem("evaltravaux_role", "PROFESSIONAL");
      }
      setDone(true);
      if (data.professionalId) {
        router.prefetch(`/pro/dashboard/${data.professionalId}`);
      }
    } catch {
      setError("Connexion au serveur impossible.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <SiteHeader audience="artisan" ctaHref="#inscription" />
      <section className="quote-hero">
        <div className="quote-wrap">
          <p className="home-kicker">Accès Pro</p>
          <h1>Rejoignez les premiers professionnels sélectionnés.</h1>
          <p>
            Vous lisez les demandes de votre métier, puis vous choisissez d&apos;y répondre. L&apos;inscription est examinée avant publication sur la vitrine.
          </p>
        </div>
      </section>
      <div className="pro-layout">
        {done ? (
          <div className="quote-form">
            <div className="quote-form-head">
              <h2>Dossier bien reçu</h2>
              <p>
                Votre inscription est en attente de validation. Un e-mail de confirmation part vers votre adresse. Vous pouvez déjà ouvrir votre espace.
              </p>
            </div>
            <Link className="home-btn" href="/login">
              Ouvrir mon espace
            </Link>
          </div>
        ) : (
          <form id="inscription" className="quote-form" onSubmit={submit}>
            <div className="quote-form-head">
              <h2>Créer mon dossier</h2>
              <p>Les champs marqués d&apos;une étoile sont obligatoires.</p>
            </div>
            <label>
              Raison sociale *
              <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
            </label>
            <label>
              SIRET *
              <input value={siret} onChange={(e) => setSiret(e.target.value)} placeholder="14 chiffres" required />
            </label>
            <label>
              Métier principal *
              <select value={trade} onChange={(e) => setTrade(e.target.value)}>
                {TRADES.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Autre métier exercé
              <select value={extraTrade} onChange={(e) => setExtraTrade(e.target.value)}>
                <option value="">Aucun</option>
                {TRADES.filter((item) => item.slug !== trade).map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ville principale *
              <input value={city} onChange={(e) => setCity(e.target.value)} required />
            </label>
            <label>
              Zone d&apos;intervention (villes / départements)
              <input value={zones} onChange={(e) => setZones(e.target.value)} placeholder="Ex : 974, Saint-Denis, Saint-Paul" />
            </label>
            <label>
              Téléphone *
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </label>
            <label>
              E-mail *
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Site web
              <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
            </label>
            <label>
              Mot de passe *
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            </label>
            <label className="consent-line">
              <input type="checkbox" checked={rgeDeclared} onChange={(e) => setRgeDeclared(e.target.checked)} />
              <span>Je déclare une qualification RGE</span>
            </label>
            {rgeDeclared && (
              <label>
                Numéro RGE
                <input value={rgeNumber} onChange={(e) => setRgeNumber(e.target.value)} />
              </label>
            )}
            <label className="consent-line">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>
                J&apos;accepte les <Link href="/cgu">CGU</Link>, les <Link href="/cgv">CGV</Link> et la{" "}
                <Link href="/politique-confidentialite">politique de confidentialité</Link>.
              </span>
            </label>
            <label className="hp-field" aria-hidden="true">
              Site de l&apos;entreprise
              <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </label>
            {error && <p className="quote-error">{error}</p>}
            <button className="home-btn" type="submit" disabled={loading}>
              {loading ? "Envoi…" : "Envoyer mon inscription"}
            </button>
          </form>
        )}
        <aside className="quote-card">
          <h2>Ce que vous obtenez</h2>
          <div className="pro-points">
            <div>
              <strong>Des demandes de votre métier</strong>
              <p>
                Offre de lancement : recevoir des devis reste gratuit tant que moins de {FREE_UNTIL_LISTED_ARTISANS} professionnels sont publiés.
              </p>
            </div>
            <div>
              <strong>Une sélection, pas un annuaire ouvert</strong>
              <p>Chaque dossier est examiné. La vitrine publique n&apos;affiche que les professionnels validés.</p>
            </div>
            <div>
              <strong>Le particulier garde son numéro</strong>
              <p>Les coordonnées ne partent pas au hasard. Vous choisissez les chantiers auxquels répondre.</p>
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

export function AccesProForm() {
  return (
    <Suspense fallback={<p>Chargement…</p>}>
      <AccesProFormInner />
    </Suspense>
  );
}
