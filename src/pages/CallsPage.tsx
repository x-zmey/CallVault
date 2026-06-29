import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Play, Pause, X, ChevronDown,
  Phone, Clock, User, FileText, Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import * as api from '@/lib/api';
import type { CallRecord, CallStatus, Sentiment } from '@/lib/types';
import { formatDateTime, formatDuration, sentimentColor, statusColor, cn } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Spinner';
import { Spinner } from '@/components/ui/Spinner';

export function CallsPage() {
  const { currentOrgId, currentSiteId } = useAuthStore();
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CallStatus | ''>('');
  const [sentimentFilter, setSentimentFilter] = useState<Sentiment | ''>('');
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchCalls = useCallback(async () => {
    if (!currentOrgId) return;
    setLoading(true);
    const data = await api.getCalls({
      organisationId: currentOrgId,
      siteId: currentSiteId ?? undefined,
      status: statusFilter || undefined,
      sentiment: sentimentFilter || undefined,
      search: search || undefined,
    });
    setCalls(data);
    setLoading(false);
  }, [currentOrgId, currentSiteId, statusFilter, sentimentFilter, search]);

  useEffect(() => {
    fetchCalls();
  }, [fetchCalls]);

  const handlePlayAudio = async (call: CallRecord) => {
    if (call.status !== 'completed') {
      toast.error('Recording not available for this call.');
      return;
    }
    setSelectedCall(call);
    setAudioLoading(true);
    try {
      const url = await api.getSignedAudioUrl(call.id);
      setAudioUrl(url);
      toast.success('Signed URL generated. Ready to play.');
    } catch {
      toast.error('Failed to generate playback URL.');
    }
    setAudioLoading(false);
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const closePlayer = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setSelectedCall(null);
    setAudioUrl(null);
    setIsPlaying(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Call Records</h1>
        <p className="text-sm text-slate-500 mt-1">Browse, filter, and playback call recordings</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer, agent, or summary..."
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as CallStatus | '')}
                className="input-field pl-10 pr-8 min-w-[140px] appearance-none"
              >
                <option value="">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="processing">Processing</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                value={sentimentFilter}
                onChange={(e) => setSentimentFilter(e.target.value as Sentiment | '')}
                className="input-field pr-8 min-w-[140px] appearance-none"
              >
                <option value="">All Sentiments</option>
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="negative">Negative</option>
                <option value="mixed">Mixed</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <PageLoader />
      ) : calls.length === 0 ? (
        <div className="card p-12 text-center">
          <Phone className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No calls found matching your filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {calls.map((call, i) => (
            <motion.div
              key={call.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="card p-5 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handlePlayAudio(call)}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-sm font-semibold text-slate-900">{call.customerName ?? 'Unknown Caller'}</h3>
                    <span className={`badge ${statusColor(call.status)}`}>{call.status}</span>
                    {call.sentiment && (
                      <span className={`badge ${sentimentColor(call.sentiment)}`}>{call.sentiment}</span>
                    )}
                  </div>

                  {call.summary && (
                    <p className="text-sm text-slate-600 line-clamp-2 mb-2">{call.summary}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDateTime(call.callTimestamp)}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {call.agentName ?? '—'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {call.callerNumber}
                    </span>
                    <span className="font-mono">{formatDuration(call.duration)}</span>
                  </div>

                  {call.tags && call.tags.length > 0 && (
                    <div className="flex gap-1.5 mt-2">
                      {call.tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                          <Tag className="w-2.5 h-2.5" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {call.status === 'completed' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handlePlayAudio(call); }}
                      className="btn-primary text-xs px-4 py-2"
                    >
                      <Play className="w-3 h-3" />
                      Play
                    </button>
                  )}
                  {call.summary && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedCall(call); }}
                      className="btn-secondary text-xs px-4 py-2"
                    >
                      <FileText className="w-3 h-3" />
                      Details
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Audio player / details panel */}
      <AnimatePresence>
        {selectedCall && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 lg:left-[280px] z-40 bg-white border-t border-slate-200 shadow-xl"
          >
            <div className="max-w-5xl mx-auto p-4 sm:p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{selectedCall.customerName}</h3>
                  <p className="text-sm text-slate-500">
                    {formatDateTime(selectedCall.callTimestamp)} &middot; {formatDuration(selectedCall.duration)} &middot; Agent: {selectedCall.agentName}
                  </p>
                </div>
                <button onClick={closePlayer} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {selectedCall.summary && (
                <p className="text-sm text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg">{selectedCall.summary}</p>
              )}

              {audioUrl && (
                <div className="flex items-center gap-4">
                  <button
                    onClick={togglePlayback}
                    disabled={audioLoading}
                    className={cn('w-10 h-10 rounded-full flex items-center justify-center transition-colors', isPlaying ? 'bg-danger-100 text-danger-600' : 'bg-primary-100 text-primary-600')}
                  >
                    {audioLoading ? <Spinner size="sm" /> : isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    onEnded={() => setIsPlaying(false)}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    controls
                    className="flex-1 h-8"
                  />
                </div>
              )}
              {!audioUrl && !audioLoading && selectedCall.status === 'completed' && (
                <button onClick={() => handlePlayAudio(selectedCall)} className="btn-primary text-sm">
                  <Play className="w-4 h-4" />
                  Generate Signed URL & Play
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
