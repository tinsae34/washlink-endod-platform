import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './Home.tsx';
import ServiceProviderRegister from './pages/service.tsx';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import WashLinkPage from './pages/washlink-service.tsx';
import LoginPage from './pages/Login.tsx';
import BookingPage from './pages/Booking.tsx';
import GalleryPage from './pages/GalleryPage.tsx';
import UserUpdatePopup from './components/popup.tsx';
import PrivacyPolicyModal from './components/privacy.tsx';
import PrivacyPolicyPage from './components/privacy.tsx';
import NewsPage from './pages/NewsPage.tsx';
import BlogPostPage from './pages/BlogPostPage.tsx';

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  // State to control the visibility of the Privacy Policy modal
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const location = useLocation();

  // Scroll to top when route changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  // Function to open the Privacy Policy modal
  const openPolicyModal = () => {
    console.log('Opening Privacy Policy modal'); // Debugging log
    setIsPolicyModalOpen(true);
  };

  // Function to close the Privacy Policy modal
  const closePolicyModal = () => {
    console.log('Closing Privacy Policy modal'); // Debugging log
    setIsPolicyModalOpen(false);
  };

  return (
    <>
      {/* Render Header with the function to open the Privacy Policy modal */}
      <Header />

      {/* Main content area */}
      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          {/* <Route path="/service-register" element={<ServiceProviderRegister />} /> */}
          {/* <Route path="/washlink-service" element={<WashLinkPage />} /> */}
          {/* <Route path="/gallery" element={<GalleryPage />} /> */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/popup" element={<UserUpdatePopup />} />
          {/* Hash navigation routes for sections on the Home page */}
          <Route path="/#team" element={<Navigate to="/#team" replace />} />
          <Route path="/#contact" element={<Navigate to="/#contact" replace />} />
          <Route path="/#services" element={<Navigate to="/#services" replace />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/blog" element={<NewsPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:slug" element={<BlogPostPage />} />
        </Routes>
      </main>

      {/* Render Footer */}
      <Footer />

      {/* Render Privacy Policy modal, controlled by isPolicyModalOpen state */}

    </>
  );
}

export default App;