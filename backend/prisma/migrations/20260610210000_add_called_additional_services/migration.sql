-- CreateTable
CREATE TABLE "called_additional_services" (
    "id" TEXT NOT NULL,
    "calledId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "called_additional_services_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "called_additional_services_price_check" CHECK ("price" >= 0)
);

-- CreateIndex
CREATE INDEX "called_additional_services_calledId_idx"
ON "called_additional_services"("calledId");

-- AddForeignKey
ALTER TABLE "called_additional_services"
ADD CONSTRAINT "called_additional_services_calledId_fkey"
FOREIGN KEY ("calledId") REFERENCES "calleds"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
