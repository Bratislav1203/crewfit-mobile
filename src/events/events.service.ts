import { AppState, Platform } from 'react-native';
import { useAuthStore } from '../auth/auth.store';
import { useDailyEventsStore } from './events.store';

class DailyEventsService {
    private static instance: DailyEventsService;
    private lastFetchTime: number = 0;
    private readonly FETCH_COOLDOWN = 30000; // 30 seconds cooldown for visibility change

    private constructor() { }

    public static getInstance(): DailyEventsService {
        if (!DailyEventsService.instance) {
            DailyEventsService.instance = new DailyEventsService();
        }
        return DailyEventsService.instance;
    }

    /**
     * Bootstrap the service:
     * 1. Initial fetch
     * 2. Setup visibility/appstate listener
     */
    public init() {
        // 1. Initial fetch
        this.checkEvents();

        // 2. Setup listener
        if (Platform.OS === 'web') {
            document.addEventListener('visibilitychange', this.handleVisibilityChange);
        } else {
            AppState.addEventListener('change', this.handleAppStateChange);
        }
    }

    public destroy() {
        if (Platform.OS === 'web') {
            document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        }
        // AppState listener removal is handled by the subscription in newer RN,
        // but for simplicity here we just manage web/document.
    }

    private handleVisibilityChange = () => {
        if (Platform.OS === 'web' && document.visibilityState === 'visible') {
            this.checkEvents();
        }
    };

    private handleAppStateChange = (nextAppState: string) => {
        if (nextAppState === 'active') {
            this.checkEvents();
        }
    };

    /**
     * Perform fetch if conditions are met:
     * - user is authenticated
     * - no modal is currently open
     * - cooldown has passed (to avoid spamming on rapid tab switching)
     */
    public async checkEvents() {
        const { accessToken, status } = useAuthStore.getState();
        const { currentEvent, fetchEvents } = useDailyEventsStore.getState();

        if (status !== 'authenticated' || !accessToken) return;
        if (currentEvent) return; // Don't fetch if one is already showing

        const now = Date.now();
        if (now - this.lastFetchTime < this.FETCH_COOLDOWN) return;

        this.lastFetchTime = now;
        await fetchEvents(accessToken);
    }
}

export const dailyEventsService = DailyEventsService.getInstance();
