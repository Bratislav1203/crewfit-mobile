import { ApiError } from '../auth/auth.api'; // Reuse ApiError from auth
import { buildUrl } from '../config/api.config';
import { getAccessToken } from '../storage/secure-storage';
import {
    AddMemberRequest,
    CreateCrewRequest,
    Crew,
    CrewMember,
    UpdateRoleRequest,
    UserCrew,
} from './crews.types';

async function request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    body?: unknown
): Promise<T> {
    const token = await getAccessToken();
    if (!token) throw new ApiError(401, 'No access token');

    const headers: HeadersInit = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
    };

    const response = await fetch(buildUrl(url), {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        let errorMessage = 'Request failed';
        try {
            const errorText = await response.text();
            // Try parsing JSON error if available, otherwise use text
            try {
                const json = JSON.parse(errorText);
                errorMessage = json.message || errorText;
            } catch {
                errorMessage = errorText;
            }
        } catch { }

        throw new ApiError(response.status, errorMessage);
    }

    // Retrieve JSON only if there is content
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
}

// POST /crews
export function createCrew(data: CreateCrewRequest): Promise<Crew> {
    return request<Crew>('POST', '/crews', data);
}

// GET /users/me/crews - Get user's crews
export function getUserCrews(): Promise<UserCrew[]> {
    return request<UserCrew[]>('GET', '/users/me/crews');
}

// GET /crews/:id/members
export function getCrewMembers(crewId: string): Promise<CrewMember[]> {
    return request<CrewMember[]>('GET', `/crews/${crewId}/members`);
}

// POST /crews/:id/members
export function addMember(crewId: string, data: AddMemberRequest): Promise<void> {
    return request<void>('POST', `/crews/${crewId}/members`, data);
}

// PATCH /crews/:id/members/:memberId/role
export function updateMemberRole(
    crewId: string,
    memberId: string,
    data: UpdateRoleRequest
): Promise<void> {
    return request<void>(
        'PATCH',
        `/crews/${crewId}/members/${memberId}/role`,
        data
    );
}

// DELETE /crews/:id/leave
export function leaveCrew(crewId: string): Promise<void> {
    return request<void>('DELETE', `/crews/${crewId}/leave`);
}

// DELETE /crews/:id/members/:memberId
export function removeMember(crewId: string, memberId: string): Promise<void> {
    return request<void>('DELETE', `/crews/${crewId}/members/${memberId}`);
}

// DELETE /crews/:id
export function deleteCrew(crewId: string): Promise<void> {
    return request<void>('DELETE', `/crews/${crewId}`);
}
