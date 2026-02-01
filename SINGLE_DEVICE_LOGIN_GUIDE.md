# 🔐 Single-Device Login System - Complete Guide

## 🎯 Overview

Your app now enforces a **one device per account** policy to prevent users from sharing login credentials. When a user logs in on a new device, they are automatically logged out from the previous device.

---

## ✅ What Was Installed

### 1. **Database Migration**
📄 File: `supabase/migrations/20251002120000_add_session_management.sql`

Creates the `user_sessions` table that tracks:
- Which user is logged in
- On which device (device ID, name, platform)
- When they last used the app
- Their session token

### 2. **Session Service**
📄 File: `lib/sessionService.ts`

Handles all session management:
- Creating new sessions
- Checking for existing sessions
- Updating session activity
- Deleting sessions on logout
- Verifying session validity

### 3. **Updated Sign In**
📄 File: `app/auth/signin.tsx`

Now checks for existing sessions before allowing login:
- Shows warning if user is logged in elsewhere
- Allows user to confirm or cancel
- Forces logout of other device if confirmed

### 4. **Updated Root Layout**
📄 File: `app/_layout.tsx`

Monitors sessions in real-time:
- Checks if current device's session is still valid
- Updates session activity every 5 minutes
- Logs out user if they log in on another device
- Cleans up session on logout

### 5. **Dependencies Installed**
```json
"expo-device": "^6.0.2",
"expo-application": "^5.9.1"
```

---

## 🚀 Final Setup Steps

### Step 1: Run the Database Migration

1. **Open Supabase Dashboard**
   - Go to your Supabase project at https://supabase.com
   - Click on your project

2. **Open SQL Editor**
   - In the left sidebar, click "SQL Editor"

3. **Run the Migration**
   - Open the file: `supabase/migrations/20251002120000_add_session_management.sql`
   - Copy ALL the content from that file
   - Paste it into the SQL Editor
   - Click **RUN** button (or press Cmd/Ctrl + Enter)

4. **Verify Success**
   - You should see "Success. No rows returned"
   - Check that the table was created by running:
     ```sql
     SELECT * FROM user_sessions LIMIT 1;
     ```

---

## 🧪 How to Test It

### Test 1: Single Device Login (Normal Flow)

1. **Start the app**
   ```bash
   npx expo start -c
   ```

2. **Sign in on your device**
   - Open the app
   - Sign in with test credentials
   - Should login successfully ✅

3. **Use the app normally**
   - Navigate around
   - Everything should work ✅

### Test 2: Multi-Device Login (Main Feature)

**You'll need TWO devices to test this:**
- Option A: Physical phone + Simulator/Emulator
- Option B: iOS Simulator + Android Emulator
- Option C: Two physical devices

**Steps:**

1. **On Device 1 (e.g., iPhone):**
   - Sign in with a test account
   - Leave the app open
   - ✅ Should be logged in

2. **On Device 2 (e.g., Android or another iPhone):**
   - Sign in with the SAME account
   - ⚠️ Should see alert: "Already Logged In - You are already logged in on another device (iPhone 13). Logging in here will log you out from that device. Do you want to continue?"
   - Click "Yes, Login Here"
   - ✅ Should login successfully on Device 2

3. **Check Device 1:**
   - It should automatically show alert: "Logged Out - You have been logged out because you logged in on another device."
   - Click "OK"
   - 🚫 Should be redirected to sign-in screen

**That's it! The system is working!** 🎉

---

## 📱 What Users Will Experience

### Scenario 1: First Time Login
```
User enters email and password
    ↓
Checks for existing session
    ↓
No existing session found
    ↓
Creates new session
    ↓
✅ Logs in successfully
```

### Scenario 2: Login on Another Device
```
User enters email and password on Device B
    ↓
Checks for existing session
    ↓
⚠️ Found existing session on Device A
    ↓
Shows alert with device name
    ↓
User clicks "Yes, Login Here"
    ↓
Deletes session on Device A
Creates new session on Device B
    ↓
✅ Logs in on Device B
🚫 Device A is logged out automatically
```

### Alert Messages

**"Already Logged In" (on new device):**
```
Title: Already Logged In

Message: You are already logged in on another device 
(iPhone 13). Logging in here will log you out from 
that device.

Do you want to continue?

[Cancel] [Yes, Login Here]
```

**"Logged Out" (on old device):**
```
Title: Logged Out

Message: You have been logged out because you logged 
in on another device.

[OK]
```

---

## 🔍 Monitoring Sessions (Admin)

### View Active Sessions

Open Supabase SQL Editor and run:

```sql
-- See all active users and their devices
SELECT 
  u.email,
  us.device_name,
  us.device_platform,
  us.last_activity,
  us.created_at
FROM user_sessions us
JOIN auth.users u ON us.user_id = u.id
ORDER BY us.last_activity DESC;
```

### Count Active Users

```sql
SELECT COUNT(*) as active_users
FROM user_sessions
WHERE last_activity > now() - INTERVAL '24 hours';
```

### Find Users Active Right Now

```sql
SELECT 
  u.email,
  us.device_name,
  us.last_activity
FROM user_sessions us
JOIN auth.users u ON us.user_id = u.id
WHERE us.last_activity > now() - INTERVAL '10 minutes'
ORDER BY us.last_activity DESC;
```

