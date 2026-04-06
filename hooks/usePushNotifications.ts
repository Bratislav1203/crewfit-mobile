import { useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { messaging, getToken, onMessage } from '../src/config/firebase';
import { useAuthStore } from '../src/auth/auth.store';
import { updateDeviceToken } from '../src/auth/auth.api';
import { getDeviceId } from '../src/storage/device';

// Configure notification behavior for native platforms
if (Platform.OS !== 'web') {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowBanner: true,
            shouldShowList: true,
        }),
    });
}

export const usePushNotifications = () => {
    const { user, accessToken } = useAuthStore();

    const registerForPushNotifications = useCallback(async () => {
        if (!accessToken) return;

        try {
            const deviceId = await getDeviceId();
            let token: string | null = null;

            if (Platform.OS === 'web') {
                if (!messaging) return;
                
                // 1. Request web permission
                const permission = await Notification.requestPermission();
                if (permission !== 'granted') {
                    console.log('Web notification permission denied');
                    return;
                }

                // 2. Get FCM web token
                token = await getToken(messaging, {
                    vapidKey: process.env.EXPO_PUBLIC_FIREBASE_VAPID_KEY,
                });
            } else {
                // NATIVE (Android/iOS) logic
                const { status: existingStatus } = await Notifications.getPermissionsAsync();
                let finalStatus = existingStatus;
                
                if (existingStatus !== 'granted') {
                    const { status } = await Notifications.requestPermissionsAsync();
                    finalStatus = status;
                }
                
                if (finalStatus !== 'granted') {
                    console.log('Native notification permission denied');
                    return;
                }

                // Get Expo Push Token (or project specific)
                // For direct FCM on Android, use getDevicePushTokenAsync
                const expoToken = await Notifications.getExpoPushTokenAsync({
                    projectId: process.env.EXPO_PUBLIC_PROJECT_ID, // Ensure this exists in .env
                });
                token = expoToken.data;
            }

            if (token) {
                console.log('Push Token generated:', token);
                // 3. Send token + deviceId to backend
                await updateDeviceToken(accessToken, deviceId, token);
            }
        } catch (error) {
            console.error('Error registering for push notifications:', error);
        }
    }, [accessToken]);

    useEffect(() => {
        if (user && accessToken) {
            registerForPushNotifications();
        }
    }, [user, accessToken, registerForPushNotifications]);

    useEffect(() => {
        // Foreground listener
        if (Platform.OS === 'web' && messaging) {
            const unsubscribe = onMessage(messaging, (payload) => {
                console.log('Web Foreground message received:', payload);
                if (payload.notification) {
                    alert(`${payload.notification.title}: ${payload.notification.body}`);
                }
            });
            return () => unsubscribe();
        } else if (Platform.OS !== 'web') {
            const subscription = Notifications.addNotificationReceivedListener(notification => {
                console.log('Native Foreground notification received:', notification);
            });
            return () => subscription.remove();
        }
    }, []);

    return { registerForPushNotifications };
};
