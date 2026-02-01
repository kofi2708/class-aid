# 📱 App Icon Configuration Guide

## ✅ Current Icon Setup

### File Structure
```
assets/
  images/
    ├── icon.png              # Main app icon (1024x1024 recommended)
    ├── pwa-icon-192.png      # PWA icon 192x192
    └── pwa-icon-512.png      # PWA icon 512x512
```

---

## 🎯 Icon Usage

### **Main App Icon** (`icon.png`)
Used for:
- ✅ iOS app icon
- ✅ Android app icon (foreground)
- ✅ Web favicon
- ✅ Splash screen

**Recommended Size:** 1024x1024 pixels (PNG with transparency)

### **PWA Icons**
- `pwa-icon-192.png` - Used for PWA home screen icon (192x192)
- `pwa-icon-512.png` - Used for PWA splash screen (512x512)

---

## 📋 Configuration Details

### **app.json Configuration:**

```json
{
  "expo": {
    "icon": "./assets/images/icon.png",
    
    "splash": {
      "image": "./assets/images/icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    
    "web": {
      "favicon": "./assets/images/icon.png",
      "icons": [
        { 
          "src": "./assets/images/pwa-icon-192.png", 
          "sizes": "192x192", 
          "type": "image/png" 
        },
        { 
          "src": "./assets/images/pwa-icon-512.png", 
          "sizes": "512x512", 
          "type": "image/png" 
        }
      ]
    },
    
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/icon.png",
        "backgroundColor": "#22592d"
      }
    }
  }
}
```

---

## 🔄 How to Update Icons

### Method 1: Replace Existing Files
1. Replace `assets/images/icon.png` with your new icon
2. Replace `assets/images/pwa-icon-192.png` with 192x192 version
3. Replace `assets/images/pwa-icon-512.png` with 512x512 version
4. No config changes needed!

### Method 2: Add New Files
1. Add your icon files to `assets/images/`
2. Update paths in `app.json`
3. Rebuild the app

---

## 📱 Platform-Specific Icons

### **Android**
- Uses `icon.png` as foreground
- Background color: `#22592d` (dark green)
- Creates adaptive icon automatically
- Different shapes on different devices (circle, square, rounded square)

**Android Adaptive Icon:**
```json
"adaptiveIcon": {
  "foregroundImage": "./assets/images/icon.png",
  "backgroundColor": "#22592d"
}
```

### **iOS**
- Uses `icon.png` directly
- Automatically generates all required sizes
- Applies rounded corners automatically

### **Web/PWA**
- Favicon: `icon.png`
- PWA icons: `pwa-icon-192.png` and `pwa-icon-512.png`
- Theme color: `#22592d`

---

## 🛠️ Icon Requirements

### **Main Icon (icon.png):**
- ✅ Size: 1024x1024 pixels (minimum)
- ✅ Format: PNG with transparency
- ✅ No text (works on any background)
- ✅ Simple, clear design
- ✅ Looks good at small sizes

### **PWA Icon 192px:**
- ✅ Size: Exactly 192x192 pixels
- ✅ Format: PNG
- ✅ Same design as main icon

### **PWA Icon 512px:**
- ✅ Size: Exactly 512x512 pixels
- ✅ Format: PNG
- ✅ Same design as main icon

---

## 🎨 Icon Design Best Practices

### Do's ✅
- Use simple, recognizable shapes
- Ensure good contrast
- Test at small sizes (48x48)
- Use brand colors
- Keep it memorable

### Don'ts ❌
- Avoid text (hard to read at small sizes)
- Don't use photos
- Avoid fine details
- Don't use gradients excessively
- Avoid low contrast

---

## 🚀 Rebuild After Icon Changes

### For Web (Vercel):
```bash
npm run build
# or
vercel --prod
```

### For Android (APK):
```bash
npx eas build --platform android --profile preview
```

### For Local Testing:
```bash
npx expo start -c
```
The `-c` flag clears the cache to ensure new icons are loaded.

---

## 🧪 Testing Your Icons

### Web:
1. Visit your site
2. Check favicon in browser tab
3. "Add to Home Screen" on mobile
4. Check PWA icon

### Android:
1. Install APK
2. Check app drawer icon
3. Check home screen icon
4. Verify on different devices (different shapes)

### iOS:
1. Install on device via TestFlight or development build
2. Check home screen icon
3. Verify rounded corners

---

## 📊 Current Setup Summary

| Platform | Icon Source | Size | Background |
|----------|------------|------|------------|
| **Android** | `icon.png` (foreground) | Auto-generated | #22592d |
| **iOS** | `icon.png` | Auto-generated | Transparent |
| **Web Favicon** | `icon.png` | 16x16, 32x32 | Transparent |
| **PWA 192** | `pwa-icon-192.png` | 192x192 | Transparent |
| **PWA 512** | `pwa-icon-512.png` | 512x512 | Transparent |
| **Splash** | `icon.png` | Variable | #ffffff |

---

## 🔍 Troubleshooting

### Icon Not Updating?

**Web:**
1. Clear browser cache: `Cmd+Shift+R` (Mac) or `Ctrl+Shift+R` (Windows)
2. Check console for 404 errors
3. Verify file paths in `app.json`
4. Rebuild: `npx expo export -p web`

**Android:**
1. Uninstall old APK
2. Clear EAS build cache
3. Rebuild: `npx eas build --platform android --clear-cache`
4. Install fresh APK

**iOS:**
1. Delete app from device
2. Clean build
3. Reinstall

### Wrong Icon Showing?

1. **Check file paths** in `app.json`
2. **Verify files exist** in `assets/images/`
3. **Check file names** (case-sensitive)
4. **Clear cache** and rebuild

---

## 📝 Checklist for Icon Updates

- [ ] Replace `icon.png` (1024x1024)
- [ ] Replace `pwa-icon-192.png` (192x192)
- [ ] Replace `pwa-icon-512.png` (512x512)
- [ ] Clear Expo cache: `npx expo start -c`
- [ ] Test on web (check favicon)
- [ ] Rebuild for Android
- [ ] Test PWA "Add to Home Screen"
- [ ] Verify adaptive icon on Android
- [ ] Check all icon sizes look good

---

## 🎯 Next Steps

After updating icons:

1. ✅ Icons configured correctly in `app.json`
2. ✅ Files present in `assets/images/`
3. ⏭️ Test locally: `npx expo start -c`
4. ⏭️ Deploy web: `vercel --prod`
5. ⏭️ Build Android APK: `npx eas build -p android --profile preview`
6. ⏭️ Test on all platforms

---

**Last Updated:** October 3, 2025  
**Status:** ✅ Configured  
**Main Icon:** `./assets/images/icon.png`  
**Adaptive Background:** `#22592d` (Dark Green)
