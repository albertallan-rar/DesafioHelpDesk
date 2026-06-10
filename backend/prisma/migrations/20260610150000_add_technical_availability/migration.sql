-- CreateEnum
CREATE TYPE "weekDay" AS ENUM (
    'SUNDAY',
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY'
);

-- CreateTable
CREATE TABLE "technical_availabilities" (
    "id" TEXT NOT NULL,
    "technicalId" TEXT NOT NULL,
    "weekDay" "weekDay" NOT NULL,
    "startMinute" INTEGER NOT NULL,
    "endMinute" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "technical_availabilities_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "technical_availabilities_valid_time_check"
      CHECK ("startMinute" >= 0 AND "endMinute" <= 1440 AND "startMinute" < "endMinute")
);

-- CreateIndex
CREATE UNIQUE INDEX "technical_availabilities_technicalId_weekDay_startMinute_endMinute_key"
ON "technical_availabilities"("technicalId", "weekDay", "startMinute", "endMinute");

-- CreateIndex
CREATE INDEX "technical_availabilities_technicalId_weekDay_idx"
ON "technical_availabilities"("technicalId", "weekDay");

-- AddForeignKey
ALTER TABLE "technical_availabilities"
ADD CONSTRAINT "technical_availabilities_technicalId_fkey"
FOREIGN KEY ("technicalId") REFERENCES "users"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
