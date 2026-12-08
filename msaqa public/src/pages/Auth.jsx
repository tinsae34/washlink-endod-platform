import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, User, ArrowRight, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { userAPI } from '../services/api';

const Auth = () => {
  const navigate = useNavigate();
  const { user, dispatch, isFromTelegram, telegramUser } = useApp();
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    name: ''
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  // Show special message for Telegram users
  if (isFromTelegram) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-6">
          <div className="card text-center">
            <div className="text-6xl mb-4">🤖</div>
            <h2 className="text-2xl font-bold text-white mb-4">
              Complete Registration in Telegram
            </h2>
            <div className="space-y-3 text-orange-200">
              <p>Since you're coming from our Telegram bot, please complete your registration there first:</p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                <h4 className="font-semibold text-blue-800 mb-2">Steps to Register:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700">
                  <li>Go back to our Telegram bot</li>
                  <li>Send /start command</li>
                  <li>Click "📱 Share My Phone Number"</li>
                  <li>Return here to place orders</li>
                </ol>
              </div>

              {telegramUser && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-green-700 text-sm">
                    ✅ Detected: {telegramUser.first_name}
                    {telegramUser.phone_number && (
                      <span className="block">📱 Phone: {telegramUser.phone_number}</span>
                    )}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={() => window.close()}
                className="w-full btn-primary"
              >
                Go Back to Telegram
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full btn-secondary"
              >
                Continue Anyway
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // For login, we just check if user exists with this phone
        // In a real app, you'd have proper authentication
        const users = await userAPI.getUsers();
        const existingUser = users.data.find(u => u.phone === formData.phone);

        if (existingUser) {
          dispatch({ type: 'SET_USER', payload: existingUser });
          navigate('/');
        } else {
          dispatch({ type: 'SET_ERROR', payload: 'User not found. Please register first.' });
        }
      } else {
        // Register
        const response = await userAPI.register(formData);
        dispatch({ type: 'SET_USER', payload: response.data });
        navigate('/');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.message || `${isLogin ? 'Login' : 'Registration'} failed`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-orange-500 mb-2">msaqa</h1>
          <p className="text-orange-200">
            {isLogin ? 'Welcome back!' : 'Create your account'}
          </p>
        </div>

        {/* Auth Form */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Phone Number */}
            <div>
              <label className="block text-sm font-medium text-orange-200 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="input-field pl-12"
                  placeholder="+1234567890"
                  required
                />
              </div>
            </div>

            {/* Name (only for registration) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-orange-200 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field pl-12"
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <span>{isLogin ? 'Login' : 'Register'}</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          {/* Toggle Login/Register */}
          <div className="mt-6 text-center">
            <p className="text-orange-200">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
            </p>
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-orange-500 hover:text-orange-600 font-medium"
            >
              {isLogin ? 'Register here' : 'Login here'}
            </button>
          </div>
        </div>

        {/* Info Card */}
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <Smartphone className="text-blue-500 mt-1" size={20} />
            <div className="text-sm text-blue-700">
              <p className="font-medium mb-1">Coming from Telegram?</p>
              <p>Register through the bot for automatic authentication and better experience!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth; 