export interface StreakGlobal {
    current: number;
    longest: number;
}

export interface StreakWeekly {
    target: number;
    current: number;
    longest: number;
    thisWeekCount: number;
    thisWeekSuccess: boolean;
}

export interface StreakResponse {
    global: StreakGlobal;
    weekly: StreakWeekly;
    activeDays: string[]; // YYYY-MM-DD format (UTC)
}

export interface SharedCrew {
    crewId: string;
    name: string;
    role: 'admin' | 'member';
}

export interface UserProfileResponse {
    id: string;
    username: string;
    weeklyTargetDays: number;
    email?: string; // only present when viewing own profile
    sharedCrews: SharedCrew[];
}
