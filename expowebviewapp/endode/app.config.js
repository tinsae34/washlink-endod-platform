export default {
  expo: {
    name: "endode",
    slug: "endode",
    version: "1.0.5", // what users see
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.endode.app",
      buildNumber: "5", // bump this for iOS
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      edgeToEdgeEnabled: true,
      package: "com.endode.app",
      versionCode: 10, // 👈 bump this for Play Console
      permissions: [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
      ],
    },
    plugins: ["expo-location"],
    web: {
      favicon: "./assets/favicon.png",
    },
    extra: {
      eas: {
        projectId: "27462333-3d19-4c8b-a5fb-7c239e079e07",
      },
    },
  },
};
