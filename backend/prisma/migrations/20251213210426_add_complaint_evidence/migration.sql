-- AlterTable
ALTER TABLE "Complaint" ADD COLUMN     "declinedAt" TIMESTAMP(3),
ADD COLUMN     "evidence" JSONB,
ADD COLUMN     "inProgressAt" TIMESTAMP(3),
ADD COLUMN     "resolvedAt" TIMESTAMP(3);
