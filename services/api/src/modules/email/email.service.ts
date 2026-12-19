import { Injectable } from "@nestjs/common";
import * as nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

/** En prod : définir SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (et optionnellement SMTP_FROM). Sinon les emails sont loggés en console. */
@Injectable()
export class EmailService {
  private transporter: Transporter | null = null;

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: port ? parseInt(port, 10) : 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: { user, pass },
      });
    }
  }

  private async send(to: string, subject: string, text: string, html?: string): Promise<void> {
    const from = process.env.SMTP_FROM || "EvalTravaux <noreply@evaltravaux.fr>";
    if (this.transporter) {
      await this.transporter.sendMail({ from, to, subject, text, html: html || text });
    } else {
      console.log(`[Email] ${subject} → ${to}\n${text}`);
    }
  }

  async sendNewLeadToProfessionals(
    leadId: string,
    professionalEmails: string[],
    leadTitle: string,
  ): Promise<void> {
    const subject = `Nouveau lead : ${leadTitle}`;
    const text = `Un nouveau lead correspondant à votre activité a été publié sur EvalTravaux (réf. ${leadId}). Connectez-vous à votre espace pro pour le consulter.`;
    const html = `<p>Un nouveau lead correspondant à votre activité a été publié sur EvalTravaux.</p><p><strong>${leadTitle}</strong></p><p>Réf. : ${leadId}</p><p>Connectez-vous à votre espace pro pour le consulter.</p>`;
    for (const to of professionalEmails) {
      await this.send(to, subject, text, html);
    }
  }

  /** Alerte opérateur à chaque demande de devis (démarrage / supervision). */
  async sendNewLeadAdminAlert(lead: {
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
    budgetMin?: number | null;
    budgetMax?: number | null;
    estimateMin?: number | null;
    estimateMax?: number | null;
    prosNotified: number;
  }): Promise<void> {
    const to = (process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || "").trim();
    if (!to) {
      console.log(
        `[Email] ADMIN_NOTIFY_EMAIL / ADMIN_EMAIL non défini – alerte admin ignorée pour le lead ${lead.id}`,
      );
      return;
    }

    const contact = [lead.contactFirstName, lead.contactLastName].filter(Boolean).join(" ") || "—";
    const budget =
      lead.budgetMin != null || lead.budgetMax != null
        ? `${lead.budgetMin ?? "?"} – ${lead.budgetMax ?? "?"} €`
        : "non renseigné";
    const estimate =
      lead.estimateMin != null || lead.estimateMax != null
        ? `${lead.estimateMin ?? "?"} – ${lead.estimateMax ?? "?"} €`
        : "non renseignée";
    const place = [lead.city, lead.postalCode].filter(Boolean).join(" ");
    const suivi = lead.trackingNumber || lead.id;
    const subject = `[EvalTravaux] Nouvelle demande ${suivi} – ${lead.trade} · ${place || lead.city}`;
    const text = [
      "Nouvelle demande de devis sur EvalTravaux.",
      `Suivi : ${suivi}`,
      `Réf. interne : ${lead.id}`,
      `Titre : ${lead.title}`,
      `Métier : ${lead.trade}`,
      `Lieu : ${place || lead.city}`,
      `Contact : ${contact}`,
      `E-mail : ${lead.contactEmail || "—"}`,
      `Téléphone : ${lead.contactPhone || "—"}`,
      `Budget : ${budget}`,
      `Estimation : ${estimate}`,
      `Pros notifiés : ${lead.prosNotified}`,
      "",
      "Espace admin : /admin",
    ].join("\n");
    const html = `<p><strong>Nouvelle demande de devis</strong> sur EvalTravaux.</p>
<ul>
<li>Suivi : ${suivi}</li>
<li>Réf. interne : ${lead.id}</li>
<li>Titre : ${lead.title}</li>
<li>Métier : ${lead.trade}</li>
<li>Lieu : ${place || lead.city}</li>
<li>Contact : ${contact}</li>
<li>E-mail : ${lead.contactEmail || "—"}</li>
<li>Téléphone : ${lead.contactPhone || "—"}</li>
<li>Budget : ${budget}</li>
<li>Estimation : ${estimate}</li>
<li>Pros notifiés : ${lead.prosNotified}</li>
</ul>
<p>Espace admin : <code>/admin</code></p>`;
    await this.send(to, subject, text, html);
  }

  async sendLeadConfirmationToCustomer(input: {
    to: string;
    firstName: string;
    trackingNumber: string;
    trade: string;
    city: string;
    hasProfessional: boolean;
  }): Promise<void> {
    const follow = input.hasProfessional
      ? "Un professionnel de votre secteur pourra vous recontacter. Votre téléphone n'est pas diffusé au hasard."
      : "Demande bien enregistrée : nous sélectionnons un professionnel disponible dans votre secteur.";
    const subject = `Votre demande EvalTravaux ${input.trackingNumber}`;
    const text = [
      `Bonjour ${input.firstName},`,
      "",
      "Votre demande de devis est enregistrée.",
      `Numéro de suivi : ${input.trackingNumber}`,
      `Métier : ${input.trade}`,
      `Ville : ${input.city}`,
      "",
      follow,
      "",
      "L'estimation affichée sur le site n'est pas un devis.",
      "EvalTravaux",
    ].join("\n");
    const html = `<p>Bonjour ${input.firstName},</p>
<p>Votre demande de devis est enregistrée.</p>
<p><strong>Numéro de suivi : ${input.trackingNumber}</strong></p>
<p>Métier : ${input.trade}<br/>Ville : ${input.city}</p>
<p>${follow}</p>
<p>L'estimation affichée sur le site n'est pas un devis.</p>`;
    await this.send(input.to, subject, text, html);
  }

  async sendProfessionalRegistrationEmails(input: {
    email: string;
    companyName: string;
    trade: string;
    city: string;
    siret?: string | null;
  }): Promise<void> {
    const subject = "Inscription EvalTravaux reçue";
    const text = [
      `Bonjour,`,
      "",
      `Nous avons bien reçu l'inscription de ${input.companyName}.`,
      "Votre dossier est en attente de validation. Vous pourrez apparaître sur la vitrine après examen.",
      "",
      "EvalTravaux",
    ].join("\n");
    await this.send(input.email, subject, text);

    const adminTo = (process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || "").trim();
    if (!adminTo) {
      console.log("[Email] pas d'adresse admin pour l'alerte inscription pro");
      return;
    }
    const adminSubject = `[EvalTravaux] Nouvelle inscription pro – ${input.companyName}`;
    const adminText = [
      "Nouvelle inscription professionnelle en attente de validation.",
      `Entreprise : ${input.companyName}`,
      `Métier : ${input.trade}`,
      `Ville : ${input.city}`,
      `SIRET : ${input.siret || "—"}`,
      `E-mail : ${input.email}`,
      "",
      "Espace admin : /admin",
    ].join("\n");
    await this.send(adminTo, adminSubject, adminText);
  }

  async sendLeadPurchased(
    to: string,
    leadTitle: string,
    creditsUsed: number,
    balance: number,
  ): Promise<void> {
    const subject = `Lead acheté : ${leadTitle}`;
    const text = `Vous avez acheté le lead « ${leadTitle} » (${creditsUsed} crédits). Solde actuel : ${balance} crédits.`;
    await this.send(to, subject, text);
  }

  async sendLowCredits(to: string, balance: number): Promise<void> {
    const subject = "Solde de crédits faible – EvalTravaux";
    const text = `Votre solde de crédits EvalTravaux est faible (${balance} crédits). Pensez à recharger pour continuer à recevoir des coordonnées de clients.`;
    await this.send(to, subject, text);
  }

  async sendReviewRequest(
    customerEmail: string,
    professionalName: string,
    leadId: string,
  ): Promise<void> {
    const subject = "Donnez votre avis sur votre prestataire – EvalTravaux";
    const text = `Vos travaux avec ${professionalName} sont terminés. Merci de prendre une minute pour noter votre expérience sur EvalTravaux (lead ${leadId}).`;
    await this.send(customerEmail, subject, text);
  }

  async sendDocumentReminder(
    professionalEmail: string,
    documentType: string,
    expiresAt: Date,
  ): Promise<void> {
    const subject = `Relance : document ${documentType} à renouveler – EvalTravaux`;
    const text = `Votre document réglementaire « ${documentType} » expire le ${expiresAt.toLocaleDateString("fr-FR")}. Merci de le mettre à jour dans votre espace pro.`;
    await this.send(professionalEmail, subject, text);
  }
}
