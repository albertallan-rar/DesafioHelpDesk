-- AlterTable
ALTER TABLE "calleds"
ADD COLUMN "serviceId" TEXT,
ADD COLUMN "technicalId" TEXT,
ADD COLUMN "basePrice" DECIMAL(10,2);

-- CreateIndex
CREATE INDEX "calleds_userId_createdAt_idx" ON "calleds"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "calleds_technicalId_idx" ON "calleds"("technicalId");

-- CreateIndex
CREATE INDEX "calleds_serviceId_idx" ON "calleds"("serviceId");

-- AddForeignKey
ALTER TABLE "calleds"
ADD CONSTRAINT "calleds_serviceId_fkey"
FOREIGN KEY ("serviceId") REFERENCES "services"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calleds"
ADD CONSTRAINT "calleds_technicalId_fkey"
FOREIGN KEY ("technicalId") REFERENCES "users"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
