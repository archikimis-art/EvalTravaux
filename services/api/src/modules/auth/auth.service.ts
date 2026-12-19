import { Injectable, BadRequestException, UnauthorizedException } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../../prisma/prisma.service";
import { JwtService } from "@nestjs/jwt";
import { EmailService } from "../email/email.service";
import {
  cleanText,
  honeypotFilled,
  isEmail,
  normalizeFrPhone,
  normalizeSiret,
} from "../intake/validation";

const SALT_ROUNDS = 10;

/** Crédits offerts à l’inscription pour les comptes professionnels (phase gratuite). */
const FREE_WELCOME_CREDITS = 50;

export type RegisterInput = {
  email: string;
  password: string;
  role: UserRole;
  companyName?: string;
  trade?: string;
  city?: string;
  firstName?: string;
  lastName?: string;
  siret?: string;
  phone?: string;
  website?: string;
  extraTrades?: string[];
  interventionZones?: string;
  rgeDeclared?: boolean;
  rgeNumber?: string;
  rgpdConsent?: boolean;
  companyWebsite?: string;
};

export type LoginInput = { email: string; password: string };

export type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
  professionalId?: string;
  customerId?: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
  ) {}

  async register(input: RegisterInput) {
    if (input.role === "ADMIN") {
      throw new BadRequestException("Inscription administrateur interdite.");
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });
    if (existing) {
      throw new BadRequestException("Un compte existe déjà avec cet email.");
    }

    const hashed = await bcrypt.hash(input.password, SALT_ROUNDS);
    const email = input.email.toLowerCase();

    if (input.role === "PROFESSIONAL") {
      if (honeypotFilled(input.companyWebsite)) {
        throw new BadRequestException("Inscription impossible.");
      }
      const companyName = cleanText(input.companyName, 120);
      const trade = cleanText(input.trade, 40);
      const city = cleanText(input.city, 80);
      const siret = normalizeSiret(cleanText(input.siret, 20));
      const phone = normalizeFrPhone(cleanText(input.phone, 30));
      if (!companyName || !trade || !city) {
        throw new BadRequestException("Raison sociale, métier et zone sont obligatoires.");
      }
      if (!isEmail(email)) throw new BadRequestException("Indiquez une adresse e-mail valide.");
      if (!siret) throw new BadRequestException("Le SIRET doit comporter 14 chiffres valides.");
      if (!phone) throw new BadRequestException("Indiquez un numéro de téléphone français.");
      if (input.rgpdConsent !== true) {
        throw new BadRequestException("Le consentement CGU / RGPD est obligatoire.");
      }
      const extraTrades = Array.isArray(input.extraTrades)
        ? input.extraTrades.map((item) => cleanText(item, 40)).filter(Boolean).slice(0, 8)
        : [];
      const website = cleanText(input.website, 200);
      const user = await this.prisma.user.create({
        data: {
          email,
          password: hashed,
          role: "PROFESSIONAL",
          professional: {
            create: {
              companyName,
              trade,
              city,
              siret,
              phone,
              website: website || undefined,
              extraTrades,
              interventionZones: cleanText(input.interventionZones, 240) || city,
              rgeDeclared: Boolean(input.rgeDeclared),
              rgeNumber: cleanText(input.rgeNumber, 40) || undefined,
              validationStatus: "PENDING",
              rgpdConsentAt: new Date(),
              credits: {
                create: { balance: FREE_WELCOME_CREDITS },
              },
            },
          },
        },
        include: { professional: { include: { credits: true } } },
      });
      try {
        await this.emailService.sendProfessionalRegistrationEmails({
          email,
          companyName,
          trade,
          city,
          siret,
        });
      } catch (error) {
        console.error("[Email] inscription pro", error);
      }
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        role: "PROFESSIONAL",
        professionalId: user.professional!.id,
      };
      return {
        access_token: this.jwtService.sign(payload),
        user: { id: user.id, email: user.email, role: user.role },
        professionalId: user.professional!.id,
        validationStatus: "PENDING",
      };
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashed,
        role: "CUSTOMER",
        customer: {
          create: {
            firstName: input.firstName,
            lastName: input.lastName,
            city: input.city,
          },
        },
      },
      include: { customer: true },
    });
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: "CUSTOMER",
      customerId: user.customer!.id,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, role: user.role },
      customerId: user.customer!.id,
    };
  }

  async login(input: LoginInput) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: { professional: true, customer: true },
    });
    if (!user || !(await bcrypt.compare(input.password, user.password))) {
      throw new UnauthorizedException("Email ou mot de passe incorrect.");
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      professionalId: user.professional?.id,
      customerId: user.customer?.id,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, role: user.role },
      professionalId: user.professional?.id ?? undefined,
      customerId: user.customer?.id ?? undefined,
    };
  }

  async validateUser(userId: string): Promise<JwtPayload | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { professional: true, customer: true },
    });
    if (!user) return null;
    return {
      sub: user.id,
      email: user.email,
      role: user.role,
      professionalId: user.professional?.id,
      customerId: user.customer?.id,
    };
  }
}
