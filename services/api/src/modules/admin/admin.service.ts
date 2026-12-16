import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async listLeads(limit = 100) {
    const take = Math.min(Math.max(limit, 1), 500);
    const leads = await this.prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take,
      include: {
        _count: { select: { professionals: true, leadPurchases: true } },
      },
    });

    return leads.map((lead) => ({
      id: lead.id,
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
      size: lead.size,
      status: lead.status,
      createdAt: lead.createdAt,
      professionalsNotified: lead._count.professionals,
      purchases: lead._count.leadPurchases,
    }));
  }

  async listProfessionals(limit = 200) {
    const take = Math.min(Math.max(limit, 1), 500);
    const professionals = await this.prisma.professional.findMany({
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
      city: pro.city,
      email: pro.user.email,
      averageRating: pro.averageRating,
      ratingCount: pro.ratingCount,
      documentsValid: pro.documentsValid,
      creditBalance: pro.credits[0]?.balance ?? 0,
      leadsAssigned: pro._count.leads,
      leadsPurchased: pro._count.leadPurchases,
      createdAt: pro.createdAt,
    }));
  }

  async summary() {
    const [leads, professionals, purchases] = await Promise.all([
      this.prisma.lead.count(),
      this.prisma.professional.count(),
      this.prisma.leadPurchase.count(),
    ]);
    return { leads, professionals, purchases };
  }
}
