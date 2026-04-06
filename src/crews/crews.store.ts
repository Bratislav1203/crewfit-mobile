import { create } from 'zustand';
import {
    addMember,
    createCrew,
    deleteCrew,
    getCrewMembers,
    getUserCrews,
    leaveCrew,
    removeMember,
    updateMemberRole,
} from './crews.api';
import { CrewMember, Role } from './crews.types';

interface CrewState {
    members: CrewMember[];
    userCrews: import('./crews.types').UserCrew[];
    selectedCrewId: string | null;
    loading: boolean;
    error: string | null;

    fetchUserCrews: () => Promise<void>;
    selectCrew: (crewId: string) => Promise<void>;
    clearSelection: () => void;

    fetchMembers: () => Promise<void>;
    createCrew: (name: string) => Promise<void>;
    addMember: (username: string) => Promise<void>;
    updateRole: (memberId: string, role: Role) => Promise<void>;
    leaveCrew: () => Promise<void>;
    removeMember: (memberId: string) => Promise<void>;
    deleteCrew: () => Promise<void>;
}

export const useCrewStore = create<CrewState>((set, get) => ({
    members: [],
    userCrews: [],
    selectedCrewId: null,
    loading: false,
    error: null,

    fetchUserCrews: async () => {
        set({ loading: true, error: null });
        try {
            const crews = await getUserCrews();
            set({ userCrews: crews, loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
        }
    },

    selectCrew: async (crewId: string) => {
        set({ selectedCrewId: crewId });
        await get().fetchMembers();
    },

    clearSelection: () => {
        set({ selectedCrewId: null, members: [] });
    },

    fetchMembers: async () => {
        const { selectedCrewId } = get();
        if (!selectedCrewId) return;

        set({ loading: true, error: null });
        try {
            const members = await getCrewMembers(selectedCrewId);
            set({ members, loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
        }
    },

    createCrew: async (name: string) => {
        set({ loading: true, error: null });
        try {
            await createCrew({ name });
            await get().fetchUserCrews();
            set({ loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
            throw e;
        }
    },

    addMember: async (username: string) => {
        const { selectedCrewId } = get();
        if (!selectedCrewId) return;

        set({ loading: true, error: null });
        try {
            // 1. Resolve username -> userId
            const token = await import('../storage/secure-storage').then(m => m.getAccessToken());
            if (!token) throw new Error("No token");

            // We need to import getUserByUsername from auth.api
            // Ideally should be imported at top level, but for quick fix inline or I'll add import
            const user = await import('../auth/auth.api').then(m => m.getUserByUsername(token, username));

            // 2. Add member by userId
            await addMember(selectedCrewId, { userId: user.id });

            await get().fetchMembers();
            set({ loading: false });
        } catch (e: any) {
            let msg = e.message;
            if (e.status === 404) msg = "User with this username does not exist";
            set({ error: msg, loading: false });
            throw e;
        }
    },

    updateRole: async (memberId: string, role: Role) => {
        const { selectedCrewId } = get();
        if (!selectedCrewId) return;

        set({ loading: true, error: null });
        try {
            await updateMemberRole(selectedCrewId, memberId, { role });
            await get().fetchMembers();
            set({ loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
            throw e;
        }
    },

    leaveCrew: async () => {
        const { selectedCrewId } = get();
        if (!selectedCrewId) return;

        set({ loading: true, error: null });
        try {
            await leaveCrew(selectedCrewId);
            set({ selectedCrewId: null, members: [] });
            await get().fetchUserCrews();
            set({ loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
            throw e;
        }
    },

    removeMember: async (memberId: string) => {
        const { selectedCrewId } = get();
        if (!selectedCrewId) return;

        set({ loading: true, error: null });
        try {
            await removeMember(selectedCrewId, memberId);
            await get().fetchMembers();
            set({ loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
            throw e;
        }
    },

    deleteCrew: async () => {
        const { selectedCrewId } = get();
        if (!selectedCrewId) return;

        set({ loading: true, error: null });
        try {
            await deleteCrew(selectedCrewId);
            set({ selectedCrewId: null, members: [] });
            await get().fetchUserCrews();
            set({ loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
            throw e;
        }
    }
}));
