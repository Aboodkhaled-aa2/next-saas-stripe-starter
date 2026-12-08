CREATE TABLE "ai_chat_usage" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "included_messages_used" INTEGER NOT NULL DEFAULT 0,
    "extra_messages_used" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ai_chat_usage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ai_chat_usage_userId_created_at_idx"
ON "ai_chat_usage"("userId", "created_at");

CREATE INDEX "ai_chat_usage_userId_status_created_at_idx"
ON "ai_chat_usage"("userId", "status", "created_at");

ALTER TABLE "ai_chat_usage"
ADD CONSTRAINT "ai_chat_usage_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "users"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
