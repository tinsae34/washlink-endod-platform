import React, { useState, useEffect, useRef } from 'react';
import { Phone, MessageCircle, User, ArrowRight, Droplets, Sparkles, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';

const LoginPage: React.FC = () => {
  const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [phoneValid, setPhoneValid] = useState(false);
  const [, setOtpSent] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const { login } = useAuth();
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);



  // Auto-focus effects
  useEffect(() => {
    if (step === 'phone' && phoneInputRef.current) {
      setTimeout(() => phoneInputRef.current?.focus(), 500);
    } else if (step === 'otp' && otpRefs.current[0]) {
      setTimeout(() => otpRefs.current[0]?.focus(), 500);
    } else if (step === 'name' && nameInputRef.current) {
      setTimeout(() => nameInputRef.current?.focus(), 500);
    }
  }, [step]);

  // Phone validation
  useEffect(() => {
    const phoneRegex = /^(\+251|0)?[79]\d{8}$/;
    setPhoneValid(phoneRegex.test(phone));
  }, [phone]);

  // Clear messages after delay
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const transitionToStep = (newStep: 'phone' | 'otp' | 'name') => {
    setIsTransitioning(true);
    setTimeout(() => {
      setStep(newStep);
      setIsTransitioning(false);
    }, 300);
  };

  const handleSendOTP = async () => {
    if (!phone.trim()) {
      setError('Please enter your phone number');
      return;
    }

    // Demo login bypass for development
    if (phone === 'demo' || phone === '1234567890') {
      setIsLoading(true);
      setSuccess('Demo login activated!');
      setTimeout(async () => {
        const result = await login('demo', '123456', 'Demo User');
        if (result.success) {
          setSuccess('Welcome to WashLink!');
        } else {
          // Fallback: Set demo user manually
          localStorage.setItem('washlink-auth-token', 'demo-token');
          localStorage.setItem('washlink-user', JSON.stringify({
            id: 'demo-user',
            full_name: 'Demo User',
            phone: 'demo',
            email: 'demo@washlink.com',
            role: 'customer',
            is_active: true
          }));
          window.location.reload();
        }
        setIsLoading(false);
      }, 1000);
      return;
    }

    if (!phoneValid) {
      setError('Please enter a valid Ethiopian phone number or type "demo" for demo access');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await apiService.requestOTP({ phone_number: phone });
      if (response.data) {
        setOtpSent(true);
        setSuccess('OTP sent successfully! Check your messages.');
        setTimeout(() => {
          transitionToStep('otp');
        }, 1500);
      } else {
        setError(response.error || 'Failed to send OTP');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 5) {
        otpRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    if (!otpString.trim()) {
      setError('Please enter the OTP code');
      return;
    }

    if (otpString.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await login(phone, otpString, fullName);
      if (result.success) {
        setSuccess('Verification successful! Welcome to WashLink.');
      } else {
        if (result.error?.includes('Full name is required')) {
          transitionToStep('name');
          setError('Please provide your full name to complete registration');
        } else {
          setError(result.error || 'Invalid OTP');
        }
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteRegistration = async () => {
    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (fullName.trim().length < 2) {
      setError('Please enter a valid full name');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await login(phone, otp.join(''), fullName);
      if (result.success) {
        setSuccess('Registration completed! Welcome to WashLink.');
      } else {
        setError(result.error || 'Registration failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };



  const renderPhoneStep = () => (
    <div className={`login-step ${isTransitioning ? 'login-step-exit' : 'login-step-enter'}`}>
      {/* Header with animated logo */}
      <div className="login-header">
        <div className="login-logo-container">
          <div className="login-logo-background"></div>
          <div className="login-logo-circle">
            <Droplets className="login-logo-icon" size={32} />
            <div className="login-logo-particles">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="login-particle" style={{ animationDelay: `${i * 0.2}s` }}></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="login-title-container">
          <h1 className="login-title">Welcome to WashLink</h1>
          <p className="login-subtitle">Your premium laundry service</p>
        </div>
      </div>

      {/* Phone input with floating label */}
      <div className="login-form">
        <div className="login-input-group">
          <div className="login-input-container">
            <input
              ref={phoneInputRef}
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`login-input ${phone ? 'login-input-filled' : ''} ${phoneValid ? 'login-input-valid' : phone ? 'login-input-invalid' : ''}`}
              placeholder=" "
              autoComplete="tel"
            />
            <label htmlFor="phone" className="login-label">
              <Phone className="login-label-icon" size={20} />
              Phone Number
            </label>
            <div className="login-input-border"></div>
            {phone && (
              <div className="login-input-status">
                {phoneValid ? (
                  <CheckCircle2 className="login-status-icon login-status-valid" size={20} />
                ) : (
                  <AlertCircle className="login-status-icon login-status-invalid" size={20} />
                )}
              </div>
            )}
          </div>
          
          <div className="login-input-helper">
            <span className={`login-helper-text ${phoneValid ? 'login-helper-valid' : phone ? 'login-helper-invalid' : ''}`}>
              {phone ? (phoneValid ? 'Valid Ethiopian number' : 'Format: +251 9XX XXX XXX') : 'Enter your Ethiopian phone number'}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="login-actions">
          <button
            onClick={handleSendOTP}
            disabled={isLoading || !phoneValid}
            className={`login-btn login-btn-primary ${!phoneValid ? 'login-btn-disabled' : ''}`}
          >
            {isLoading ? (
              <div className="login-btn-loading">
                <div className="login-spinner"></div>
                <span>Sending OTP...</span>
              </div>
            ) : (
              <div className="login-btn-content">
                <span>Send Verification Code</span>
                <ArrowRight className="login-btn-icon" size={20} />
              </div>
            )}
            <div className="login-btn-ripple"></div>
          </button>
        </div>

        {/* Trust indicators */}
        <div className="login-trust">
          <div className="login-trust-item">
            <Shield size={16} />
            <span>Secure & Encrypted</span>
          </div>
          <div className="login-trust-item">
            <MessageCircle size={16} />
            <span>SMS Verification</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderOTPStep = () => (
    <div className={`login-step ${isTransitioning ? 'login-step-exit' : 'login-step-enter'}`}>
      {/* Header */}
      <div className="login-header">
        <div className="login-logo-container">
          <div className="login-logo-background login-logo-verification"></div>
          <div className="login-logo-circle">
            <MessageCircle className="login-logo-icon" size={32} />
            <div className="login-verification-rings">
              <div className="login-ring login-ring-1"></div>
              <div className="login-ring login-ring-2"></div>
              <div className="login-ring login-ring-3"></div>
            </div>
          </div>
        </div>
        
        <div className="login-title-container">
          <h1 className="login-title">Verify Your Phone</h1>
          <p className="login-subtitle">
            We sent a 6-digit code to<br />
            <span className="login-phone-highlight">{phone}</span>
          </p>
        </div>
      </div>

      {/* OTP Input */}
      <div className="login-form">
        <div className="login-otp-container">
          <label className="login-otp-label">Enter Verification Code</label>
          
          <div className="login-otp-inputs">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { otpRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                className={`login-otp-input ${digit ? 'login-otp-filled' : ''}`}
                autoComplete="one-time-code"
              />
            ))}
          </div>
          
          <div className="login-otp-progress">
            <div 
              className="login-otp-progress-bar"
              style={{ width: `${(otp.filter(d => d).length / 6) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="login-actions">
          <button
            onClick={handleVerifyOTP}
            disabled={isLoading || otp.filter(d => d).length !== 6}
            className={`login-btn login-btn-primary ${otp.filter(d => d).length !== 6 ? 'login-btn-disabled' : ''}`}
          >
            {isLoading ? (
              <div className="login-btn-loading">
                <div className="login-spinner"></div>
                <span>Verifying...</span>
              </div>
            ) : (
              <div className="login-btn-content">
                <span>Verify Code</span>
                <CheckCircle2 className="login-btn-icon" size={20} />
              </div>
            )}
            <div className="login-btn-ripple"></div>
          </button>

          <button
            onClick={() => transitionToStep('phone')}
            className="login-btn login-btn-secondary"
            disabled={isLoading}
          >
            <div className="login-btn-content">
              <span>Change Number</span>
            </div>
          </button>
        </div>

        {/* Resend option */}
        <div className="login-resend">
          <p className="login-resend-text">Didn't receive the code?</p>
          <button
            onClick={handleSendOTP}
            disabled={isLoading}
            className="login-resend-btn"
          >
            Resend OTP
          </button>
        </div>
      </div>
    </div>
  );

  const renderNameStep = () => (
    <div className={`login-step ${isTransitioning ? 'login-step-exit' : 'login-step-enter'}`}>
      {/* Header */}
      <div className="login-header">
        <div className="login-logo-container">
          <div className="login-logo-background login-logo-registration"></div>
          <div className="login-logo-circle">
            <User className="login-logo-icon" size={32} />
            <div className="login-welcome-sparkles">
              {Array.from({ length: 8 }).map((_, i) => (
                <Sparkles key={i} className="login-sparkle" size={12} style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
          </div>
        </div>
        
        <div className="login-title-container">
          <h1 className="login-title">Almost There!</h1>
          <p className="login-subtitle">Complete your WashLink profile</p>
        </div>
      </div>

      {/* Name input */}
      <div className="login-form">
        <div className="login-input-group">
          <div className="login-input-container">
            <input
              ref={nameInputRef}
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`login-input ${fullName ? 'login-input-filled' : ''} ${fullName.length >= 2 ? 'login-input-valid' : fullName ? 'login-input-invalid' : ''}`}
              placeholder=" "
              autoComplete="name"
            />
            <label htmlFor="fullName" className="login-label">
              <User className="login-label-icon" size={20} />
              Full Name
            </label>
            <div className="login-input-border"></div>
            {fullName && (
              <div className="login-input-status">
                {fullName.length >= 2 ? (
                  <CheckCircle2 className="login-status-icon login-status-valid" size={20} />
                ) : (
                  <AlertCircle className="login-status-icon login-status-invalid" size={20} />
                )}
              </div>
            )}
          </div>
          
          <div className="login-input-helper">
            <span className={`login-helper-text ${fullName.length >= 2 ? 'login-helper-valid' : fullName ? 'login-helper-invalid' : ''}`}>
              {fullName ? (fullName.length >= 2 ? 'Perfect!' : 'Please enter your full name') : 'Your name will appear on your profile'}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="login-actions">
          <button
            onClick={handleCompleteRegistration}
            disabled={isLoading || fullName.length < 2}
            className={`login-btn login-btn-primary ${fullName.length < 2 ? 'login-btn-disabled' : ''}`}
          >
            {isLoading ? (
              <div className="login-btn-loading">
                <div className="login-spinner"></div>
                <span>Creating Account...</span>
              </div>
            ) : (
              <div className="login-btn-content">
                <span>Complete Registration</span>
                <Sparkles className="login-btn-icon" size={20} />
              </div>
            )}
            <div className="login-btn-ripple"></div>
          </button>
        </div>

        {/* Welcome features */}
        <div className="login-features">
          <div className="login-feature">
            <div className="login-feature-icon">
              <Droplets size={20} />
            </div>
            <div className="login-feature-text">
              <span className="login-feature-title">Premium Service</span>
              <span className="login-feature-desc">Professional laundry care</span>
            </div>
          </div>
          <div className="login-feature">
            <div className="login-feature-icon">
              <MessageCircle size={20} />
            </div>
            <div className="login-feature-text">
              <span className="login-feature-title">Real-time Updates</span>
              <span className="login-feature-desc">Track your orders live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="login-container">
      {/* Dynamic background */}
      <div className="login-background">
        <div className="login-bg-gradient login-bg-gradient-1"></div>
        <div className="login-bg-gradient login-bg-gradient-2"></div>
        <div className="login-bg-gradient login-bg-gradient-3"></div>
        <div className="login-bg-overlay"></div>
        
        {/* Floating shapes */}
        <div className="login-bg-shapes">
          {Array.from({ length: 12 }).map((_, i) => (
            <div 
              key={i}
              className="login-bg-shape"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${8 + Math.random() * 4}s`
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* Status bar spacer */}
      <div className="status-bar-spacer"></div>

      {/* Main content */}
      <div className="login-content">
        <div className="login-card">
          <div className="login-card-inner">
            {step === 'phone' && renderPhoneStep()}
            {step === 'otp' && renderOTPStep()}
            {step === 'name' && renderNameStep()}
          </div>
        </div>

        {/* Step indicator */}
        <div className="login-steps">
          <div className={`login-step-dot ${step === 'phone' ? 'login-step-active' : (step === 'otp' || step === 'name') ? 'login-step-completed' : ''}`}>
            <Phone size={16} />
          </div>
          <div className={`login-step-line ${(step === 'otp' || step === 'name') ? 'login-step-line-active' : ''}`}></div>
          <div className={`login-step-dot ${step === 'otp' ? 'login-step-active' : step === 'name' ? 'login-step-completed' : ''}`}>
            <MessageCircle size={16} />
          </div>
          <div className={`login-step-line ${step === 'name' ? 'login-step-line-active' : ''}`}></div>
          <div className={`login-step-dot ${step === 'name' ? 'login-step-active' : ''}`}>
            <User size={16} />
          </div>
        </div>

        {/* Messages */}
        {(error || success) && (
          <div className={`login-message ${error ? 'login-message-error' : 'login-message-success'}`}>
            <div className="login-message-icon">
              {error ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
            </div>
            <div className="login-message-content">
              <p className="login-message-text">{error || success}</p>
            </div>
            <button
              onClick={() => { setError(''); setSuccess(''); }}
              className="login-message-close"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Safe area */}
      <div className="login-safe-area"></div>
    </div>
  );
};

export default LoginPage;