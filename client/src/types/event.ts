// Shared frontend types mirroring drizzle schema inferred types

export interface EventContent {
  id: number;
  eventTitle: string;
  tagline: string | null;
  eventDate: string;
  eventTime: string;
  venue: string;
  heroImageUrl: string | null;
  logoUrl: string | null;
  organizationName: string | null;
  aboutText: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  twitterUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  awardsNominationUrl: string | null;
  popupEnabled: boolean | null;
  popupMessage: string | null;
  popupImageUrl: string | null;
  updatedAt: Date;
}

export interface TicketPackage {
  id: number;
  name: string;
  price: string;
  seats: number;
  features: string[];
  allowInstallments: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface GalleryImage {
  id: number;
  url: string;
  fileKey: string | null;
  caption: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
}
