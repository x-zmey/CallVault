import { delay, generateId } from './utils';
import type {
  Organisation, Site, User, Membership, CallRecord, IngestionJob,
  CallStatus, Sentiment,
} from './types';

const STORAGE_KEY = 'callvault_data';

interface Database {
  organisations: Organisation[];
  sites: Site[];
  users: User[];
  memberships: Membership[];
  calls: CallRecord[];
  ingestionJobs: IngestionJob[];
}

function now(): string {
  return new Date().toISOString();
}

function randomDate(daysBack: number): string {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  d.setHours(Math.floor(Math.random() * 12) + 7, Math.floor(Math.random() * 60));
  return d.toISOString();
}

function randomPhone(): string {
  const prefix = ['02', '03', '07', '08'][Math.floor(Math.random() * 4)];
  const num = Math.floor(10000000 + Math.random() * 90000000);
  return `+61 ${prefix} ${String(num).slice(0, 4)} ${String(num).slice(4)}`;
}

const SEED_DATA: Database = (() => {
  const orgId = 'org-healthfirst';
  const org: Organisation = {
    id: orgId,
    name: 'HealthFirst Medical Group',
    slug: 'healthfirst',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-06-01T00:00:00Z',
  };

  const org2Id = 'org-ausfinance';
  const org2: Organisation = {
    id: org2Id,
    name: 'AusFinance Partners',
    slug: 'ausfinance',
    createdAt: '2024-03-10T00:00:00Z',
    updatedAt: '2024-07-01T00:00:00Z',
  };

  const sites: Site[] = [
    { id: 'site-syd-cbd', organisationId: orgId, name: 'Sydney CBD Clinic', location: 'Sydney, NSW', timezone: 'Australia/Sydney', isActive: true, createdAt: '2024-01-20T00:00:00Z' },
    { id: 'site-melb-south', organisationId: orgId, name: 'Melbourne Southbank', location: 'Melbourne, VIC', timezone: 'Australia/Melbourne', isActive: true, createdAt: '2024-02-05T00:00:00Z' },
    { id: 'site-bris-north', organisationId: orgId, name: 'Brisbane Northside', location: 'Brisbane, QLD', timezone: 'Australia/Brisbane', isActive: true, createdAt: '2024-03-15T00:00:00Z' },
    { id: 'site-perth-west', organisationId: orgId, name: 'Perth West End', location: 'Perth, WA', timezone: 'Australia/Perth', isActive: false, createdAt: '2024-04-01T00:00:00Z' },
    { id: 'site-af-sydney', organisationId: org2Id, name: 'AusFinance Sydney HQ', location: 'Sydney, NSW', timezone: 'Australia/Sydney', isActive: true, createdAt: '2024-03-15T00:00:00Z' },
    { id: 'site-af-melb', organisationId: org2Id, name: 'AusFinance Melbourne', location: 'Melbourne, VIC', timezone: 'Australia/Melbourne', isActive: true, createdAt: '2024-04-20T00:00:00Z' },
  ];

  const users: User[] = [
    { id: 'user-admin', email: 'admin@callvault.io', fullName: 'Sarah Mitchell', role: 'super_admin', isActive: true, createdAt: '2024-01-01T00:00:00Z', lastLoginAt: now() },
    { id: 'user-orgadmin', email: 'james.chen@healthfirst.com.au', fullName: 'James Chen', role: 'org_admin', isActive: true, createdAt: '2024-01-15T00:00:00Z', lastLoginAt: '2024-12-10T08:30:00Z' },
    { id: 'user-sitemgr1', email: 'emma.williams@healthfirst.com.au', fullName: 'Emma Williams', role: 'site_manager', isActive: true, createdAt: '2024-02-01T00:00:00Z', lastLoginAt: '2024-12-09T14:20:00Z' },
    { id: 'user-viewer1', email: 'liam.murphy@healthfirst.com.au', fullName: 'Liam Murphy', role: 'viewer', isActive: true, createdAt: '2024-03-10T00:00:00Z', lastLoginAt: '2024-12-08T10:00:00Z' },
    { id: 'user-viewer2', email: 'olivia.patel@healthfirst.com.au', fullName: 'Olivia Patel', role: 'viewer', isActive: true, createdAt: '2024-04-05T00:00:00Z', lastLoginAt: '2024-11-30T09:15:00Z' },
    { id: 'user-viewer3', email: 'noah.thompson@healthfirst.com.au', fullName: 'Noah Thompson', role: 'viewer', isActive: false, createdAt: '2024-05-01T00:00:00Z' },
    { id: 'user-sitemgr2', email: 'sophia.nguyen@healthfirst.com.au', fullName: 'Sophia Nguyen', role: 'site_manager', isActive: true, createdAt: '2024-03-20T00:00:00Z', lastLoginAt: '2024-12-10T07:45:00Z' },
    { id: 'user-af-admin', email: 'david.harris@ausfinance.com.au', fullName: 'David Harris', role: 'org_admin', isActive: true, createdAt: '2024-03-10T00:00:00Z', lastLoginAt: '2024-12-05T16:00:00Z' },
    { id: 'user-af-viewer', email: 'mia.brown@ausfinance.com.au', fullName: 'Mia Brown', role: 'viewer', isActive: true, createdAt: '2024-04-01T00:00:00Z', lastLoginAt: '2024-11-28T11:30:00Z' },
    { id: 'user-demo', email: 'demo@callvault.io', fullName: 'Demo User', role: 'viewer', isActive: true, createdAt: '2024-06-01T00:00:00Z', lastLoginAt: now() },
  ];

  const memberships: Membership[] = [
    { id: 'mem-1', userId: 'user-admin', organisationId: orgId, role: 'super_admin', createdAt: '2024-01-01T00:00:00Z' },
    { id: 'mem-2', userId: 'user-admin', organisationId: org2Id, role: 'super_admin', createdAt: '2024-01-01T00:00:00Z' },
    { id: 'mem-3', userId: 'user-orgadmin', organisationId: orgId, role: 'org_admin', createdAt: '2024-01-15T00:00:00Z' },
    { id: 'mem-4', userId: 'user-sitemgr1', organisationId: orgId, siteId: 'site-syd-cbd', role: 'site_manager', createdAt: '2024-02-01T00:00:00Z' },
    { id: 'mem-5', userId: 'user-viewer1', organisationId: orgId, siteId: 'site-syd-cbd', role: 'viewer', createdAt: '2024-03-10T00:00:00Z' },
    { id: 'mem-6', userId: 'user-viewer2', organisationId: orgId, siteId: 'site-melb-south', role: 'viewer', createdAt: '2024-04-05T00:00:00Z' },
    { id: 'mem-7', userId: 'user-viewer3', organisationId: orgId, siteId: 'site-bris-north', role: 'viewer', createdAt: '2024-05-01T00:00:00Z' },
    { id: 'mem-8', userId: 'user-sitemgr2', organisationId: orgId, siteId: 'site-melb-south', role: 'site_manager', createdAt: '2024-03-20T00:00:00Z' },
    { id: 'mem-9', userId: 'user-af-admin', organisationId: org2Id, role: 'org_admin', createdAt: '2024-03-10T00:00:00Z' },
    { id: 'mem-10', userId: 'user-af-viewer', organisationId: org2Id, siteId: 'site-af-sydney', role: 'viewer', createdAt: '2024-04-01T00:00:00Z' },
    { id: 'mem-11', userId: 'user-demo', organisationId: orgId, siteId: 'site-syd-cbd', role: 'viewer', createdAt: '2024-06-01T00:00:00Z' },
  ];

  const agentNames = ['Dr. Rachel Kim', 'Dr. Michael Torres', 'Nurse Sarah Banks', 'Dr. Priya Sharma', 'Admin Officer Jake Reid', 'Dr. Lena Okonkwo', 'Nurse Tom Bradley'];
  const customerNames = ['Margaret Evans', 'Kevin O\'Brien', 'Susan Park', 'Robert Tan', 'Jennifer Lee', 'Andrew Walsh', 'Diane Campbell', 'Patrick Scott', 'Helen Zhang', 'Gary Simmons', 'Maria Costa', 'Peter Hughes'];

  const summaries = [
    'Patient called to reschedule their follow-up appointment from Thursday to next Monday. Confirmed new time slot at 10:30 AM.',
    'Inquiry about blood test results. Agent confirmed results are available and booked a phone consultation with Dr. Sharma for discussion.',
    'New patient registration call. Collected personal details and Medicare information. Booked initial consultation for next week.',
    'Complaint about extended wait time during last visit. Agent apologised, offered priority booking for next appointment.',
    'Prescription refill request for blood pressure medication. Agent confirmed with prescribing doctor and sent e-script to pharmacy.',
    'Insurance pre-approval query for upcoming procedure. Agent provided reference numbers and estimated out-of-pocket costs.',
    'Patient requested transfer of medical records to new specialist. Agent initiated secure transfer process, estimated 3-5 business days.',
    'Follow-up call regarding post-surgery recovery. Patient reported mild discomfort. Agent scheduled nurse callback within 2 hours.',
    'Billing inquiry about discrepancy on last invoice. Agent identified double charge, processed credit note immediately.',
    'Emergency after-hours call redirected to on-call physician. Patient advised to present to ED for chest pain symptoms.',
    'Annual health check booking for family of four. Agent coordinated consecutive appointments for the same morning.',
    'Telehealth consultation request. Agent set up video call link and sent instructions via SMS to patient.',
    'Workplace injury claim discussion. Agent collected incident details and connected patient with workers compensation team.',
    'Mental health check-in call. Patient reported improved sleep patterns. Next psychology appointment confirmed for Friday.',
    'Vaccination booking for travel to Southeast Asia. Agent confirmed required vaccines and scheduled two-visit plan.',
  ];

  const tags = [['appointment', 'reschedule'], ['results', 'consultation'], ['new-patient', 'registration'], ['complaint', 'wait-time'], ['prescription', 'refill'], ['insurance', 'billing'], ['records', 'transfer'], ['post-surgery', 'follow-up'], ['billing', 'correction'], ['emergency', 'after-hours'], ['family', 'health-check'], ['telehealth', 'virtual'], ['workplace', 'injury'], ['mental-health', 'follow-up'], ['vaccination', 'travel']];

  const statuses: CallStatus[] = ['completed', 'completed', 'completed', 'completed', 'completed', 'completed', 'completed', 'processing', 'pending', 'failed'];
  const sentiments: Sentiment[] = ['positive', 'positive', 'neutral', 'neutral', 'neutral', 'negative', 'mixed'];

  const siteIds = ['site-syd-cbd', 'site-melb-south', 'site-bris-north'];
  const calls: CallRecord[] = [];
  for (let i = 0; i < 35; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const siteId = siteIds[Math.floor(Math.random() * siteIds.length)];
    const summaryIdx = i % summaries.length;
    const callDate = randomDate(30);

    calls.push({
      id: `call-${String(i + 1).padStart(3, '0')}`,
      siteId,
      organisationId: orgId,
      externalCallId: `ext-${Math.random().toString(36).slice(2, 10)}`,
      callerNumber: randomPhone(),
      receiverNumber: randomPhone(),
      duration: Math.floor(60 + Math.random() * 600),
      recordingUrl: status === 'completed' ? `https://storage.callvault.io/recordings/rec-${i + 1}.wav` : undefined,
      status,
      sentiment: status === 'completed' ? sentiments[Math.floor(Math.random() * sentiments.length)] : undefined,
      summary: status === 'completed' ? summaries[summaryIdx] : undefined,
      agentName: agentNames[Math.floor(Math.random() * agentNames.length)],
      customerName: customerNames[Math.floor(Math.random() * customerNames.length)],
      tags: status === 'completed' ? tags[summaryIdx] : undefined,
      analysisCompletedAt: status === 'completed' ? new Date(new Date(callDate).getTime() + 300000).toISOString() : undefined,
      callTimestamp: callDate,
      createdAt: callDate,
      updatedAt: callDate,
    });
  }

  calls.sort((a, b) => new Date(b.callTimestamp).getTime() - new Date(a.callTimestamp).getTime());

  const ingestionJobs: IngestionJob[] = calls.slice(0, 12).map((call, i) => ({
    id: `job-${String(i + 1).padStart(3, '0')}`,
    siteId: call.siteId,
    callRecordId: call.id,
    status: call.status === 'completed' ? 'completed' as const :
            call.status === 'processing' ? 'analyzing' as const :
            call.status === 'failed' ? 'failed' as const : 'queued' as const,
    retryCount: call.status === 'failed' ? 3 : 0,
    errorMessage: call.status === 'failed' ? 'Analytics API returned 503: service temporarily unavailable' : undefined,
    startedAt: call.status !== 'pending' ? call.createdAt : undefined,
    completedAt: call.status === 'completed' ? call.analysisCompletedAt : undefined,
    createdAt: call.createdAt,
  }));

  return {
    organisations: [org, org2],
    sites,
    users,
    memberships,
    calls,
    ingestionJobs,
  };
})();

