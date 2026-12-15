"use client";

import { useState } from "react";

export type EstimateLine = { label: string; amount: number };
export type EstimateResult = { lines: EstimateLine[]; total: number };

type Props = {
  tradeLabel: string;
  cityLabel: string;
  defaultCity: string;
  workTypes: string[];
};

export function DevisFormWithEstimate({ tradeLabel, cityLabel, defaultCity, workTypes }: Props) {
  const [description, setDescription] = useState("");
  const [workType, setWorkType] = useState(workTypes[0] ?? "Rénovation complète");
  const [surface, setSurface] = useState("");
  const [numberOfRooms, setNumberOfRooms] = useState("");
  const [budget, setBudget] = useState("5 000 € – 20 000 €");
  const [location, setLocation] = useState(defaultCity);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [comments, setComments] = useState("");
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const handleGetEstimate = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          workType,
          surface: surface ? parseInt(surface, 10) : undefined,
          budget,
          trade: tradeLabel.toLowerCase(),
          city: location || cityLabel,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Erreur lors de l'estimation.");
      }
      const data: EstimateResult = await res.json();
      setEstimate(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void (async () => {
      setSubmitError(null);
      setSubmitSuccess(null);
      setSubmitting(true);
      try {
        let descToSend = description;
        if ((workType === "Rénovation complète" || workType === "Rénovation partielle" || workType === "Rénovation lourde") && (surface || numberOfRooms)) {
          const parts: string[] = [];
          if (surface) parts.push(`Surface du logement : ${surface} m²`);
          if (numberOfRooms) parts.push(`Nombre de pièces : ${numberOfRooms}`);
          descToSend = parts.join(". ") + (description.trim() ? "\n\n" + description : "");
        }
        if (comments.trim()) {
          descToSend += (descToSend ? "\n\n" : "") + "Commentaires : " + comments.trim();
        }
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description: descToSend,
            workType,
            surface: surface ? parseInt(surface, 10) : undefined,
            budget,
            trade: tradeLabel.toLowerCase(),
            city: location || cityLabel,
            email,
            phone,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || "Erreur lors de l'enregistrement de votre demande.");
        }
        setSubmitSuccess("Votre demande de devis a bien été enregistrée. Des artisans qualifiés pourront vous contacter.");
      } catch (e) {
        setSubmitError(
          e instanceof Error
            ? e.message
            : "Erreur inattendue lors de l'envoi de la demande de devis.",
        );
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const hasCoreInfos = description.trim().length > 0 && email.trim().length > 0 && (cityLabel || location.trim().length > 0);

  const isRénovationGlobale = ["Rénovation complète", "Rénovation partielle", "Rénovation lourde", "Rafraîchissement"].includes(workType);
  const isSurfaceWalls = ["peintre", "plâtrier", "plastrier"].includes(tradeLabel.toLowerCase());
  const surfaceLabel = isRénovationGlobale
    ? "Surface du logement (m²)"
    : "Surface à traiter (m²)";
  const surfaceHint = isRénovationGlobale
    ? "Surface plancher au sol du logement."
    : isSurfaceWalls
      ? "Surface des murs, plafonds et/ou sols à peindre ou enduire."
      : "Surface concernée, en m².";

  return (
    <form className="quote-form" onSubmit={handleSubmit}>
      <div className="quote-form-head">
        <h2>Votre demande</h2>
        <p>Gratuit pour vous. Le devis définitif est celui de l&apos;artisan.</p>
      </div>

      <label>
        Décrivez le chantier
        <textarea
          placeholder="État actuel, résultat voulu, contraintes d'accès ou de délai."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </label>

      <div className="quote-grid">
        <label>
          Type de travaux
          <select value={workType} onChange={(e) => setWorkType(e.target.value)}>
            {workTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label>
          {surfaceLabel}
          <input
            inputMode="decimal"
            placeholder={isSurfaceWalls ? "45" : "65"}
            value={surface}
            onChange={(e) => setSurface(e.target.value)}
          />
          <span>{surfaceHint}</span>
        </label>
        {isRénovationGlobale && (
          <label>
            Nombre de pièces
            <input
              inputMode="numeric"
              placeholder="4"
              value={numberOfRooms}
              onChange={(e) => setNumberOfRooms(e.target.value)}
            />
          </label>
        )}
        <label>
          Budget visé
          <select value={budget} onChange={(e) => setBudget(e.target.value)}>
            <option>Moins de 5 000 €</option>
            <option>5 000 € – 20 000 €</option>
            <option>Plus de 20 000 €</option>
          </select>
        </label>
        <label>
          Ville ou commune
          <input
            placeholder={cityLabel || "Lyon"}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required={!cityLabel}
          />
        </label>
        <label>
          E-mail
          <input
            type="email"
            required
            placeholder="vous@exemple.fr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Téléphone
          <input
            placeholder="06 12 34 56 78"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
      </div>

      <label>
        Précision utile
        <textarea
          placeholder="Copropriété, occupation des lieux, matériaux déjà choisis…"
          value={comments}
          onChange={(e) => setComments(e.target.value)}
        />
      </label>

      <div className="quote-actions">
        <button className="home-btn" type="submit" disabled={submitting}>
          {submitting ? "Envoi…" : "Envoyer ma demande"}
        </button>
        <button className="quote-secondary" type="button" onClick={handleGetEstimate} disabled={loading || !hasCoreInfos}>
          {loading ? "Calcul…" : "Voir une estimation"}
        </button>
      </div>

      {error && <p className="quote-error">{error}</p>}
      {submitError && <p className="quote-error">{submitError}</p>}
      {submitSuccess && <p className="quote-success">{submitSuccess}</p>}

      {estimate && (
        <div className="quote-estimate">
          <p>Estimation indicative</p>
          <ul>
            {estimate.lines.map((line) => (
              <li key={line.label}>
                <span>{line.label}</span>
                <strong>{line.amount.toLocaleString("fr-FR")} €</strong>
              </li>
            ))}
          </ul>
          <p className="quote-estimate-total">
            <span>Total estimatif</span>
            <strong>{estimate.total.toLocaleString("fr-FR")} €</strong>
          </p>
          <span>Ordre de grandeur à partir de moyennes. Ce n&apos;est pas le devis de l&apos;artisan.</span>
        </div>
      )}
    </form>
  );
}