### Manually Force Logout a Specific User

```sql
-- Replace with actual email
DELETE FROM user_sessions
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'user@example.com'
);
```

### Clean Up Old Sessions

```sql
-- Remove sessions inactive for 7+ days
DELETE FROM user_sessions
WHERE last_activity < now() - INTERVAL '7 days';
```

---

## ⚙️ Configuration Options

### Change Session Timeout

In `supabase/migrations/20251002120000_add_session_management.sql`:

```sql
-- Current: 7 days
WHERE last_activity < now() - INTERVAL '7 days';

-- Change to 3 days:
WHERE last_activity < now() - INTERVAL '3 days';

-- Change to 1 day:
WHERE last_activity < now() - INTERVAL '1 day';
```

### Change Activity Update Frequency

In `app/_layout.tsx`, line ~75:

```typescript
// Current: Update every 5 minutes
const activityInterval = setInterval(async () => {
  // ...
}, 5 * 60 * 1000); // 5 minutes

// Change to 2 minutes:
}, 2 * 60 * 1000);

// Change to 10 minutes:
}, 10 * 60 * 1000);
```

---

## 🐛 Troubleshooting

### Issue: Migration fails to run

**Error:** `relation "user_sessions" already exists`

**Solution:**
```sql
-- Drop the table and run migration again
DROP TABLE IF EXISTS user_sessions CASCADE;
-- Then run the full migration again
```

### Issue: User can login on multiple devices

**Check:**
1. Is the migration run successfully?
   ```sql
   SELECT * FROM user_sessions LIMIT 1;
   ```

2. Are there any errors in the app console?
   - Look for session-related errors
   - Check if sessionService is imported correctly

3. Is the session check being called?
   - Add `console.log` in signin.tsx to verify

### Issue: Session shows wrong device name

**This is normal!**
- Expo may show generic names like "sdk_gphone" for emulators
- Physical devices will show proper names like "iPhone 13", "Samsung Galaxy S21"

### Issue: App crashes after installing dependencies

**Solution:**
```bash
# Clear cache and restart
npx expo start -c

# Or rebuild
rm -rf node_modules
npm install
npx expo start -c
```

---

## 📊 Database Structure

### `user_sessions` Table

| Column | Type | Description | Example |
|--------|------|-------------|---------|
| `id` | uuid | Primary key | `123e4567-e89b-12d3-a456-426614174000` |
| `user_id` | uuid | User reference | `abc12345-...` |
| `device_id` | text | Unique device ID | `ios-12345678` |
| `device_name` | text | Device model | `iPhone 13`, `Samsung Galaxy S21` |
| `device_platform` | text | OS platform | `ios`, `android` |
| `session_token` | text | Auth token | `eyJhbGc...` |
| `last_activity` | timestamptz | Last app use | `2025-10-02 14:30:00+00` |
| `created_at` | timestamptz | Session start | `2025-10-02 10:00:00+00` |

### Constraints
- **UNIQUE (user_id)** - One session per user
- **UNIQUE (device_id)** - Each device has unique ID
- **CASCADE DELETE** - Sessions deleted when user is deleted

---

## ✅ Benefits for Your Business

### 1. **Prevents Account Sharing**
- ✅ Each user must have their own account
- ✅ Can't share credentials with friends
- ✅ Fair usage for all paying users

### 2. **Increases Revenue**
- ✅ More signups (friends can't share one account)
- ✅ More subscriptions
- ✅ Better conversion rates

### 3. **Better Analytics**
- ✅ Accurate active user metrics
- ✅ Know which devices users prefer
- ✅ Track session duration properly

### 4. **Enhanced Security**
- ✅ Users notified if someone else tries to login
- ✅ Can see which device is active
- ✅ Easy to force logout if needed

---

## 📝 Important Notes

### Device Identification
- iOS: Uses `iosIdForVendor` (unique per app install)
- Android: Uses `androidId` (unique per device)
- Reinstalling the app generates a new ID

### Session Activity
- Updated automatically every 5 minutes while app is active
- Used to detect inactive sessions
- Sessions inactive for 7+ days are automatically cleaned

### Logout Behavior
- Signing out deletes the session from database
- Other device is logged out via auth state listener
- Session cleanup is automatic

---

## 🎉 You're All Set!

Your single-device login system is now active! 

**Summary:**
1. ✅ Database migration created (`user_sessions` table)
2. ✅ Session service added (`lib/sessionService.ts`)
3. ✅ Sign-in updated to check sessions
4. ✅ App layout monitors sessions in real-time
5. ✅ Dependencies installed

**Next Steps:**
1. Run the database migration in Supabase SQL Editor
2. Test with two devices (or simulator + physical device)
3. Monitor active sessions in Supabase dashboard
4. Enjoy preventing account sharing! 🚀

---

## 🆘 Need Help?

If you encounter any issues:

1. Check the console logs (look for 🔐, ✅, ❌ emojis)
2. Verify migration ran successfully in Supabase
3. Make sure dependencies are installed: `npm list expo-device expo-application`
4. Check that `lib/sessionService.ts` exists and has no syntax errors

**Common fixes:**
```bash
# Clear cache
npx expo start -c

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check for TypeScript errors
npx tsc --noEmit
```

---

**Last Updated:** October 2, 2025
**Version:** 1.0.0