function getDb(): Database {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    return structuredClone(SEED_DATA);
  }
  return JSON.parse(raw);
}

function saveDb(db: Database): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

// Auth
export async function login(email: string, _password: string): Promise<User | null> {
  await delay();
  void _password;
  const db = getDb();
  const user = db.users.find((u) => u.email === email && u.isActive);
  return user ?? null;
}

export async function getMembershipsForUser(userId: string): Promise<Membership[]> {
  await delay();
  const db = getDb();
  return db.memberships.filter((m) => m.userId === userId);
}

// Organisations
export async function getOrganisations(): Promise<Organisation[]> {
  await delay();
  return getDb().organisations;
}

export async function getOrganisation(id: string): Promise<Organisation | undefined> {
  await delay();
  return getDb().organisations.find((o) => o.id === id);
}

export async function createOrganisation(data: Pick<Organisation, 'name' | 'slug'>): Promise<Organisation> {
  await delay();
  const db = getDb();
  const org: Organisation = { ...data, id: `org-${generateId().slice(0, 8)}`, createdAt: now(), updatedAt: now() };
  db.organisations.push(org);
  saveDb(db);
  return org;
}

export async function updateOrganisation(id: string, data: Partial<Pick<Organisation, 'name' | 'slug'>>): Promise<Organisation> {
  await delay();
  const db = getDb();
  const idx = db.organisations.findIndex((o) => o.id === id);
  if (idx === -1) throw new Error('Organisation not found');
  db.organisations[idx] = { ...db.organisations[idx], ...data, updatedAt: now() };
  saveDb(db);
  return db.organisations[idx];
}

