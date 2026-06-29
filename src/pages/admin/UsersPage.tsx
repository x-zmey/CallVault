import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Pencil, Trash2, X, Loader2, Shield, UserCheck, Eye } from 'lucide-react';
import { toast } from 'sonner';
import * as api from '@/lib/api';
import type { User, Role } from '@/lib/types';
import { formatDate, cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { PageLoader } from '@/components/ui/Spinner';

const roleConfig: Record<Role, { label: string; icon: typeof Shield; color: string }> = {
  super_admin: { label: 'Super Admin', icon: Shield, color: 'bg-purple-100 text-purple-700' },
  org_admin: { label: 'Org Admin', icon: UserCheck, color: 'bg-primary-100 text-primary-700' },
  site_manager: { label: 'Site Manager', icon: Users, color: 'bg-accent-100 text-accent-700' },
  viewer: { label: 'Viewer', icon: Eye, color: 'bg-slate-100 text-slate-600' },
};

export function UsersPage() {
  const { currentOrgId } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [formData, setFormData] = useState({ fullName: '', email: '', role: 'viewer' as Role });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getUsers(currentOrgId ?? undefined).then((data) => { setUsers(data); setLoading(false); });
  }, [currentOrgId]);

  const openCreate = () => {
    setEditing(null);
    setFormData({ fullName: '', email: '', role: 'viewer' });
    setShowForm(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    setFormData({ fullName: user.fullName, email: user.email, role: user.role });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const updated = await api.updateUser(editing.id, formData);
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        toast.success('User updated.');
      } else {
        const created = await api.createUser(formData);
        setUsers((prev) => [...prev, created]);
        toast.success('User created.');
      }
      setShowForm(false);
    } catch {
      toast.error('Operation failed.');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    await api.deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    toast.success('User deleted.');
  };

  const toggleActive = async (user: User) => {
    const updated = await api.updateUser(user.id, { isActive: !user.isActive });
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    toast.success(`User ${updated.isActive ? 'activated' : 'deactivated'}.`);
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-sm text-slate-500 mt-1">Manage user accounts and roles</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">User</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Role</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Status</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Last Login</th>
              <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => {
              const role = roleConfig[user.role];
              const RoleIcon = role.icon;
              return (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs">
                        {user.fullName.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{user.fullName}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className={cn('badge', role.color)}>
                      <RoleIcon className="w-3 h-3 mr-1" />
                      {role.label}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <button
                      onClick={() => toggleActive(user)}
                      className={cn('badge cursor-pointer', user.isActive ? 'bg-accent-100 text-accent-700' : 'bg-slate-100 text-slate-500')}
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-3.5 text-sm text-slate-500">
                    {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Never'}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(user)} className="p-1.5 rounded-lg hover:bg-slate-100">
                        <Pencil className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded-lg hover:bg-danger-50">
                        <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-danger-500" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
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
                <h2 className="text-lg font-semibold text-slate-900">{editing ? 'Edit User' : 'New User'}</h2>
                <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-slate-100">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input type="text" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })} className="input-field">
                    <option value="viewer">Viewer</option>
                    <option value="site_manager">Site Manager</option>
                    <option value="org_admin">Org Admin</option>
                    <option value="super_admin">Super Admin</option>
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
