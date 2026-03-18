import { describe, expect, it } from 'vitest';

import { MOCK_USERS } from '../mock-data';
import { getMenuManagementRoutesForRoles } from '../menu-management';
import { resetUserManagementState } from '../user-management';

function collectPaths(
  routes: ReturnType<typeof getMenuManagementRoutesForRoles>,
): Set<string> {
  const paths = new Set<string>();

  const visit = (items: typeof routes) => {
    for (const item of items) {
      if (item.path) {
        paths.add(item.path);
      }
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(routes);
  return paths;
}

describe('mock user home paths', () => {
  it('stay aligned with menu-management accessible routes', () => {
    resetUserManagementState();

    for (const user of MOCK_USERS) {
      if (!user.homePath) {
        continue;
      }

      const accessiblePaths = collectPaths(
        getMenuManagementRoutesForRoles(user.roles),
      );

      expect(accessiblePaths.has(user.homePath)).toBe(true);
    }
  });
});
