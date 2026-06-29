import { useRef, useCallback, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const testimonials = [
  {
    name: 'Dr. Karen Walsh',
    role: 'Practice Manager',
    company: 'Bayside Medical Centre, Melbourne',
    avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964ac31?w=100&h=100&fit=crop&crop=face',
    quote: 'CallVault transformed how we handle patient calls. The sentiment analysis helped us identify training gaps in our reception team — patient satisfaction scores improved by 23% in three months.',
    rating: 5,
  },
  {
    name: 'Michael Torres',
    role: 'Operations Director',
    company: 'Pacific Health Network, Sydney',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    quote: 'The multi-site architecture is exactly what we needed. We manage 12 clinics across NSW and every site has their own view while we get the full picture. Australian hosting was non-negotiable for us.',
    rating: 5,
  },
  {
    name: 'Sarah Lin',
    role: 'Head of Compliance',
    company: 'SecureFinance Group, Brisbane',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face',
    quote: 'In financial services, call recording compliance is critical. CallVault gives us audit-ready call logs with signed URL access — our compliance team loves the security model.',
    rating: 5,
  },
  {
    name: 'James Crawford',
    role: 'IT Manager',
    company: 'Horizon Legal Partners, Perth',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    quote: 'Integration took less than a day. The API pulled in our existing recordings seamlessly, and the auto-analysis saved our paralegals roughly 15 hours per week on call reviews.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Customer Experience Lead',
    company: 'TelstraHealth Connect, Adelaide',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    quote: 'The real-time dashboard is a game changer. We can spot negative sentiment trends within hours instead of weeks. Our escalation response time dropped from 48 hours to under 4.',
    rating: 5,
  },
];

export function Testimonials() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'center', skipSnaps: false },
    [Autoplay({ delay: 5000, stopOnInteraction: true })]
  );

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    return () => { emblaApi.off('select', onSelect); };
  }, [emblaApi]);

  return (
    <section className="py-20 sm:py-28 bg-white" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <p className="text-sm font-semibold text-primary-600 uppercase tracking-wider mb-3">Testimonials</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            Trusted by Australian Organisations
          </h2>
          <p className="text-lg text-slate-600">
            See how leading healthcare, finance, and legal teams use CallVault to improve call outcomes.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2 }}
          className="relative"
        >
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {testimonials.map((t, i) => (
                <div key={i} className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] px-3">
                  <div className="h-full p-6 rounded-2xl border border-slate-100 bg-white hover:shadow-md transition-shadow">
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6 italic">"{t.quote}"</p>
                    <div className="flex items-center gap-3 mt-auto">
                      <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" loading="lazy" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                        <p className="text-xs text-slate-500">{t.role}, {t.company}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={scrollPrev} className="p-2 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors" aria-label="Previous">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => emblaApi?.scrollTo(i)}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    i === selectedIndex ? 'bg-primary-600 w-6' : 'bg-slate-300'
                  )}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
            <button onClick={scrollNext} className="p-2 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors" aria-label="Next">
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
