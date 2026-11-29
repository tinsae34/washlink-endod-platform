import React, { useState, useEffect } from 'react'
import {
  FileText, CheckCircle, Loader2,
  AlertTriangle, Shield, Calendar, User
} from 'lucide-react'
import { providerSelfAPI } from '../services/api'
import toast from 'react-hot-toast'
import { WASHLINK_PREMIUM_TERMS } from '../constants/washlinkTerms'

interface TermsData {
  terms_text: string
  accepted: boolean
  manager_name: string
  manager_signature?: string | null
  signed_at?: string
}

interface ProviderData {
  id: string
  company_name: string
  contact_person_name?: string
  terms_and_conditions?: TermsData
}

const TermsAndConditions: React.FC = () => {
  const [provider, setProvider] = useState<ProviderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)

  const [termsText, setTermsText] = useState('')
  const [managerName, setManagerName] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const data = await providerSelfAPI.getMyProfile()
      setProvider(data)
      if (data.terms_and_conditions) {
        setTermsText(data.terms_and_conditions.terms_text || WASHLINK_PREMIUM_TERMS)
        setManagerName(
          data.terms_and_conditions.manager_name?.trim()
            || data.contact_person_name
            || ''
        )
        setTermsAccepted(data.terms_and_conditions.accepted || false)
      } else {
        setTermsText(WASHLINK_PREMIUM_TERMS)
        setManagerName(data.contact_person_name || '')
        setTermsAccepted(false)
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!provider) { toast.error('Provider data not loaded'); return }
    if (!managerName.trim()) { toast.error('Please enter the manager name'); return }
    if (!termsAccepted) { toast.error('Please accept the terms and conditions'); return }

    setSaving(true)
    try {
      const termsPayload = {
        terms_text: WASHLINK_PREMIUM_TERMS,
        accepted: true,
        manager_name: managerName,
        manager_signature: null,
        signed_at: new Date().toISOString()
      }
      const fd = new FormData()
      fd.append('terms_and_conditions', JSON.stringify(termsPayload))
      await providerSelfAPI.updateMyProfile(fd)
      toast.success('Terms & conditions saved successfully!')
      setEditing(false)
      await fetchProfile()
    } catch (error: any) {
      console.error('Save terms error:', error)
      toast.error(error.message || 'Failed to save terms and conditions')
    } finally {
      setSaving(false)
    }
  }

  const startEditing = () => {
    if (!provider) return
    if (provider.terms_and_conditions) {
      setTermsText(provider.terms_and_conditions.terms_text || WASHLINK_PREMIUM_TERMS)
      setManagerName(
        provider.terms_and_conditions.manager_name?.trim()
          || provider.contact_person_name
          || ''
      )
    } else {
      setTermsText(WASHLINK_PREMIUM_TERMS)
      setManagerName(provider.contact_person_name || '')
    }
    setTermsAccepted(false)
    setEditing(true)
  }

  const cancelEditing = () => {
    setEditing(false)
    if (!provider) return
    if (provider.terms_and_conditions) {
      setTermsText(provider.terms_and_conditions.terms_text || WASHLINK_PREMIUM_TERMS)
      setManagerName(
        provider.terms_and_conditions.manager_name?.trim()
          || provider.contact_person_name
          || ''
      )
      setTermsAccepted(provider.terms_and_conditions.accepted || false)
    } else {
      setTermsText(WASHLINK_PREMIUM_TERMS)
      setManagerName(provider.contact_person_name || '')
      setTermsAccepted(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-rose-600 mx-auto mb-3" />
          <p className="text-gray-500">Loading terms and conditions...</p>
        </div>
      </div>
    )
  }

  if (!provider) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-3" />
          <p className="text-gray-700 font-medium">Profile not found</p>
          <p className="text-gray-500 text-sm mt-1">Please contact an administrator.</p>
        </div>
      </div>
    )
  }

  const tc = provider.terms_and_conditions
  const isAccepted = !!tc?.signed_at && tc?.accepted

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
            <FileText size={28} className="text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Terms & Conditions</h1>
            <p className="text-white/80 text-sm mt-0.5">{provider.company_name}</p>
          </div>
          <div className="text-right hidden sm:block">
            {isAccepted ? (
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/20">
                <CheckCircle size={20} className="text-green-300" />
                <span className="font-semibold">Accepted</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-yellow-500/30 backdrop-blur-sm rounded-xl px-4 py-2 border border-yellow-300/30">
                <AlertTriangle size={20} className="text-yellow-200" />
                <span className="font-semibold">Pending</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {!editing ? (
        <>
          {isAccepted ? (
            <div className="space-y-5">
              <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-start gap-4">
                <div className="p-2.5 bg-green-100 rounded-xl">
                  <CheckCircle size={24} className="text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-green-900 text-lg">Terms accepted</p>
                  <div className="flex flex-wrap gap-4 mt-2">
                    <div className="flex items-center gap-1.5 text-sm text-green-700">
                      <User size={14} />
                      <span>Recorded for <strong>{tc!.manager_name}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-green-700">
                      <Calendar size={14} />
                      <span>{new Date(tc!.signed_at!).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Shield size={18} className="text-gray-600" />
                    <h2 className="text-lg font-bold text-gray-900">Terms & Conditions Text</h2>
                  </div>
                </div>
                <div className="p-5">
                  <div className="bg-gray-50 rounded-xl p-5 text-sm text-gray-700 whitespace-pre-wrap max-h-96 overflow-y-auto border border-gray-100 leading-relaxed">
                    {tc!.terms_text}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={startEditing}
                  className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium transition-colors text-sm"
                >
                  Update terms & re-accept
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-8 text-center">
                <div className="mx-auto w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mb-5">
                  <AlertTriangle size={36} className="text-yellow-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Terms not yet accepted</h2>
                <p className="text-gray-500 mt-2 max-w-md mx-auto">
                  Review the terms, enter the authorized contact name, and confirm acceptance with the checkbox.
                </p>
                <button
                  type="button"
                  onClick={startEditing}
                  className="mt-6 px-6 py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-xl hover:from-rose-700 hover:to-pink-700 font-semibold transition-all shadow-lg shadow-rose-200 inline-flex items-center gap-2"
                >
                  <FileText size={18} />
                  Accept terms & conditions
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FileText size={18} className="text-rose-600" />
                WashLink Terms & Conditions
              </h2>
              <p className="text-sm text-gray-500 mt-1">These terms are standardized by WashLink and apply to all premium providers.</p>
            </div>
            <div className="p-5">
              <div className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                {termsText || WASHLINK_PREMIUM_TERMS}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <User size={18} className="text-rose-600" />
                Authorized representative
              </h2>
            </div>
            <div className="p-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name of manager / authorized representative</label>
              <input
                value={managerName}
                onChange={e => setManagerName(e.target.value)}
                className="w-full max-w-md border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
                placeholder="e.g. John Doe"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5">
              <label className="flex items-start gap-4 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={e => setTermsAccepted(e.target.checked)}
                  className="mt-1 h-5 w-5 text-rose-600 rounded focus:ring-rose-500 cursor-pointer"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-rose-700 transition-colors">
                    I accept the terms & conditions
                  </p>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    By checking this box, I confirm that I am an authorized representative, that I have read and understood the terms above,
                    and that the business agrees to be bound by them.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={cancelEditing}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-xl hover:from-rose-700 hover:to-pink-700 font-semibold transition-all disabled:opacity-50 shadow-lg shadow-rose-200 flex items-center gap-2"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
              {saving ? 'Saving...' : 'Save acceptance'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TermsAndConditions
