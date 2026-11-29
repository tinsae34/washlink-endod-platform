import { useEffect, useRef, useState } from 'react';
import { Apple, Play, CheckCircle2, Sparkles, Gift, Zap, Shield, Smartphone } from 'lucide-react';

const benefits = [
  { icon: <Gift className="w-4 h-4" />, text: 'Welcome Bonus' },
  { icon: <Sparkles className="w-4 h-4" />, text: 'Exclusive App Features' },
  { icon: <Zap className="w-4 h-4" />, text: 'Faster Booking Experience' },
  { icon: <Smartphone className="w-4 h-4" />, text: 'Real-time Order Tracking' },
  { icon: <Shield className="w-4 h-4" />, text: 'Save Favorite Providers' }
];

export default function AppDownloadCTA() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, size: number, delay: number}>>([]);
  const [isHovered, setIsHovered] = useState(false);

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

  // Generate particles
  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  const handleDownload = () => {
    window.open('https://play.google.com/store/apps/details?id=com.kaleb.endodewashlink123newapp', '_blank');
  };

  return (
    <section ref={sectionRef} id="download-app" className="py-24 bg-gray-950 relative overflow-hidden">
      {/* Animated Particle Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full animate-pulse"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              background: `linear-gradient(135deg, #10B981, #3B82F6)`,
              animationDelay: `${particle.delay}s`,
              animationDuration: '4s',
              opacity: 0.3
            }}
          />
        ))}
      </div>

      {/* Gradient Orbs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[#10B981]/30 rounded-full filter blur-[120px] animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#3B82F6]/30 rounded-full filter blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#8B5CF6]/20 rounded-full filter blur-[150px]" />

      <div className="container mx-auto px-4 relative z-10">
        <div className={`max-w-6xl mx-auto transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          {/* Main Card */}
          <div 
            className="relative bg-gradient-to-br from-[#10B981] via-[#3B82F6] to-[#8B5CF6] rounded-[2.5rem] p-1 shadow-2xl"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Inner Glow Effect */}
            <div className={`absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-[2.5rem] transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />

            <div className="relative bg-gray-950/90 backdrop-blur-xl rounded-[2.4rem] p-8 md:p-16 overflow-hidden">
              {/* Animated Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC40Ij48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')]" />
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
                {/* Left Content */}
                <div className="lg:w-1/2 text-center lg:text-left">
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                    <span className="text-white/90 text-sm font-semibold">Limited Time Offer</span>
                  </div>

                  <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                    Get the{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">
                      Endode App
                    </span>{' '}
                    Today
                  </h2>

                  <p className="text-xl text-white/70 mb-8 leading-relaxed">
                    Experience the future of service booking. 
                    Download now and unlock{' '}
                    <span className="font-bold text-yellow-400 text-2xl">Exclusive Benefits</span>{' '}
                    for new users!
                  </p>

                  {/* Benefits Pills */}
                  <div className="flex flex-wrap gap-3 mb-10">
                    {benefits.map((benefit, index) => (
                      <div 
                        key={index}
                        className={`flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full text-white/80 text-sm transition-all duration-500 hover:bg-white/10 hover:scale-105 ${
                          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                        style={{ transitionDelay: `${index * 100}ms` }}
                      >
                        {benefit.icon}
                        {benefit.text}
                      </div>
                    ))}
                  </div>

                  {/* Download Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                    {/* Android Button */}
                    <button
                      onClick={handleDownload}
                      className="group relative flex items-center gap-4 px-8 py-5 bg-white text-gray-900 rounded-2xl font-bold hover:shadow-2xl transition-all duration-300 hover:scale-105 overflow-hidden"
                    >
                      {/* Shine Effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-200/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      
                      <div className="relative w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-left relative z-10">
                        <div className="text-xs text-gray-500 font-medium">Download for</div>
                        <div className="text-lg font-bold">Get on Google Play</div>
                      </div>
                    </button>

                    {/* iOS Button */}
                    <button
                      onClick={() => alert('iOS app coming soon to App Store!')}
                      className="group flex items-center gap-4 px-8 py-5 bg-white/5 backdrop-blur-sm text-white rounded-2xl font-bold hover:bg-white/10 transition-all duration-300 border border-white/20 hover:border-white/30"
                    >
                      <Apple className="w-12 h-12 group-hover:scale-110 transition-transform" />
                      <div className="text-left">
                        <div className="text-xs text-white/60 font-medium">Coming soon to</div>
                        <div className="text-lg font-bold">App Store</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Right - Interactive QR Code / Phone */}
                <div className="lg:w-1/2 flex justify-center">
                  <div className="relative">
                    {/* Main Card — real Play Store QR code */}
                    <div className="w-72 h-72 bg-gradient-to-br from-white to-gray-100 rounded-3xl p-5 shadow-2xl transform hover:scale-105 hover:rotate-3 transition-all duration-500">
                      <div className="w-full h-full bg-white rounded-2xl flex flex-col items-center justify-center relative overflow-hidden p-3">
                        <img
                          src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.kaleb.endodewashlink123newapp&color=0d1117&bgcolor=ffffff&qzone=1&margin=0&format=png"
                          alt="Scan to download Endode on Google Play"
                          className="w-full h-full object-contain"
                        />
                        <p className="absolute bottom-2 text-[10px] font-bold text-gray-500 tracking-widest uppercase">Scan to Download</p>
                      </div>
                    </div>

                    {/* Floating Promo Badge */}
                    <div className="absolute -top-6 -right-6 w-20 h-20 bg-gradient-to-br from-[#10B981] to-[#3B82F6] rounded-2xl flex items-center justify-center shadow-xl animate-bounce">
                      <Sparkles className="w-10 h-10 text-white" />
                    </div>

                    {/* Floating Elements */}
                    <div className="absolute -bottom-4 -left-4 w-14 h-14 bg-[#10B981] rounded-xl flex items-center justify-center shadow-lg animate-pulse" style={{ animationDelay: '0.5s' }}>
                      <CheckCircle2 className="w-7 h-7 text-white" />
                    </div>
                    <div className="absolute top-1/2 -right-8 w-12 h-12 bg-[#3B82F6] rounded-full flex items-center justify-center shadow-lg animate-pulse" style={{ animationDelay: '1s' }}>
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className={`mt-16 flex flex-wrap justify-center gap-8 transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {[
              { icon: <CheckCircle2 className="w-5 h-5" />, text: 'Free Download' },
              { icon: <Shield className="w-5 h-5" />, text: 'No Hidden Fees' },
              { icon: <Shield className="w-5 h-5" />, text: 'Secure Payments' },
              { icon: <Zap className="w-5 h-5" />, text: '24/7 Support' }
            ].map((item, i) => (
              <div 
                key={i}
                className="flex items-center gap-3 px-5 py-3 bg-white/5 backdrop-blur-sm rounded-full text-white/70 border border-white/10 hover:bg-white/10 transition-all duration-300"
              >
                {item.icon}
                <span className="font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </section>
  );
}
