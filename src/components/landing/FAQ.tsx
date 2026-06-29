import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'Where is my data stored?',
    a: 'All data — recordings, metadata, and analytics results — is stored exclusively in Australian data centres (Sydney region). We use Supabase (Sydney) for database and auth, and Australian-region object storage for audio files. Data never leaves Australian borders.',
  },
  {
    q: 'How does the call ingestion work?',
    a: 'CallVault connects to your existing voice API via REST. Our background workers run on Australian infrastructure (Fly.io, Sydney) and continuously poll for new recordings, download them securely, store them in encrypted object storage, and submit them for AI analysis.',
  },
  {
    q: 'What analytics do you provide?',
    a: 'Each call is processed to extract: sentiment (positive, neutral, negative, mixed), a concise AI-generated summary, status tracking, call duration, and custom tags. We plan to add topic detection and compliance flagging in future releases.',
  },
  {
    q: 'How is audio playback secured?',
    a: 'Recordings are never publicly accessible. When a user requests playback, we generate a short-lived signed URL (valid for 60 seconds) that provides temporary, authenticated access. All access is logged and auditable.',
  },
  {
    q: 'Can I use CallVault across multiple sites?',
    a: 'Absolutely. CallVault is built multi-tenant from day one. You can manage multiple organisations, each with multiple sites. Role-based access control ensures users only see data for their authorised sites.',
  },
  {
    q: 'What voice platforms do you integrate with?',
    a: 'We integrate with any platform that provides a REST API for call recordings. Specific integrations are configured during onboarding. Contact our team for details on your specific provider.',
  },
  {
    q: 'Is there an API available?',
    a: 'Yes, Professional and Enterprise plans include full API access. You can programmatically retrieve call records, analytics results, and generate signed playback URLs. API documentation is provided with your account.',
  },
  {
    q: 'What compliance standards does CallVault meet?',
    a: 'CallVault is designed with Australian Privacy Principles (APPs) in mind. Enterprise plans include compliance reporting, audit logs, and custom data retention policies. We can work with your compliance team on specific requirements.',
  },
];

function FAQItem({ faq, index }: { faq: typeof faqs[0]; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="border-b border-slate-200 last:border-0"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left gap-4"
      >
        <span className="text-base font-medium text-slate-900">{faq.q}</span>
        <ChevronDown className={cn('w-5 h-5 text-slate-400 flex-shrink-0 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQ() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <section id="faq" className="py-20 sm:py-28 bg-white" ref={ref}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-14"
        >
          <p className="text-sm font-semibold text-primary-600 uppercase tracking-wider mb-3">FAQ</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
        </motion.div>

        <div className="divide-y divide-slate-200 border-t border-slate-200">
          {faqs.map((faq, i) => (
            <FAQItem key={i} faq={faq} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
