"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Phone, User, ArrowLeft, Check, Loader2, Shield } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import type { JSX } from "react/jsx-runtime"

export default function LoginPage(): JSX.Element {
  const navigate = useNavigate()
  const { login, requestOTP, isAuthenticated } = useAuth()
  const [fullName, setFullName] = useState<string>("")
  const [phoneNumber, setPhoneNumber] = useState<string>("")
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""))
  const [step, setStep] = useState<"request" | "verify">("request")
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState<string>("")

  // Refs for OTP inputs
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  const phoneRegex = /^\+2519\d{8}$/

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/booking')
    }
  }, [isAuthenticated, navigate])

  // Format phone number as user types
  const formatPhoneNumber = (value: string) => {
    const digits = value.replace(/\D/g, "")
    if (digits.startsWith("251")) {
      return "+" + digits
    }
    if (digits.startsWith("9")) {
      return "+251" + digits
    }
    if (value.startsWith("+251")) {
      return "+251" + digits.slice(3)
    }
    return value
  }

  // Handle OTP input change
  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  // Handle OTP backspace
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const requestOtp = async (): Promise<void> => {
    setError("")
    setSuccess("")

    if (!fullName.trim()) {
      setError("Full Name is required")
      return
    }

    if (!phoneRegex.test(phoneNumber)) {
      setError("Phone number must start with +2519 and have 11 digits total")
      return
    }

    setLoading(true)
    try {
      const result = await requestOTP(phoneNumber)
      
      if (result.success) {
        setSuccess("OTP sent successfully!")
        setTimeout(() => {
          setStep("verify")
          setSuccess("")
        }, 1500)
      } else {
        setError(result.error || "Failed to send OTP. Please check the details.")
      }
    } catch (err) {
      setError("A network error occurred. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async (): Promise<void> => {
    setError("")
    setSuccess("")

    const otpString = otp.join("")
    if (otpString.length < 6) {
      setError("Please enter the complete 6-digit OTP")
      return
    }

    setLoading(true)
    try {
      const result = await login(phoneNumber, otpString, fullName)
      
      if (result.success) {
        setSuccess("Login successful! Welcome aboard!")
        setTimeout(() => {
          navigate('/booking')
        }, 1500)
      } else {
        setError(result.error || "OTP verification failed. Please try again.")
      }
    } catch (err) {
      setError("A network error occurred. Please check your connection.")
    } finally {
      setLoading(false)
    }
  }

  // Auto-focus first OTP input when step changes
  useEffect(() => {
    if (step === "verify") {
      setTimeout(() => {
        otpRefs.current[0]?.focus()
      }, 100)
    }
  }, [step])

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-400 via-teal-500 to-blue-600 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-300/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-emerald-300/5 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          ></div>
        ))}
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Progress indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 shadow-lg ${
                step === "request"
                  ? "bg-white text-emerald-600 shadow-emerald-200"
                  : "bg-emerald-500 text-white shadow-emerald-300"
              }`}
            >
              {step === "verify" ? <Check className="w-5 h-5" /> : "1"}
            </div>
            <div
              className={`h-2 w-20 rounded-full transition-all duration-500 ${
                step === "verify" ? "bg-emerald-400" : "bg-white/30"
              }`}
            ></div>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 shadow-lg ${
                step === "verify"
                  ? "bg-white text-blue-600 shadow-blue-200"
                  : "bg-white/20 text-white/60 shadow-white/10"
              }`}
            >
              2
            </div>
          </div>
          <div className="text-center">
            <p className="text-white/90 text-sm font-medium">
              {step === "request" ? "Enter your details" : "Verify your phone"}
            </p>
          </div>
        </div>

        {/* Main card */}
        <div className="bg-white/15 backdrop-blur-2xl border border-white/25 rounded-3xl p-8 shadow-2xl transition-all duration-500 hover:shadow-3xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
              {step === "request" ? "Welcome to WashLink" : "Verify Your Phone"}
            </h1>
            <p className="text-white/80 text-lg">
              {step === "request" ? "Enter your details to get started" : `We sent a code to ${phoneNumber}`}
            </p>
          </div>

          {/* OTP Request Step */}
          {step === "request" && (
            <div className="space-y-6">
              {/* Full Name Input */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-6 w-6 text-white/60 group-focus-within:text-emerald-300 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-14 pr-4 py-5 bg-white/10 border border-white/25 rounded-2xl text-white text-lg placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all duration-300 backdrop-blur-sm hover:bg-white/15"
                />
              </div>

              {/* Phone Number Input */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone className="h-6 w-6 text-white/60 group-focus-within:text-blue-300 transition-colors" />
                </div>
                <input
                  type="tel"
                  placeholder="+251912345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                  className="w-full pl-14 pr-4 py-5 bg-white/10 border border-white/25 rounded-2xl text-white text-lg placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300 backdrop-blur-sm hover:bg-white/15"
                />
              </div>

              {/* Submit Button */}
              <button
                onClick={requestOtp}
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-5 rounded-2xl font-bold text-lg hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <span>Send OTP Code</span>
                )}
              </button>
            </div>
          )}

          {/* OTP Verification Step */}
          {step === "verify" && (
            <div className="space-y-6 animate-fade-in">
              {/* Back Button */}
              <button
                onClick={() => {
                  setStep("request")
                  setError("")
                  setOtp(new Array(6).fill(""))
                }}
                disabled={loading}
                className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors duration-200 disabled:opacity-50 group"
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span>Change phone number</span>
              </button>

              {/* Success notification */}
              <div className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-100 p-4 rounded-2xl backdrop-blur-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <p className="font-medium">
                    OTP sent to <span className="font-bold">{phoneNumber}</span>
                  </p>
                </div>
              </div>

              {/* OTP Input */}
              <div className="space-y-4">
                <p className="text-white/90 text-center font-medium">Enter the 6-digit verification code</p>
                <div className="flex justify-center space-x-3">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (otpRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-14 h-14 sm:w-16 sm:h-16 bg-white/15 border border-white/30 rounded-xl text-white text-center text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300 backdrop-blur-sm hover:bg-white/20"
                    />
                  ))}
                </div>
              </div>

              {/* Verify Button */}
              <button
                onClick={verifyOtp}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-5 rounded-2xl font-bold text-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify & Login</span>
                )}
              </button>

              {/* Resend OTP */}
              <div className="text-center">
                <button
                  onClick={requestOtp}
                  disabled={loading}
                  className="text-white/80 hover:text-white text-sm font-medium underline transition-colors duration-200 disabled:opacity-50"
                >
                  Didn't receive the code? Resend
                </button>
              </div>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mt-6 p-4 bg-emerald-500/25 border border-emerald-400/40 text-emerald-100 rounded-2xl backdrop-blur-sm animate-slide-up">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center animate-bounce">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <p className="font-semibold">{success}</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-500/25 border border-red-400/40 text-red-100 rounded-2xl backdrop-blur-sm animate-slide-up">
              <p className="font-semibold">{error}</p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-white/60 text-sm leading-relaxed">
              By continuing, you agree to WashLink's{" "}
              <a
                href="/terms"
                className="text-emerald-300 hover:text-emerald-200 underline transition-colors duration-200"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="/privacy" className="text-blue-300 hover:text-blue-200 underline transition-colors duration-200">
                Privacy Policy
              </a>
            </p>
          </div>
        </div>

        {/* Bottom decoration */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-4 text-white/50 text-sm">
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
              <span>Secure</span>
            </span>
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-teal-400 rounded-full"></div>
              <span>Fast</span>
            </span>
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span>Reliable</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
