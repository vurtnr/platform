import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { getRoleCodesForUsername, resetRoleManagementState } from '../role-management';
import {
  createManagedUser,
  deleteManagedUser,
  getManagedUserList,
  resetUserManagementState,
  updateManagedUser,
} from '../user-management';

describe('user management domain', () => {
  beforeEach(() => {
    resetRoleManagementState();
    resetUserManagementState();
  });

  afterEach(() => {
    resetRoleManagementState();
    resetUserManagementState();
  });

  it('creates a managed user from manual profile input and binds exactly one role', () => {
    const createdUser = createManagedUser({
      deptName: '数据产品部',
      employeeCode: 'E1032',
      realName: 'Mia Chen',
      roleCode: 'admin',
      username: 'mia',
    });

    expect(getManagedUserList().find((item) => item.id === createdUser.id)).toEqual(
      expect.objectContaining({
        deptName: '数据产品部',
        employeeCode: 'E1032',
        roleCode: 'admin',
        source: 'manual',
        username: 'mia',
      }),
    );
    expect(getRoleCodesForUsername('mia')).toEqual(['admin']);
  });

  it('updates the user profile, role, and status in one place', () => {
    const createdUser = createManagedUser({
      deptName: '数据产品部',
      employeeCode: 'E1032',
      realName: 'Mia Chen',
      roleCode: 'admin',
      username: 'mia',
    });

    const updatedUser = updateManagedUser(createdUser.id, {
      deptName: '流程运营部',
      employeeCode: 'E1088',
      realName: 'Olivia Wang',
      roleCode: 'user',
      status: 0,
      username: 'olivia',
    });

    expect(updatedUser).toEqual(
      expect.objectContaining({
        deptName: '流程运营部',
        employeeCode: 'E1088',
        roleCode: 'user',
        realName: 'Olivia Wang',
        status: 0,
        username: 'olivia',
      }),
    );
    expect(getRoleCodesForUsername('mia')).toEqual([]);
    expect(getRoleCodesForUsername('olivia')).toEqual(['user']);
  });

  it('deletes a managed user and removes the role binding', () => {
    const createdUser = createManagedUser({
      deptName: '数据产品部',
      employeeCode: 'E1032',
      realName: 'Mia Chen',
      roleCode: 'admin',
      username: 'mia',
    });

    deleteManagedUser(createdUser.id);

    expect(getManagedUserList().some((item) => item.id === createdUser.id)).toBe(false);
    expect(getRoleCodesForUsername('mia')).toEqual([]);
  });

  it('prevents protected system users from being frozen through profile updates', () => {
    expect(() => updateManagedUser('user-admin', { status: 0 })).toThrow(
      'Cannot freeze protected system user',
    );
  });

  it('allows a frozen managed user to be activated again', () => {
    const createdUser = createManagedUser({
      deptName: '流程运营部',
      employeeCode: 'E1088',
      realName: 'Olivia Wang',
      roleCode: 'user',
      status: 0,
      username: 'olivia',
    });

    const restoredUser = updateManagedUser(createdUser.id, {
      status: 1,
    });

    expect(restoredUser).toEqual(
      expect.objectContaining({
        status: 1,
        username: 'olivia',
      }),
    );
  });
});
