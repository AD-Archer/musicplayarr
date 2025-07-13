# iOS Background Audio Troubleshooting Guide

## ❗ CRITICAL REQUIREMENTS

### 1. **Physical Device Required**
- Background audio **DOES NOT WORK** in iOS Simulator
- You **MUST** test on a real iPhone/iPad
- Simulator limitations prevent proper background audio testing

### 2. **App Must Be Rebuilt**
- After adding `UIBackgroundModes` to app.json, you **MUST** rebuild the iOS app
- The background modes only take effect in the native iOS build
- Run: `npx expo run:ios` or rebuild in Xcode

### 3. **Proper App State Testing**
- Don't just minimize the app - actually background it
- Press home button or swipe up to go to home screen
- Try locking the device (power button)
- Check Control Center for media controls

## 🔧 DEBUG STEPS

### Step 1: Verify Configuration
```bash
# Check app.json has correct background modes
grep -A 5 "UIBackgroundModes" app.json
```

Should show:
```json
"UIBackgroundModes": ["audio", "background-processing"]
```

### Step 2: Check Audio Permissions
- In the debug function, verify permissions are granted
- iOS may require explicit audio permissions for background playback

### Step 3: Test Audio Before Backgrounding
- Ensure audio is actually playing (not paused/stopped)
- Background audio only works if audio is actively playing
- Check volume is up and not muted

### Step 4: Check iOS Settings
- Settings > [Your App] > Background App Refresh (should be ON)
- Settings > Sounds & Haptics > Silent Mode (test both on/off)
- Check if Low Power Mode is enabled (can interfere)

### Step 5: Force App Refresh
```bash
# Clear iOS build cache and rebuild
npx expo run:ios --clear
```

## 🐛 COMMON ISSUES

### Issue: "Audio stops when backgrounded"
**Solution**: 
- Rebuild iOS app after adding UIBackgroundModes
- Test on physical device, not simulator
- Ensure audio is playing before backgrounding

### Issue: "Control Center shows no media controls"
**Solution**:
- The audio session isn't properly configured
- Check debug logs for audio session errors
- Verify InterruptionMode is set correctly

### Issue: "Works in development but not production"
**Solution**:
- Check if production build includes UIBackgroundModes
- Verify app permissions in device settings
- Test with EAS build or App Store build

## 📱 TESTING CHECKLIST

- [ ] Running on physical iOS device (not simulator)
- [ ] iOS app rebuilt after adding background modes
- [ ] Audio is actively playing before backgrounding
- [ ] Tried both home button and lock screen
- [ ] Checked Control Center for media controls
- [ ] Verified app permissions in iOS Settings
- [ ] Tested with silent mode both on/off
- [ ] Low Power Mode is disabled
- [ ] Background App Refresh is enabled

## 🔍 DEBUG COMMANDS

Use the "Debug Background Audio" button in the player to get detailed info about:
- Platform and version
- Audio permissions status
- Current audio mode configuration
- Troubleshooting checklist

If background audio still doesn't work after following this guide, the issue is likely:
1. Not testing on a physical device
2. Not rebuilding after adding background modes
3. iOS-specific restrictions or settings blocking background audio
