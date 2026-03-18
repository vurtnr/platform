import { describe, expect, it } from 'vitest';

import {
  buildRoleCode,
  filterCandidateMembers,
  summarizePermissionSelection,
} from '../role-management.helper';

const permissionTree = [
  {
    children: [
      {
        children: [
          {
            authCode: 'System:Role:Create',
            id: 20_301,
            meta: { title: 'common.create' },
            name: 'SystemRoleCreate',
            pid: 203,
            status: 1 as const,
            type: 'button' as const,
          },
        ],
        component: '/system/role/list',
        id: 203,
        meta: { title: 'system.role.title' },
        name: 'SystemRole',
        path: '/system/role',
        pid: 2,
        status: 1 as const,
        type: 'menu' as const,
      },
    ],
    id: 2,
    meta: { title: 'system.title' },
    name: 'System',
    path: '/system',
    status: 1 as const,
    type: 'catalog' as const,
  },
];

describe('role management helper', () => {
  it('summarizes selected catalogs, menus, and buttons from checked node ids', () => {
    expect(
      summarizePermissionSelection(permissionTree, [2, 203, 20_301]),
    ).toEqual({
      buttonCount: 1,
      catalogCount: 1,
      menuCount: 1,
    });
  });

  it('deduplicates member candidates against current members', () => {
    const currentMembers = [
      {
        id: 1,
        realName: 'Admin',
        roles: ['admin'],
        username: 'admin',
      },
    ];
    const candidates = [
      {
        id: 1,
        realName: 'Admin',
        roles: ['admin'],
        username: 'admin',
      },
      {
        id: 2,
        realName: 'Jack',
        roles: ['user'],
        username: 'jack',
      },
    ];

    expect(filterCandidateMembers(currentMembers, candidates)).toHaveLength(1);
    expect(filterCandidateMembers(currentMembers, candidates)[0]?.username).toBe(
      'jack',
    );
  });

  it('builds a deterministic role code and appends a suffix when needed', () => {
    expect(buildRoleCode('Ops Manager', [])).toBe('ops-manager');
    expect(buildRoleCode('运营经理', [])).toMatch(/^role-[a-z0-9]+$/);
    expect(buildRoleCode('Ops Manager', ['ops-manager'])).toBe('ops-manager-2');
  });
});
