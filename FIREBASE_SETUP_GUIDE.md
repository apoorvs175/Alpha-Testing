# Firebase Setup Guide - Fix "No Record Found" Error

## Problem
Your Firestore database is empty, causing "no record found" errors when your application tries to read data.

## Solution Steps

### 1. Get Your Firebase Configuration

1. Go to your Firebase Console: https://console.firebase.google.com/
2. Select your project: `codex-83bd0`
3. Go to Project Settings (gear icon) → General tab
4. Scroll down to "Your apps" section
5. If you don't have a web app, click "Add app" → Web app
6. Copy the configuration values

### 2. Create Environment Variables

Create a `.env.local` file in your project root with your Firebase config:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=codex-83bd0.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=codex-83bd0
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=codex-83bd0.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_actual_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_actual_app_id

# Judge0 API Configuration (optional)
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_judge0_key
```

### 3. Initialize Firestore Database

#### Option A: Using the Script (Recommended)

1. Install Firebase SDK:
```bash
npm install firebase
```

2. Update the Firebase config in `scripts/init-firestore.js` with your actual values

3. Run the initialization script:
```bash
node scripts/init-firestore.js
```

#### Option B: Manual Setup via Firebase Console

1. Go to Firestore Database in your Firebase Console
2. Click "Start collection"
3. Create these collections with sample documents:

**Collection: `users`**
- Document ID: `sample-teacher-1`
- Fields:
  - `email`: "teacher@example.com"
  - `displayName`: "Dr. Smith"
  - `userType`: "teacher"
  - `userId`: "teacher-001"

**Collection: `courses`**
- Document ID: (auto-generated)
- Fields:
  - `title`: "Introduction to Programming"
  - `description`: "Learn programming fundamentals"
  - `ownerUid`: "sample-teacher-1"
  - `status`: "published"

**Collection: `problems`**
- Document ID: (auto-generated)
- Fields:
  - `title`: "Two Sum"
  - `description`: "Find two numbers that add up to target"
  - `ownerUid`: "sample-teacher-1"
  - `difficulty`: "Easy"

### 4. Set Up Firestore Security Rules

Go to Firestore Database → Rules tab and add:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to authenticated users
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 5. Enable Authentication

1. Go to Authentication → Sign-in method
2. Enable "Google" provider
3. Add your domain to authorized domains

### 6. Test Your Application

1. Restart your development server:
```bash
npm run dev
```

2. Try logging in with Google
3. The "no record found" error should be resolved

## Expected Collections Structure

After initialization, your Firestore should have:

```
Firestore Database
├── users/           # User profiles and roles
├── courses/         # Course management
├── problems/        # Coding problems
├── assignments/     # Assignment tracking
├── submissions/     # Student submissions
└── notices/         # Announcements
```

## Troubleshooting

### If you still get "no record found":

1. Check your `.env.local` file has correct Firebase config
2. Verify Firestore security rules allow read/write
3. Check browser console for specific error messages
4. Ensure you're logged in with Google authentication

### If the script fails:

1. Make sure you have the correct Firebase project ID
2. Check that your Firebase project has Firestore enabled
3. Verify your API key has the correct permissions

## Next Steps

Once your database is initialized:

1. Create your first user account
2. Add more courses and problems
3. Test the full application flow
4. Set up proper security rules for production

Your application should now work without "no record found" errors!


