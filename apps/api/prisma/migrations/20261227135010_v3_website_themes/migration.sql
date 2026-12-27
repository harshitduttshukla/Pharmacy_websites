-- AlterTable
ALTER TABLE "WebsiteSettings" ADD COLUMN     "gallery" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "tagline" TEXT,
ADD COLUMN     "taglineHi" TEXT,
ADD COLUMN     "theme" TEXT NOT NULL DEFAULT 'classic';
