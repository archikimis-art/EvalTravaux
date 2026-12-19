import { BadRequestException, Injectable } from "@nestjs/common";
import { LeadSize, Prisma } from "@prisma/client";
import { EmailService } from "../email/email.service";
import { cleanText, honeypotFilled, isEmail, isPostalCode, normalizeFrPhone } from "../intake/validation";
import { PrismaService } from "../../prisma/prisma.service";

type CreateLeadInput = {
  customerId: string;
  title: string;
  description: string;
  trade: string;
  city: string;
  contactFirstName?: string;
  contactLastName?: string;
  contactEmail?: string;
  contactPhone?: string;
  postalCode?: string;
  streetAddress?: string;
  surface?: number;
  budgetMin?: number;
  budgetMax?: number;
  size: LeadSize;
  questionnaire?: Prisma.InputJsonValue;
  estimateMin?: number;
  estimateMax?: number;
  rgpdConsent?: boolean;
  website?: string;
};

@Injectable()
export class LeadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async createLead(payload: CreateLeadInput) {
    if (honeypotFilled(payload.website)) {
      return {
        id: "ignored",
        trackingNumber: "EVT-IGNORE",
        hasProfessional: false,
        ignored: true,
      };
    }

    const firstName = cleanText(payload.contactFirstName, 80);
    const lastName = cleanText(payload.contactLastName, 80);
    const email = cleanText(payload.contactEmail, 160).toLowerCase();
    const phone = normalizeFrPhone(cleanText(payload.contactPhone, 30));
    const postalCode = cleanText(payload.postalCode, 5);
    const city = cleanText(payload.city, 80);
    const trade = cleanText(payload.trade, 40);
    const description = cleanText(payload.description, 8000);

    if (firstName.length < 2 || lastName.length < 2) {
      throw new BadRequestException("Indiquez votre prénom et votre nom.");
    }
    if (!isEmail(email)) throw new BadRequestException("Indiquez une adresse e-mail valide.");
    if (!phone) throw new BadRequestException("Indiquez un numéro de téléphone français à 10 chiffres.");
    if (!isPostalCode(postalCode)) throw new BadRequestException("Le code postal doit comporter 5 chiffres.");
    if (!city || !trade || description.length < 8) {
      throw new BadRequestException("Métier, ville et description sont obligatoires.");
    }
    if (payload.rgpdConsent !== true) {
      throw new BadRequestException("Le consentement au traitement des données est obligatoire.");
    }

    const trackingNumber = await this.nextTrackingNumber();
    const lead = await this.prisma.lead.create({
      data: {
        customerId: payload.customerId,
        title: cleanText(payload.title, 180) || "Demande de devis travaux",
        description,
        trade,
        city,
        contactFirstName: firstName,
        contactLastName: lastName,
        contactEmail: email,
        contactPhone: phone,
        postalCode,
        streetAddress: cleanText(payload.streetAddress, 160) || undefined,
        surface: payload.surface,
        budgetMin: payload.budgetMin,
        budgetMax: payload.budgetMax,
        size: payload.size,
        trackingNumber,
        questionnaire: payload.questionnaire,
        estimateMin: payload.estimateMin,
        estimateMax: payload.estimateMax,
        rgpdConsentAt: new Date(),
      },
    });

    await this.distributeLeadToProfessionals(lead.id);

    const leadWithPros = await this.prisma.lead.findUnique({
      where: { id: lead.id },
      include: { professionals: { include: { user: true } } },
    });
    const professionalEmails =
      leadWithPros?.professionals
        ?.map((p) => p.user?.email)
        .filter((e): e is string => !!e) ?? [];
    const hasProfessional = professionalEmails.length > 0;

    if (hasProfessional) {
      await this.emailService.sendNewLeadToProfessionals(lead.id, professionalEmails, lead.title);
    }

    await this.safeEmail(() =>
      this.emailService.sendNewLeadAdminAlert({
        id: lead.id,
        trackingNumber,
        title: lead.title,
        trade: lead.trade,
        city: lead.city,
        postalCode: lead.postalCode,
        contactFirstName: lead.contactFirstName,
        contactLastName: lead.contactLastName,
        contactEmail: lead.contactEmail,
        contactPhone: lead.contactPhone,
        budgetMin: lead.budgetMin,
        budgetMax: lead.budgetMax,
        estimateMin: lead.estimateMin,
        estimateMax: lead.estimateMax,
        prosNotified: professionalEmails.length,
      }),
    );

    await this.safeEmail(() =>
      this.emailService.sendLeadConfirmationToCustomer({
        to: email,
        firstName,
        trackingNumber,
        trade: lead.trade,
        city: lead.city,
        hasProfessional,
      }),
    );

    return { ...lead, trackingNumber, hasProfessional };
  }

  async distributeLeadToProfessionals(leadId: string) {
    const lead = await this.prisma.lead.findUnique({
      where: { id: leadId },
    });
    if (!lead) return;

    const professionals = await this.prisma.professional.findMany({
      where: {
        validationStatus: "APPROVED",
        OR: [{ trade: lead.trade }, { extraTrades: { has: lead.trade } }],
      },
    });

    const scored = professionals
      .map((pro) => {
        const zone = `${pro.city} ${pro.interventionZones ?? ""}`.toLowerCase();
        const cityScore = zone.includes(lead.city.toLowerCase()) ? 20 : 0;
        const postal = lead.postalCode?.slice(0, 2) ?? "";
        const deptScore = postal && zone.includes(postal) ? 10 : 0;
        const ratingScore = (pro.averageRating ?? 0) * 10;
        return { pro, score: cityScore + deptScore + ratingScore };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    await Promise.all(
      scored.map(({ pro }) =>
        this.prisma.lead.update({
          where: { id: lead.id },
          data: {
            professionals: {
              connect: { id: pro.id },
            },
          },
        }),
      ),
    );

    if (scored.length > 0) {
      await this.prisma.lead.update({
        where: { id: lead.id },
        data: { status: "ASSIGNED" },
      });
    }

    return scored.map(({ pro, score }) => ({ professionalId: pro.id, score }));
  }

  async getLeadWithProfessionals(id: string) {
    return this.prisma.lead.findUnique({
      where: { id },
      include: {
        professionals: true,
      },
    });
  }

  private async nextTrackingNumber(): Promise<string> {
    const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
      const trackingNumber = `EVT-${day}-${suffix}`;
      const existing = await this.prisma.lead.findUnique({ where: { trackingNumber } });
      if (!existing) return trackingNumber;
    }
    return `EVT-${day}-${Date.now().toString(36).toUpperCase()}`;
  }

  private async safeEmail(task: () => Promise<void>) {
    try {
      await task();
    } catch (error) {
      console.error("[Email] envoi impossible", error);
    }
  }
}
