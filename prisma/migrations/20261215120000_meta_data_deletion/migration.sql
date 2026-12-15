-- AlterTable
ALTER TABLE `IgAccount` ADD COLUMN `facebookUserId` VARCHAR(64) NULL,
    ADD COLUMN `pageName` VARCHAR(255) NULL,
    ADD COLUMN `profilePictureUrl` TEXT NULL;

-- CreateTable
CREATE TABLE `DataDeletionRequest` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `confirmationCode` VARCHAR(32) NOT NULL,
    `facebookUserId` VARCHAR(64) NOT NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'pending',
    `deletedAccounts` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completedAt` DATETIME(3) NULL,

    UNIQUE INDEX `DataDeletionRequest_confirmationCode_key`(`confirmationCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `IgAccount_facebookUserId_idx` ON `IgAccount`(`facebookUserId`);

