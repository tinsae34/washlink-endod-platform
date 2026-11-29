import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Download, Smartphone, Sparkles } from 'lucide-react';

interface PromoSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  highlight: string;
  gradient: string;
}

const promoSlides: PromoSlide[] = [
  {
    id: '1',
    image: 'https://washlinnk.com/hero/Google_AI_Studio_2025-08-21T08_01_17.321Z.png',
    title: 'Get the Full Experience',
    subtitle: 'Download the Endode App for instant booking, tracking & more',
    highlight: 'Available on iOS & Android',
    gradient: 'from-[#10B981] to-[#3B82F6]'
  },
  {
    id: '2',
    image: 'https://washlinnk.com/hero/Gemini_Generated_Image_mz5jmtmz5jmtmz5j.png',
    title: 'Home Services at Your Fingertips',
    subtitle: 'Cleaning, laundry, car wash — all in one super app',
    highlight: '50+ Service Providers',
    gradient: 'from-[#3B82F6] to-[#8B5CF6]'
  },
  {
    id: '3',
    image: 'https://washlinnk.com/hero/Gemini_Generated_Image_3cexa33cexa33cex.png',
    title: 'Professional Home Cleaning',
    subtitle: 'Spotless results every time — book in seconds on the app',
    highlight: 'Live Order Tracking',
    gradient: 'from-[#10B981] to-[#06B6D4]'
  },
  {
    id: '4',
    image: 'https://washlinnk.com/hero/Gemini_Generated_Image_bof49pbof49pbof4.png',
    title: 'Premium Car Care',
    subtitle: 'Professional car washing & detailing services near you',
    highlight: 'Express 30-min Wash',
    gradient: 'from-[#F59E0B] to-[#EF4444]'
  }
];

export default function AppPromoBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goToSlide = useCallback((index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(index);
    setTimeout(() => setIsTransitioning(false), 800);
  }, [isTransitioning]);

  const nextSlide = useCallback(() => {
    goToSlide((currentIndex + 1) % promoSlides.length);
  }, [currentIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide((currentIndex - 1 + promoSlides.length) % promoSlides.length);
  }, [currentIndex, goToSlide]);

  useEffect(() => {
    const timer = setInterval(nextSlide, 6000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const handleDownload = () => {
    const downloadSection = document.getElementById('download-app');
    if (downloadSection) {
      downloadSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const slide = promoSlides[currentIndex];

  return (
    <div className="w-full">

      {/* ── SLIDE CARD ── */}
      <div className="relative w-full rounded-[1.5rem] overflow-hidden shadow-2xl h-[420px] md:h-auto md:aspect-[21/9]">

        {/* Images for all slides — only active one is visible */}
        {promoSlides.map((s, index) => (
          <img
            key={s.id}
            src={s.image}
            alt={s.title}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Mobile gradient: dark bottom */}
        <div className="absolute inset-0 md:hidden bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        {/* Desktop gradient: dark left */}
        <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-gray-900/95 via-gray-900/60 to-gray-900/20" />
        {/* Colour tint */}
        <div className={`absolute inset-0 bg-gradient-to-br ${slide.gradient} opacity-10`} />

        {/* ── MOBILE CONTENT — bottom of card ── */}
        <div className="md:hidden absolute bottom-0 left-0 right-0 p-5">
          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r ${slide.gradient} text-white text-xs font-bold shadow-lg mb-3`}>
            <Sparkles className="w-3 h-3 animate-pulse" />
            {slide.highlight}
          </span>
          <h3 className="text-[1.6rem] font-extrabold text-white mb-1.5 leading-tight" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>
            {slide.title}
          </h3>
          <p className="text-sm text-white/80 mb-4 leading-relaxed" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            {slide.subtitle}
          </p>
          <button
            onClick={handleDownload}
            className={`w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r ${slide.gradient} text-white rounded-2xl font-bold text-sm active:scale-95 transition-transform duration-150`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Download Endode App</span>
            <Download className="w-4 h-4" />
          </button>
        </div>

        {/* ── DESKTOP CONTENT — centred left ── */}
        <div className="hidden md:flex absolute inset-0 items-center">
          <div className="w-full px-12 lg:px-20">
            <div className="max-w-2xl">
              <span className={`inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r ${slide.gradient} text-white text-sm font-bold shadow-lg mb-6`}>
                <Sparkles className="w-4 h-4 animate-pulse" />
                {slide.highlight}
              </span>
              <h3 className="text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
                {slide.title}
              </h3>
              <p className="text-xl text-white/80 mb-8 max-w-lg">
                {slide.subtitle}
              </p>
              <button
                onClick={handleDownload}
                className="group/btn inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-900 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 relative overflow-hidden"
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} opacity-0 group-hover/btn:opacity-10 transition-opacity`} />
                <Smartphone className="w-5 h-5 relative z-10" />
                <span className="relative z-10">Download Endode App</span>
                <Download className="w-5 h-5 relative z-10" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop arrows */}
        <button onClick={prevSlide} className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl items-center justify-center hover:bg-white/20 transition-all">
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <button onClick={nextSlide} className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl items-center justify-center hover:bg-white/20 transition-all">
          <ChevronRight className="w-5 h-5 text-white" />
        </button>

        {/* Desktop dots */}
        <div className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 items-center gap-2">
          {promoSlides.map((_, index) => (
            <button key={index} onClick={() => goToSlide(index)}
              className={`rounded-full transition-all duration-300 ${index === currentIndex ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/40'}`}
            />
          ))}
        </div>
      </div>

      {/* Mobile dots — outside/below the card, no overflow-hidden clipping */}
      <div className="flex md:hidden justify-center items-center gap-2 mt-3">
        {promoSlides.map((_, index) => (
          <button key={index} onClick={() => goToSlide(index)}
            className={`rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'w-8 h-2 bg-gradient-to-r from-[#10B981] to-[#3B82F6]'
                : 'w-2 h-2 bg-white/30'
            }`}
          />
        ))}
      </div>

    </div>
  );
}
