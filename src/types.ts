/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SeverityType = 'low' | 'medium' | 'high' | 'critical';

export type ReportStatus =
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'repair_scheduled'
  | 'in_progress'
  | 'repaired'
  | 'closed';

export interface LocationInfo {
  lat: number;
  lng: number;
  address: string;
}

export interface AIAnalysisResult {
  isActualDamage: boolean;
  detectedType: string;
  severity: SeverityType;
  severityExplanation: string;
  confidenceScore: number;
  fraudAlert: boolean;
  fraudReason?: string;
  isEmergency: boolean;
}

export interface Report {
  id: string;
  category: string;
  title: string;
  description: string;
  imageUrl: string;
  location: LocationInfo;
  severity: SeverityType;
  status: ReportStatus;
  confidence: number;
  reporterEmail: string;
  reporterName: string;
  createdAt: string;
  updatedAt: string;
  aiAnalysis: AIAnalysisResult;
  assignedTeam?: string;
  repairNotes?: string;
  repairDate?: string;
  pointsAwarded: boolean;
}

export type UserRole = 'citizen' | 'admin';

export interface UserProfile {
  email: string;
  name: string;
  avatar: string;
  points: number;
  joinedAt: string;
  upiId?: string;
  bankAccount?: string;
  walletAddress?: string;
  role: UserRole;
}

export interface Notification {
  id: string;
  userId: string; // User email
  title: string;
  message: string;
  type: 'report_status' | 'reward' | 'emergency' | 'system';
  reportId?: string;
  isRead: boolean;
  createdAt: string;
}

export type AppNotification = Notification;

export interface RewardRedemption {
  id: string;
  userId: string; // User email
  points: number;
  amount: number; // in Rupees
  method: 'upi' | 'bank' | 'wallet';
  details: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  email: string;
  avatar: string;
  points: number;
  reportsSubmitted: number;
  reportsVerified: number;
}

export interface CivicAnalytics {
  totalReports: number;
  resolvedReports: number;
  activeReports: number;
  emergencyAlerts: number;
  categoryDistribution: { name: string; value: number }[];
  severityDistribution: { name: string; value: number }[];
  monthlyTrend: { month: string; submitted: number; resolved: number }[];
  neighborhoodStats: { neighborhood: string; total: number; resolved: number; active: number }[];
}
