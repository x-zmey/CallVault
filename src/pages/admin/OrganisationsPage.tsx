import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import * as api from '@/lib/api';
import type { Organisation } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Spinner';

export function OrganisationsPage() {
  const [orgs, setOrgs] = useState<Organisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Organisation | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getOrganisations().then((data) => { setOrgs(data); setLoading(false); });
  }, []);

  const openCreate = () => {
    setEditing(null);
    setFormData({ name: '', slug: '' });
    setShowForm(true);
  };

  const openEdit = (org: Organisation) => {
    setEditing(org);
    setFormData({ name: org.name, slug: org.slug });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const updated = await api.updateOrganisation(editing.id, formData);
        setOrgs((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        toast.success('Organisation updated.');
      } else {
        const created = await api.createOrganisation(formData);
        setOrgs((prev) => [...prev, created]);
        toast.success('Organisation created.');
      }
      setShowForm(false);
    } catch {
      toast.error('Operation failed.');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this organisation?')) return;
    await api.deleteOrganisation(id);
    setOrgs((prev) => prev.filter((o) => o.id !== id));
    toast.success('Organisation deleted.');
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Organisations</h1>
          <p className="text-sm text-slate-500 mt-1">Manage client organisations</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Organisation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {orgs.map((org, i) => (
          <motion.div
            key={org.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary-600" />
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(org)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                  <Pencil className="w-3.5 h-3.5 text-slate-400" />
                </button>
                <button onClick={() => handleDelete(org.id)} className="p-1.5 rounded-lg hover:bg-danger-50 transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-danger-500" />
                </button>
              </div>
            </div>
            <h3 className="text-base font-semibold text-slate-900 mb-1">{org.name}</h3>
            <p className="text-sm text-slate-500 font-mono mb-3">{org.slug}</p>
            <p className="text-xs text-slate-400">Created {formatDate(org.createdAt)}</p>
          </motion.div>
        ))}
      </div>

      {/* Form modal */}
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
                  {editing ? 'Edit Organisation' : 'New Organisation'}
                </h2>
                <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-slate-100">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    placeholder="e.g. HealthFirst Medical Group"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    className="input-field font-mono"
                    placeholder="e.g. healthfirst"
                    required
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">
                    Cancel
                  </button>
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
