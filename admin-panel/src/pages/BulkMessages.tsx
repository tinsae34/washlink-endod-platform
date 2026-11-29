import React, { useState } from 'react'
import { Send, MessageSquare, Users, Store, Globe, Loader } from 'lucide-react'
import { bulkMessagesAPI } from '../services/api'
import toast from 'react-hot-toast'

type TargetType = 'users' | 'service_providers' | 'all'

const BulkMessages: React.FC = () => {
  const [message, setMessage] = useState('')
  const [target, setTarget] = useState<TargetType>('all')
  const [loading, setLoading] = useState(false)
  const [lastResult, setLastResult] = useState<{
    total_recipients: number
    successful_sends: number
    failed_sends: number
    target: string
  } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!message.trim()) {
      toast.error('Please enter a message')
      return
    }

    if (message.length > 500) {
      toast.error('Message must be 500 characters or less')
      return
    }

    try {
      setLoading(true)
      const result = await bulkMessagesAPI.send(message, target)
      
      setLastResult(result)
      toast.success(`Bulk message sent! ${result.successful_sends} messages delivered successfully.`)
      
      // Clear the form
      setMessage('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to send bulk message')
      console.error('Error sending bulk message:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTargetLabel = (targetType: TargetType) => {
    switch (targetType) {
      case 'users':
        return 'Users Only'
      case 'service_providers':
        return 'Service Providers Only'
      case 'all':
        return 'All (Users & Service Providers)'
      default:
        return targetType
    }
  }

  const getTargetIcon = (targetType: TargetType) => {
    switch (targetType) {
      case 'users':
        return <Users className="h-5 w-5" />
      case 'service_providers':
        return <Store className="h-5 w-5" />
      case 'all':
        return <Globe className="h-5 w-5" />
      default:
        return <MessageSquare className="h-5 w-5" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bulk Messages</h1>
            <p className="mt-2 text-gray-600">
              Send promotional messages, announcements, and updates to users and service providers
            </p>
          </div>
          <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-4 rounded-lg">
            <MessageSquare className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      {/* Message Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Target Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Target Audience
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['all', 'users', 'service_providers'] as TargetType[]).map((targetType) => (
                <button
                  key={targetType}
                  type="button"
                  onClick={() => setTarget(targetType)}
                  className={`flex items-center justify-center px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                    target === targetType
                      ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {getTargetIcon(targetType)}
                  <span className="ml-2 font-medium">{getTargetLabel(targetType)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Message Textarea */}
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
              Message Content
            </label>
            <textarea
              id="message"
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your message here... (e.g., Happy New Year from Endode! Wishing you a wonderful year ahead.)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              maxLength={500}
            />
            <div className="mt-2 flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Use this for promotional messages, announcements, holidays, and updates
              </p>
              <p className={`text-sm ${message.length > 450 ? 'text-red-500' : 'text-gray-500'}`}>
                {message.length}/500 characters
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end space-x-4">
            <button
              type="button"
              onClick={() => {
                setMessage('')
                setLastResult(null)
              }}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 font-medium"
              disabled={loading}
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-lg hover:from-primary-600 hover:to-secondary-600 transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  <span>Send Bulk Message</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Last Result Stats */}
      {lastResult && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg shadow-sm border border-green-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Last Send Result</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Target</p>
              <p className="text-lg font-bold text-gray-900 capitalize">
                {lastResult.target.replace('_', ' ')}
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Total Recipients</p>
              <p className="text-lg font-bold text-gray-900">{lastResult.total_recipients}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-green-200 bg-green-50">
              <p className="text-sm text-green-600 mb-1">Successful</p>
              <p className="text-lg font-bold text-green-700">{lastResult.successful_sends}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-red-200 bg-red-50">
              <p className="text-sm text-red-600 mb-1">Failed</p>
              <p className="text-lg font-bold text-red-700">{lastResult.failed_sends}</p>
            </div>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <MessageSquare className="h-6 w-6 text-blue-600" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-900 mb-2">About Bulk Messages</h3>
            <div className="text-sm text-blue-800 space-y-1">
              <p>• Messages are sent via SMS to all active recipients in your selected target audience</p>
              <p>• Use this feature for promotional announcements, holiday greetings, and important updates</p>
              <p>• Messages are limited to 500 characters to comply with SMS standards</p>
              <p>• Only active users and service providers will receive messages</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BulkMessages

