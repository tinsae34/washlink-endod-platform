# Mesaqa Icon & Branding Update Guide

## What Was Changed

### ✅ App Configuration (`app.json`)
- **App Name**: Changed from "bolt-expo-nativewind" → **"Mesaqa"**
- **Slug**: Changed from "bolt-expo-nativewind" → **"mesaqa-shop-stock"**
- **Scheme**: Changed from "myapp" → **"mesaqa"**

### ✅ App Title
- Login screen already shows: **"Mesaqa Shop Manager"**
- Subtitle: "Manage your shop's inventory"

### 🎨 Icons to Update
You need to replace two icon files with orange "M" on white background:
1. `assets/images/icon.png` - Main app icon (1024x1024)
2. `assets/images/favicon.png` - Web favicon (48x48)

## How to Generate Icons

### Method 1: Using the HTML Generator (Easiest) ⭐

1. **Open the generator**:
   ```
   Open: msaqa-shop-stock/generate-icons.html
   ```
   Double-click the file or open it in any web browser

2. **Download the icons**:
   - Click **"Download icon.png"** button
   - Click **"Download favicon.png"** button
   - Both files will download to your Downloads folder

3. **Replace the files**:
   ```
   Copy downloaded files to:
   msaqa-shop-stock/assets/images/
   
   Replace:
   - icon.png (1024x1024)
   - favicon.png (48x48)
   ```

4. **Restart Expo**:
   ```bash
   # Stop the current server (Ctrl+C)
   # Then restart:
   npm run dev
   ```

5. **Clear cache** (if icons don't update):
   ```bash
   npx expo start -c
   ```

### Method 2: Using Design Software

If you prefer to create custom icons:

#### Specifications
**App Icon (icon.png)**
- Size: 1024x1024 pixels
- Background: White (#FFFFFF)
- Letter: Orange "M" (#FF6B00)
- Font: Bold, Arial or similar sans-serif
- Format: PNG with transparency support

**Favicon (favicon.png)**
- Size: 48x48 pixels
- Background: White (#FFFFFF)
- Letter: Orange "M" (#FF6B00)
- Font: Bold, Arial or similar sans-serif
- Format: PNG

#### Design Tools
- **Figma**: Free, web-based
- **Canva**: Easy to use
- **Photoshop**: Professional
- **GIMP**: Free alternative to Photoshop

#### Design Steps
1. Create new canvas (1024x1024 for icon, 48x48 for favicon)
2. Fill background with white (#FFFFFF)
3. Add text "M" in center
4. Set color to orange (#FF6B00)
5. Make it bold and large
6. Export as PNG

### Method 3: Using Online Tools

**Favicon Generator**:
1. Go to https://favicon.io/favicon-generator/
2. Text: M
3. Background: White (#FFFFFF)
4. Font Color: Orange (#FF6B00)
5. Font: Arial Bold
6. Download and extract

**App Icon Generator**:
1. Go to https://www.appicon.co/
2. Upload a simple M icon
3. Generate all sizes
4. Use the 1024x1024 version

## Color Codes

### Mesaqa Orange
- **Hex**: `#FF6B00`
- **RGB**: `rgb(255, 107, 0)`
- **HSL**: `hsl(25, 100%, 50%)`

### White Background
- **Hex**: `#FFFFFF`
- **RGB**: `rgb(255, 255, 255)`

## File Locations

```
msaqa-shop-stock/
├── app.json                    ✅ Updated (app name)
├── generate-icons.html         ✨ New (icon generator)
├── assets/
│   └── images/
│       ├── icon.png           🔄 Replace this (1024x1024)
│       └── favicon.png        🔄 Replace this (48x48)
└── app/
    └── index.tsx              ✅ Already shows "Mesaqa"
```

## Verification

### Check App Name
1. Open the app
2. Look at the top of login screen
3. Should say: **"Mesaqa Shop Manager"**

### Check Icon (Mobile)
1. Install app on device
2. Look at home screen
3. Should see orange "M" on white

### Check Favicon (Web)
1. Run: `npm run dev`
2. Open in web browser
3. Look at browser tab
4. Should see orange "M" favicon

## Troubleshooting

### Icons Not Updating

**Problem**: Old icons still showing after replacement

**Solutions**:
1. **Clear Expo cache**:
   ```bash
   npx expo start -c
   ```

2. **Clear browser cache** (for web):
   - Chrome: Ctrl+Shift+Delete
   - Clear cached images and files

3. **Reinstall app** (for mobile):
   - Delete app from device
   - Rebuild and reinstall

4. **Check file names**:
   - Must be exactly `icon.png` and `favicon.png`
   - Case-sensitive on some systems

5. **Check file sizes**:
   - icon.png should be 1024x1024
   - favicon.png should be 48x48

### Wrong Colors

**Problem**: Icon colors don't match

**Solution**:
- Use exact hex codes:
  - Orange: `#FF6B00`
  - White: `#FFFFFF`
- Re-generate using the HTML tool

### App Name Not Updating

**Problem**: Still shows old name

**Solution**:
1. Check `app.json` has `"name": "Mesaqa"`
2. Restart Expo server
3. Clear cache: `npx expo start -c`
4. Reinstall app on device

## Preview

### What It Should Look Like

**App Icon**:
```
┌─────────────┐
│             │
│             │
│      M      │  ← Orange (#FF6B00)
│             │
│             │
└─────────────┘
   White BG
```

**Favicon** (smaller version):
```
┌────┐
│ M  │  ← Orange M on white
└────┘
```

## Platform-Specific Notes

### iOS
- Icon will have rounded corners automatically
- No need to round the icon yourself
- iOS adds the corner radius

### Android
- Icon can be square or rounded
- Android handles adaptive icons
- May show with different shapes on different devices

### Web
- Favicon shows in browser tab
- Also used for bookmarks
- Shows in browser history

## Additional Branding

### App Store Listing (Future)
When publishing to app stores, you'll also need:
- **Screenshots**: Show the app in action
- **Feature Graphic**: 1024x500 banner
- **Promo Video**: Optional demo video
- **Description**: "Mesaqa Shop Manager - Manage your restaurant inventory"

### Splash Screen (Optional)
You can also customize the splash screen:
```json
// In app.json
"splash": {
  "image": "./assets/images/splash.png",
  "resizeMode": "contain",
  "backgroundColor": "#FF6B00"  // Orange background
}
```

## Testing Checklist

- [ ] Generated icon.png (1024x1024)
- [ ] Generated favicon.png (48x48)
- [ ] Replaced files in assets/images/
- [ ] Restarted Expo server
- [ ] Cleared cache
- [ ] Verified app name shows "Mesaqa"
- [ ] Verified icon shows orange "M" on white
- [ ] Tested on iOS (if available)
- [ ] Tested on Android (if available)
- [ ] Tested on web browser

## Quick Start

**Fastest way to update icons:**

1. Open `generate-icons.html` in browser
2. Click both download buttons
3. Copy files to `assets/images/`
4. Run: `npx expo start -c`
5. Done! ✅

## Support

If you encounter issues:
1. Check file sizes match requirements
2. Verify color codes are correct
3. Clear all caches
4. Restart Expo completely
5. Reinstall app on device

## Summary

✅ **App name**: Changed to "Mesaqa"
✅ **Title**: Shows "Mesaqa Shop Manager"
✅ **Icon generator**: Created (generate-icons.html)
🔄 **Icons**: Need to replace with generated files
🎨 **Design**: Orange "M" (#FF6B00) on white (#FFFFFF)

Open `generate-icons.html` in your browser to create the icons now!
