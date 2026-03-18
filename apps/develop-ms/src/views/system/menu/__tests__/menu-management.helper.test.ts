import { describe, expect, it } from 'vitest';

import {
  canDropWorkspaceNode,
  createMenuManagementDraft,
  filterWorkspaceTree,
  resolveParentNodeTitle,
  resolveTreeDropPayload,
} from '../menu-management.helper';

const tree = [
  {
    children: [
      {
        children: [
          {
            authCode: 'System:Menu:Create',
            id: 31,
            meta: { title: 'common.create' },
            name: 'SystemMenuCreate',
            pid: 11,
            roles: ['admin'],
            status: 1 as const,
            type: 'button' as const,
          },
        ],
        component: '/system/menu/list',
        id: 11,
        meta: { title: 'system.menu.title' },
        name: 'SystemMenu',
        path: '/system/menu',
        pid: 1,
        roles: ['admin'],
        status: 1 as const,
        type: 'menu' as const,
      },
      {
        children: [
          {
            id: 13,
            meta: { title: 'system.audit.title' },
            name: 'SystemAudit',
            path: '/system/audit',
            pid: 12,
            roles: ['admin'],
            status: 1 as const,
            type: 'catalog' as const,
          },
        ],
        id: 12,
        meta: { title: 'system.settings.title' },
        name: 'SystemSettings',
        path: '/system/settings',
        pid: 1,
        roles: ['admin'],
        status: 1 as const,
        type: 'catalog' as const,
      },
    ],
    id: 1,
    meta: { title: 'system.title' },
    name: 'System',
    path: '/system',
    roles: ['admin'],
    status: 1 as const,
    type: 'catalog' as const,
  },
];

describe('menu management helper', () => {
  it('surfaces parent menus when search keyword matches a button auth code', () => {
    const filtered = filterWorkspaceTree(tree, 'System:Menu:Create');

    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.children?.[0]?.name).toBe('SystemMenu');
    expect(filtered[0]?.children?.[0]?.children).toBeUndefined();
  });

  it('creates menu drafts with the expected contextual parent', () => {
    const catalogDraft = createMenuManagementDraft('menu', tree[0]);
    const siblingDraft = createMenuManagementDraft(
      'menu',
      tree[0]?.children?.[0] ?? null,
    );

    expect(catalogDraft.pid).toBe(1);
    expect(siblingDraft.pid).toBe(1);
  });

  it('resolves parent menu titles from pid values', () => {
    expect(resolveParentNodeTitle(tree, 1)).toBe('system.title');
    expect(resolveParentNodeTitle(tree, 12)).toBe('system.settings.title');
    expect(resolveParentNodeTitle(tree, undefined)).toBeUndefined();
  });

  it('rejects dragging a catalog into its own descendant', () => {
    expect(
      canDropWorkspaceNode(tree, {
        draggedId: 12,
        placement: 'inside',
        targetId: 13,
      }),
    ).toBe(false);
  });

  it('maps tree drop events into sort payloads', () => {
    expect(
      resolveTreeDropPayload({
        dragNode: { key: 11 } as any,
        dropPosition: 1,
        dropToGap: false,
        node: { key: 12, pos: '0-0-1' } as any,
      }),
    ).toEqual({
      draggedId: 11,
      placement: 'inside',
      targetId: 12,
    });
  });
});
