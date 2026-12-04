ALTER TABLE "public"."ai_phone_settings"
ADD COLUMN "vapiAssistantId" TEXT;

CREATE UNIQUE INDEX "ai_phone_settings_vapiAssistantId_key"
ON "public"."ai_phone_settings"("vapiAssistantId");
