-- Índice para listagem ordenada por data (otimização para muitos leads)
CREATE INDEX "form_submissions_createdAt_idx" ON "form_submissions"("createdAt" DESC);
