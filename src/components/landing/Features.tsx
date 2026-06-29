import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  PhoneIncoming, Brain, Lock, Building2, AudioLines, BarChart2,
} from 'lucide-react';

const features = [
  {
    icon: PhoneIncoming,
    title: 'Automated Call Ingestion',
    description: 'Connect your voice API and CallVault automatically retrieves, stores, and queues recordings for analysis. No manual uploads required.',
    color: 'bg-primary-50 text-primary-600',
  },
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    description: 'Every call is processed through advanced analytics — sentiment detection, auto-summarisation, and status tracking delivered in seconds.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: Lock,
    title: 'Australian Data Residency',
    description: 'All recordings, metadata, and analytics are stored exclusively in Australian data centres. Full compliance with local privacy requirements.',
    color: 'bg-accent-50 text-accent-600',
  },
  {
    icon: Building2,
    title: 'Multi-Tenant Architecture',
    description: 'Built for scale from day one. Organisations, sites, and role-based access control ensure data isolation across your entire network.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: AudioLines,
    title: 'Secure Audio Playback',
    description: 'Listen to call recordings on-demand through time-limited signed URLs. Recordings are never publicly accessible — security by default.',
    color: 'bg-rose-50 text-rose-600',
  },
  {
    icon: BarChart2,
    title: 'Real-Time Dashboard',
    description: 'Track call volumes, sentiment trends, and processing status across all your sites in a clean, responsive portal built for busy teams.',
    color: 'bg-cyan-50 text-cyan-600',
  },
];

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group p-6 rounded-2xl border border-slate-100 bg-white hover:shadow-lg hover:border-slate-200 transition-all duration-300"
    >
      <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        <feature.icon className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
    </motion.div>
  );
}

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-28 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-primary-600 uppercase tracking-wider mb-3">Features</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            Everything You Need for Call Intelligence
          </h2>
          <p className="text-lg text-slate-600">
            From ingestion to insight — a complete platform purpose-built for Australian organisations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
