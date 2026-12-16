import type { BloodGroup } from "@/data/bangladesh";

export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";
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
  matchCriteria: string[];
}
