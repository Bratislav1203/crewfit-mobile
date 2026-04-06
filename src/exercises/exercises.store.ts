import { create } from 'zustand';
import { getAccessToken } from '../storage/secure-storage';
import { createExercise, fetchExercises } from './exercises.api';
import { CreateExerciseRequest, Exercise } from './exercises.types';

interface ExerciseState {
    exercises: Exercise[];
    loading: boolean;
    error: string | null;

    fetchExercises: (crewId: string) => Promise<void>;
    createExercise: (crewId: string, data: CreateExerciseRequest) => Promise<void>;
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
    exercises: [],
    loading: false,
    error: null,

    fetchExercises: async (crewId: string) => {
        set({ loading: true, error: null });
        try {
            const token = await getAccessToken();
            if (!token) throw new Error("No token");
            const exercises = await fetchExercises(token, crewId);
            set({ exercises, loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
        }
    },

    createExercise: async (crewId: string, data: CreateExerciseRequest) => {
        set({ loading: true, error: null });
        try {
            const token = await getAccessToken();
            if (!token) throw new Error("No token");

            await createExercise(token, crewId, data);

            // Refresh list
            await get().fetchExercises(crewId);
            set({ loading: false });
        } catch (e: any) {
            set({ error: e.message, loading: false });
            throw e;
        }
    }
}));
