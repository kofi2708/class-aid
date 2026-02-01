# Teacher Contact Info Feature - Summary

## ✅ What Was Done

### 1. Database Changes
- ✅ Added `contact_number` column to `class_teachers` table (teacher's phone number)
- ✅ Added `whatsapp_link` column to `class_teachers` table (WhatsApp chat link)
- ✅ Both columns are optional (can be NULL)

### 2. Code Changes
- ✅ Updated `ClassTeacher` interface in `lib/supabase.ts`
- ✅ Updated `Teacher` interface to include `phone` and `whatsapp` fields
- ✅ Modified `reachoutService.getClassTeachers()` to fetch new columns
- ✅ Updated `reachout.tsx` to display contact number and use WhatsApp link

### 3. Documentation Files Created
- ✅ `ADD_TEACHER_CONTACT_INFO.sql` - Complete guide with examples
- ✅ Updated `POST_CLASS_CONTENT_GUIDE.sql` with contact info fields

---

## 🚀 How to Deploy This Feature

### Step 1: Add Database Columns
Open Supabase Dashboard → SQL Editor → Run:

```sql
ALTER TABLE class_teachers 
ADD COLUMN IF NOT EXISTS contact_number text;

ALTER TABLE class_teachers 
ADD COLUMN IF NOT EXISTS whatsapp_link text;
```

### Step 2: Add Contact Info to Teachers

**Option A - When assigning new teacher:**
```sql
INSERT INTO class_teachers (
    class_id, teacher_id, subject, is_class_teacher,
    contact_number, whatsapp_link
)
VALUES (
    (SELECT id FROM classes WHERE name = 'Form 1'),
    (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson'),
    'Mathematics', true,
    '+233 50 123 4567',  -- Phone number
    'https://wa.me/233501234567'  -- WhatsApp link
);
```

**Option B - Update existing teacher:**
```sql
UPDATE class_teachers 
SET 
    contact_number = '+233 50 123 4567',
    whatsapp_link = 'https://wa.me/233501234567'
WHERE class_id = (SELECT id FROM classes WHERE name = 'Form 1')
  AND teacher_id = (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson');
```

### Step 3: Test in App
1. Student logs in
2. Goes to Reachout tab
3. Sees teacher's phone number by the 📱 icon
4. Taps "Chat on WhatsApp" button
5. Opens WhatsApp directly to teacher's chat

---

## 📱 How It Works in the App

### Reachout Tab - Teacher Card:

**Before (no contact info):**
```
┌─────────────────────────────────┐
│ Mrs. Sarah Johnson              │
│ Mathematics                     │
│ No group assigned               │
│                                 │
│ (No contact info shown)         │
└─────────────────────────────────┘
```

**After (with contact info):**
```
┌─────────────────────────────────┐
│ Mrs. Sarah Johnson              │
│ Mathematics                     │
│ No group assigned               │
│                                 │
│ 📱 +233 50 123 4567            │
│ [Chat on WhatsApp] →           │
└─────────────────────────────────┘
```

### What Happens:
1. **Contact Number Display**:
   - Shows next to phone icon 📱
   - Uses `contact_number` from database
   - If NULL, phone section hidden

2. **Chat on WhatsApp Button**:
   - Green button with WhatsApp icon
   - Uses `whatsapp_link` from database
   - When tapped → Opens WhatsApp app
   - Goes directly to teacher's chat
   - If NULL, button hidden

---

## 🎯 Key Features

### ✅ Flexible Contact Info
- Each teacher can have **different contact info per class**
- Form 1 Math teacher: One number
- Form 2 Math teacher: Different number
- Same teacher, different classes: Can use same or different numbers

### ✅ WhatsApp Link Formats Supported
All these formats work:
- `https://wa.me/233501234567` (recommended)
- `https://wa.me/233501234567?text=Hello` (with pre-filled message)
- `https://api.whatsapp.com/send?phone=233501234567` (alternative)

### ✅ Optional Fields
- Can add just phone number (no WhatsApp button)
- Can add just WhatsApp link (no phone display)
- Can add both (recommended)
- Can leave both NULL (legacy behavior)

---

## 📝 Admin Workflow

### One-Time Setup:
For each teacher in each class, add contact info:

```sql
-- Form 1 teachers
UPDATE class_teachers SET 
    contact_number = '+233 50 123 4567', 
    whatsapp_link = 'https://wa.me/233501234567'
WHERE class_id = (SELECT id FROM classes WHERE name = 'Form 1')
  AND subject = 'Mathematics';

UPDATE class_teachers SET 
    contact_number = '+233 50 234 5678', 
    whatsapp_link = 'https://wa.me/233502345678'
WHERE class_id = (SELECT id FROM classes WHERE name = 'Form 1')
  AND subject = 'Physics';

-- Repeat for all teachers...
```

### Or Bulk Update All Classes for One Teacher:
```sql
-- If teacher teaches multiple classes, update all at once
UPDATE class_teachers 
SET 
    contact_number = '+233 50 123 4567',
    whatsapp_link = 'https://wa.me/233501234567'
WHERE teacher_id = (SELECT id FROM teachers WHERE name = 'Mrs. Sarah Johnson');
```

---

## 🔍 Verification

Check which teachers have contact info:
```sql
SELECT 
    c.name as class_name,
    t.name as teacher_name,
    ct.subject,
    CASE 
        WHEN ct.contact_number IS NOT NULL THEN '✅ Has phone'
        ELSE '❌ No phone'
    END as phone_status,
    CASE 
        WHEN ct.whatsapp_link IS NOT NULL THEN '✅ Has WhatsApp'
        ELSE '❌ No WhatsApp'
    END as whatsapp_status
FROM class_teachers ct
JOIN classes c ON ct.class_id = c.id
JOIN teachers t ON ct.teacher_id = t.id
ORDER BY c.name, ct.subject;
```

---

## 💡 Best Practices

### ✅ DO:
- Use consistent phone number format: `+233 50 123 4567`
- Test WhatsApp links before adding to database
- Add both contact_number AND whatsapp_link
- Use same number in both fields
- Remove spaces from WhatsApp link: `233501234567`

### ❌ DON'T:
- Put spaces in WhatsApp link phone number
- Use personal phone numbers (use school/work numbers)
- Forget country code in phone numbers
- Share teacher's personal contact without permission

### 🔗 WhatsApp Link Format:
**Display (contact_number):** `+233 50 123 4567` ← Can have spaces  
**Link (whatsapp_link):** `https://wa.me/233501234567` ← NO spaces!

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Phone number not showing" | Check `contact_number IS NOT NULL` |
| "WhatsApp button doesn't work" | Verify link starts with `https://wa.me/` |
| "Button hidden" | Check `whatsapp_link IS NOT NULL` |
| "Opens wrong chat" | Verify phone number in link has no spaces |
| "Want same contact for all classes" | Use bulk UPDATE with `teacher_id` filter |

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `ADD_TEACHER_CONTACT_INFO.sql` | Complete SQL guide with all examples |
| `POST_CLASS_CONTENT_GUIDE.sql` | Updated with contact info fields |
| `TEACHER_CONTACT_SUMMARY.md` | This file - quick overview |

---

## 🎉 Ready to Use!

The feature is complete. Just run the migration and add contact info to your teachers!

**Students will see:**
- Teacher's phone number on their card
- "Chat on WhatsApp" button that opens WhatsApp directly
- No need to manually save numbers anymore!
