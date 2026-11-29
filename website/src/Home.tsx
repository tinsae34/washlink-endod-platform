import { useEffect } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import Header from './components/Header';
import AppPromoBanner from './components/AppPromoBanner';
import ServiceCategoriesShowcase from './components/ServiceCategoriesShowcase';
import AppFeatures from './components/AppFeatures';
import AppDownloadCTA from './components/AppDownloadCTA';

import Contact from './components/Contact';
import ChatBot from './components/ChatBot';
import SuccessStories from './components/SuccessStories';
import Founder from './components/Founder';

function Home() {
  const location = useLocation();

  useEffect(() => {
    // Handle hash navigation when component mounts
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        // Add a small delay to ensure the component is fully rendered
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location.hash]);

  const scrollToDownload = () => {
    document.getElementById('download-app')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen relative bg-[#0d1117]">
      {/* === GLOBAL DARK GRADIENT BACKGROUND === */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d1117] via-[#111827] to-[#0d1117]" />
        <div className="absolute top-0 left-0 w-[700px] h-[700px] bg-[#10B981]/20 rounded-full filter blur-[160px] animate-pulse" />
        <div className="absolute bottom-0 right-0 w-[700px] h-[700px] bg-[#3B82F6]/20 rounded-full filter blur-[160px] animate-pulse" style={{ animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-[#8B5CF6]/10 rounded-full filter blur-[200px]" />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.15) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.15) 1px,transparent 1px)',
          backgroundSize: '80px 80px'
        }} />
      </div>

      {/* === CONTENT LAYER === */}
      <div className="relative z-10">
        <Header />
        <main>
          {/* Banner — pt clears the fixed header (info bar ~36px + nav ~64px on desktop) */}
          <section className="pt-16 md:pt-28 px-3 md:px-4 pb-2 md:pb-4">
            <div className="container mx-auto">
              <AppPromoBanner />
            </div>
          </section>

          <ServiceCategoriesShowcase />
          <AppFeatures />
          <SuccessStories />
          <Founder />
          <AppDownloadCTA />
       
          <Contact />
        </main>

        <ChatBot />

        {/* Floating Download Button */}
        <button
          onClick={scrollToDownload}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white px-5 py-3 rounded-2xl shadow-2xl hover:shadow-[#10B981]/40 transition-all duration-300 z-50 flex items-center gap-2 font-bold hover:scale-105 border border-white/10"
        >
          <Download size={18} />
          <span className="hidden sm:inline text-sm">Get App</span>
        </button>

        {/* Back to Top */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-20 right-6 bg-white/10 backdrop-blur-md text-white p-3 rounded-2xl shadow-lg hover:bg-white/20 transition-all duration-300 z-50 border border-white/20"
          aria-label="Back to top"
        >
          <ArrowRight className="rotate-[-90deg]" size={18} />
        </button>
      </div>
    </div>
  );
}

export default Home;