export type Role = 'super_admin' | 'org_admin' | 'site_manager' | 'viewer';

export type CallStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type Sentiment = 'positive' | 'neutral' | 'negative' | 'mixed';

export interface Organisation {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Site {
  id: string;
  organisationId: string;
  name: string;
  location: string;
  timezone: string;
  isActive: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Membership {
  id: string;
  userId: string;
  organisationId: string;
  siteId?: string;
  role: Role;
  createdAt: string;
}

export interface CallRecord {
  id: string;
  siteId: string;
  organisationId: string;
  externalCallId: string;
  callerNumber: string;
  receiverNumber: string;
  duration: number;
  recordingUrl?: string;
  status: CallStatus;
  sentiment?: Sentiment;
  summary?: string;
  agentName?: string;
  customerName?: string;
  tags?: string[];
  analysisCompletedAt?: string;
  callTimestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface IngestionJob {
  id: string;
  siteId: string;
  callRecordId: string;
  status: 'queued' | 'downloading' | 'uploading' | 'analyzing' | 'completed' | 'failed';
  retryCount: number;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface AuthSession {
  user: User;
  memberships: Membership[];
  currentOrganisationId: string;
  currentSiteId?: string;
}
