"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

export default function UserUpdatePopup() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [fullName, setFullName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [otpCode, setOtpCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [otpSent, setOtpSent] = useState(false)

  // Redirect if not authenticated or set initial values
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    
    if (user) {
      setFullName(user.full_name || "")
      setPhoneNumber(user.phone_number || user.phone || "")
    }
  }, [isAuthenticated, user, navigate])

  const handleClose = () => {
    navigate('/booking')
  }

  async function sendOtp() {
    if (!phoneNumber) {
      setError("Please enter a phone number first")
      return
    }
    setLoading(true)
    setError("")

    try {
      const res = await fetch("https://api.washlinnk.com/users/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone_number: phoneNumber }),
      })

      const data = await res.json()

      if (res.ok) {
        setOtpSent(true)
        alert("OTP sent successfully to your phone!")
      } else {
        setError(data.detail || "Failed to send OTP")
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function submitUserUpdate() {
    if (!otpSent) {
      setError("Please request OTP first")
      return
    }

    setLoading(true)
    setError("")

    try {
      const res = await fetch("https://api.washlinnk.com/users/send-otp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName || undefined,
          phone_number: phoneNumber,
          otp_code: otpCode,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        alert("User info updated successfully!")
        handleClose()
      } else {
        setError(data.detail || "Failed to update user info")
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4 z-50">
      <div className="bg-white p-6 rounded shadow max-w-sm w-full">
        <h2 className="text-xl font-semibold mb-4">Update Your Info</h2>

        <input
          type="text"
          placeholder="Full Name (optional)"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full p-2 mb-3 border rounded"
        />

        <div className="flex mb-3 gap-2">
          <input
            type="tel"
            placeholder="+2519xxxxxxxx"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="flex-grow p-2 border rounded"
            disabled={otpSent}
          />
          <button
            onClick={sendOtp}
            disabled={loading || !phoneNumber || otpSent}
            className="bg-green-600 text-white px-4 rounded hover:bg-green-700 disabled:bg-gray-400"
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </div>

        <input
          type="text"
          placeholder="OTP Code"
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value)}
          className="w-full p-2 mb-3 border rounded"
          disabled={!otpSent}
        />

        {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

        <button
          onClick={submitUserUpdate}
          disabled={loading || !otpSent || !otpCode}
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Updating..." : "Update Info"}
        </button>

        <button
          onClick={handleClose}
          disabled={loading}
          className="mt-2 w-full text-gray-600 underline"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
