"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { StatusBar } from "expo-status-bar"
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
} from "react-native"
import { WebView } from "react-native-webview"
import * as Network from "expo-network"
import * as Location from "expo-location"
import { LinearGradient } from "expo-linear-gradient"
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context"

const LOGIN_URL = "https://mob.app.store.washlinnk.com"

function SplashScreenAnimated() {
  const rotateAnim = useMemo(() => new Animated.Value(0), [])
  const textScale = useMemo(() => new Animated.Value(0.9), [])
  const textOpacity = useMemo(() => new Animated.Value(0), [])
  const pulseScale = useMemo(() => new Animated.Value(1), [])
  const gradientOpacity = useMemo(() => new Animated.Value(0), [])
  const dot1 = useMemo(() => new Animated.Value(0), [])
  const dot2 = useMemo(() => new Animated.Value(0), [])
  const dot3 = useMemo(() => new Animated.Value(0), [])

  useEffect(() => {
    Animated.timing(gradientOpacity, {
      toValue: 1,
      duration: 1200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start()

    // Background rotation - smoother and slower
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000, // Slower rotation for more elegant feel
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start()

    // Brand entrance
    Animated.parallel([
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 1200, // Slightly longer for smoother entrance
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(textScale, {
        toValue: 1,
        friction: 6, // Slightly more friction for smoother spring
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start()

    // Subtle breathing - more pronounced
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.08, // Slightly more pronounced pulse
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ).start()

    // Loading dots
    dot1.setValue(0)
    dot2.setValue(0)
    dot3.setValue(0)
    Animated.loop(
      Animated.stagger(250, [
        // Slightly slower stagger for better rhythm
        Animated.sequence([
          Animated.timing(dot1, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot1, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(dot2, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot2, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(dot3, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot3, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ]),
      ]),
    ).start()
  }, [rotateAnim, textOpacity, textScale, pulseScale, gradientOpacity, dot1, dot2, dot3])

  const rotate = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] })
  const rotateOpposite = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-360deg"] })

  return (
    <View style={styles.splashContainer}>
      <Animated.View
        style={[
          styles.gradientWrapper,
          {
            transform: [{ rotate }, { scale: pulseScale }],
            opacity: gradientOpacity,
          },
        ]}
      >
        <LinearGradient
          colors={["#059669", "#10b981", "#06b6d4", "#0ea5e9"]} // Green to blue gradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        />
      </Animated.View>
      <Animated.View
        style={[
          styles.gradientWrapper2,
          {
            transform: [{ rotate: rotateOpposite }, { scale: pulseScale }],
            opacity: gradientOpacity,
          },
        ]}
      >
        <LinearGradient
          colors={["rgba(5,150,105,0.4)", "rgba(16,185,129,0.4)", "rgba(6,182,212,0.4)", "rgba(14,165,233,0.4)"]} // Matching overlay
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradient}
        />
      </Animated.View>

      <Animated.View style={[styles.orbit, { transform: [{ rotate }] }]}>
        <View style={[styles.particle, { transform: [{ translateX: 120 }] }]} />
      </Animated.View>
      <Animated.View style={[styles.orbit, { transform: [{ rotate: rotateOpposite }] }]}>
        <View style={[styles.particleSm, { transform: [{ translateX: 80 }] }]} />
      </Animated.View>
      <Animated.View style={[styles.orbit, { transform: [{ rotate }] }]}>
        <View style={[styles.particleLg, { transform: [{ translateX: 160 }] }]} />
      </Animated.View>

      {/* Brand */}
      <Animated.Text style={[styles.brandText, { opacity: textOpacity, transform: [{ scale: textScale }] }]}>
        Endode
      </Animated.Text>

      {/* Loading row with animated dots */}
      <View style={styles.loadingRow}>
        <Text style={styles.loadingText}>Loading</Text>
        <Animated.Text style={[styles.loadingDot, { opacity: dot1 }]}>.</Animated.Text>
        <Animated.Text style={[styles.loadingDot, { opacity: dot2 }]}>.</Animated.Text>
        <Animated.Text style={[styles.loadingDot, { opacity: dot3 }]}>.</Animated.Text>
      </View>
    </View>
  )
}

function OfflineScreen({ onRetry }) {
  return (
    <View style={styles.offlineContainer}>
      <LinearGradient colors={["#1e3a8a", "#2563eb"]} style={StyleSheet.absoluteFill} />
      <View style={styles.offlineCard}>
        <Text style={styles.offlineTitle}>You are offline</Text>
        <Text style={styles.offlineSubtitle}>Please check your internet connection.</Text>
        <TouchableOpacity onPress={onRetry} style={styles.retryButton}>
          <Text style={styles.retryLabel}>Try Again</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

function LocationPrompt({ visible, onAllow, onSkip }) {
  if (!visible) return null
  return (
    <View style={styles.locationOverlay}>
      <View style={styles.locationCard}>
        <Text style={styles.locationTitle}>Allow location access?</Text>
        <Text style={styles.locationDesc}>
          We use your location to show nearby services and improve your experience.
        </Text>
        <View style={styles.locationButtonsRow}>
          <TouchableOpacity onPress={onSkip} style={[styles.locationButton, styles.locationButtonSecondary]}>
            <Text style={styles.locationButtonSecondaryText}>Not now</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onAllow} style={[styles.locationButton, styles.locationButtonPrimary]}>
            <Text style={styles.locationButtonPrimaryText}>Allow</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

function AppContent() {
  const webViewRef = useRef(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [showSplash, setShowSplash] = useState(true)
  const [showLocationPrompt, setShowLocationPrompt] = useState(true)

  const insets = useSafeAreaInsets()

  useEffect(() => {
    if (Platform.OS !== "android") return
    const onBackPress = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack()
        return true
      }
      return false
    }
    const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress)
    return () => subscription.remove()
  }, [canGoBack])

  const checkNetwork = async () => {
    try {
      const state = await Network.getNetworkStateAsync()
      setIsOnline(!!state.isConnected && !!state.isInternetReachable)
    } catch (e) {
      setIsOnline(false)
    }
  }

  useEffect(() => {
    // Initial network check
    checkNetwork()
    // Poll network every 5s to detect changes
    const interval = setInterval(checkNetwork, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Show splash at least 1.5s
    const t = setTimeout(() => setShowSplash(false), 1500)
    return () => clearTimeout(t)
  }, [])

  const handleRequestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      // Optionally read location to warm up permissions
      if (status === "granted") {
        setShowLocationPrompt(false)
        // Optionally trigger a quick location fetch (non-blocking)
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => {})
      } else {
        setShowLocationPrompt(false)
      }
    } catch (e) {
      setShowLocationPrompt(false)
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {showSplash ? (
        <SplashScreenAnimated />
      ) : !isOnline ? (
        <OfflineScreen onRetry={checkNetwork} />
      ) : (
        <>
          <View
            style={[
              styles.webViewContainer,
              {
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
              },
            ]}
          >
            <WebView
              ref={webViewRef}
              source={{ uri: LOGIN_URL }}
              onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
              startInLoadingState
              renderLoading={() => (
                <View style={styles.loader}>
                  <ActivityIndicator size="large" color="#10b981" />
                </View>
              )}
              onError={() => setIsOnline(false)}
              javaScriptEnabled
              domStorageEnabled
              originWhitelist={["*"]}
              mixedContentMode="always"
              allowsBackForwardNavigationGestures
              style={styles.webView}
            />
          </View>
          <LocationPrompt
            visible={showLocationPrompt}
            onAllow={handleRequestLocation}
            onSkip={() => setShowLocationPrompt(false)}
          />
        </>
      )}
    </View>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000", // Pure black background
  },
  webViewContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000", // Black loading background
  },
  splashContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000", // Pure black background for splash
  },
  gradientWrapper: {
    position: "absolute",
    top: -250, // Larger coverage for better effect
    left: -250,
    right: -250,
    bottom: -250,
  },
  gradientWrapper2: {
    position: "absolute",
    top: -200,
    left: -200,
    right: -200,
    bottom: -200,
  },
  gradient: {
    flex: 1,
    opacity: 0.85, // Slightly more transparent for better contrast with black
  },
  brandText: {
    fontSize: 52, // Slightly larger for more impact
    fontWeight: "900", // Bolder weight
    color: "white",
    letterSpacing: 2, // More letter spacing for elegance
    textShadowColor: "rgba(16, 185, 129, 0.3)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  orbit: {
    position: "absolute",
    width: 0,
    height: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  particle: {
    width: 12, // Slightly larger particles
    height: 12,
    borderRadius: 6,
    backgroundColor: "rgba(16,185,129,0.9)", // Green particle
    shadowColor: "#10b981",
    shadowOpacity: 0.9,
    shadowRadius: 12,
  },
  particleSm: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(6,182,212,0.9)", // Blue particle
    shadowColor: "#06b6d4",
    shadowOpacity: 0.9,
    shadowRadius: 10,
  },
  particleLg: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(5,150,105,0.9)", // Dark green particle
    shadowColor: "#059669",
    shadowOpacity: 0.9,
    shadowRadius: 15,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20, // More spacing from brand text
  },
  loadingText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 16, // Slightly larger loading text
    fontWeight: "500",
  },
  loadingDot: {
    color: "#10b981", // Green dots to match theme
    fontSize: 20,
    marginLeft: 3,
    fontWeight: "bold",
  },
  offlineContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  offlineCard: {
    width: "80%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    alignItems: "center",
  },
  offlineTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
    color: "#111827",
  },
  offlineSubtitle: {
    fontSize: 14,
    color: "#4b5563",
    marginBottom: 20,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryLabel: {
    color: "white",
    fontWeight: "700",
  },
  locationOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  locationCard: {
    backgroundColor: "white",
    width: "86%",
    borderRadius: 16,
    padding: 18,
  },
  locationTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  locationDesc: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 16,
  },
  locationButtonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  locationButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  locationButtonSecondary: {
    backgroundColor: "#e5e7eb",
  },
  locationButtonPrimary: {
    backgroundColor: "#10b981",
  },
  locationButtonSecondaryText: {
    color: "#111827",
    fontWeight: "600",
  },
  locationButtonPrimaryText: {
    color: "white",
    fontWeight: "700",
  },
})
