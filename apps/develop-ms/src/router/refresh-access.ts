import type { MenuRecordRaw } from '@vben/types';
import type { RouteRecordRaw, Router } from 'vue-router';

interface RefreshAccessDeps {
  accessRoutes: RouteRecordRaw[];
  accessStore: {
    setAccessCodes: (codes: string[]) => void;
    setAccessMenus: (menus: MenuRecordRaw[]) => void;
    setAccessRoutes: (routes: RouteRecordRaw[]) => void;
  };
  authStore: {
    fetchUserInfo: () => Promise<{ roles?: string[] }>;
  };
  generateAccess: (options: {
    roles: string[];
    router: Router;
    routes: RouteRecordRaw[];
  }) => Promise<{
    accessibleMenus: MenuRecordRaw[];
    accessibleRoutes: RouteRecordRaw[];
  }>;
  getAccessCodesApi: () => Promise<string[]>;
  resetRoutes: () => void;
  router: Router;
  userStore: {
    userInfo: null | { roles?: string[] };
  };
}

async function resolveDeps(
  overrides: Partial<RefreshAccessDeps> = {},
): Promise<RefreshAccessDeps> {
  if (
    overrides.accessRoutes &&
    overrides.accessStore &&
    overrides.authStore &&
    overrides.generateAccess &&
    overrides.getAccessCodesApi &&
    overrides.resetRoutes &&
    overrides.router &&
    overrides.userStore
  ) {
    return overrides as RefreshAccessDeps;
  }

  const [{ useAccessStore, useUserStore }, { getAccessCodesApi }, { useAuthStore }, accessModule, indexModule, routesModule] =
    await Promise.all([
      import('@vben/stores'),
      import('#/api'),
      import('#/store'),
      import('./access'),
      import('./index'),
      import('./routes'),
    ]);

  return {
    accessRoutes: overrides.accessRoutes ?? routesModule.accessRoutes,
    accessStore: overrides.accessStore ?? useAccessStore(),
    authStore: overrides.authStore ?? useAuthStore(),
    generateAccess: overrides.generateAccess ?? accessModule.generateAccess,
    getAccessCodesApi: overrides.getAccessCodesApi ?? getAccessCodesApi,
    resetRoutes: overrides.resetRoutes ?? indexModule.resetRoutes,
    router: overrides.router ?? indexModule.router,
    userStore: overrides.userStore ?? useUserStore(),
  };
}

export async function refreshAccessState(
  overrides: Partial<RefreshAccessDeps> = {},
) {
  const deps = await resolveDeps(overrides);
  deps.resetRoutes();

  const userInfo = deps.userStore.userInfo || (await deps.authStore.fetchUserInfo());
  const { accessibleMenus, accessibleRoutes } = await deps.generateAccess({
    roles: userInfo.roles ?? [],
    router: deps.router,
    routes: deps.accessRoutes,
  });

  deps.accessStore.setAccessRoutes(accessibleRoutes);
  deps.accessStore.setAccessMenus(accessibleMenus);
  deps.accessStore.setAccessCodes(await deps.getAccessCodesApi());

  return {
    accessibleMenus,
    accessibleRoutes,
  };
}
