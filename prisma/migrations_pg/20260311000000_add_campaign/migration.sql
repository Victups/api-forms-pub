-- AddColumn: identificador de campanha para distinguir leads de diferentes campanhas imobiliárias
ALTER TABLE "form_submissions" ADD COLUMN "campaign" TEXT NOT NULL DEFAULT 'default';

-- Índice para filtrar por campanha
CREATE INDEX "form_submissions_campaign_idx" ON "form_submissions"("campaign");
