import { ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Gallery from '../components/Gallery';
import ChatBot from '../components/ChatBot';

function GalleryPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Header />
            <main className="pt-24">
                <Gallery />
            </main>
            <Footer />
            <ChatBot />
            <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="fixed bottom-6 right-6 bg-gradient-to-r from-[#2BA8D1] to-[#1A9379] text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50"
                aria-label="Back to top"
            >
                <ArrowRight className="rotate-[-90deg]" size={20} />
            </button>
        </div>
    );
}

export default GalleryPage;
