-- AddColumn: identificador de campanha para distinguir leads de diferentes campanhas imobiliárias
-- SQLite: adicionar coluna com DEFAULT para registros existentes
ALTER TABLE "form_submissions" ADD COLUMN "campaign" TEXT NOT NULL DEFAULT 'default';

-- CreateIndex
CREATE INDEX "form_submissions_campaign_idx" ON "form_submissions"("campaign");
