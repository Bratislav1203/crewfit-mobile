import { ApiError } from '../auth/auth.api';
import { buildUrl } from '../config/api.config';
import { CreateSetRequest, FeedFilters, FeedResponse, Set } from './sets.types';

async function post<T>(url: string, body: unknown, token: string): Promise<T> {
    const response = await fetch(buildUrl(url), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorText = await response.text();
        let message = errorText || 'Request failed';
        try {
            const errorJson = JSON.parse(errorText);
            if (errorJson.message) {
                message = Array.isArray(errorJson.message)
                    ? errorJson.message.join(', ')
                    : errorJson.message;
            }
        } catch (e) {
            // Not JSON
        }
        throw new ApiError(response.status, message);
    }

    return response.json() as Promise<T>;
}

async function get<T>(url: string, token: string): Promise<T> {
    const response = await fetch(buildUrl(url), {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new ApiError(response.status, 'Request failed');
    }

    return response.json() as Promise<T>;
}

export function createSet(token: string, data: CreateSetRequest): Promise<Set> {
    return post<Set>('/sets', data, token);
}

export function getCrewSets(token: string, crewId: string): Promise<Set[]> {
    return get<Set[]>(`/crews/${crewId}/sets`, token);
}

export function getFeed(token: string, filters: FeedFilters): Promise<FeedResponse> {
    const params = new URLSearchParams();
    params.append('crewId', filters.crewId);
    params.append('date', filters.date);

    if (filters.userIds && filters.userIds.length > 0) {
        params.append('userIds', filters.userIds.join(','));
    }

    if (filters.exerciseIds && filters.exerciseIds.length > 0) {
        params.append('exerciseIds', filters.exerciseIds.join(','));
    }

    const fullUrl = `/sets/feed?${params.toString()}`;
    return get<FeedResponse>(fullUrl, token);
}
