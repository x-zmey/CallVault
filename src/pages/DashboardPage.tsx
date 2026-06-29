import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, CheckCircle, AlertTriangle, Clock, TrendingUp, TrendingDown, Timer } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import * as api from '@/lib/api';
import { formatDuration, sentimentColor, statusColor } from '@/lib/utils';
import type { CallRecord } from '@/lib/types';
import { PageLoader } from '@/components/ui/Spinner';

interface Stats {
  total: number;
  completed: number;
  processing: number;
  failed: number;
  positive: number;
  negative: number;
  neutral: number;
  avgDuration: number;
}

export function DashboardPage() {
  const { currentOrgId, currentSiteId } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentCalls, setRecentCalls] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentOrgId) return;
    setLoading(true);
    Promise.all([
      api.getCallStats(currentOrgId, currentSiteId ?? undefined),
      api.getCalls({ organisationId: currentOrgId, siteId: currentSiteId ?? undefined }),
    ]).then(([s, c]) => {
      setStats(s);
      setRecentCalls(c.slice(0, 5));
      setLoading(false);
    });
  }, [currentOrgId, currentSiteId]);

  if (loading || !stats) return <PageLoader />;

  const statCards = [
    { label: 'Total Calls', value: stats.total, icon: Phone, color: 'text-primary-600 bg-primary-50' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'text-accent-600 bg-accent-50' },
    { label: 'Processing', value: stats.processing, icon: Clock, color: 'text-warning-600 bg-warning-50' },
    { label: 'Failed', value: stats.failed, icon: AlertTriangle, color: 'text-danger-600 bg-danger-50' },
  ];

  const sentimentCards = [
    { label: 'Positive', value: stats.positive, icon: TrendingUp, pct: stats.completed > 0 ? Math.round((stats.positive / stats.completed) * 100) : 0, color: 'text-accent-600' },
    { label: 'Negative', value: stats.negative, icon: TrendingDown, pct: stats.completed > 0 ? Math.round((stats.negative / stats.completed) * 100) : 0, color: 'text-danger-600' },
    { label: 'Avg Duration', value: formatDuration(stats.avgDuration), icon: Timer, pct: null, color: 'text-primary-600' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of your call analytics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-500">{card.label}</span>
              <div className={`w-9 h-9 rounded-lg ${card.color} flex items-center justify-center`}>
                <card.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        {sentimentCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            className="card p-5"
          >
            <div className="flex items-center gap-3">
              <card.icon className={`w-5 h-5 ${card.color}`} />
              <span className="text-sm font-medium text-slate-500">{card.label}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{card.value}</span>
              {card.pct !== null && <span className="text-sm text-slate-400">{card.pct}% of analysed</span>}
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card"
      >
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Recent Calls</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Customer</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Agent</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Status</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Sentiment</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Duration</th>
              </tr>
            </thead>
            <tbody>
              {recentCalls.map((call) => (
                <tr key={call.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-3.5 text-sm text-slate-900 font-medium">{call.customerName ?? '—'}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-600">{call.agentName ?? '—'}</td>
                  <td className="px-6 py-3.5">
                    <span className={`badge ${statusColor(call.status)}`}>{call.status}</span>
                  </td>
                  <td className="px-6 py-3.5">
                    {call.sentiment ? (
                      <span className={`badge ${sentimentColor(call.sentiment)}`}>{call.sentiment}</span>
                    ) : '—'}
                  </td>
                  <td className="px-6 py-3.5 text-sm text-slate-600 font-mono">{formatDuration(call.duration)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
