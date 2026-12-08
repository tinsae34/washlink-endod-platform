# Build Mesaqa Store APK - Complete Guide

## App Configuration ✅

**App Name**: Mesaqa Store
**Package**: com.mesaqa.store
**Version**: 1.0.0

## Prerequisites

Before building, you need:

1. **Expo Account** (free)
   - Sign up at: https://expo.dev/signup

2. **EAS CLI** (Expo Application Services)
   ```bash
   npm install -g eas-cli
   ```

3. **Login to Expo**
   ```bash
   eas login
   ```

## Build Methods

### Method 1: EAS Build (Recommended) ⭐

This builds in the cloud - no Android Studio needed!

#### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

#### Step 2: Login
```bash
eas login
```
Enter your Expo credentials

#### Step 3: Configure Project
```bash
cd c:/Users/kalu4/Videos/mesaqa/msaqa-shop-stock
eas build:configure
```

#### Step 4: Build APK
```bash
# For production APK
eas build --platform android --profile production

# Or for preview APK (faster)
eas build --platform android --profile preview
```

#### Step 5: Download APK
- Build will run in the cloud (takes 10-20 minutes)
- You'll get a link when it's done
- Download the APK from the link
- Install on Android device

### Method 2: Local Build (Advanced)

Requires Android Studio and more setup.

#### Prerequisites
1. Install Android Studio
2. Install Java JDK 11
3. Set up Android SDK
4. Configure environment variables

#### Build Command
```bash
# Install dependencies
npm install

# Generate Android project
npx expo prebuild --platform android

# Build APK
cd android
./gradlew assembleRelease

# APK location:
# android/app/build/outputs/apk/release/app-release.apk
```

## Quick Start (EAS Build)

**Complete process in 4 commands:**

```bash
# 1. Install EAS CLI (one-time)
npm install -g eas-cli

# 2. Login to Expo
eas login

# 3. Navigate to project
cd c:/Users/kalu4/Videos/mesaqa/msaqa-shop-stock

# 4. Build APK
eas build --platform android --profile production
```

## Build Profiles

### Production Profile
```bash
eas build --platform android --profile production
```
- **Output**: APK file
- **Use**: Final release version
- **Signing**: Managed by EAS
- **Time**: ~15-20 minutes

### Preview Profile
```bash
eas build --platform android --profile preview
```
- **Output**: APK file
- **Use**: Testing before release
- **Signing**: Managed by EAS
- **Time**: ~10-15 minutes

### Development Profile
```bash
eas build --platform android --profile development
```
- **Output**: Development build
- **Use**: Development/debugging
- **Includes**: Dev tools
- **Time**: ~10-15 minutes

## Build Configuration

The `eas.json` file is already configured:

```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk"
      }
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

## App Configuration

The `app.json` is configured with:

```json
{
  "name": "Mesaqa Store",
  "android": {
    "package": "com.mesaqa.store",
    "versionCode": 1,
    "adaptiveIcon": {
      "foregroundImage": "./assets/images/icon.png",
      "backgroundColor": "#FFFFFF"
    }
  }
}
```

## Build Process

### What Happens During Build

1. **Upload**: Code uploaded to EAS servers
2. **Dependencies**: npm packages installed
3. **Native Code**: Android native code compiled
4. **Assets**: Images and resources bundled
5. **Signing**: APK signed with keystore
6. **Output**: APK file generated

### Build Time
- First build: 15-20 minutes
- Subsequent builds: 10-15 minutes
- Depends on: code size, dependencies, server load

## After Build Completes

### Download APK
1. Build finishes, you get a URL
2. Click the URL or copy to browser
3. Download the APK file
4. File name: `build-[id].apk`

### Install on Device

#### Method 1: Direct Install
1. Transfer APK to Android device
2. Open file manager
3. Tap the APK file
4. Allow "Install from unknown sources" if prompted
5. Tap "Install"

#### Method 2: ADB Install
```bash
# Connect device via USB
# Enable USB debugging on device
adb install path/to/mesaqa-store.apk
```

#### Method 3: Share Link
- EAS provides a shareable link
- Send link to testers
- They can download and install directly

## Troubleshooting

### "eas: command not found"
```bash
# Install EAS CLI globally
npm install -g eas-cli

# Or use npx
npx eas-cli build --platform android
```

### "Not logged in"
```bash
# Login to Expo
eas login

# Check login status
eas whoami
```

### "Project not configured"
```bash
# Configure EAS
eas build:configure
```

### Build Fails
1. Check error message in build logs
2. Verify all dependencies are installed
3. Check app.json configuration
4. Try again (sometimes server issues)

### APK Won't Install
1. Enable "Unknown sources" in Android settings
2. Check Android version compatibility
3. Uninstall old version first
4. Check storage space

## Build Commands Reference

```bash
# Check EAS version
eas --version

# Login
eas login

# Check who's logged in
eas whoami

# Configure project
eas build:configure

# Build APK (production)
eas build --platform android --profile production

# Build APK (preview)
eas build --platform android --profile preview

# Check build status
eas build:list

# View build details
eas build:view [build-id]

# Cancel build
eas build:cancel [build-id]
```

## Distribution

### Internal Testing
1. Build with preview profile
2. Share download link with testers
3. They install APK directly

### Google Play Store (Future)
1. Build with production profile
2. Download APK
3. Upload to Google Play Console
4. Fill in store listing
5. Submit for review

### Direct Distribution
1. Host APK on your server
2. Share download link
3. Users install directly
4. Good for internal apps

## Version Management

### Update Version
Edit `app.json`:
```json
{
  "version": "1.0.1",  // User-facing version
  "android": {
    "versionCode": 2   // Increment for each build
  }
}
```

### Build New Version
```bash
# After updating version numbers
eas build --platform android --profile production
```

## Cost

### EAS Build Pricing
- **Free Tier**: Limited builds per month
- **Paid Plans**: Unlimited builds
- Check: https://expo.dev/pricing

### Free Tier Limits
- Good for development and testing
- Upgrade if you need more builds

## Security

### Keystore Management
- EAS manages keystores automatically
- Stored securely in Expo servers
- Used for signing APKs
- Same keystore for all builds

### Credentials
```bash
# View credentials
eas credentials

# Download keystore (if needed)
eas credentials --platform android
```

## Testing Checklist

After installing APK:

- [ ] App opens without crashing
- [ ] Login works
- [ ] Can view stock list
- [ ] Can update stock
- [ ] Profile shows shop info
- [ ] Icons display correctly
- [ ] App name shows "Mesaqa Store"
- [ ] Navigation works
- [ ] Pull to refresh works
- [ ] Sign out works

## Next Steps

### 1. Build APK
```bash
eas build --platform android --profile production
```

### 2. Test APK
- Install on device
- Test all features
- Check for bugs

### 3. Distribute
- Share with shop managers
- Install on their devices
- Collect feedback

### 4. Update
- Fix bugs
- Add features
- Increment version
- Build new APK

## Support Resources

- **EAS Docs**: https://docs.expo.dev/build/introduction/
- **Expo Forums**: https://forums.expo.dev/
- **Discord**: https://chat.expo.dev/

## Summary

✅ **App configured**: "Mesaqa Store"
✅ **EAS config**: Created (eas.json)
✅ **Android config**: Package name set
✅ **Build profile**: Production APK ready

**To build now:**
```bash
npm install -g eas-cli
eas login
cd c:/Users/kalu4/Videos/mesaqa/msaqa-shop-stock
eas build --platform android --profile production
```

The build will take 15-20 minutes, then you'll get a download link for the APK! 🚀
