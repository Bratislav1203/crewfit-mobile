// Import scripts for Firebase SDK
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js');

// Config same as frontend
const firebaseConfig = {
  apiKey: "AIzaSyALEH6U7ZFbg-EqMspMaG0LUVggTHqWEYc",
  authDomain: "crewfit-fa7ee.firebaseapp.com",
  projectId: "crewfit-fa7ee",
  storageBucket: "crewfit-fa7ee.firebasestorage.app",
  messagingSenderId: "719472835417",
  appId: "1:719472835417:web:a1b8274563392f59c0aa48"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('Background message received: ', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon-192.png', // Opciono: stavi putanju do tvoje ikonice
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
