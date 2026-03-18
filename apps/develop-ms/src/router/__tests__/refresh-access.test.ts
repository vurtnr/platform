import { describe, expect, it, vi } from 'vitest';

import { refreshAccessState } from '../refresh-access';

describe('refreshAccessState', () => {
  it('resets dynamic routes and repopulates access state', async () => {
    const accessibleMenus = [{ name: 'System', path: '/system' }] as any[];
    const accessibleRoutes = [{ name: 'System', path: '/system' }] as any[];
    const resetRoutes = vi.fn();
    const generateAccess = vi.fn(async () => ({
      accessibleMenus,
      accessibleRoutes,
    }));
    const fetchUserInfo = vi.fn(async () => ({ roles: ['admin'] }));
    const setAccessMenus = vi.fn();
    const setAccessRoutes = vi.fn();
    const setAccessCodes = vi.fn();
    const getAccessCodesApi = vi.fn(async () => ['System:Menu:Create']);

    await refreshAccessState({
      accessRoutes: [],
      accessStore: {
        setAccessCodes,
        setAccessMenus,
        setAccessRoutes,
      },
      authStore: {
        fetchUserInfo,
      },
      generateAccess,
      getAccessCodesApi,
      resetRoutes,
      router: {} as never,
      userStore: {
        userInfo: null,
      },
    });

    expect(resetRoutes).toHaveBeenCalledOnce();
    expect(fetchUserInfo).toHaveBeenCalledOnce();
    expect(generateAccess).toHaveBeenCalledOnce();
    expect(setAccessRoutes).toHaveBeenCalledWith(accessibleRoutes);
    expect(setAccessMenus).toHaveBeenCalledWith(accessibleMenus);
    expect(setAccessCodes).toHaveBeenCalledWith(['System:Menu:Create']);
  });
});
