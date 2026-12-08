-- AlterTable
ALTER TABLE "Email" ADD COLUMN     "assigneeId" TEXT,
ADD COLUMN     "handledAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Email_assigneeId_handledAt_idx" ON "Email"("assigneeId", "handledAt");

-- AddForeignKey
ALTER TABLE "Email" ADD CONSTRAINT "Email_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
