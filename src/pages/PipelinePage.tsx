import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, RefreshCw, CheckCircle, AlertTriangle, Clock, Download, Upload, Brain, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import * as api from '@/lib/api';
import type { IngestionJob } from '@/lib/types';
import { useAuthStore } from '@/stores/authStore';
import { formatDateTime, cn } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Spinner';

const statusConfig: Record<string, { icon: typeof Clock; color: string; label: string }> = {
  queued: { icon: Clock, color: 'text-slate-500 bg-slate-100', label: 'Queued' },
  downloading: { icon: Download, color: 'text-primary-600 bg-primary-50', label: 'Downloading' },
  uploading: { icon: Upload, color: 'text-indigo-600 bg-indigo-50', label: 'Uploading' },
  analyzing: { icon: Brain, color: 'text-purple-600 bg-purple-50', label: 'Analysing' },
  completed: { icon: CheckCircle, color: 'text-accent-600 bg-accent-50', label: 'Completed' },
  failed: { icon: AlertTriangle, color: 'text-danger-600 bg-danger-50', label: 'Failed' },
};

export function PipelinePage() {
  const { currentSiteId } = useAuthStore();
  const [jobs, setJobs] = useState<IngestionJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api.getIngestionJobs(currentSiteId ?? undefined).then((data) => {
      setJobs(data);
      setLoading(false);
    });
  }, [currentSiteId]);

  const handleRetry = async (jobId: string) => {
    setRetrying(jobId);
    try {
      const updated = await api.retryIngestionJob(jobId);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      toast.success('Job requeued for retry.');
    } catch {
      toast.error('Failed to retry job.');
    }
    setRetrying(null);
  };

  if (loading) return <PageLoader />;

  const summary = {
    total: jobs.length,
    completed: jobs.filter((j) => j.status === 'completed').length,
    failed: jobs.filter((j) => j.status === 'failed').length,
    active: jobs.filter((j) => ['queued', 'downloading', 'uploading', 'analyzing'].includes(j.status)).length,
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Ingestion Pipeline</h1>
        <p className="text-sm text-slate-500 mt-1">Monitor recording ingestion and analysis jobs</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Jobs', value: summary.total, icon: Activity, color: 'text-primary-600 bg-primary-50' },
          { label: 'Completed', value: summary.completed, icon: CheckCircle, color: 'text-accent-600 bg-accent-50' },
          { label: 'Active', value: summary.active, icon: Clock, color: 'text-warning-600 bg-warning-50' },
          { label: 'Failed', value: summary.failed, icon: AlertTriangle, color: 'text-danger-600 bg-danger-50' },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card p-4"
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg ${card.color} flex items-center justify-center`}>
                <card.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">{card.label}</p>
                <p className="text-xl font-bold text-slate-900">{card.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Job Queue</h2>
          <button
            onClick={() => { setLoading(true); api.getIngestionJobs(currentSiteId ?? undefined).then((d) => { setJobs(d); setLoading(false); }); }}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Job ID</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Call ID</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Status</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Retries</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Created</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Completed</th>
                <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, i) => {
                const config = statusConfig[job.status];
                const Icon = config.icon;
                return (
                  <motion.tr
                    key={job.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-6 py-3.5 text-sm font-mono text-slate-600">{job.id}</td>
                    <td className="px-6 py-3.5 text-sm font-mono text-slate-600">{job.callRecordId}</td>
                    <td className="px-6 py-3.5">
                      <span className={cn('inline-flex items-center gap-1.5 badge', config.color)}>
                        <Icon className="w-3 h-3" />
                        {config.label}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-sm text-slate-600">{job.retryCount}</td>
                    <td className="px-6 py-3.5 text-sm text-slate-500">{formatDateTime(job.createdAt)}</td>
                    <td className="px-6 py-3.5 text-sm text-slate-500">{job.completedAt ? formatDateTime(job.completedAt) : '—'}</td>
                    <td className="px-6 py-3.5 text-right">
                      {job.status === 'failed' && (
                        <button
                          onClick={() => handleRetry(job.id)}
                          disabled={retrying === job.id}
                          className="btn-secondary text-xs px-3 py-1.5"
                        >
                          {retrying === job.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                          Retry
                        </button>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {jobs.some((j) => j.errorMessage) && (
          <div className="px-6 py-4 border-t border-slate-200 bg-danger-50/30">
            <p className="text-xs font-medium text-danger-600 mb-2">Error Details</p>
            {jobs.filter((j) => j.errorMessage).map((j) => (
              <p key={j.id} className="text-xs text-danger-500">
                <span className="font-mono">{j.id}</span>: {j.errorMessage}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
