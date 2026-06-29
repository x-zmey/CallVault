import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PhoneCall, LayoutDashboard, Phone, Building2, MapPin, Users,
  Settings, LogOut, ChevronDown, Menu, X, Activity, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

const adminLinks = [
  { label: 'Dashboard', href: '/portal', icon: LayoutDashboard },
  { label: 'Calls', href: '/portal/calls', icon: Phone },
  { label: 'Pipeline', href: '/portal/pipeline', icon: Activity },
];

const managementLinks = [
  { label: 'Organisations', href: '/portal/admin/organisations', icon: Building2 },
  { label: 'Sites', href: '/portal/admin/sites', icon: MapPin },
  { label: 'Users', href: '/portal/admin/users', icon: Users },
  { label: 'Settings', href: '/portal/admin/settings', icon: Settings },
];

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin, accessibleSites, currentSiteId, setCurrentSite, currentOrgId } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-slate-200">
        <Link to="/" className="flex items-center gap-2.5 no-underline">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
            <PhoneCall className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900 tracking-tight">CallVault</span>
        </Link>
      </div>

      <div className="px-3 py-3 border-b border-slate-200">
        <div className="relative">
          <button
            onClick={() => setOrgDropdownOpen(!orgDropdownOpen)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Building2 className="w-4 h-4 text-slate-400" />
            <span className="flex-1 text-left truncate font-medium">
              {currentOrgId === 'org-healthfirst' ? 'HealthFirst Medical' : 'AusFinance Partners'}
            </span>
            <ChevronDown className={cn('w-4 h-4 text-slate-400 transition-transform', orgDropdownOpen && 'rotate-180')} />
          </button>
          <AnimatePresence>
            {orgDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-slate-200 z-10 overflow-hidden"
              >
                <button
                  onClick={() => { setOrgDropdownOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-primary-50 transition-colors"
                >
                  HealthFirst Medical Group
                </button>
                <button
                  onClick={() => { setOrgDropdownOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-primary-50 transition-colors"
                >
                  AusFinance Partners
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {accessibleSites.length > 0 && (
          <select
            value={currentSiteId ?? ''}
            onChange={(e) => setCurrentSite(e.target.value || null)}
            className="mt-2 w-full text-xs border border-slate-200 rounded-lg px-3 py-1.5 text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          >
            <option value="">All Sites</option>
            {accessibleSites
              .filter((s) => s.organisationId === currentOrgId)
              .map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
          </select>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Analytics</p>
          {adminLinks.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors no-underline',
                  active ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <Icon className="w-4 h-4" />
                {link.label}
                {active && <ChevronRight className="w-3 h-3 ml-auto" />}
              </Link>
            );
          })}
        </div>

        {isAdmin() && (
          <div className="mt-6 space-y-1">
            <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Management</p>
            {managementLinks.map((link) => {
              const Icon = link.icon;
              const active = location.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors no-underline',
                    active ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                  {active && <ChevronRight className="w-3 h-3 ml-auto" />}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-3 py-4 border-t border-slate-200">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
            {user?.fullName.split(' ').map((n) => n[0]).join('')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{user?.fullName}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-danger-600 hover:bg-danger-50 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[280px] bg-white z-50 lg:hidden shadow-xl"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[280px] lg:flex-col bg-white border-r border-slate-200">
        {sidebarContent}
      </aside>

      {/* Main content */}
      <div className="lg:pl-[280px]">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 lg:hidden">
          <div className="flex items-center gap-3 px-4 h-14">
            <button onClick={() => setSidebarOpen(true)} className="p-1.5 text-slate-600">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-primary-600" />
              <span className="font-bold text-slate-900">CallVault</span>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
