import type { RouteRecordRaw } from 'vue-router';

import { describe, expect, it } from 'vitest';

import { generateRoutesByBackend } from '@vben/utils';

import { BasicLayout, IFrameView } from '#/layouts';

import { getMenuManagementRoutesForRoles } from '../../../../../backend-mock/utils/menu-management';

function findRouteByName(routes: RouteRecordRaw[], name: string): RouteRecordRaw | null {
  for (const route of routes) {
    if (route.name === name) {
      return route;
    }
    if (route.children?.length) {
      const found = findRouteByName(route.children, name);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

describe('backend role route resolution', () => {
  it('maps the system role entry to the role workbench view', async () => {
    const pageMap = import.meta.glob('../../../views/**/*.vue');
    const routes = await generateRoutesByBackend({
      fetchMenuListAsync: async () => getMenuManagementRoutesForRoles(['admin']),
      layoutMap: {
        BasicLayout,
        IFrameView,
      },
      pageMap,
    } as any);

    const systemRoleRoute = findRouteByName(routes, 'SystemRole');

    expect(systemRoleRoute?.path).toBe('/system/role');
    expect(systemRoleRoute?.component).toBe(
      pageMap['../../../views/system/role/list.vue'],
    );
  });
});
