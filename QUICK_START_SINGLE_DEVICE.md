# 🚀 Quick Start - Single Device Login

## ⚡ 3 Steps to Activate

### Step 1: Run Database Migration (⏱️ 30 seconds)

1. Open https://supabase.com → Your Project
2. Click **SQL Editor** (left sidebar)
3. Open file: `supabase/migrations/20251002120000_add_session_management.sql`
4. Copy ALL content → Paste in SQL Editor
5. Click **RUN** ✅

**Verify it worked:**
```sql
SELECT * FROM user_sessions LIMIT 1;
```
Should show: "Success. No rows returned" (table is empty but exists)

---

### Step 2: Restart Your App (⏱️ 10 seconds)

```bash
npx expo start -c
```

That's it! No code changes needed - everything is already updated.

---

### Step 3: Test It (⏱️ 2 minutes)

**Option A: Quick Test (One Device)**
1. Sign in
2. Should login normally ✅

**Option B: Full Test (Two Devices)**
1. Sign in on Device 1 → Works ✅
2. Sign in on Device 2 (same account) → Shows alert ⚠️
3. Click "Yes, Login Here" → Works ✅
4. Device 1 → Automatically logged out 🚫

---

## 📋 What Changed

### Files Created:
- ✅ `supabase/migrations/20251002120000_add_session_management.sql`
- ✅ `lib/sessionService.ts`
- ✅ `SINGLE_DEVICE_LOGIN_GUIDE.md` (full guide)
- ✅ `QUICK_START_SINGLE_DEVICE.md` (this file)

### Files Updated:
- ✅ `app/auth/signin.tsx` - Now checks for existing sessions
- ✅ `app/_layout.tsx` - Monitors sessions in real-time

### Dependencies Installed:
- ✅ `expo-device` - Get device information
- ✅ `expo-application` - Get device IDs

---

## 🎯 How It Works (Simple)

```
User logs in on Device 1
  ↓
Session created in database ✅
  ↓
User tries to login on Device 2
  ↓
System finds existing session ⚠️
  ↓
Shows alert: "Already logged in on Device 1"
  ↓
User clicks "Yes, Login Here"
  ↓
Device 1 logged out 🚫
Device 2 logged in ✅
```

---

## 💡 Key Features

✅ **One device per account** - Can't share logins
✅ **Automatic logout** - Old device logged out when logging in on new device
✅ **Clear warnings** - Users know what's happening
✅ **Session tracking** - Know which device is active
✅ **Auto cleanup** - Old sessions removed after 7 days

---

## 🔍 Quick Checks

### Check if migration ran:
```sql
SELECT COUNT(*) FROM user_sessions;
```

### See all active sessions:
```sql
SELECT 
  u.email,
  us.device_name,
  us.last_activity
FROM user_sessions us
JOIN auth.users u ON us.user_id = u.id
ORDER BY us.last_activity DESC;
```

### Force logout a user:
```sql
DELETE FROM user_sessions
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user@example.com');
```

---

## 🐛 Quick Fixes

**App won't start:**
```bash
rm -rf node_modules
npm install
npx expo start -c
```

**Migration error:**
```sql
-- If table already exists, drop it first
DROP TABLE IF EXISTS user_sessions CASCADE;
-- Then run the migration again
```

**Session not working:**
1. Check console for errors (look for 🔐 emoji in logs)
2. Verify migration ran successfully
3. Restart app with cache clear: `npx expo start -c`

---

## 📚 More Info

- **Full Guide:** See `SINGLE_DEVICE_LOGIN_GUIDE.md`
- **Testing:** See "How to Test It" section in full guide
- **Monitoring:** See "Monitoring Sessions" section in full guide

---

## ✅ Done!

Your app now prevents account sharing! 🎉

**What happens now:**
- Users can only be logged in on ONE device at a time
- Logging in on a new device logs out the old one
- Friends can't share accounts anymore
- More signups for you! 💰

---

**Questions?** Check the full guide: `SINGLE_DEVICE_LOGIN_GUIDE.md`
