import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Phone, Lock, User, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Make sure your apiService has a function to request an OTP
import { apiService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';

export default function LoginScreen() {
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t, language, currentLanguageInfo } = useLanguage();
  
  // Debug logging
  useEffect(() => {
    console.log('Login - Current language:', language);
    console.log('Login - Current language info:', currentLanguageInfo);
    console.log('Login - Translation test:', t('auth.providerLogin'));
  }, [language, currentLanguageInfo, t]);

  // This hook triggers the login automatically when OTP is 6 digits long
  useEffect(() => {
    if (otp.length === 6) {
      handleVerifyAndLogin();
    }
  }, [otp]);

  // Step 1: Send OTP to the user's phone number
  const handleSendOtp = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }
    setLoading(true);
    try {
      // Clear any existing tokens before requesting OTP (fresh start)
      console.log('🧹 Clearing any existing tokens before OTP request...');
      await AsyncStorage.multiRemove(['user', 'userToken', 'driver_session', 'token', 'provider', 'providerToken']);
      console.log('✅ Tokens cleared, requesting OTP...');
      
      // You'll need to create this function in your apiService
      // It should call the backend endpoint that sends an SMS
      await apiService.requestOtp({ phone_number: phoneNumber.trim() });
      Alert.alert('OTP Sent', `An OTP has been sent to ${phoneNumber}.`);
      setStep('otp'); // Move to the next step
    } catch (error: any) {
      console.error('Failed to send OTP:', error);
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Could not send OTP. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and log the user in
  const handleVerifyAndLogin = async () => {
    if (otp.length !== 6) return; // Prevent premature calls

    setLoading(true);
    try {
      console.log('Attempting login with:', { phone_number: phoneNumber.trim(), otp: otp.trim() });
      
      const response = await apiService.login({
        phone_number: phoneNumber.trim(),
        otp: otp.trim(),
      });

      console.log('Login successful:', response);
      
      // Verify storage before navigation (JWT token-based auth)
      const storedUser = await AsyncStorage.getItem('user');
      const storedToken = await AsyncStorage.getItem('userToken');
      console.log('Login screen - Stored user:', storedUser);
      console.log('Login screen - Stored token:', storedToken ? 'Token stored' : 'No token');
      console.log('Login screen - Using JWT token-based authentication');
      
      if (!storedUser || !storedToken) {
        console.error('❌ User data or token not stored properly, not navigating');
        Alert.alert('Error', 'Failed to store login data. Please try again.');
        return;
      }
      
      console.log('✅ Data and token stored successfully, navigating to tabs');
      // Small delay to ensure data is stored before navigation
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 100);
      
    } catch (error: any) {
      console.error('Login failed:', error);
      Alert.alert(
        'Login Failed',
        error.response?.data?.detail || 'Invalid OTP. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const resetToPhoneStep = () => {
    setOtp('');
    setStep('phone');
  };

  return (
    <LinearGradient colors={['#0066FF', '#10B981']} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={['#FFFFFF', '#E2E8F0']}
                style={styles.logo}
              >
                <User size={40} color="#0066FF" />
              </LinearGradient>
            </View>
            <LanguageSelector variant="dropdown" />
          </View>
          <Text style={styles.title}>Driver Login</Text>
          <Text style={styles.subtitle}>Welcome back, driver!</Text>
        </View>

        <View style={styles.formContainer}>
          {step === 'phone' ? (
            // UI for Phone Number Input
            <>
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Phone size={20} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                   
                    style={styles.input}
                    selectionColor="#0066FF"
                    placeholder="Phone Number"
                    placeholderTextColor="#94A3B8"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </View>
              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleSendOtp}
                disabled={loading}
              >
                <LinearGradient
                  colors={loading ? ['#94A3B8', '#64748B'] : ['#0066FF', '#10B981']}
                  style={styles.buttonGradient}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>Send OTP</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            // UI for OTP Input
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.otpInfoText}>Enter the 6-digit code sent to:</Text>
                <Text style={styles.otpPhoneText}>{phoneNumber}</Text>
                <View style={styles.inputWrapper}>
                  <Lock size={20} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="OTP Code"
                    placeholderTextColor="#94A3B8"
                    value={otp}
                    onChangeText={setOtp}
                    keyboardType="number-pad"
                    maxLength={6}
                    editable={!loading}
                    autoFocus={true} // Focus the input field immediately
                  />
                </View>
              </View>

              {loading && (
                 <ActivityIndicator size="large" color="#0066FF" style={{ marginVertical: 20 }}/>
              )}

              <TouchableOpacity onPress={resetToPhoneStep} style={styles.changeNumberButton}>
                <ArrowLeft size={16} color="#64748B" />
                <Text style={styles.changeNumberText}>Change Number</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

// Add or update these styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    // fontFamily: 'Inter-Bold',
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    // fontFamily: 'Inter-Regular',
    color: '#E2E8F0',
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    // fontFamily: 'Inter-Regular',
    color: '#1E293B',
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  buttonText: {
    fontSize: 16,
    // fontFamily: 'Inter-Bold',
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  otpInfoText: {
    textAlign: 'center',
    color: '#64748B',
    // fontFamily: 'Inter-Regular',
    fontSize: 14,
    marginBottom: 4,
  },
  otpPhoneText: {
    textAlign: 'center',
    color: '#1E293B',
    // fontFamily: 'Inter-Bold',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 16,
  },
  changeNumberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  changeNumberText: {
    color: '#64748B',
    // fontFamily: 'Inter-Regular',
    fontSize: 14,
    marginLeft: 8,
  },
});