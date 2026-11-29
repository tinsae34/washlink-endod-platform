
// src/components/Header.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { Phone, Mail, MapPin, Menu, X, Download, ChevronDown, ExternalLink, User, LogOut, ShieldCheck } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface HeaderProps { }

const Header: React.FC<HeaderProps> = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);

      const sections = ["home", "team", "success-stories", "contact"];
      const currentSection = sections.find((section) => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });

      if (currentSection) {
        setActiveSection(currentSection);
      }
    };

    window.addEventListener("scroll", handleScroll);

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleDownloadApp = () => {
    window.open('https://play.google.com/store/apps/details?id=com.kaleb.endodewashlink123newapp', '_blank');
  };

  const handleNavigation = (href: string) => {
    if (href.startsWith("#")) {
      if (location.pathname !== "/") {
        navigate(`/${href}`);
      } else {
        const element = document.querySelector(href);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }
    } else {
      navigate(href);
    }
  };

  const navLinks = [
    { name: "Home", href: "/", id: "home" },
    { name: "Blog", href: "/blog", id: "blog" },
    { name: "Team", href: "#team", id: "team" },
    { name: "Success Stories", href: "#success-stories", id: "success-stories" },
    ...(isAuthenticated ? [{ name: "Booking", href: "/booking", id: "booking" }] : []),
    { name: "Contact", href: "#contact", id: "contact" },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header ref={headerRef} className="w-full fixed top-0 left-0 z-50">
      {/* Top info bar */}
      <div className="hidden md:block bg-white/5 backdrop-blur-sm border-b border-white/10 py-2 px-4">
        <div className="container mx-auto flex justify-between items-center text-sm text-white/70">
          <span className="inline-flex items-center gap-2 bg-gradient-to-r from-[#10B981]/20 to-[#3B82F6]/20 px-3 py-1 rounded-full text-xs font-medium text-white/80 border border-white/10">
            ✨ Washlink Super App — Download Endode Today
          </span>
          <div className="flex space-x-5">
            <a href="tel:9008" className="flex items-center gap-1.5 hover:text-white transition-colors group">
              <div className="w-5 h-5 rounded-full bg-[#10B981]/20 flex items-center justify-center group-hover:bg-[#10B981]/40 transition-all">
                <Phone size={10} />
              </div>
              9008
            </a>
            <a href="mailto:info@washlinnk.com" className="flex items-center gap-1.5 hover:text-white transition-colors group">
              <div className="w-5 h-5 rounded-full bg-[#3B82F6]/20 flex items-center justify-center group-hover:bg-[#3B82F6]/40 transition-all">
                <Mail size={10} />
              </div>
              info@washlinnk.com
            </a>
            <a href="https://www.google.com/maps/place/Washlink+GCS+PLC/@9.0018564,38.7854158,17z/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white transition-colors group">
              <div className="w-5 h-5 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center group-hover:bg-[#8B5CF6]/40 transition-all">
                <MapPin size={10} />
              </div>
              Addis Ababa
            </a>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className={`transition-all duration-500 ${
        isScrolled
          ? "bg-gray-900/80 backdrop-blur-xl shadow-2xl shadow-black/40 border-b border-white/10 py-3"
          : "bg-transparent py-4"
      }`}>
        <div className="container mx-auto px-4 flex justify-between items-center">
          {/* Logo */}
          <a href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-br from-[#10B981] to-[#3B82F6] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <span className="font-bold text-xl text-white">W</span>
              <div className="absolute inset-0 bg-white/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <span className="text-xl font-bold text-white tracking-tight">Washlink</span>
              <div className="h-0.5 w-0 bg-gradient-to-r from-[#10B981] to-[#3B82F6] group-hover:w-full transition-all duration-500 rounded-full" />
            </div>
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <ul className="flex gap-1">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <button
                    onClick={() => handleNavigation(link.href)}
                    className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                      activeSection === link.id
                        ? "text-white bg-white/10"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {link.name}
                    {activeSection === link.id && (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-gradient-to-r from-[#10B981] to-[#3B82F6] rounded-full" />
                    )}
                  </button>
                </li>
              ))}
              {/* More dropdown */}
              <li className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-all duration-300"
                >
                  More
                  <ChevronDown size={14} className={`transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} />
                </button>
                {isDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-52 bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 py-2 z-50 overflow-hidden">
                    {[
                      { label: 'Careers', href: 'https://forms.gle/QsJrwbwtQSdmDqhJ6', external: true },
                      { label: 'FAQ', href: '#faq', external: false },
                      { label: 'About Us', href: '#about', external: false },
                    ].map((item) => (
                      <a key={item.label} href={item.href} target={item.external ? '_blank' : undefined} rel={item.external ? 'noopener noreferrer' : undefined}
                        className="flex items-center justify-between px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/5 transition-all text-sm">
                        {item.label}
                        {item.external && <ExternalLink size={12} />}
                      </a>
                    ))}
                    <div className="h-px bg-white/10 my-1" />
                    <button onClick={() => { navigate("/privacy-policy"); setIsDropdownOpen(false); }}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/5 transition-all text-sm">
                      Privacy Policy
                      <ShieldCheck size={12} />
                    </button>
                  </div>
                )}
              </li>
            </ul>

            {/* Auth + CTA */}
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2 text-white/70 text-sm">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10B981] to-[#3B82F6] flex items-center justify-center">
                      <User size={14} className="text-white" />
                    </div>
                    {user?.full_name || "User"}
                  </div>
                  <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-white/60 hover:text-red-400 hover:bg-red-500/10 text-sm transition-all">
                    <LogOut size={14} /> Logout
                  </button>
                </>
              ) : (
                <button onClick={() => navigate("/login")}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all">
                  Login
                </button>
              )}
              <button onClick={handleDownloadApp}
                className="group relative overflow-hidden flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white text-sm font-bold rounded-2xl shadow-lg hover:shadow-[#10B981]/30 hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <Download size={15} className="relative z-10" />
                <span className="relative z-10">Download App</span>
              </button>
            </div>
          </div>

          {/* Mobile burger */}
          <button className="md:hidden w-11 h-11 flex items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-all border border-white/10"
            onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`md:hidden absolute top-full left-0 w-full overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isMenuOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="bg-gray-900/95 backdrop-blur-2xl border-b border-white/10 p-6">
          {/* Nav links */}
          <ul className="flex flex-col gap-1 mb-6 pb-6 border-b border-white/10">
            {navLinks.map((link) => (
              <li key={link.name}>
                <button onClick={() => { handleNavigation(link.href); setIsMenuOpen(false); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    activeSection === link.id
                      ? "text-white bg-white/10 border border-white/10"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}>
                  {link.name}
                </button>
              </li>
            ))}
            <li>
              <a href="https://forms.gle/QsJrwbwtQSdmDqhJ6" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all"
                onClick={() => setIsMenuOpen(false)}>
                Careers <ExternalLink size={12} />
              </a>
            </li>
            <li>
              <button onClick={() => { navigate("/privacy-policy"); setIsMenuOpen(false); }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all w-full text-left">
                Privacy Policy <ShieldCheck size={12} />
              </button>
            </li>
          </ul>

          {/* Contact info */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <a href="tel:9008" className="flex items-center gap-2 px-3 py-2.5 bg-white/5 rounded-xl text-white/70 text-sm hover:bg-white/10 transition-all">
              <Phone size={14} className="text-[#10B981]" /> Call: 9008
            </a>
            <a href="mailto:info@washlinnk.com" className="flex items-center gap-2 px-3 py-2.5 bg-white/5 rounded-xl text-white/70 text-sm hover:bg-white/10 transition-all">
              <Mail size={14} className="text-[#3B82F6]" /> Email Us
            </a>
          </div>

          {/* Download CTA */}
          <button onClick={() => { handleDownloadApp(); setIsMenuOpen(false); }}
            className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white font-bold rounded-2xl shadow-lg hover:shadow-[#10B981]/30 transition-all hover:scale-[1.02]">
            <Download size={18} />
            Download Endode App
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
