import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Eye, EyeOff, Loader2, ArrowRight, ChevronDown, Check } from 'lucide-react'

const LOGIN_ROLES = [
  { value: 'admin', label: 'Administrator', color: '#3b82f6', desc: 'Full system access & configuration' },
  { value: 'manager', label: 'Manager', color: '#06b6d4', desc: 'Staff & operations management' },
  { value: 'sales', label: 'Sales Agent', color: '#10b981', desc: 'Provider onboarding & sales' },
  { value: 'premium_provider', label: 'Premium Provider', color: '#8b5cf6', desc: 'Provider self-service portal' },
]

const FEATURES = [
  { title: 'Staff Management', desc: 'Manage employees, departments, attendance and payroll processing' },
  { title: 'Store Operations', desc: 'Monitor branches, track capacity, equipment and performance' },
  { title: 'Financial Control', desc: 'Revenue tracking, expense management and profit analytics' },
  { title: 'Premium Providers', desc: 'Dedicated portal for top-tier service provider partners' },
]

const Login: React.FC = () => {
  const { login, user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedRole, setSelectedRole] = useState('admin')
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false)

  const activeRole = LOGIN_ROLES.find(r => r.value === selectedRole) || LOGIN_ROLES[0]

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const success = await login(email, password)
    if (!success) {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white">

      {/* ====== LEFT PANEL — Branding ====== */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 25%, #0f766e 50%, #0e7490 75%, #1e40af 100%)' }}>
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        {/* Accent line */}
        <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-white/20 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between w-full px-16 py-14">
          {/* Top — Brand */}
          <div>
            <h1 className="text-[2.5rem] font-light tracking-[-0.02em] text-white leading-tight">
              Wash<span className="font-semibold">Link</span>
            </h1>
            <div className="mt-1 h-[2px] w-12 rounded-full" style={{ background: 'linear-gradient(90deg, #34d399, #38bdf8)' }} />
            <p className="mt-6 text-[15px] text-slate-400 leading-relaxed max-w-sm font-light">
              Enterprise management platform for laundry operations, staff coordination, and financial oversight.
            </p>
          </div>

          {/* Middle — Features */}
          <div className="space-y-6 -mt-8">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex gap-4 group">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-8 h-8 rounded-md bg-white/[0.08] border border-white/[0.1] flex items-center justify-center group-hover:border-emerald-300/40 transition-colors duration-300">
                    <span className="text-xs font-semibold text-white/50 group-hover:text-emerald-300 transition-colors duration-300">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="text-[14px] font-medium text-white/90 tracking-wide">{f.title}</h3>
                  <p className="text-[13px] text-slate-500 mt-0.5 leading-relaxed font-light">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom — Footer */}
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-slate-600 tracking-wide">&copy; {new Date().getFullYear()} WashLink Systems</p>
            <div className="flex gap-6">
              <span className="text-[12px] text-slate-600 hover:text-slate-400 cursor-pointer transition-colors">Privacy</span>
              <span className="text-[12px] text-slate-600 hover:text-slate-400 cursor-pointer transition-colors">Terms</span>
            </div>
          </div>
        </div>
      </div>

      {/* ====== RIGHT PANEL — Form ====== */}
      <div className="flex-1 flex items-center justify-center px-6 sm:px-12 lg:px-20 bg-gray-50/50">
        <div className="w-full max-w-[420px]">

          {/* Mobile brand (visible < lg) */}
          <div className="lg:hidden mb-10 text-center">
            <h1 className="text-3xl font-light tracking-tight text-gray-900">
              Wash<span className="font-semibold">Link</span>
            </h1>
            <div className="mt-1.5 h-[2px] w-10 rounded-full mx-auto" style={{ background: 'linear-gradient(90deg, #34d399, #38bdf8)' }} />
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-[26px] font-semibold text-gray-900 tracking-[-0.01em]">Sign in</h2>
            <p className="mt-2 text-[14px] text-gray-500 font-light">Enter your credentials to access the management portal.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Role Selector */}
            <div>
              <label className="block text-[13px] font-medium text-gray-700 mb-1.5">
                Account Type
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-lg text-left hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: activeRole.color }} />
                    <div>
                      <span className="block text-[14px] font-medium text-gray-900">{activeRole.label}</span>
                      <span className="block text-[12px] text-gray-400 mt-0.5">{activeRole.desc}</span>
                    </div>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${roleDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {roleDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setRoleDropdownOpen(false)} />
                    <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                      {LOGIN_ROLES.map(role => (
                        <button
                          key={role.value}
                          type="button"
                          onClick={() => { setSelectedRole(role.value); setRoleDropdownOpen(false) }}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-150 ${
                            selectedRole === role.value
                              ? 'bg-blue-50/60'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: role.color }} />
                          <div className="flex-1 min-w-0">
                            <span className="block text-[14px] font-medium text-gray-900">{role.label}</span>
                            <span className="block text-[12px] text-gray-400 mt-0.5">{role.desc}</span>
                          </div>
                          {selectedRole === role.value && (
                            <Check className="h-4 w-4 text-blue-500 flex-shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-[13px] font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-[14px] text-gray-900 placeholder-gray-400 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-200"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-[13px] font-medium text-gray-700">
                  Password
                </label>
                <button type="button" className="text-[12px] text-blue-600 hover:text-blue-700 font-medium transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-11 bg-white border border-gray-200 rounded-lg text-[14px] text-gray-900 placeholder-gray-400 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-200"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-white text-[14px] font-medium rounded-lg transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              style={{ background: 'linear-gradient(135deg, #065f46, #0e7490, #1e40af)' }}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Bottom role pills */}
          <div className="mt-8 pt-6 border-t border-gray-200/80">
            <p className="text-[12px] text-gray-400 mb-3 text-center font-medium uppercase tracking-wider">Quick select role</p>
            <div className="flex flex-wrap justify-center gap-2">
              {LOGIN_ROLES.map(role => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => { setSelectedRole(role.value); setRoleDropdownOpen(false) }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-all duration-200 ${
                    selectedRole === role.value
                      ? 'bg-gray-900 text-white shadow-sm'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300 hover:text-gray-900'
                  }`}
                >
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedRole === role.value ? role.color : '#d1d5db' }} />
                  {role.label}
                </button>
              ))}
            </div>
          </div>

          {/* Legal (mobile) */}
          <p className="lg:hidden mt-8 text-center text-[11px] text-gray-400">
            &copy; {new Date().getFullYear()} WashLink Systems. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login