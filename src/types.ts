export enum UserRole {
  ADMIN = "ADMIN",
  EMPLOYEE = "EMPLOYEE", // Zookeeper / Staff
  VISITOR = "VISITOR",
  SPONSOR = "SPONSOR"
}

export enum UserStatus {
  PENDING = "PENDING",
  ACTIVE = "ACTIVE",
  DEACTIVATED = "DEACTIVATED"
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  failedAttempts: number;
  avatar?: string;
}

export enum AnimalCategory {
  MAMMALS = "Mammals",
  BIRDS = "Birds",
  REPTILES = "Reptiles",
  AMPHIBIANS = "Amphibians",
  FISH = "Fish"
}

export interface HealthRecord {
  id: string;
  date: string;
  recordNote: string;
  veterinarian: string;
}

export interface FeedingSchedule {
  time: string;
  foodType: string;
  quantity: string;
}

export interface Animal {
  id: string;
  name: string;
  species: string;
  category: AnimalCategory;
  location: string;
  imagePath: string;
  isWatchlist: boolean;
  isAnimalOfTheWeek: boolean;
  isArchived: boolean;
  healthRecords: HealthRecord[];
  feedingSchedules: FeedingSchedule[];
}

export interface TicketBooking {
  id: string;
  visitorName: string;
  visitorEmail: string;
  visitDate: string;
  adults: number;
  students: number;
  children: number;
  totalPrice: number;
  status: "PAID" | "PENDING" | "CANCELLED";
}

export enum SponsorshipStatus {
  DRAFT = "Draft",
  PENDING_APPROVAL = "Pending Approval",
  APPROVED = "Approved",
  REJECTED = "Rejected",
  ACTIVE = "Active",
  EXPIRED = "Expired",
  PENDING_RENEWAL = "Pending Renewal"
}

export interface Sponsorship {
  id: string;
  sponsorName: string;
  sponsorEmail: string;
  animalId: string;
  animalName: string;
  tier: "Gold" | "Silver" | "Bronze";
  amount: number;
  status: SponsorshipStatus;
  submittedAt: string;
}

export interface Vacancy {
  id: string;
  title: string;
  description: string;
  type: "Full-Time" | "Part-Time" | "Contract" | "Internship";
  deadline: string;
  isArchived: boolean;
}

export interface JobApplication {
  id: string;
  vacancyId: string;
  vacancyTitle: string;
  applicantName: string;
  applicantEmail: string;
  cvName: string;
  cvBase64?: string;
  submittedAt: string;
}

export interface ZooEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  image?: string;
}

export interface Feedback {
  id: string;
  visitorName: string;
  rating: number; // 1 to 5
  comment: string;
  submittedAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  email: string;
  action: string;
  ipAddress: string;
}
