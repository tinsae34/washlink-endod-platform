import { useEffect, useRef, useState } from 'react';
import { 
  Shirt, Home, Car, Building2, Sparkles, Leaf, Droplets, Wind,
  ArrowRight, ExternalLink
} from 'lucide-react';

const categories = [
  {
    id: 'laundry',
    name: 'Laundry',
    nameAm: 'ልጫ ቦርሳ',
    icon: <Shirt className="w-8 h-8" />,
    color: '#10B981',
    bgColor: '#ECFDF5',
    description: 'Professional washing, drying & ironing',
    providers: '15+ Providers',
    badge: 'Popular'
  },
  {
    id: 'home_cleaning',
    name: 'Home Cleaning',
    nameAm: 'የቤት ጽዳት',
    icon: <Home className="w-8 h-8" />,
    color: '#3B82F6',
    bgColor: '#EFF6FF',
    description: 'Deep cleaning for your living space',
    providers: '8+ Providers',
    badge: 'New'
  },
  {
    id: 'car_wash',
    name: 'Car Wash',
    nameAm: 'መኪና ማጠቢያ',
    icon: <Car className="w-8 h-8" />,
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    description: 'Interior & exterior car detailing',
    providers: '12+ Providers',
    badge: 'Express'
  },
  {
    id: 'office_cleaning',
    name: 'Office Cleaning',
    nameAm: 'የቢሮ ጽዳት',
    icon: <Building2 className="w-8 h-8" />,
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    description: 'Commercial space maintenance',
    providers: '5+ Providers',
    badge: 'Corporate'
  },
  {
    id: 'premium_care',
    name: 'Premium Care',
    nameAm: 'ፕሪሚየም አገልግሎት',
    icon: <Sparkles className="w-8 h-8" />,
    color: '#EC4899',
    bgColor: '#FDF2F8',
    description: 'Delicate fabrics & special garments',
    providers: '6+ Providers',
    badge: 'Premium'
  },
  {
    id: 'eco_cleaning',
    name: 'Eco Cleaning',
    nameAm: 'ኢኮ ጽዳት',
    icon: <Leaf className="w-8 h-8" />,
    color: '#22C55E',
    bgColor: '#F0FDF4',
    description: 'Environment-friendly cleaning',
    providers: '4+ Providers',
    badge: 'Eco'
  },
  {
    id: 'dry_cleaning',
    name: 'Dry Cleaning',
    nameAm: 'ደረቅ ማጠቢያ',
    icon: <Droplets className="w-8 h-8" />,
    color: '#06B6D4',
    bgColor: '#ECFEFF',
    description: 'Chemical-free fabric care',
    providers: '10+ Providers',
    badge: 'Safe'
  },
  {
    id: 'ironing',
    name: 'Ironing',
    nameAm: 'መጥረግ',
    icon: <Wind className="w-8 h-8" />,
    color: '#EF4444',
    bgColor: '#FEF2F2',
    description: 'Professional press & fold',
    providers: '18+ Providers',
    badge: 'Fast'
  }
];

