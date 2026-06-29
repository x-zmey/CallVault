import { create } from 'zustand';
import type { User, Membership, Site } from '@/lib/types';
import * as api from '@/lib/api';

interface AuthState {
  user: User | null;
  memberships: Membership[];
  accessibleSites: Site[];
  currentOrgId: string | null;
  currentSiteId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setCurrentOrg: (orgId: string) => void;
  setCurrentSite: (siteId: string | null) => void;
  loadSession: () => Promise<void>;
  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
}

const SESSION_KEY = 'callvault_session';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  memberships: [],
  accessibleSites: [],
  currentOrgId: null,
  currentSiteId: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    const user = await api.login(email, password);
    if (!user) return false;

    const memberships = await api.getMembershipsForUser(user.id);
    const accessibleSites = await api.getAccessibleSites(user.id);
    const firstOrgId = memberships[0]?.organisationId ?? null;
    const firstSiteId = memberships.find((m) => m.siteId)?.siteId ?? null;

    const session = { userId: user.id, orgId: firstOrgId, siteId: firstSiteId };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    set({
      user,
      memberships,
      accessibleSites,
      currentOrgId: firstOrgId,
      currentSiteId: firstSiteId,
      isAuthenticated: true,
      isLoading: false,
    });
    return true;
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
    set({
      user: null,
      memberships: [],
      accessibleSites: [],
      currentOrgId: null,
      currentSiteId: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  setCurrentOrg: (orgId: string) => {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? '{}');
    session.orgId = orgId;
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    set({ currentOrgId: orgId, currentSiteId: null });
  },

  setCurrentSite: (siteId: string | null) => {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? '{}');
    session.siteId = siteId;
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    set({ currentSiteId: siteId });
  },

  loadSession: async () => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      set({ isLoading: false });
      return;
    }
    const session = JSON.parse(raw);
    const user = await api.getUser(session.userId);
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      set({ isLoading: false });
      return;
    }

    const memberships = await api.getMembershipsForUser(user.id);
    const accessibleSites = await api.getAccessibleSites(user.id);

    set({
      user,
      memberships,
      accessibleSites,
      currentOrgId: session.orgId,
      currentSiteId: session.siteId,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  hasRole: (role: string) => {
    const { user } = get();
    return user?.role === role;
  },

  isAdmin: () => {
    const { user } = get();
    return user?.role === 'super_admin' || user?.role === 'org_admin';
  },
}));
