export interface CreateSetRequest {
    crewExerciseId: string;
    amount?: number; // Deprecated
    value?: number | null;
    weight?: number | null;
    reps?: number | null;
    date: string; // ISO date string
    crewIds?: string[];
    notes?: string;
    sets?: number;
}

export interface Set {
    id: string;
    crewExerciseId: string;
    amount: number;
    date: string;
    notes?: string;
    userId: string;
    user?: {
        id: string;
        username: string;
        email: string;
    };
    crewExercise?: {
        name: string;
        unit: string;
    };
    createdAt: string;
}

export interface FeedWinner {
    userId: string;
    totalAmount: number;
}

export interface FeedItem {
    id: string;
    value: number | null;
    weight: number | null;
    reps: number | null;
    amount?: number; // Deprecated
    date: string;
    notes?: string;
    user: {
        id: string;
        username: string;
        email?: string;
    };
    crewExercise: {
        id: string;
        name: string;
        unit: string;
    };

}

export interface FeedResponse {
    date: string;
    items: FeedItem[];
    winner: FeedWinner | null;
}

export interface FeedFilters {
    crewId: string;
    date: string;
    userIds?: string[];
    exerciseIds?: string[];
}

// ============================================================
// ABSOLUTE LEADERBOARD
// ============================================================

export type AbsolutePeriod = 'day' | 'week' | 'month' | 'year' | 'alltime';

export interface AbsoluteLeaderboardItem {
    rank: number;
    userId: string;
    username: string;
    total: number;
}

export interface AbsoluteLeaderboardResponse {
    mode: 'absolute';
    disciplineId: string;
    period: string;
    from: string | null;
    to: string | null;
    items: AbsoluteLeaderboardItem[];
}

// ============================================================
// MEDALS LEADERBOARD
// ============================================================

export type MedalScope = 'month' | 'year' | 'alltime';
export type MedalBucket = 'week' | 'month';

export interface MedalLeaderboardItem {
    rank: number;
    userId: string;
    username: string;
    gold: number;
    silver: number;
    bronze: number;
    points: number;
}

export interface MedalLeaderboardResponse {
    mode: 'medal';
    scope: string;
    bucket: string;
    disciplineId: string | null;
    items: MedalLeaderboardItem[];
}
