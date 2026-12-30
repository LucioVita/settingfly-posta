-- AlterTable
ALTER TABLE `User` ADD COLUMN `mercadopagoPreapprovalId` VARCHAR(191) NULL,
    ADD COLUMN `mercadopagoPayerId` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `User_mercadopagoPreapprovalId_idx` ON `User`(`mercadopagoPreapprovalId`);
