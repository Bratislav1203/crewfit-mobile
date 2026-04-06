import { create } from 'zustand';
import { getUnseenEvents, markEventAsSeen } from './events.api';
import { DailyEventsState } from './events.types';

interface DailyEventsStore extends DailyEventsState {
    isLoading: boolean;
    error: string | null;
    fetchEvents: (token: string) => Promise<void>;
    dismissCurrentEvent: (token: string) => Promise<void>;
    clear: () => void;
}

export const useDailyEventsStore = create<DailyEventsStore>((set, get) => ({
    dailyEvents: [],
    currentEvent: null,
    isLoading: false,
    error: null,

    fetchEvents: async (token: string) => {
        // Prevent fetching if already loading or if a modal is currently open
        if (get().isLoading || get().currentEvent) return;

        set({ isLoading: true, error: null });
        try {
            const data = await getUnseenEvents(token);
            if (data.hasEvent && data.events.length > 0) {
                set({
                    dailyEvents: data.events,
                    currentEvent: data.events[0],
                    isLoading: false,
                });
            } else {
                set({
                    dailyEvents: [],
                    currentEvent: null,
                    isLoading: false
                });
            }
        } catch (err: any) {
            set({
                isLoading: false,
                error: err.message || 'Failed to fetch daily events'
            });
            // Fail silently as per requirements
            console.error('[DailyEvents] Fetch error:', err);
        }
    },

    dismissCurrentEvent: async (token: string) => {
        const { currentEvent, dailyEvents } = get();
        if (!currentEvent) return;

        try {
            // Mark as seen on backend
            await markEventAsSeen(token, currentEvent.id);

            // Update local state
            const remainingEvents = dailyEvents.filter(e => e.id !== currentEvent.id);
            set({
                dailyEvents: remainingEvents,
                currentEvent: remainingEvents.length > 0 ? remainingEvents[0] : null,
            });
        } catch (err) {
            console.error('[DailyEvents] Dismiss error:', err);
            // Even if API fails, we should probably remove it from current view 
            // or at least not block the user. But requirements say "Remove event from queue"
            // after the patch call.
        }
    },

    clear: () => {
        set({
            dailyEvents: [],
            currentEvent: null,
            isLoading: false,
            error: null,
        });
    },
}));