export default function ServiceCategoriesShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToDownload = () => {
    document.getElementById('download-app')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} className="py-10 md:py-24 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-[#10B981]/5 rounded-full filter blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#3B82F6]/5 rounded-full filter blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header with Reveal Animation */}
        <div className={`text-center mb-8 md:mb-20 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-100 translate-y-0'}`}>
          <span className="inline-flex items-center gap-2 px-4 md:px-5 py-1.5 md:py-2 rounded-full bg-gradient-to-r from-[#10B981]/10 to-[#3B82F6]/10 text-[#10B981] font-bold text-xs md:text-sm mb-4 md:mb-6 border border-[#10B981]/20">
            <Sparkles className="w-4 h-4" />
            AVAILABLE ON THE APP
          </span>
          <h2 className="text-2xl md:text-6xl font-bold text-white mb-4 md:mb-6">
            Services at Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">
              Fingertips
            </span>
          </h2>
          <p className="text-sm md:text-xl text-white/60 max-w-3xl mx-auto leading-relaxed">
            From laundry to home cleaning, car wash to office maintenance — 
            find trusted providers for all your needs in one place.
          </p>
        </div>

        {/* Categories Grid with Stagger Animation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {categories.map((category, index) => (
            <div
              key={category.id}
              className="group relative transition-all duration-700 opacity-100"
              style={{ transitionDelay: `${index * 50}ms` }}
              onMouseEnter={() => setHoveredCard(category.id)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              {/* 3D Card Container */}
              <div 
                className="relative bg-white/5 backdrop-blur-sm rounded-3xl p-6 border border-white/10 cursor-pointer overflow-hidden transition-all duration-500 hover:shadow-2xl hover:border-white/25 hover:-translate-y-2"
                onClick={scrollToDownload}
                style={{
                  transform: hoveredCard === category.id 
                    ? 'perspective(1000px) rotateX(5deg) rotateY(-5deg) scale(1.02)' 
                    : 'perspective(1000px) rotateX(0) rotateY(0) scale(1)',
                  transformStyle: 'preserve-3d'
                }}
              >
                {/* Animated Gradient Border */}
                <div 
                  className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: `linear-gradient(135deg, ${category.color}20, transparent 50%)`,
                  }}
                />

                {/* Floating Icon with Glow */}
                <div className="relative mb-6">
                  <div
                    className="w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10"
                    style={{ 
                      backgroundColor: category.bgColor,
                      color: category.color,
                      boxShadow: hoveredCard === category.id ? `0 20px 40px ${category.color}30` : 'none'
                    }}
                  >
                    {category.icon}
                  </div>
                  {/* Glow Effect */}
                  <div 
                    className="absolute inset-0 w-20 h-20 rounded-2xl blur-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"
                    style={{ backgroundColor: category.color }}
                  />
                </div>

                {/* Content with Enhanced Typography */}
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r transition-all duration-300"
                      style={{
                        backgroundImage: hoveredCard === category.id 
                          ? `linear-gradient(to right, ${category.color}, ${category.color}dd)` 
                          : 'none'
                      }}>
                    {category.name}
                  </h3>
                  <p className="text-white/60 text-sm mb-5 leading-relaxed">
                    {category.description}
                  </p>

                  {/* Promotional Badges */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/10 text-white/60">
                      {category.providers}
                    </span>
                    <span 
                      className="text-xs font-bold px-3 py-1.5 rounded-full text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      {category.badge}
                    </span>
                  </div>
                </div>

                {/* Corner Decoration */}
                <div 
                  className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full opacity-0 group-hover:opacity-10 transition-all duration-700 group-hover:scale-150"
                  style={{ backgroundColor: category.color }}
                />

                {/* Arrow Indicator */}
                <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-1">
                  <ExternalLink className="w-4 h-4 text-white/60" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Animated Bottom CTA */}
        <div className="mt-10 md:mt-20 text-center">
          <p className="text-white/60 mb-8 text-lg">
            And many more services coming soon — carpet cleaning, sofa shampooing, 
            window cleaning, and more!
          </p>
          <button
            onClick={scrollToDownload}
            className="group inline-flex items-center gap-4 px-10 py-5 bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white rounded-2xl font-bold text-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 relative overflow-hidden"
          >
            {/* Button Shine Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            
            <span className="relative z-10">Explore All Services in App</span>
            <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute left-10 top-1/4 w-4 h-4 bg-[#10B981] rounded-full animate-pulse opacity-20" />
      <div className="absolute right-20 top-1/3 w-6 h-6 bg-[#3B82F6] rounded-full animate-pulse opacity-20" style={{ animationDelay: '1s' }} />
      <div className="absolute left-1/4 bottom-1/4 w-3 h-3 bg-[#8B5CF6] rounded-full animate-pulse opacity-20" style={{ animationDelay: '2s' }} />
    </section>
  );
}
