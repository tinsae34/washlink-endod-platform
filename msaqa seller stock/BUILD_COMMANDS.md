# Quick Build Commands - Mesaqa Store APK

## 🚀 Fast Track (4 Steps)

```bash
# 1. Install EAS CLI (one-time only)
npm install -g eas-cli

# 2. Login to Expo
eas login

# 3. Navigate to project
cd c:/Users/kalu4/Videos/mesaqa/msaqa-shop-stock

# 4. Build APK
eas build --platform android --profile production
```

**Time**: 15-20 minutes
**Output**: APK download link

---

## 🎯 Even Faster (Windows)

**Double-click**: `build-apk.bat`

This script does everything automatically!

---

## 📱 Build Profiles

### Production APK (Recommended)
```bash
eas build --platform android --profile production
```
✅ Final release version
✅ Optimized and signed
✅ Ready for distribution

### Preview APK (Testing)
```bash
eas build --platform android --profile preview
```
✅ Quick testing build
✅ Internal distribution
✅ Faster than production

---

## 🔧 Common Commands

### Check Status
```bash
# See all builds
eas build:list

# Check specific build
eas build:view [build-id]
```

### Login Management
```bash
# Login
eas login

# Check who's logged in
eas whoami

# Logout
eas logout
```

### Project Setup
```bash
# Configure EAS (first time)
eas build:configure

# Update credentials
eas credentials
```

---

## 📥 After Build

### Download APK
1. Build completes → You get a URL
2. Click URL or visit https://expo.dev
3. Download APK file
4. Install on Android device

### Install on Device
```bash
# Via ADB (USB debugging enabled)
adb install mesaqa-store.apk

# Or transfer file and tap to install
```

---

## ⚡ Quick Reference

| Command | Purpose |
|---------|---------|
| `eas login` | Login to Expo account |
| `eas build --platform android` | Build Android APK |
| `eas build:list` | View all builds |
| `eas build:cancel` | Cancel current build |
| `eas whoami` | Check login status |

---

## 🐛 Troubleshooting

### Command not found
```bash
npm install -g eas-cli
```

### Not logged in
```bash
eas login
```

### Build failed
```bash
# Check logs at expo.dev
# Or retry:
eas build --platform android --profile production
```

---

## 📋 Pre-Build Checklist

- [ ] EAS CLI installed (`npm install -g eas-cli`)
- [ ] Logged in to Expo (`eas login`)
- [ ] In project directory
- [ ] Icons generated (optional but recommended)
- [ ] Internet connection stable

---

## 🎯 Build Now!

**Option 1: Command Line**
```bash
eas build --platform android --profile production
```

**Option 2: Batch Script**
```
Double-click: build-apk.bat
```

**Option 3: Manual**
1. Open terminal
2. Run: `eas login`
3. Run: `eas build --platform android`
4. Wait for download link

---

## 📱 App Info

- **Name**: Mesaqa Store
- **Package**: com.mesaqa.store
- **Version**: 1.0.0
- **Platform**: Android
- **Output**: APK file

---

## 🔗 Useful Links

- **Expo Dashboard**: https://expo.dev
- **Build Docs**: https://docs.expo.dev/build/introduction/
- **Support**: https://forums.expo.dev/

---

## ⏱️ Build Time

- **First build**: 15-20 minutes
- **Subsequent builds**: 10-15 minutes
- **Preview builds**: 10-12 minutes

---

## 💡 Tips

1. **First time?** Use preview profile for faster testing
2. **Production ready?** Use production profile
3. **Multiple builds?** They queue automatically
4. **Need help?** Check BUILD_APK_GUIDE.md

---

## 🚀 Start Building!

```bash
cd c:/Users/kalu4/Videos/mesaqa/msaqa-shop-stock
eas build --platform android --profile production
```

That's it! You'll get a download link in 15-20 minutes. 🎉
