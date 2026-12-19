import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { LeadStatus, ProfessionalValidation } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

const LEAD_STATUSES = new Set<string>(Object.values(LeadStatus));
const PRO_STATUSES = new Set<string>(Object.values(ProfessionalValidation));

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async listLeads(limit = 200, status?: string) {
    const take = Math.min(Math.max(limit, 1), 500);
    const leads = await this.prisma.lead.findMany({
      where: status && LEAD_STATUSES.has(status) ? { status: status as LeadStatus } : undefined,
      orderBy: { createdAt: "desc" },
      take,
      include: {
        _count: { select: { professionals: true, leadPurchases: true } },
      },
    });

    return leads.map((lead) => ({
      id: lead.id,
      trackingNumber: lead.trackingNumber,
      title: lead.title,
      description: lead.description,
      trade: lead.trade,
      city: lead.city,
      postalCode: lead.postalCode,
      streetAddress: lead.streetAddress,
      contactFirstName: lead.contactFirstName,
      contactLastName: lead.contactLastName,
      contactEmail: lead.contactEmail,
      contactPhone: lead.contactPhone,
      budgetMin: lead.budgetMin,
      budgetMax: lead.budgetMax,
      estimateMin: lead.estimateMin,
      estimateMax: lead.estimateMax,
      size: lead.size,
      status: lead.status,
      createdAt: lead.createdAt,
      professionalsNotified: lead._count.professionals,
      purchases: lead._count.leadPurchases,
    }));
  }

  async listProfessionals(limit = 200, status?: string) {
    const take = Math.min(Math.max(limit, 1), 500);
    const professionals = await this.prisma.professional.findMany({
      where:
        status && PRO_STATUSES.has(status)
          ? { validationStatus: status as ProfessionalValidation }
          : undefined,
      orderBy: { createdAt: "desc" },
      take,
      include: {
        user: { select: { email: true, createdAt: true } },
        credits: { select: { balance: true }, take: 1, orderBy: { updatedAt: "desc" } },
        _count: { select: { leads: true, leadPurchases: true } },
      },
    });

    return professionals.map((pro) => ({
      id: pro.id,
      companyName: pro.companyName,
      trade: pro.trade,
      extraTrades: pro.extraTrades,
      city: pro.city,
      interventionZones: pro.interventionZones,
      siret: pro.siret,
      phone: pro.phone,
      website: pro.website,
      rgeDeclared: pro.rgeDeclared,
      rgeNumber: pro.rgeNumber,
      email: pro.user.email,
      averageRating: pro.averageRating,
      ratingCount: pro.ratingCount,
      documentsValid: pro.documentsValid,
      validationStatus: pro.validationStatus,
      creditBalance: pro.credits[0]?.balance ?? 0,
      leadsAssigned: pro._count.leads,
      leadsPurchased: pro._count.leadPurchases,
      createdAt: pro.createdAt,
    }));
  }

  async summary() {
    const [leads, professionals, purchases, pendingPros] = await Promise.all([
      this.prisma.lead.count(),
      this.prisma.professional.count(),
      this.prisma.leadPurchase.count(),
      this.prisma.professional.count({ where: { validationStatus: "PENDING" } }),
    ]);
    return { leads, professionals, purchases, pendingPros };
  }

  async updateLeadStatus(id: string, status: string) {
    if (!LEAD_STATUSES.has(status)) throw new BadRequestException("Statut de demande inconnu.");
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException("Demande introuvable.");
    return this.prisma.lead.update({
      where: { id },
      data: { status: status as LeadStatus },
      select: { id: true, status: true, trackingNumber: true },
    });
  }

  async updateProfessionalStatus(id: string, validationStatus: string) {
    if (!PRO_STATUSES.has(validationStatus)) {
      throw new BadRequestException("Statut professionnel inconnu.");
    }
    const professional = await this.prisma.professional.findUnique({ where: { id } });
    if (!professional) throw new NotFoundException("Professionnel introuvable.");
    return this.prisma.professional.update({
      where: { id },
      data: { validationStatus: validationStatus as ProfessionalValidation },
      select: {
        id: true,
        companyName: true,
        trade: true,
        city: true,
        siret: true,
        website: true,
        validationStatus: true,
      },
    });
  }
}