export async function deleteOrganisation(id: string): Promise<void> {
  await delay();
  const db = getDb();
  db.organisations = db.organisations.filter((o) => o.id !== id);
  db.sites = db.sites.filter((s) => s.organisationId !== id);
  db.memberships = db.memberships.filter((m) => m.organisationId !== id);
  db.calls = db.calls.filter((c) => c.organisationId !== id);
  saveDb(db);
}

// Sites
export async function getSites(organisationId?: string): Promise<Site[]> {
  await delay();
  const db = getDb();
  if (organisationId) return db.sites.filter((s) => s.organisationId === organisationId);
  return db.sites;
}

export async function getSite(id: string): Promise<Site | undefined> {
  await delay();
  return getDb().sites.find((s) => s.id === id);
}

export async function createSite(data: Pick<Site, 'organisationId' | 'name' | 'location' | 'timezone'>): Promise<Site> {
  await delay();
  const db = getDb();
  const site: Site = { ...data, id: `site-${generateId().slice(0, 8)}`, isActive: true, createdAt: now() };
  db.sites.push(site);
  saveDb(db);
  return site;
}

export async function updateSite(id: string, data: Partial<Pick<Site, 'name' | 'location' | 'timezone' | 'isActive'>>): Promise<Site> {
  await delay();
  const db = getDb();
  const idx = db.sites.findIndex((s) => s.id === id);
  if (idx === -1) throw new Error('Site not found');
  db.sites[idx] = { ...db.sites[idx], ...data };
  saveDb(db);
  return db.sites[idx];
}

