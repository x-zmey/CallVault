import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Database, Shield, Bell, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { resetData } from '@/lib/api';

export function SettingsPage() {
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    if (!confirm('This will reset all data to seed defaults. Continue?')) return;
    setResetting(true);
    await new Promise((r) => setTimeout(r, 500));
    resetData();
    toast.success('Data reset to defaults. Refresh to see changes.');
    setResetting(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">System configuration and preferences</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
              <Settings className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">General</h2>
              <p className="text-xs text-slate-500">Application-wide settings</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-700">Application Name</p>
                <p className="text-xs text-slate-500">Displayed in the header and emails</p>
              </div>
              <input type="text" defaultValue="CallVault" className="input-field w-48" />
            </div>
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-700">Default Timezone</p>
                <p className="text-xs text-slate-500">Used for new sites</p>
              </div>
              <select className="input-field w-48" defaultValue="Australia/Sydney">
                <option>Australia/Sydney</option>
                <option>Australia/Melbourne</option>
                <option>Australia/Brisbane</option>
                <option>Australia/Perth</option>
              </select>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center">
              <Shield className="w-5 h-5 text-accent-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Security</h2>
              <p className="text-xs text-slate-500">Authentication and access controls</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-700">Signed URL Expiry</p>
                <p className="text-xs text-slate-500">How long audio playback URLs remain valid</p>
              </div>
              <select className="input-field w-48" defaultValue="60">
                <option value="30">30 seconds</option>
                <option value="60">60 seconds</option>
                <option value="300">5 minutes</option>
              </select>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-700">Row-Level Security</p>
                <p className="text-xs text-slate-500">Supabase RLS policies are active</p>
              </div>
              <span className="badge bg-accent-100 text-accent-700">Enabled</span>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Notifications</h2>
              <p className="text-xs text-slate-500">Alert preferences</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-700">Pipeline Failure Alerts</p>
                <p className="text-xs text-slate-500">Email when ingestion jobs fail</p>
              </div>
              <label className="relative inline-flex cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-10 h-5 bg-slate-200 peer-checked:bg-primary-600 rounded-full transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-slate-700">Negative Sentiment Alerts</p>
                <p className="text-xs text-slate-500">Notify when calls have negative sentiment</p>
              </div>
              <label className="relative inline-flex cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-10 h-5 bg-slate-200 peer-checked:bg-primary-600 rounded-full transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-danger-50 flex items-center justify-center">
              <Database className="w-5 h-5 text-danger-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Data Management</h2>
              <p className="text-xs text-slate-500">Demo data controls</p>
            </div>
          </div>
          <p className="text-sm text-slate-600 mb-4">
            Reset all local storage data back to the seed defaults. This is useful for demo purposes.
          </p>
          <button onClick={handleReset} disabled={resetting} className="btn-danger">
            {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            Reset All Data
          </button>
        </motion.div>
      </div>
    </div>
  );
}
