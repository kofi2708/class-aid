# 📱 Android APK Build Guide - Ceduaid School

## 🚀 Building Your Android APK

### What is EAS Build?
EAS (Expo Application Services) Build is a cloud service that builds your React Native app into native Android and iOS apps. Your APK is being built on Expo's servers, so you don't need Android Studio or special setup on your Mac.

---

## 📋 Build Information

**Build Type:** APK (Android Package)  
**Profile:** preview  
**Package Name:** com.ceduaid.app  
**App Name:** Ceduaid  
**Version:** 1.0.0  
**Build Platform:** Android  

---

## ⏱️ Build Process

### Current Status: 🔄 Building...

The build process typically takes **5-15 minutes** and includes:

1. ✅ **Upload Project** - Sending your code to Expo servers
2. 🔄 **Install Dependencies** - Installing all npm packages
3. 🔄 **Generate Native Code** - Creating Android-specific code
4. 🔄 **Compile** - Building the native Android app
5. ⏳ **Sign APK** - Signing with your credentials
6. ⏳ **Generate APK** - Creating the final .apk file

---

## 🔍 How to Check Build Status

### Method 1: Terminal Output
The terminal will show real-time progress and provide a build URL.

### Method 2: EAS Dashboard
Visit: https://expo.dev/accounts/somuah_2708/projects/ceduaid/builds

### Method 3: Command Line
```bash
npx eas build:list --platform android
```

---

## 📥 After Build Completes

### You'll receive:
1. **Download Link** - Direct link to download the APK
2. **QR Code** - Scan with your phone to download directly
3. **Build URL** - View details on Expo dashboard

### Download Options:

#### Option A: Direct Download (Recommended)
The terminal will show a download link like:
```
✅ Build finished
📱 Download: https://expo.dev/artifacts/eas/...
```

Click the link or copy it to your browser.

#### Option B: QR Code
Scan the QR code shown in terminal with your phone's camera.

#### Option C: EAS Dashboard
1. Go to: https://expo.dev/accounts/somuah_2708/projects/ceduaid/builds
2. Find your latest build
3. Click "Download" button

---

## 📲 Installing the APK

### On Android Phone/Tablet:

1. **Download the APK** to your device
   - Use any of the download methods above
   - APK will be saved to Downloads folder

2. **Enable Unknown Sources** (if first time)
   - Go to Settings → Security
   - Enable "Install unknown apps" or "Unknown sources"
   - Allow your browser/file manager to install apps

3. **Install the APK**
   - Open file manager
   - Go to Downloads folder
   - Tap on `ceduaid-*.apk`
   - Tap "Install"
   - Wait for installation
   - Tap "Open"

4. **Grant Permissions**
   - Allow internet access when prompted
   - App should launch successfully

---

## ⚠️ Important Notes