export async function deleteSite(id: string): Promise<void> {
  await delay();
  const db = getDb();
  db.sites = db.sites.filter((s) => s.id !== id);
  db.memberships = db.memberships.filter((m) => m.siteId !== id);
  db.calls = db.calls.filter((c) => c.siteId !== id);
  saveDb(db);
}

// Users
export async function getUsers(organisationId?: string): Promise<User[]> {
  await delay();
  const db = getDb();
  if (!organisationId) return db.users;
  const memberUserIds = db.memberships.filter((m) => m.organisationId === organisationId).map((m) => m.userId);
  return db.users.filter((u) => memberUserIds.includes(u.id));
}

export async function getUser(id: string): Promise<User | undefined> {
  await delay();
  return getDb().users.find((u) => u.id === id);
}

export async function createUser(data: Pick<User, 'email' | 'fullName' | 'role'>): Promise<User> {
  await delay();
  const db = getDb();
  const user: User = { ...data, id: `user-${generateId().slice(0, 8)}`, isActive: true, createdAt: now() };
  db.users.push(user);
  saveDb(db);
  return user;
}

export async function updateUser(id: string, data: Partial<Pick<User, 'fullName' | 'email' | 'role' | 'isActive'>>): Promise<User> {
  await delay();
  const db = getDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error('User not found');
  db.users[idx] = { ...db.users[idx], ...data };
  saveDb(db);
  return db.users[idx];
}

