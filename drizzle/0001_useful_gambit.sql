CREATE TABLE `email_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(128) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `email_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_content` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventTitle` varchar(255) NOT NULL DEFAULT 'Gala Dinner 2026',
	`tagline` text,
	`eventDate` varchar(64) NOT NULL DEFAULT '2026-06-12',
	`eventTime` varchar(64) NOT NULL DEFAULT '6:30 PM – 11:00 PM',
	`venue` varchar(255) NOT NULL DEFAULT 'Kingfisher Nest Hotel',
	`heroImageUrl` text,
	`logoUrl` text,
	`organizationName` varchar(255) DEFAULT 'Gala Organizing Committee',
	`aboutText` text,
	`contactEmail` varchar(320) DEFAULT 'info@galadinner.com',
	`contactPhone` varchar(64) DEFAULT '+254 700 000000',
	`twitterUrl` varchar(255),
	`linkedinUrl` varchar(255),
	`instagramUrl` varchar(255),
	`tiktokUrl` varchar(255),
	`awardsNominationUrl` varchar(512),
	`popupEnabled` boolean DEFAULT true,
	`popupMessage` text,
	`popupImageUrl` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_content_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gallery_images` (
	`id` int AUTO_INCREMENT NOT NULL,
	`url` text NOT NULL,
	`fileKey` varchar(512),
	`caption` varchar(255),
	`sortOrder` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gallery_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `partnerships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(32) NOT NULL,
	`organization` varchar(255) NOT NULL,
	`proposal` text,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`adminNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `partnerships_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`registrationId` int NOT NULL,
	`bookingCode` varchar(32) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`paymentMethod` varchar(64) DEFAULT 'M-Pesa',
	`transactionRef` varchar(128),
	`status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
	`verifiedAt` timestamp,
	`verifiedBy` int,
	`emailSent` boolean NOT NULL DEFAULT false,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `registrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookingCode` varchar(32) NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(32) NOT NULL,
	`packageId` int NOT NULL,
	`packageName` varchar(128) NOT NULL,
	`packagePrice` decimal(10,2) NOT NULL,
	`seats` int NOT NULL DEFAULT 1,
	`installmentPercent` int NOT NULL DEFAULT 100,
	`amountDue` decimal(10,2) NOT NULL,
	`status` enum('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `registrations_id` PRIMARY KEY(`id`),
	CONSTRAINT `registrations_bookingCode_unique` UNIQUE(`bookingCode`)
);
--> statement-breakpoint
CREATE TABLE `sponsorships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sponsorName` varchar(255) NOT NULL,
	`sponsorEmail` varchar(320),
	`sponsorPhone` varchar(32) NOT NULL,
	`numberOfStudents` int NOT NULL DEFAULT 1,
	`sponsorshipLevel` int NOT NULL DEFAULT 100,
	`totalAmount` decimal(10,2) NOT NULL,
	`status` enum('pending','confirmed','rejected') NOT NULL DEFAULT 'pending',
	`adminNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sponsorships_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ticket_packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(128) NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`seats` int NOT NULL DEFAULT 1,
	`features` json NOT NULL,
	`allowInstallments` boolean NOT NULL DEFAULT true,
	`isActive` boolean NOT NULL DEFAULT true,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ticket_packages_id` PRIMARY KEY(`id`)
);
