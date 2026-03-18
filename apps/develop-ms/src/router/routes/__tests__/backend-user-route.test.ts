import type { RouteRecordRaw } from 'vue-router';

import { describe, expect, it } from 'vitest';

import { generateRoutesByBackend } from '@vben/utils';

import { BasicLayout, IFrameView } from '#/layouts';

import { getMenuManagementRoutesForRoles } from '../../../../../backend-mock/utils/menu-management';

function findRouteByName(routes: RouteRecordRaw[], name: string): null | RouteRecordRaw {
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

describe('backend user route resolution', () => {
  it('maps the system user entry to the user workbench view', async () => {
    const pageMap = import.meta.glob('../../../views/**/*.vue');
    const routes = await generateRoutesByBackend({
      fetchMenuListAsync: async () => getMenuManagementRoutesForRoles(['admin']),
      layoutMap: {
        BasicLayout,
        IFrameView,
      },
      pageMap,
    } as any);

    const systemUserRoute = findRouteByName(routes, 'SystemUser');

    expect(systemUserRoute?.path).toBe('/system/user');
    expect(systemUserRoute?.component).toBe(
      pageMap['../../../views/system/user/list.vue'],
    );
  });
});
