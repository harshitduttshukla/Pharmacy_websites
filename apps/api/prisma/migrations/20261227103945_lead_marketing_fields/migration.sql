-- AlterTable
ALTER TABLE "LeadRequest" ADD COLUMN     "consentAt" TIMESTAMPTZ(3),
ADD COLUMN     "details" JSONB,
ADD COLUMN     "district" TEXT,
ADD COLUMN     "preferredLanguage" TEXT,
ADD COLUMN     "source" TEXT;
