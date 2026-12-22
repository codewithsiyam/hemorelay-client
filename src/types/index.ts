import type { BloodGroup } from "@/data/bangladesh";

export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";
export type RequestUrgency = "normal" | "urgent" | "critical";
export type FundingStatus = "pending" | "paid" | "failed" | "canceled";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: UserRole;
  status: UserStatus;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  isAvailable: boolean;
  /** Donor-selected pause end date (YYYY-MM-DD). Null/undefined means not paused. */
  pausedUntil?: string | null;
  lastDonationDate?: string | null;
  nextEligibleDate?: string | null;
  createdAt?: string | null;
}

export interface DonationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail?: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  addressLine: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  urgency?: RequestUrgency;
  unitsNeeded?: number;
  status: DonationStatus;
  donorId: string | null;
  donorName: string | null;
  donorEmail: string | null;
  createdAt: string;
  updatedAt: string;
  timeline?: Array<{
    id: string;
    fromStatus: DonationStatus | null;
    toStatus: DonationStatus;
    actorRole: UserRole;
    reason: string | null;
    createdAt: string;
  }>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FundingRecord {
  id: string;
  userId: string;
  userName: string;
  amountPoisha: number;
  amountBdt: number;
  currency: "BDT";
  provider: string;
  transactionId: string;
  status: FundingStatus;
  createdAt: string;
  paidAt: string | null;
}

export interface PublicDonorResult {
  id: string;
  name: string;
  avatar: string | null;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  waitingStatus?: "eligible" | "in_cooldown";
  matchType?: "exact" | "compatible";
  matchCriteria: string[];
}

export interface RequestMessage {
  id: string;
  requestId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  requestId: string;
  donorId: string;
  rating: number;
  message: string;
  createdAt: string;
}

export interface BloodDrive {
  id: string;
  title: string;
  district: string;
  upazila: string;
  venue: string;
  address: string;
  date: string;
  startTime: string;
  endTime: string;
  organizer: string;
  description: string;
  capacity: number | null;
  status: "upcoming" | "completed" | "canceled";
  createdAt: string;
  updatedAt: string;
  registeredCount: number;
  spotsLeft: number | null;
  registered: boolean;
}

export interface ImpactStats {
  completedDonations: number;
  livesImpacted: number;
  lastCompletedAt: string | null;
  lastDonationDate: string | null;
  nextEligibleDate: string | null;
  feedbackCount: number;
  averageRating: number | null;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: "donationRequest" | "user";
  targetId: string;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  resolutionNote: string | null;
  resolvedBy: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  actorId: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  changes: Record<string, unknown>;
  createdAt: string;
}
