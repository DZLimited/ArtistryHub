// firebaseConfig.js
// Firebase configuration file
// NOTE: All sensitive details are stored in environment variables.
//       Replace the placeholder values in your .env file before running the app.

import { initializeApp } from "firebase/app";

const firebaseConfig = {
  // Your Firebase Web API key
  apiKey: process.env.FIREBASE_API_KEY, 

  // Your Firebase authentication domain
  authDomain: process.env.FIREBASE_AUTH_DOMAIN, 

  // Your Firebase project ID
  projectId: process.env.FIREBASE_PROJECT_ID, 

  // Your Firebase storage bucket
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET, 

  // Your Firebase messaging sender ID
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID, 

  // Your Firebase app ID
  appId: process.env.FIREBASE_APP_ID, 
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

export default app;
