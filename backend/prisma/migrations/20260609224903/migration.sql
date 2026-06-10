/*
  Warnings:

  - The `status` column on the `calleds` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `role` column on the `users` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "userRoles" AS ENUM ('ADMIN', 'TECHNICAL', 'USER');

-- CreateEnum
CREATE TYPE "calledStatus" AS ENUM ('OPEN', 'IN_SERVICE', 'CLOSED');

-- AlterTable
ALTER TABLE "calleds" DROP COLUMN "status",
ADD COLUMN     "status" "calledStatus" NOT NULL DEFAULT 'OPEN';

-- AlterTable
ALTER TABLE "users" DROP COLUMN "role",
ADD COLUMN     "role" "userRoles" NOT NULL DEFAULT 'USER';
