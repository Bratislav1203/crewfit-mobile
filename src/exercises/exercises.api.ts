import { ApiError } from '../auth/auth.api';
import { buildUrl } from '../config/api.config';
import { CreateExerciseRequest, Exercise } from './exercises.types';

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
                // NestJS usually returns message as string or array of strings
                message = Array.isArray(errorJson.message)
                    ? errorJson.message.join(', ')
                    : errorJson.message;
            }
        } catch (e) {
            // Not JSON, keep text
        }
        throw new ApiError(response.status, message);
    }

    return response.json() as Promise<T>;
}

export function fetchExercises(token: string, crewId: string): Promise<Exercise[]> {
    return get<Exercise[]>(`/crews/${crewId}/exercises`, token);
}

export function createExercise(token: string, crewId: string, data: CreateExerciseRequest): Promise<Exercise> {
    return post<Exercise>(`/crews/${crewId}/exercises`, data, token);
}
