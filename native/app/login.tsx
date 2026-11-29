import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Phone, MessageCircle, User, Sparkles, Shield, CheckCircle as CheckCircle2, AlertCircle } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInRight,
  FadeOutLeft
} from 'react-native-reanimated';
import { useAuth } from '@/context/AuthContext';
import { apiService } from '@/services/api';

const LoginScreen: React.FC = () => {
  const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [phoneValid, setPhoneValid] = useState(false);

  const { login } = useAuth();
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const buttonScale = useSharedValue(1);

  useEffect(() => {
    const phoneRegex = /^(\+251|0)?[79]\d{8}$/;
    setPhoneValid(phoneRegex.test(phone));
  }, [phone]);

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handleButtonPress = (callback: () => void) => {
    buttonScale.value = withSpring(0.95, { stiffness: 400, damping: 10 });
    buttonScale.value = withSpring(1, { stiffness: 400, damping: 10 });
    callback();
  };

  const handleSendOTP = async () => {
    if (!phoneValid) {
      setError('Please enter a valid Ethiopian phone number.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    const response = await apiService.requestOTP({ phone_number: phone });
    setIsLoading(false);

    if (response.data) {
      setSuccess('OTP sent successfully! Please check your messages.');
      setStep('otp');
    } else {
      setError(response.error || 'Failed to send OTP. Please try again.');
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value && index < otp.length - 1) {
        otpRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpKeyDown = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setIsLoading(true);
    setError('');

    const result = await login(phone, otpString);
    setIsLoading(false);

    if (result.success) {
      setSuccess('Verification successful! Welcome.');
      // Don't navigate directly - let the auth context handle navigation
      // The useEffect in _layout.tsx will detect the auth state change and navigate
    } else {
      if (result.error?.toLowerCase().includes('full name')) {
        setStep('name');
        setError('Please provide your name to complete registration.');
      } else {
        setError(result.error || 'Invalid OTP. Please try again.');
      }
    }
  };

  const handleCompleteRegistration = async () => {
    if (fullName.trim().length < 2) {
      setError('Please enter a valid full name');
      return;
    }

    setIsLoading(true);
    setError('');

    const result = await login(phone, otp.join(''), fullName);
    setIsLoading(false);

    if (result.success) {
      setSuccess('Registration complete! Welcome to WashLink.');
      // Don't navigate directly - let the auth context handle navigation
      // The useEffect in _layout.tsx will detect the auth state change and navigate
    } else {
      setError(result.error || 'Registration failed. Please try again.');
    }
  };

  const renderPhoneStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
      <View style={styles.logoSection}>
        <LinearGradient colors={['#ffffff', '#f0f9ff']} style={styles.logoContainer}>
          <Image
            source={require('../assets/icon.png')}
            style={{ width: 90, height: 90 }}
            resizeMode="contain"
          />
        </LinearGradient>
        <Text style={styles.title}>Welcome to Enode</Text>
        <Text style={styles.subtitle}>Your premium laundry service</Text>
      </View>

      <View style={styles.inputSection}>
        <View style={styles.inputContainer}>
          <Phone color="#10B981" size={20} style={styles.inputIcon} />
          <TextInput
            style={[styles.textInput, phoneValid && styles.textInputValid]}
            placeholder="Enter your phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoFocus
            placeholderTextColor="#6B7280"
          />
          {phone && (
            <View style={styles.validationIcon}>
              {phoneValid ? <CheckCircle2 color="#10B981" size={20} /> : <AlertCircle color="#EF4444" size={20} />}
            </View>
          )}
        </View>
        <Text style={[styles.helperText, phoneValid && styles.helperTextValid, phone && !phoneValid && styles.helperTextError]}>
          {phone ? (phoneValid ? 'Valid number' : 'Format: (+251) 9XX XXX XXX') : 'Enter your Ethiopian phone number'}
        </Text>
      </View>

      <Animated.View style={animatedButtonStyle}>
        <TouchableOpacity
          style={[styles.primaryButton, (!phoneValid || isLoading) && styles.primaryButtonDisabled]}
          onPress={() => handleButtonPress(handleSendOTP)}
          disabled={isLoading || !phoneValid}
        >
          <LinearGradient colors={phoneValid ? ['#10B981', '#3B82F6'] : ['#D1D5DB', '#9CA3AF']} style={styles.buttonGradient}>
            {isLoading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Send Verification Code</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.trustIndicators}>
        <View style={styles.trustItem}><Shield color="#FFF" size={16} /><Text style={styles.trustText}>Secure & Encrypted</Text></View>
        <View style={styles.trustItem}><MessageCircle color="#FFF" size={16} /><Text style={styles.trustText}>SMS Verification</Text></View>
      </View>
    </Animated.View>
  );

  const renderOTPStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
      <View style={styles.logoSection}>
        <LinearGradient colors={['#ffffff', '#f0f9ff']} style={styles.logoContainer}>
          <MessageCircle color="#3B82F6" size={48} />
        </LinearGradient>
        <Text style={styles.title}>Verify Your Phone</Text>
        <Text style={styles.subtitle}>We sent a 6-digit code to{'\n'}<Text style={styles.phoneHighlight}>{phone}</Text></Text>
      </View>

      <View style={styles.otpSection}>
        <Text style={styles.otpLabel}>Enter Verification Code</Text>
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(el) => { otpRefs.current[index] = el; }}
              style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
              value={digit}
              onChangeText={(text) => handleOtpChange(index, text)}
              onKeyPress={({ nativeEvent }) => handleOtpKeyDown(index, nativeEvent.key)}
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
            />
          ))}
        </View>
      </View>

      <Animated.View style={animatedButtonStyle}>
        <TouchableOpacity
          style={[styles.primaryButton, (otp.join('').length !== 6 || isLoading) && styles.primaryButtonDisabled]}
          onPress={() => handleButtonPress(handleVerifyOTP)}
          disabled={isLoading || otp.join('').length !== 6}
        >
          <LinearGradient colors={otp.join('').length === 6 ? ['#10B981', '#3B82F6'] : ['#D1D5DB', '#9CA3AF']} style={styles.buttonGradient}>
            {isLoading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Verify Code</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <TouchableOpacity onPress={() => setStep('phone')} disabled={isLoading} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>Change Number</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderNameStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
      <View style={styles.logoSection}>
        <LinearGradient colors={['#ffffff', '#f0f9ff']} style={styles.logoContainer}>
          <User color="#8B5CF6" size={48} />
        </LinearGradient>
        <Text style={styles.title}>Almost There!</Text>
        <Text style={styles.subtitle}>Please enter your name to complete your profile.</Text>
      </View>

      <View style={styles.inputSection}>
        <View style={styles.inputContainer}>
          <User color="#8B5CF6" size={20} style={styles.inputIcon} />
          <TextInput
            style={[styles.textInput, fullName.length >= 2 && styles.textInputValid]}
            placeholder="Enter your full name"
            value={fullName}
            onChangeText={setFullName}
            autoFocus
            placeholderTextColor="#6B7280"
          />
        </View>
      </View>

      <Animated.View style={animatedButtonStyle}>
        <TouchableOpacity
          style={[styles.primaryButton, (fullName.length < 2 || isLoading) && styles.primaryButtonDisabled]}
          onPress={() => handleButtonPress(handleCompleteRegistration)}
          disabled={isLoading || fullName.length < 2}
        >
          <LinearGradient colors={fullName.length >= 2 ? ['#10B981', '#3B82F6'] : ['#D1D5DB', '#9CA3AF']} style={styles.buttonGradient}>
            {isLoading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Complete Registration</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient colors={['#10B981', '#3B82F6', '#8B5CF6']} style={styles.gradient}>
        <KeyboardAvoidingView style={styles.keyboardContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.content}>
            {step === 'phone' && renderPhoneStep()}
            {step === 'otp' && renderOTPStep()}
            {step === 'name' && renderNameStep()}

            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, step === 'phone' && styles.stepDotActive]} />
              <View style={[styles.stepLine, (step === 'otp' || step === 'name') && styles.stepLineActive]} />
              <View style={[styles.stepDot, step === 'otp' && styles.stepDotActive]} />
              <View style={[styles.stepLine, step === 'name' && styles.stepLineActive]} />
              <View style={[styles.stepDot, step === 'name' && styles.stepDotActive]} />
            </View>

            {(error || success) && (
              <View style={[styles.message, error ? styles.messageError : styles.messageSuccess]}>
                <Text style={styles.messageText}>{error || success}</Text>
              </View>
            )}

            <View style={styles.footer}>
              <Text style={styles.footerText}>Powered by WashLink</Text>
            </View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#10B981' },
  gradient: { flex: 1 },
  keyboardContainer: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  stepContainer: { alignItems: 'center', width: '100%' },
  logoSection: { alignItems: 'center', marginBottom: 40 },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: 'rgba(255, 255, 255, 0.9)', textAlign: 'center' },
  phoneHighlight: { fontWeight: 'bold' },
  inputSection: { width: '100%', marginBottom: 24 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputIcon: { marginRight: 12 },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#ffffff',
    paddingVertical: 16,
  },
  textInputValid: { borderColor: '#A7F3D0' },
  validationIcon: { marginLeft: 8 },
  helperText: { fontSize: 12, color: 'rgba(255, 255, 255, 0.7)', textAlign: 'center', marginTop: 8 },
  helperTextValid: { color: '#A7F3D0' },
  helperTextError: { color: '#FECACA' },
  primaryButton: { width: '100%', borderRadius: 12, overflow: 'hidden' },
  primaryButtonDisabled: { opacity: 0.6 },
  buttonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
  trustIndicators: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 24 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { fontSize: 12, color: 'rgba(255, 255, 255, 0.8)' },
  otpSection: { width: '100%', alignItems: 'center', marginBottom: 24 },
  otpLabel: { fontSize: 16, color: '#ffffff', marginBottom: 16 },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: 16 },
  otpInput: {
    width: 48,
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  otpInputFilled: { borderColor: '#A7F3D0' },
  secondaryButton: { marginTop: 16, padding: 12 },
  secondaryButtonText: { color: '#ffffff', fontWeight: '600', textAlign: 'center' },
  stepIndicator: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', position: 'absolute', bottom: 40, alignSelf: 'center' },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255, 255, 255, 0.3)' },
  stepDotActive: { backgroundColor: '#ffffff' },
  stepLine: { width: 30, height: 2, backgroundColor: 'rgba(255, 255, 255, 0.3)', marginHorizontal: 8 },
  stepLineActive: { backgroundColor: '#ffffff' },
  message: { position: 'absolute', bottom: 100, left: 24, right: 24, padding: 16, borderRadius: 12, elevation: 5 },
  messageError: { backgroundColor: '#EF4444' },
  messageSuccess: { backgroundColor: '#10B981' },
  messageText: { color: '#ffffff', fontWeight: '600', textAlign: 'center' },
  footer: { position: 'absolute', bottom: 16, width: '100%', alignItems: 'center' },
  footerText: { color: 'rgba(255, 255, 255, 0.6)', fontSize: 12, fontWeight: '300', letterSpacing: 1 },
});

export default LoginScreen;