export async function deleteUser(id: string): Promise<void> {
  await delay();
  const db = getDb();
  db.users = db.users.filter((u) => u.id !== id);
  db.memberships = db.memberships.filter((m) => m.userId !== id);
  saveDb(db);
}

// Memberships
export async function getMemberships(organisationId: string): Promise<(Membership & { user?: User; site?: Site })[]> {
  await delay();
  const db = getDb();
  return db.memberships
    .filter((m) => m.organisationId === organisationId)
    .map((m) => ({
      ...m,
      user: db.users.find((u) => u.id === m.userId),
      site: m.siteId ? db.sites.find((s) => s.id === m.siteId) : undefined,
    }));
}

export async function createMembership(data: Pick<Membership, 'userId' | 'organisationId' | 'siteId' | 'role'>): Promise<Membership> {
  await delay();
  const db = getDb();
  const mem: Membership = { ...data, id: `mem-${generateId().slice(0, 8)}`, createdAt: now() };
  db.memberships.push(mem);
  saveDb(db);
  return mem;
}

export async function deleteMembership(id: string): Promise<void> {
  await delay();
  const db = getDb();
  db.memberships = db.memberships.filter((m) => m.id !== id);
  saveDb(db);
}

// Calls
export interface CallFilters {
  siteId?: string;
  organisationId?: string;
  status?: CallStatus;
  sentiment?: Sentiment;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'callTimestamp' | 'duration' | 'status' | 'sentiment';
  sortDir?: 'asc' | 'desc';
}

