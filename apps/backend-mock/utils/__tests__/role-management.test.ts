import { beforeEach, describe, expect, it } from 'vitest';

import {
  addRoleMembers,
  createRole,
  deleteRole,
  getAccessCodesForUsername,
  getMembersForRole,
  getMenuRoutesForUsername,
  getRoleCodesForUsername,
  getRoleList,
  removeRoleMember,
  resetRoleManagementState,
} from '../role-management';
import { resetUserManagementState } from '../user-management';

function collectPaths(
  routes: ReturnType<typeof getMenuRoutesForUsername>,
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

describe('role management domain', () => {
  beforeEach(() => {
    resetRoleManagementState();
    resetUserManagementState();
  });

  it('derives menus and auth codes from role bindings for a username', () => {
    const accessiblePaths = collectPaths(getMenuRoutesForUsername('admin'));

    expect(accessiblePaths.has('/system/role')).toBe(true);
    expect(getAccessCodesForUsername('admin')).toContain('System:Role:Create');
  });

  it('prevents deleting system roles and duplicate role codes', () => {
    const adminRoleId = getRoleList().find((item) => item.code === 'admin')?.id;

    expect(adminRoleId).toBeDefined();
    expect(() => deleteRole(adminRoleId as string)).toThrow(/protected/i);
    expect(() =>
      createRole({
        code: 'admin',
        name: 'Admin Copy',
        remark: 'duplicate role code',
        status: 1,
      }),
    ).toThrow(/code/i);
  });

  it('adds and removes role members without duplicates', () => {
    const adminRoleId = getRoleList().find((item) => item.code === 'admin')?.id;

    expect(adminRoleId).toBeDefined();

    addRoleMembers(adminRoleId as string, ['jack']);
    expect(getRoleCodesForUsername('jack')).toContain('admin');
    expect(getMembersForRole(adminRoleId as string).map((item) => item.username)).toContain(
      'jack',
    );
    expect(() => addRoleMembers(adminRoleId as string, ['jack'])).toThrow(
      /duplicate/i,
    );

    removeRoleMember(adminRoleId as string, 'jack');
    expect(getRoleCodesForUsername('jack')).not.toContain('admin');
  });

  it('returns list rows with permission and member counts for the role table', () => {
    const adminRole = getRoleList().find((item) => item.code === 'admin');

    expect(adminRole).toEqual(
      expect.objectContaining({
        buttonCount: expect.any(Number),
        code: expect.any(String),
        memberCount: expect.any(Number),
        menuCount: expect.any(Number),
      }),
    );
  });
});
