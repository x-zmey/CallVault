import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, Pencil, Trash2, X, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import * as api from '@/lib/api';
import type { Site, Organisation } from '@/lib/types';
import { formatDate, cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { PageLoader } from '@/components/ui/Spinner';

export function SitesPage() {
  const { currentOrgId } = useAuthStore();
  const [sites, setSites] = useState<Site[]>([]);
  const [orgs, setOrgs] = useState<Organisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Site | null>(null);
  const [formData, setFormData] = useState({ name: '', location: '', timezone: 'Australia/Sydney', organisationId: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.getSites(currentOrgId ?? undefined),
      api.getOrganisations(),
    ]).then(([s, o]) => {
      setSites(s);
      setOrgs(o);
      setLoading(false);
    });
  }, [currentOrgId]);

  const openCreate = () => {
    setEditing(null);
    setFormData({ name: '', location: '', timezone: 'Australia/Sydney', organisationId: currentOrgId ?? orgs[0]?.id ?? '' });
    setShowForm(true);
  };

  const openEdit = (site: Site) => {
    setEditing(site);
    setFormData({ name: site.name, location: site.location, timezone: site.timezone, organisationId: site.organisationId });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const updated = await api.updateSite(editing.id, formData);
        setSites((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        toast.success('Site updated.');
      } else {
        const created = await api.createSite(formData);
        setSites((prev) => [...prev, created]);
        toast.success('Site created.');
      }
      setShowForm(false);
    } catch {
      toast.error('Operation failed.');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this site and all associated data?')) return;
    await api.deleteSite(id);
    setSites((prev) => prev.filter((s) => s.id !== id));
    toast.success('Site deleted.');
  };

  const toggleActive = async (site: Site) => {
    const updated = await api.updateSite(site.id, { isActive: !site.isActive });
    setSites((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    toast.success(`Site ${updated.isActive ? 'activated' : 'deactivated'}.`);
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sites</h1>
          <p className="text-sm text-slate-500 mt-1">Manage locations across organisations</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Site
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Site</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Location</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Timezone</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Status</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Created</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sites.map((site, i) => (
              <motion.tr
                key={site.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
              >
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-primary-500" />
                    <span className="text-sm font-medium text-slate-900">{site.name}</span>
                  </div>
                </td>
                <td className="px-6 py-3.5 text-sm text-slate-600">{site.location}</td>
                <td className="px-6 py-3.5 text-sm text-slate-500 font-mono text-xs">{site.timezone}</td>
                <td className="px-6 py-3.5">
                  <button
                    onClick={() => toggleActive(site)}
                    className={cn('badge cursor-pointer', site.isActive ? 'bg-accent-100 text-accent-700' : 'bg-slate-100 text-slate-500')}
                  >
                    {site.isActive ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                    {site.isActive ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-6 py-3.5 text-sm text-slate-500">{formatDate(site.createdAt)}</td>
                <td className="px-6 py-3.5 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => openEdit(site)} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Pencil className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                    <button onClick={() => handleDelete(site.id)} className="p-1.5 rounded-lg hover:bg-danger-50">
                      <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-danger-500" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  {editing ? 'Edit Site' : 'New Site'}
                </h2>
                <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-slate-100">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Organisation</label>
                  <select
                    value={formData.organisationId}
                    onChange={(e) => setFormData({ ...formData, organisationId: e.target.value })}
                    className="input-field"
                    required
                  >
                    {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Site Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                  <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="input-field" placeholder="e.g. Sydney, NSW" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Timezone</label>
                  <select value={formData.timezone} onChange={(e) => setFormData({ ...formData, timezone: e.target.value })} className="input-field">
                    <option value="Australia/Sydney">Australia/Sydney (AEST)</option>
                    <option value="Australia/Melbourne">Australia/Melbourne (AEST)</option>
                    <option value="Australia/Brisbane">Australia/Brisbane (AEST)</option>
                    <option value="Australia/Perth">Australia/Perth (AWST)</option>
                    <option value="Australia/Adelaide">Australia/Adelaide (ACST)</option>
                    <option value="Australia/Darwin">Australia/Darwin (ACST)</option>
                    <option value="Australia/Hobart">Australia/Hobart (AEST)</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
