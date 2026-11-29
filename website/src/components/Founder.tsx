import { useState, useEffect, useRef } from 'react';
import { Linkedin, Twitter, Mail, Quote, Award, Building2, Globe } from 'lucide-react';

export default function Founder() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 relative overflow-hidden"
    >
      {/* Background Effects */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#10B981]/10 rounded-full filter blur-[120px] translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#3B82F6]/10 rounded-full filter blur-[100px] -translate-x-1/3 translate-y-1/3" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className={`text-center mb-12 md:mb-16 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#10B981]/10 to-[#3B82F6]/10 text-[#10B981] font-bold text-sm border border-[#10B981]/20 mb-6">
            <Award className="w-4 h-4" />
            Leadership
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Meet Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">Founder</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            The visionary behind WashLink's mission to revolutionize home services in Ethiopia
          </p>
        </div>

        {/* Founder Card */}
        <div className={`max-w-5xl mx-auto transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="relative bg-white/5 backdrop-blur-xl rounded-[2rem] border border-white/10 overflow-hidden">
            
            {/* Gradient Accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#10B981] via-[#3B82F6] to-[#8B5CF6]" />
            
            <div className="grid md:grid-cols-[1fr,1.5fr] gap-0">
              {/* Image Side */}
              <div className="relative h-[350px] md:h-auto md:min-h-[500px] overflow-hidden">
                <img
                  src="/yoni.jpg"
                  alt="Yonatan Wube - Founder of WashLink"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/kaleb.jpeg'; // fallback
                  }}
                />
                {/* Image Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-gray-900/80" />
                
                {/* Floating Badge */}
                <div className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-auto">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                    <Building2 className="w-4 h-4 text-[#10B981]" />
                    <span className="text-white text-sm font-medium">CEO & Founder</span>
                  </div>
                </div>
              </div>

              {/* Content Side */}
              <div className="p-8 md:p-12 flex flex-col justify-center">
                {/* Quote Icon */}
                <div className="mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#10B981]/20 to-[#3B82F6]/20 flex items-center justify-center">
                    <Quote className="w-6 h-6 text-[#10B981]" />
                  </div>
                </div>

                {/* Name & Title */}
                <h3 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  Yonatan Wube
                </h3>
                <p className="text-[#10B981] font-medium text-lg mb-6">
                  Founder & Chief Executive Officer
                </p>

                {/* Bio */}
                <div className="space-y-4 text-white/70 leading-relaxed mb-8">
                  <p>
                    Yonatan Wube founded WashLink with a vision to transform how Ethiopians access essential home services. Under his leadership, WashLink has grown from a simple laundry service idea into a comprehensive super app connecting thousands of service providers with customers nationwide.
                  </p>
                  <p>
                    With a background in technology and a passion for solving everyday problems, Yonatan has pioneered innovative solutions that make life easier for busy professionals and families across Addis Ababa and beyond.
                  </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="text-center p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="text-2xl md:text-3xl font-bold text-white mb-1">50+</div>
                    <div className="text-xs text-white/50">Service Providers</div>
                  </div>
                  <div className="text-center p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="text-2xl md:text-3xl font-bold text-white mb-1">10K+</div>
                    <div className="text-xs text-white/50">Happy Customers</div>
                  </div>
                  <div className="text-center p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="text-2xl md:text-3xl font-bold text-white mb-1">4.8</div>
                    <div className="text-xs text-white/50">App Rating</div>
                  </div>
                </div>

                {/* Social Links */}
                <div className="flex items-center gap-3">
                  <a
                    href="#"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-[#10B981] hover:border-[#10B981]/30 transition-all duration-300"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-[#3B82F6] hover:border-[#3B82F6]/30 transition-all duration-300"
                    aria-label="Twitter"
                  >
                    <Twitter className="w-4 h-4" />
                  </a>
                  <a
                    href="mailto:yonatan@washlink.com"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-[#F59E0B] hover:border-[#F59E0B]/30 transition-all duration-300"
                    aria-label="Email"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                  <a
                    href="https://washlink.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-[#8B5CF6] hover:border-[#8B5CF6]/30 transition-all duration-300"
                    aria-label="Website"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
