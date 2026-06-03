-- Alterar id de form_submissions de UUID (TEXT) para SERIAL (INT AUTO_INCREMENT)
-- Preserva dados existentes

-- Criar tabela temporária com nova estrutura
CREATE TABLE "form_submissions_new" (
    "id" SERIAL PRIMARY KEY,
    "campaign" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "perfil" TEXT NOT NULL,
    "objetivo" TEXT NOT NULL,
    "lgpd" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Copiar dados (id será gerado automaticamente)
INSERT INTO "form_submissions_new" ("campaign", "nome", "telefone", "email", "perfil", "objetivo", "lgpd", "createdAt", "updatedAt")
SELECT "campaign", "nome", "telefone", "email", "perfil", "objetivo", "lgpd", "createdAt", "updatedAt"
FROM "form_submissions";

-- Remover tabela antiga e renomear
DROP TABLE "form_submissions";
ALTER TABLE "form_submissions_new" RENAME TO "form_submissions";

-- Recriar índices
CREATE INDEX "form_submissions_campaign_idx" ON "form_submissions"("campaign");
CREATE INDEX "form_submissions_createdAt_idx" ON "form_submissions"("createdAt" DESC);
