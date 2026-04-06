import { buildUrl } from '../config/api.config';
import { StreakResponse, UserProfileResponse } from './user.types';

async function get<T>(url: string, token: string): Promise<T> {
    const response = await fetch(buildUrl(url), {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        const text = await response.text();
        let message = 'Request failed';
        try {
            const json = JSON.parse(text);
            message = json.message || json.error || text;
        } catch {
            message = text || message;
        }
        throw new Error(message);
    }

    return response.json() as Promise<T>;
}

async function patch<T>(url: string, body: unknown, token: string): Promise<T> {
    const response = await fetch(buildUrl(url), {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const text = await response.text();
        let message = 'Request failed';
        try {
            const json = JSON.parse(text);
            message = json.message || json.error || text;
        } catch {
            message = text || message;
        }
        throw new Error(message);
    }

    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
}

export function getUserStreak(token: string, userId: string): Promise<StreakResponse> {
    return get<StreakResponse>(`/users/${userId}/streak`, token);
}

export function updateWeeklyTarget(token: string, weeklyTargetDays: number): Promise<void> {
    return patch<void>('/users/me/preferences', { weeklyTargetDays }, token);
}

// Stats endpoint
export function getUserStats(
    token: string,
    userId: string,
    exerciseId: string,
    month: string, // YYYY-MM format
): Promise<any> {
    const params = new URLSearchParams();
    params.append('exerciseId', exerciseId);
    params.append('month', month);
    return get<any>(`/users/${userId}/stats?${params.toString()}`, token);
}

// Profile endpoint (works for other users if you share a crew)
export function getUserProfile(
    token: string,
    userId: string,
): Promise<UserProfileResponse> {
    return get<UserProfileResponse>(`/users/${userId}/profile`, token);
}
