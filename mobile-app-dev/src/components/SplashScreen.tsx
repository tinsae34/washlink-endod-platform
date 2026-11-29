import React, { useState, useEffect } from 'react';
import { Droplets, Sparkles, Zap } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
  minDuration?: number;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ 
  onComplete, 
  minDuration = 3000 
}) => {
  const [progress, setProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const phases = [
    { text: "Initializing WashLink...", icon: Droplets },
    { text: "Loading your laundry solutions...", icon: Sparkles },
    { text: "Almost ready...", icon: Zap },
    { text: "Welcome to WashLink!", icon: Droplets }
  ];

  useEffect(() => {
    const startTime = Date.now();
    
    // Progress animation
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 2;
        if (newProgress >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return newProgress;
      });
    }, 50);

    // Phase switching
    const phaseInterval = setInterval(() => {
      setCurrentPhase(prev => {
        if (prev < phases.length - 1) {
          return prev + 1;
        }
        clearInterval(phaseInterval);
        return prev;
      });
    }, 750);

    // Complete splash screen
    const completeTimer = setTimeout(() => {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, minDuration - elapsedTime);
      
      setTimeout(() => {
        setIsExiting(true);
        setTimeout(() => {
          onComplete();
        }, 600); // Wait for exit animation
      }, remainingTime);
    }, 100);

    return () => {
      clearInterval(progressInterval);
      clearInterval(phaseInterval);
      clearTimeout(completeTimer);
    };
  }, [minDuration, onComplete, phases.length]);

  const CurrentIcon = phases[currentPhase]?.icon || Droplets;

  return (
    <div className={`splash-screen ${isExiting ? 'splash-exit' : ''}`}>
      {/* Animated background gradients */}
      <div className="splash-bg-gradient-1"></div>
      <div className="splash-bg-gradient-2"></div>
      <div className="splash-bg-gradient-3"></div>
      
      {/* Status bar overlay for iOS */}
      <div className="status-bar-overlay"></div>
      
      {/* Main content */}
      <div className="splash-content">
        {/* Logo section */}
        <div className="splash-logo-container">
          <div className="splash-logo-circle">
            <div className="splash-logo-inner">
              <Droplets className="splash-logo-icon" size={40} />
            </div>
            <div className="splash-logo-ring splash-logo-ring-1"></div>
            <div className="splash-logo-ring splash-logo-ring-2"></div>
            <div className="splash-logo-ring splash-logo-ring-3"></div>
          </div>
          
          {/* Brand name with animated letters */}
          <div className="splash-brand">
            <span className="splash-brand-letter" style={{ animationDelay: '0.1s' }}>W</span>
            <span className="splash-brand-letter" style={{ animationDelay: '0.2s' }}>a</span>
            <span className="splash-brand-letter" style={{ animationDelay: '0.3s' }}>s</span>
            <span className="splash-brand-letter" style={{ animationDelay: '0.4s' }}>h</span>
            <span className="splash-brand-letter" style={{ animationDelay: '0.5s' }}>L</span>
            <span className="splash-brand-letter" style={{ animationDelay: '0.6s' }}>i</span>
            <span className="splash-brand-letter" style={{ animationDelay: '0.7s' }}>n</span>
            <span className="splash-brand-letter" style={{ animationDelay: '0.8s' }}>k</span>
          </div>
          
          <div className="splash-tagline">
            Your Premium Laundry Service
          </div>
        </div>

        {/* Loading section */}
        <div className="splash-loading-section">
          {/* Phase indicator */}
          <div className="splash-phase-indicator">
            <CurrentIcon className="splash-phase-icon" size={24} />
            <span className="splash-phase-text">
              {phases[currentPhase]?.text || "Loading..."}
            </span>
          </div>

          {/* Progress bar */}
          <div className="splash-progress-container">
            <div className="splash-progress-track">
              <div 
                className="splash-progress-fill"
                style={{ width: `${progress}%` }}
              >
                <div className="splash-progress-shimmer"></div>
              </div>
            </div>
            <div className="splash-progress-text">
              {Math.round(progress)}%
            </div>
          </div>

          {/* Floating particles */}
          <div className="splash-particles">
            {Array.from({ length: 8 }).map((_, i) => (
              <div 
                key={i}
                className="splash-particle"
                style={{
                  animationDelay: `${i * 0.2}s`,
                  left: `${20 + i * 8}%`
                }}
              ></div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="splash-footer">
        <div className="splash-footer-text">
          Powered by Advanced Technology
        </div>
        <div className="splash-footer-dots">
          <div className="splash-dot"></div>
          <div className="splash-dot"></div>
          <div className="splash-dot"></div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;