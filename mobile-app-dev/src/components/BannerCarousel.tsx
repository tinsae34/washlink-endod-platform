import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface BannerItem {
  title: string;
  subtitle: string;
  chips?: string[];
  gradient: string; // tailwind gradient classes
  image?: string; // optional right-side image path from public/
}

interface BannerCarouselProps {
  banners: BannerItem[];
  autoPlayMs?: number;
}

const BannerCarousel: React.FC<BannerCarouselProps> = ({ banners, autoPlayMs = 5000 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const indexRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = () => {
      const current = Math.round(el.scrollLeft / el.clientWidth);
      const clamped = Math.max(0, Math.min(banners.length - 1, current));
      indexRef.current = clamped;
      setIndex(clamped);
    };
    el.addEventListener('scroll', handler, { passive: true });
    return () => el.removeEventListener('scroll', handler as any);
  }, [banners.length]);

  const goTo = (i: number) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  // Auto-play
  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(() => {
      const next = (indexRef.current + 1) % banners.length;
      indexRef.current = next;
      setIndex(next);
      goTo(next);
    }, autoPlayMs);
    return () => clearInterval(id);
  }, [banners.length, autoPlayMs]);

  return (
    <div className="px-4 pt-6 mb-6">
      <div
        ref={containerRef}
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth hide-scrollbar"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {banners.map((b, i) => (
          <div key={i} className="min-w-full snap-start pr-3 last:pr-0">
            <div className={`rounded-2xl p-4 text-white shadow-lg relative overflow-hidden ${b.gradient} min-h-[96px]`}>
              {/* sheen */}
              <motion.div
                className="absolute inset-0 opacity-20"
                style={{
                  background:
                    'radial-gradient(circle at 20% 20%, #fff 0%, transparent 45%), radial-gradient(circle at 80% 80%, #fff 0%, transparent 45%)',
                }}
                animate={{ opacity: [0.15, 0.25, 0.15] }}
                transition={{ duration: 4, repeat: Infinity }}
              />

              <div className="flex items-center">
                <div className="flex-1 pr-3 relative z-10">
                  <div className="text-sm/5 opacity-90">{b.subtitle}</div>
                  <div className="text-lg font-bold leading-tight">{b.title}</div>
                  {b.chips && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      {b.chips.map((c) => (
                        <span
                          key={c}
                          className="px-2 py-1 rounded-full text-[10px] font-semibold bg-white/20 border border-white/30"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  )}

                 
                </div>

                {b.image && (
                  <div className="relative w-28 h-20 flex-shrink-0 z-0">
                    <div className="absolute -left-2 top-2 w-20 h-14 rounded-xl bg-white/20 border border-white/30 shadow-md rotate-[-6deg] overflow-hidden">
                      <img src={b.image} alt="banner" className="w-full h-full object-cover opacity-90" />
                    </div>
                    <div className="absolute right-0 top-0 w-24 h-16 rounded-xl bg-white/30 border border-white/40 shadow-lg rotate-3 overflow-hidden">
                      <img src={b.image} alt="banner" className="w-full h-full object-cover opacity-95" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dots */}
      <div className="mt-3 flex items-center justify-center gap-2">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? 'w-6 bg-emerald-600' : 'w-2 bg-gray-300'
            }`}
          />)
        )}
      </div>
    </div>
  );
};

export default BannerCarousel;


