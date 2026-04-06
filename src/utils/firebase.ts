import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';

// Provided by user
const firebaseConfig = {
  apiKey: "AIzaSyALEH6U7ZFbg-EqMspMaG0LUVggTHqWEYc",
  authDomain: "crewfit-fa7ee.firebaseapp.com",
  projectId: "crewfit-fa7ee",
  storageBucket: "crewfit-fa7ee.firebasestorage.app",
  messagingSenderId: "719472835417",
  appId: "1:719472835417:web:a1b8274563392f59c0aa48"
};

const app = initializeApp(firebaseConfig);

let messaging: Messaging | null = null;
if (typeof window !== 'undefined') {
  messaging = getMessaging(app);
}

export { app, messaging, getToken, onMessage };
export default app;
