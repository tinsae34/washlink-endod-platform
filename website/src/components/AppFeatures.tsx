import { useEffect, useRef, useState } from 'react';
import { 
  Smartphone, 
  MapPin, 
  Clock, 
  CreditCard, 
  Bell, 
  Star,
  Zap,
  Shield,
  ArrowRight
} from 'lucide-react';

const features = [
  {
    icon: <Smartphone className="w-8 h-8" />,
    title: 'One Super App',
    description: 'Laundry, cleaning, car wash — book any service from a single app',
    color: '#10B981',
    gradient: 'from-[#10B981] to-[#059669]'
  },
  {
    icon: <MapPin className="w-8 h-8" />,
    title: 'Find Nearby Providers',
    description: 'See service providers near you sorted by distance and ratings',
    color: '#3B82F6',
    gradient: 'from-[#3B82F6] to-[#2563EB]'
  },
  {
    icon: <Clock className="w-8 h-8" />,
    title: 'Real-Time Tracking',
    description: 'Track your order status from pickup to delivery in real-time',
    color: '#F59E0B',
    gradient: 'from-[#F59E0B] to-[#D97706]'
  },
  {
    icon: <CreditCard className="w-8 h-8" />,
    title: 'Easy Payments',
    description: 'Secure in-app payments with multiple payment options',
    color: '#8B5CF6',
    gradient: 'from-[#8B5CF6] to-[#7C3AED]'
  },
  {
    icon: <Bell className="w-8 h-8" />,
    title: 'Instant Notifications',
    description: 'Get notified when your order is picked up, processed & delivered',
    color: '#EC4899',
    gradient: 'from-[#EC4899] to-[#DB2777]'
  },
  {
    icon: <Star className="w-8 h-8" />,
    title: 'Rate & Review',
    description: 'Rate your experience and help others find the best providers',
    color: '#F97316',
    gradient: 'from-[#F97316] to-[#EA580C]'
  },
  {
    icon: <Zap className="w-8 h-8" />,
    title: 'Express Service',
    description: 'Need it fast? Get express 24-hour or same-day service options',
    color: '#06B6D4',
    gradient: 'from-[#06B6D4] to-[#0891B2]'
  },
  {
    icon: <Shield className="w-8 h-8" />,
    title: 'Quality Guaranteed',
    description: 'Every service is backed by our satisfaction guarantee',
    color: '#22C55E',
    gradient: 'from-[#22C55E] to-[#16A34A]'
  }
];

