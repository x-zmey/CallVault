import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Upload, Server, Brain, BarChart3 } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Connect Your Voice API',
    description: 'Link your existing telephony provider. CallVault integrates with major Australian and international voice platforms via REST API.',
    image: 'https://images.unsplash.com/photo-1596524430615-b46475ddff6e?w=600&h=400&fit=crop',
  },
  {
    number: '02',
    icon: Server,
    title: 'Automatic Ingestion',
    description: 'Our background workers continuously poll for new recordings, download them securely, and store them in Australian-region object storage.',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=400&fit=crop',
  },
  {
    number: '03',
    icon: Brain,
    title: 'AI Analysis',
    description: 'Each recording is submitted to our analytics partner for processing. Within seconds, you get sentiment scores, summaries, and categorisation.',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop',
  },
  {
    number: '04',
    icon: BarChart3,
    title: 'Review & Act',
    description: 'Your team accesses results through a secure portal — filter by date, sentiment, or status. Play back recordings on-demand with signed URLs.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop',
  },
];

export function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-white" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-primary-600 uppercase tracking-wider mb-3">How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            Four Steps to Call Intelligence
          </h2>
          <p className="text-lg text-slate-600">
            From raw recordings to actionable insights in minutes, not days.
          </p>
        </div>

        <div className="space-y-16 lg:space-y-24">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className={`flex flex-col ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-10 lg:gap-16`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-5xl font-bold text-primary-100">{step.number}</span>
                  <div className="w-10 h-10 rounded-lg bg-primary-600 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed">{step.description}</p>
              </div>
              <div className="flex-1 w-full">
                <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-100">
                  <img src={step.image} alt={step.title} className="w-full h-[260px] object-cover" loading="lazy" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
