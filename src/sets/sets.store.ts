import { create } from 'zustand';
import { getAccessToken } from '../storage/secure-storage';
import { createSet, getCrewSets, getFeed } from './sets.api';
import { CreateSetRequest, FeedFilters, FeedResponse, Set } from './sets.types';

interface SetState {
    sets: Set[];
    feed: FeedResponse | null;
    loading: boolean;
    error: string | null;

    createSet: (data: CreateSetRequest) => Promise<void>;
    fetchCrewSets: (crewId: string) => Promise<void>;
    fetchFeed: (filters: FeedFilters) => Promise<void>;
}

export const useSetStore = create<SetState>((set, get) => ({
    sets: [],
    feed: null,
    loading: false,
    error: null,

    createSet: async (data: CreateSetRequest) => {
        set({ loading: true, error: null });
        try {
            const token = await getAccessToken();
            if (!token) throw new Error("No token");

            await createSet(token, data);

            // Optionally refresh sets if we knew the crewId, but implementation depends on context
            set({ loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
            throw e;
        }
    },

    fetchCrewSets: async (crewId: string) => {
        set({ loading: true, error: null });
        try {
            const token = await getAccessToken();
            if (!token) throw new Error("No token");

            const sets = await getCrewSets(token, crewId);
            set({ sets, loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
        }
    },

    fetchFeed: async (filters: FeedFilters) => {
        set({ loading: true, error: null });
        try {
            const token = await getAccessToken();
            if (!token) throw new Error("No token");

            const feed = await getFeed(token, filters);
            set({ feed });
        } catch (e: any) {
            console.error("fetchFeed error:", e);
            set({ error: e.message || "Failed to load activity" });
        } finally {
            set({ loading: false });
        }
    },
}));
