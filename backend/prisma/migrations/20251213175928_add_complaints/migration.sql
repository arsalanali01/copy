-- AlterTable
ALTER TABLE "Request" ADD COLUMN     "dateDue" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "RequestComment" ADD COLUMN     "imageUrl" TEXT;

-- CreateTable
CREATE TABLE "Vendor" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "language" TEXT,
    "memo" TEXT,
    "defaultCheckMemo" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "website" TEXT,
    "address" TEXT,
    "unit" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "country" TEXT,
    "taxIdentityType" TEXT,
    "taxId" TEXT,
    "useDifferentNameForTax" BOOLEAN NOT NULL DEFAULT false,
    "useDifferentAddressForTax" BOOLEAN NOT NULL DEFAULT false,
    "insuranceProvider" TEXT,
    "policyNumber" TEXT,
    "insuranceExpiration" TIMESTAMP(3),
    "onePaymentPerBill" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Complaint" (
    "id" SERIAL NOT NULL,
    "issueType" TEXT NOT NULL,
    "otherIssueDetails" TEXT,
    "locationBuilding" TEXT NOT NULL,
    "locationFloor" TEXT NOT NULL,
    "locationUnit" TEXT NOT NULL,
    "locationCommonArea" TEXT,
    "dateTimeOccurred" TIMESTAMP(3) NOT NULL,
    "frequency" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "isAnonymous" BOOLEAN NOT NULL,
    "desiredOutcome" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "evidenceAttached" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Complaint_pkey" PRIMARY KEY ("id")
);
