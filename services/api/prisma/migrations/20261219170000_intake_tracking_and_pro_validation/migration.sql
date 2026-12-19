-- AlterEnum
ALTER TYPE "LeadStatus" ADD VALUE IF NOT EXISTS 'QUALIFIED';

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "ProfessionalValidation" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Lead: suivi, questionnaire, estimation, consentement
ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "trackingNumber" TEXT;
ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "questionnaire" JSONB;
ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "estimateMin" INTEGER;
ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "estimateMax" INTEGER;
ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "rgpdConsentAt" TIMESTAMP(3);
CREATE UNIQUE INDEX IF NOT EXISTS "Lead_trackingNumber_key" ON "Lead"("trackingNumber");

-- Professional: inscription complète et validation
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "siret" TEXT;
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "phone" TEXT;
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "website" TEXT;
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "extraTrades" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "interventionZones" TEXT;
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "rgeDeclared" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "rgeNumber" TEXT;
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "validationStatus" "ProfessionalValidation" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "Professional" ADD COLUMN IF NOT EXISTS "rgpdConsentAt" TIMESTAMP(3);

-- Les comptes déjà inscrits restent actifs.
UPDATE "Professional" SET "validationStatus" = 'APPROVED' WHERE "validationStatus" = 'PENDING' AND "createdAt" < NOW();