export default function AppFeatures() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 20,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 20
    });
    setHoveredFeature(index);
  };

  return (
    <section ref={sectionRef} className="py-24 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-0 w-72 h-72 bg-[#10B981]/5 rounded-full filter blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-[#3B82F6]/5 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header with Animation */}
        <div className={`text-center mb-20 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#10B981]/10 to-[#3B82F6]/10 text-[#10B981] font-bold text-sm mb-6 border border-[#10B981]/20">
            <Zap className="w-4 h-4" />
            WHY DOWNLOAD THE APP?
          </span>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Everything You Need in{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">
              One App
            </span>
          </h2>
          <p className="text-xl text-white/60 max-w-3xl mx-auto leading-relaxed">
            The Endode app gives you the full Washlink experience — browse services, 
            book instantly, track orders, and manage everything on the go.
          </p>
        </div>

        {/* Features Grid with 3D Hover Effect */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`transition-all duration-700 ${
                isVisible 
                  ? 'opacity-100 translate-y-0' 
                  : 'opacity-0 translate-y-20'
              }`}
              style={{ transitionDelay: `${index * 75}ms` }}
              onMouseMove={(e) => handleMouseMove(e, index)}
              onMouseLeave={() => setHoveredFeature(null)}
            >
              <div
                className="group relative bg-white/5 backdrop-blur-sm rounded-3xl p-6 hover:shadow-2xl transition-all duration-500 border border-white/10 hover:border-white/25 overflow-hidden cursor-pointer"
                style={{
                  transform: hoveredFeature === index 
                    ? `perspective(1000px) rotateX(${-mousePosition.y}deg) rotateY(${mousePosition.x}deg) translateZ(20px)` 
                    : 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)',
                  transformStyle: 'preserve-3d'
                }}
              >
                {/* Dynamic Gradient Background */}
                <div 
                  className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-500"
                  style={{ background: `linear-gradient(135deg, ${feature.color}, transparent)` }}
                />

                {/* Animated Icon Container */}
                <div className="relative mb-6">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 relative z-10"
                    style={{ 
                      background: `linear-gradient(135deg, ${feature.color}15, ${feature.color}05)`,
                      color: feature.color,
                      boxShadow: hoveredFeature === index ? `0 20px 40px ${feature.color}25` : 'none'
                    }}
                  >
                    {feature.icon}
                  </div>
                  {/* Glow Effect */}
                  <div 
                    className="absolute inset-0 w-16 h-16 rounded-2xl blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500"
                    style={{ backgroundColor: feature.color }}
                  />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text transition-all duration-300"
                    style={{
                      backgroundImage: hoveredFeature === index 
                        ? `linear-gradient(to right, ${feature.color}, ${feature.color}dd)` 
                        : 'none'
                    }}>
                  {feature.title}
                </h3>
                <p className="text-white/60 leading-relaxed text-sm">
                  {feature.description}
                </p>

                {/* Corner Accent */}
                <div 
                  className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full opacity-0 group-hover:opacity-10 transition-all duration-700"
                  style={{ backgroundColor: feature.color }}
                />

                {/* Index Number */}
                <div className="absolute top-4 right-4 text-5xl font-bold text-white/5 group-hover:text-white/10 transition-colors">
                  {String(index + 1).padStart(2, '0')}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Advanced App Preview Section */}
        <div className={`relative transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-[2.5rem] p-8 md:p-16 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#10B981]/20 via-transparent to-[#3B82F6]/20" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-[#10B981]/10 to-[#3B82F6]/10 rounded-full filter blur-3xl animate-pulse" />
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-16 relative z-10">
              {/* Content Side */}
              <div className="lg:w-1/2">
                <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-white/80 text-sm font-medium mb-6 border border-white/20">
                  App Preview
                </span>
                <h3 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                  Your Services,{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">
                    Simplified
                  </span>
                </h3>
                <p className="text-xl text-white/70 mb-10 leading-relaxed">
                  No more calling around or waiting for quotes. Browse categories, 
                  compare providers, see prices upfront, and book in seconds. 
                  The Endode app puts you in control.
                </p>

                {/* Stats with Glassmorphism */}
                <div className="flex flex-wrap gap-4">
                  {[
                    { label: 'Providers', value: '50+', color: '#10B981' },
                    { label: 'Categories', value: '8', color: '#3B82F6' },
                    { label: 'Users', value: '10K+', color: '#8B5CF6' }
                  ].map((stat, i) => (
                    <div 
                      key={i}
                      className="px-6 py-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105"
                    >
                      <div className="text-2xl font-bold mb-1" style={{ color: stat.color }}>{stat.value}</div>
                      <div className="text-white/60 text-sm">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button className="mt-10 group inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-900 rounded-2xl font-bold hover:shadow-2xl transition-all duration-300 hover:scale-105 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#10B981] to-[#3B82F6] opacity-0 group-hover:opacity-10 transition-opacity" />
                  <span className="relative z-10">Download Now</span>
                  <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-2 transition-transform" />
                </button>
              </div>

              {/* Phone Mockup Side */}
              <div className="lg:w-1/2 flex justify-center">
                <div className="relative">
                  {/* Main Phone */}
                  <div className="w-72 md:w-80 h-[580px] bg-gray-950 rounded-[3rem] p-3 shadow-2xl transform hover:rotate-3 transition-transform duration-700">
                    <div className="w-full h-full bg-gradient-to-b from-[#10B981] to-[#3B82F6] rounded-[2.5rem] overflow-hidden relative">
                      {/* Screen Glow */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      
                      {/* Screen Content */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-8">
                        <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-6 border border-white/30">
                          <span className="text-5xl font-bold">W</span>
                        </div>
                        <h4 className="text-3xl font-bold mb-2">Endode</h4>
                        <p className="text-white/80 text-center text-sm mb-8">
                          Super App for All Your Services
                        </p>
                        
                        {/* Animated UI Elements */}
                        <div className="w-full space-y-3">
                          {[
                            { color: 'bg-white/20', delay: '0s' },
                            { color: 'bg-white/15', delay: '0.1s' },
                            { color: 'bg-white/10', delay: '0.2s' }
                          ].map((item, i) => (
                            <div 
                              key={i}
                              className={`h-14 ${item.color} rounded-xl backdrop-blur-sm animate-pulse`}
                              style={{ animationDelay: item.delay, animationDuration: '2s' }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Floating Badge */}
                      <div className="absolute top-6 right-6 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                        <Star className="w-6 h-6 text-yellow-800" />
                      </div>
                    </div>
                  </div>

                  {/* Floating Elements */}
                  <div className="absolute -top-8 -right-8 w-20 h-20 bg-white rounded-2xl shadow-xl flex items-center justify-center animate-pulse" style={{ animationDelay: '1s' }}>
                    <Zap className="w-8 h-8 text-[#F59E0B]" />
                  </div>
                  <div className="absolute -bottom-4 -left-8 w-16 h-16 bg-[#10B981] rounded-xl shadow-xl flex items-center justify-center animate-pulse" style={{ animationDelay: '0.5s' }}>
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute top-1/2 -right-12 w-14 h-14 bg-[#3B82F6] rounded-full shadow-xl flex items-center justify-center animate-pulse" style={{ animationDelay: '1.5s' }}>
                    <Bell className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