### About APK vs AAB:
- **APK** = Android Package (what we're building)
  - Can be installed directly on devices
  - Perfect for testing and sharing
  - File size: ~50-80 MB

- **AAB** = Android App Bundle
  - Required for Google Play Store
  - Use this for production release
  - Smaller download size for users

### Security Warning:
When installing, Android will show "Install blocked" or security warning because the app isn't from Google Play Store. This is normal! Just click "Install anyway" or "Settings" → Enable installation.

### Testing Checklist:
After installing, test:
- [ ] App opens successfully
- [ ] Sign in/Sign up works
- [ ] Can view subjects
- [ ] Videos play
- [ ] Session management works
- [ ] All features functional

---

## 🔄 Rebuild APK (if needed)

### When to rebuild:
- After code changes
- After fixing bugs
- After updating features
- After color/design changes

### How to rebuild:
```bash
cd /Users/user/Downloads/ceduaid
npx eas build --platform android --profile preview
```

### Versioning:
EAS automatically increments the version code with each build when using `autoIncrement: true`.

---

## 📊 Build Profiles Explained

### Development Profile:
```bash
npx eas build --platform android --profile development
```
- For development/debugging only
- Includes dev tools
- Larger file size
- Not for end users

### Preview Profile (Current):
```bash
npx eas build --platform android --profile preview
```
- ✅ For testing and sharing
- Optimized build
- Smaller file size
- Perfect for beta testing

### Production Profile:
```bash
npx eas build --platform android --profile production
```
- For Google Play Store submission
- Maximum optimization
- Builds AAB (not APK)
- Release-ready

---

## 🚀 Sharing Your APK

### Option 1: Direct File Sharing
1. Download APK to your computer
2. Upload to Google Drive, Dropbox, or any cloud storage
3. Share the link with users

### Option 2: Expo Link
Share the Expo download link directly:
```
https://expo.dev/artifacts/eas/[build-id].apk
```

### Option 3: QR Code
- Generate QR code from the download link
- Users scan to download
- Perfect for quick distribution

---

## 🐛 Troubleshooting

### Build Failed:
1. Check terminal for error messages
2. Common issues:
   - Invalid package name
   - Missing credentials
   - Dependency conflicts
3. Fix errors and rebuild

### APK Won't Install:
1. Check Android version (minimum required)
2. Enable "Unknown sources"
3. Ensure enough storage space
4. Try redownloading APK

### App Crashes on Launch:
1. Check if Supabase credentials are correct
2. Ensure environment variables are set
3. Check for console errors
4. Rebuild with latest code

### "Parse Error" on Install:
- APK file corrupted during download
- Redownload the APK
- Ensure complete download

---

## 📱 Building for Google Play Store

### When ready for production:

1. **Build AAB (Android App Bundle)**:
```bash
npx eas build --platform android --profile production
```

2. **Create Google Play Console Account**:
   - Go to: https://play.google.com/console
   - Pay $25 one-time fee
   - Create developer account

3. **Upload AAB**:
   - Create new app in Play Console
   - Upload the .aab file
   - Fill in store listing details
   - Set up content rating
   - Submit for review

4. **Wait for Review**:
   - Usually 1-7 days
   - May request additional info
   - Fix any policy violations

---

## 📈 Version Management

### Updating Your App:

1. **Make code changes**
2. **Update version in app.json**:
```json
{
  "version": "1.0.1"
}
```

3. **Rebuild**:
```bash
npx eas build --platform android --profile preview
```

4. **Distribute new version**

### Version Numbering:
- **1.0.0** = Major.Minor.Patch
- **Major** = Breaking changes
- **Minor** = New features
- **Patch** = Bug fixes

---

## ✅ Success Criteria

Your APK is ready when you can:
- ✅ Download APK file
- ✅ Install on Android device
- ✅ Open app successfully
- ✅ Sign in/Sign up
- ✅ All features work
- ✅ No crashes
- ✅ Supabase connection works

---

## 🆘 Get Help

### If build fails:
1. Read error message carefully
2. Check EAS documentation: https://docs.expo.dev/build/introduction/
3. Check build logs on dashboard
4. Try rebuilding

### Common Commands:

**Check build status:**
```bash
npx eas build:list
```

**View build details:**
```bash
npx eas build:view [build-id]
```

**Cancel build:**
```bash
npx eas build:cancel
```

---

## 🎉 Next Steps

After successful build:

1. **Download APK**
2. **Install on your Android device**
3. **Test all features thoroughly**
4. **Share with beta testers**
5. **Collect feedback**
6. **Fix bugs if any**
7. **Rebuild and redistribute**
8. **When ready, build for Play Store**

---

**Build Started:** October 2, 2025  
**Expected Completion:** 5-15 minutes  
**Platform:** Android  
**Build Type:** APK (Preview)  
**Package:** com.ceduaid.app  

**Monitor your build at:**  
https://expo.dev/accounts/somuah_2708/projects/ceduaid/builds

---

## 📝 Build Command Reference

```bash
# Build APK for testing
npx eas build --platform android --profile preview

# Build for both platforms
npx eas build --platform all --profile preview

# Build for Play Store
npx eas build --platform android --profile production

# List all builds
npx eas build:list

# View specific build
npx eas build:view [build-id]

# Check build status
npx eas build:list --platform android --limit 1
```

---

**Your build is currently in progress! Check terminal for updates.** 🚀
