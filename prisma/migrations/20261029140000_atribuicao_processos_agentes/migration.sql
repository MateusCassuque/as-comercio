-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'AGENTE';

-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "createdById" TEXT;

-- AlterTable
ALTER TABLE "Processo" ADD COLUMN     "assigneeId" TEXT,
ADD COLUMN     "assignedAt" TIMESTAMP(3),
ADD COLUMN     "createdById" TEXT;

-- CreateIndex
CREATE INDEX "Processo_assigneeId_idx" ON "Processo"("assigneeId");

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Processo" ADD CONSTRAINT "Processo_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Processo" ADD CONSTRAINT "Processo_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
