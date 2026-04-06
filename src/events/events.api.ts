import { buildUrl } from '../config/api.config';
import { GetUnseenEventsResponse } from './events.types';

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function handleApiError(response: Response) {
    let message = 'Request failed';
    try {
        const errorText = await response.text();
        if (errorText) {
            try {
                const json = JSON.parse(errorText);
                message = json.message || json.error || errorText;
            } catch {
                message = errorText;
            }
        }
    } catch {
        // ignore
    }
    throw new ApiError(response.status, message);
}

async function get<T>(url: string, token: string): Promise<T> {
    const response = await fetch(buildUrl(url), {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        await handleApiError(response);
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
        await handleApiError(response);
    }

    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
}

/**
 * Fetch all unseen daily events for the user
 */
export function getUnseenEvents(token: string): Promise<GetUnseenEventsResponse> {
    return get<GetUnseenEventsResponse>('/daily-events/unseen', token);
}

/**
 * Mark a specific event as seen
 */
export function markEventAsSeen(token: string, eventId: string): Promise<{ success: boolean }> {
    return patch<{ success: boolean }>(`/daily-events/${eventId}/seen`, {}, token);
}
