import { create } from 'zustand';
import { useDailyEventsStore } from '../events/events.store';
import { getDeviceId } from '../storage/device';
import {
  getAccessToken,
  removeAccessToken,
  saveAccessToken,
} from '../storage/secure-storage';
import {
  login as loginApi,
  logout as logoutApi,
  me,
  register as registerApi,
  updateUsername as updateUsernameApi,
} from './auth.api';
import { AuthState } from './auth.types';

interface AuthStore extends AuthState {
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    username?: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateUsername: (username: string) => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  status: 'loading',
  user: null,
  accessToken: null,

  /**
   * Init auth state on app start
   * - read token
   * - validate session via /auth/me
   */
  init: async () => {
    const token = await getAccessToken();

    if (!token) {
      set({
        status: 'unauthenticated',
        user: null,
        accessToken: null,
      });
      return;
    }

    try {
      const user = await me(token);

      set({
        status: 'authenticated',
        accessToken: token,
        user,
      });
    } catch {
      await removeAccessToken();

      set({
        status: 'unauthenticated',
        user: null,
        accessToken: null,
      });
    }
  },

  /**
   * Login
   * - save token
   * - immediately resolve user via /auth/me
   */
  login: async (email: string, password: string) => {
    const deviceId = await getDeviceId();
    const response = await loginApi({ email, password, deviceId });

    await saveAccessToken(response.accessToken);

    const user = await me(response.accessToken);

    set({
      status: 'authenticated',
      accessToken: response.accessToken,
      user,
    });
  },

  /**
   * Register
   * - save token
   * - immediately resolve user via /auth/me
   */
  register: async (
    email: string,
    password: string,
    username?: string,
  ) => {
    const deviceId = await getDeviceId();
    const response = await registerApi({ email, password, username, deviceId });

    await saveAccessToken(response.accessToken);

    const user = await me(response.accessToken);

    set({
      status: 'authenticated',
      accessToken: response.accessToken,
      user,
    });
  },

  /**
   * Logout
   * - revoke session on backend (deviceId)
   * - always clear local state
   */
  logout: async () => {
    const token = await getAccessToken();

    try {
      if (token) {
        const deviceId = await getDeviceId();
        await logoutApi(token, { deviceId });
      }
    } catch {
      // NAMERNO ignorišemo backend error
      // lokalni logout mora uvek da uspe
    } finally {
      await removeAccessToken();
      useDailyEventsStore.getState().clear();

      set({
        status: 'unauthenticated',
        accessToken: null,
        user: null,
      });
    }
  },

  /**
   * Update username
   * - updates backend
   * - syncs local user
   */
  updateUsername: async (username: string) => {
    const { accessToken } = get();
    if (!accessToken) return;

    const updatedUser = await updateUsernameApi(accessToken, username);

    set({
      user: updatedUser,
    });
  },
}));