export async function getCalls(filters?: CallFilters): Promise<CallRecord[]> {
  await delay();
  const db = getDb();
  let calls = [...db.calls];

  if (filters?.organisationId) calls = calls.filter((c) => c.organisationId === filters.organisationId);
  if (filters?.siteId) calls = calls.filter((c) => c.siteId === filters.siteId);
  if (filters?.status) calls = calls.filter((c) => c.status === filters.status);
  if (filters?.sentiment) calls = calls.filter((c) => c.sentiment === filters.sentiment);
  if (filters?.dateFrom) calls = calls.filter((c) => c.callTimestamp >= filters.dateFrom!);
  if (filters?.dateTo) calls = calls.filter((c) => c.callTimestamp <= filters.dateTo!);
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    calls = calls.filter((c) =>
      c.summary?.toLowerCase().includes(q) ||
      c.agentName?.toLowerCase().includes(q) ||
      c.customerName?.toLowerCase().includes(q) ||
      c.callerNumber.includes(q)
    );
  }

  const sortBy = filters?.sortBy ?? 'callTimestamp';
  const dir = filters?.sortDir ?? 'desc';
  calls.sort((a, b) => {
    const aVal = a[sortBy] ?? '';
    const bVal = b[sortBy] ?? '';
    if (typeof aVal === 'number' && typeof bVal === 'number') return dir === 'asc' ? aVal - bVal : bVal - aVal;
    return dir === 'asc' ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal));
  });

  return calls;
}

export async function getCall(id: string): Promise<CallRecord | undefined> {
  await delay();
  return getDb().calls.find((c) => c.id === id);
}

export async function getCallStats(organisationId: string, siteId?: string): Promise<{
  total: number;
  completed: number;
  processing: number;
  failed: number;
  positive: number;
  negative: number;
  neutral: number;
  avgDuration: number;
}> {
  await delay();
  const db = getDb();
  let calls = db.calls.filter((c) => c.organisationId === organisationId);
  if (siteId) calls = calls.filter((c) => c.siteId === siteId);

  return {
    total: calls.length,
    completed: calls.filter((c) => c.status === 'completed').length,
    processing: calls.filter((c) => c.status === 'processing').length,
    failed: calls.filter((c) => c.status === 'failed').length,
    positive: calls.filter((c) => c.sentiment === 'positive').length,
    negative: calls.filter((c) => c.sentiment === 'negative').length,
    neutral: calls.filter((c) => c.sentiment === 'neutral').length,
    avgDuration: calls.length > 0 ? Math.round(calls.reduce((s, c) => s + c.duration, 0) / calls.length) : 0,
  };
}

// Ingestion Jobs
export async function getIngestionJobs(siteId?: string): Promise<IngestionJob[]> {
  await delay();
  const db = getDb();
  if (siteId) return db.ingestionJobs.filter((j) => j.siteId === siteId);
  return db.ingestionJobs;
}

export async function retryIngestionJob(id: string): Promise<IngestionJob> {
  await delay();
  const db = getDb();
  const idx = db.ingestionJobs.findIndex((j) => j.id === id);
  if (idx === -1) throw new Error('Job not found');
  db.ingestionJobs[idx] = { ...db.ingestionJobs[idx], status: 'queued', retryCount: db.ingestionJobs[idx].retryCount + 1, errorMessage: undefined };
  saveDb(db);
  return db.ingestionJobs[idx];
}

// Signed URL (mock)
export async function getSignedAudioUrl(callId: string): Promise<string> {
  await delay();
  void callId;
  return `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3`;
}

// Reset
export function resetData(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// Get accessible sites for user
export async function getAccessibleSites(userId: string): Promise<Site[]> {
  await delay();
  const db = getDb();
  const userMemberships = db.memberships.filter((m) => m.userId === userId);
  const orgLevelMemberships = userMemberships.filter((m) => !m.siteId);
  const siteLevelMemberships = userMemberships.filter((m) => m.siteId);

  const accessibleSiteIds = new Set<string>();

  for (const m of orgLevelMemberships) {
    db.sites.filter((s) => s.organisationId === m.organisationId).forEach((s) => accessibleSiteIds.add(s.id));
  }
  for (const m of siteLevelMemberships) {
    if (m.siteId) accessibleSiteIds.add(m.siteId);
  }

  return db.sites.filter((s) => accessibleSiteIds.has(s.id));
}
