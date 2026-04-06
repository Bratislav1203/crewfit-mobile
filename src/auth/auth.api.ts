import { buildUrl } from '../config/api.config';
import {
  AuthResponse,
  LoginRequest,
  LogoutRequest,
  RegisterRequest,
  User,
} from './auth.types';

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
        // NestJS standard error format: { message: string | string[], error: string, statusCode: number }
        const msg = json.message || json.error;
        if (msg) {
          if (Array.isArray(msg)) {
            // Join array messages with bullet points for readability
            message = msg.map(m => `• ${m}`).join('\n');
          } else {
            message = String(msg);
          }
        } else {
          message = errorText; // Fallback if JSON but no message field
        }
      } catch {
        message = errorText; // Not JSON, use raw text
      }
    }
  } catch {
    // Failed to read text or other error, keep default
  }
  throw new ApiError(response.status, message);
}

/**
 * POST bez auth headera (login / register)
 */
async function post<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(buildUrl(url), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    await handleApiError(response);
  }

  return response.json() as Promise<T>;
}

/**
 * POST sa auth headerom (logout)
 */
async function postAuth<T>(
  url: string,
  body: unknown,
  token: string,
): Promise<T> {
  const response = await fetch(buildUrl(url), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    await handleApiError(response);
  }

  // logout obično nema body
  return (response.status === 204
    ? undefined
    : response.json()) as Promise<T>;
}

/**
 * GET sa auth headerom
 */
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

/**
 * Auth endpoints
 */
export function login(data: LoginRequest): Promise<AuthResponse> {
  return post<AuthResponse>('/auth/login', data);
}

export function register(data: RegisterRequest): Promise<AuthResponse> {
  return post<AuthResponse>('/auth/register', data);
}

/**
 * Get current user from session
 */
export function me(token: string): Promise<User> {
  console.log('ME token:', token); // privremeno
  return get<User>('/auth/me', token);
}


/**
 * PATCH sa auth headerom
 */
async function patchAuth<T>(
  url: string,
  body: unknown,
  token: string,
): Promise<T> {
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

  // Retrieve JSON only if there is content
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function updateUsername(token: string, username: string): Promise<User> {
  return patchAuth<User>('/users/me/username', { username }, token);
}

/**
 * Register device token for push notifications
 */
export function updateDeviceToken(
  token: string,
  deviceId: string,
  deviceToken: string | null,
): Promise<void> {
  return patchAuth<void>(
    '/users/me/device-token',
    { token: deviceToken, deviceId },
    token,
  );
}

/**
 * Logout current device session
 */
export function logout(
  token: string,
  data: LogoutRequest,
): Promise<void> {
  return postAuth<void>('/auth/logout', data, token);
}

/**
 * Get user by username (public or auth required? - using auth header as spec says)
 */
export function getUserByUsername(token: string, username: string): Promise<User> {
  return get<User>(`/users/by-username/${username}`, token);
}
