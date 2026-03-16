-- CreateTable
CREATE TABLE "ContactRateLimit" (
    "id" TEXT NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "windowStartedAt" TIMESTAMP(3) NOT NULL,
    "blockedUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactRateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ContactRateLimit_fingerprint_key" ON "ContactRateLimit"("fingerprint");

-- CreateIndex
CREATE INDEX "ContactRateLimit_windowStartedAt_idx" ON "ContactRateLimit"("windowStartedAt");

-- CreateIndex
CREATE INDEX "ContactRateLimit_blockedUntil_idx" ON "ContactRateLimit"("blockedUntil");
