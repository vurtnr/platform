import { describe, expect, it } from 'vitest';

import {
  authCodeExists,
  collectAccessCodesForRoles,
  createNode,
  deleteNode,
  deriveMenuRoutesForRoles,
  findNodeById,
  getMenuManagementTree,
  moveNode,
  nameExists,
  pathExists,
  updateNode,
} from '../menu-management';

function collectIds(nodes: ReturnType<typeof getMenuManagementTree>) {
  const ids = new Set<number>();

  const visit = (items: typeof nodes) => {
    for (const item of items) {
      ids.add(item.id);
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(nodes);
  return ids;
}

describe('menu management', () => {
  it('derives sidebar routes without button nodes', () => {
    const tree = getMenuManagementTree();
    const routes = deriveMenuRoutesForRoles(tree, ['admin']);

    expect(JSON.stringify(routes)).toContain('/system/menu');
    expect(JSON.stringify(routes)).not.toContain('System:Menu:Create');
    expect(JSON.stringify(routes)).not.toContain('"type":"button"');
  });

  it('derives auth codes from enabled button nodes only', () => {
    const tree = getMenuManagementTree();

    expect(collectAccessCodesForRoles(tree, ['admin'])).toContain(
      'System:Menu:Create',
    );
  });

  it('includes the role workbench and role action buttons in the permission tree', () => {
    const tree = getMenuManagementTree();

    expect(JSON.stringify(tree)).toContain('/system/role');
    expect(JSON.stringify(tree)).toContain('System:Role:Create');
    expect(JSON.stringify(tree)).toContain('System:Role:AssignMember');
  });

  it('prevents deleting a catalog with child menus', () => {
    expect(() => deleteNode(getMenuManagementTree(), 2)).toThrow(/child/i);
  });

  it('prevents deleting the protected system menu entry', () => {
    expect(() => deleteNode(getMenuManagementTree(), 201)).toThrow(/protected/i);
  });

  it('moves a menu under a catalog and rewrites pid', () => {
    const tree = moveNode(getMenuManagementTree(), {
      draggedId: 202,
      placement: 'inside',
      targetId: 9,
    });

    expect(findNodeById(tree, 202)?.pid).toBe(9);
  });

  it('checks authCode uniqueness independently from path uniqueness', () => {
    const tree = getMenuManagementTree();

    expect(authCodeExists(tree, 'System:Menu:Create')).toBe(true);
    expect(pathExists(tree, '/system/menu')).toBe(true);
  });

  it('creates a button under a menu node', () => {
    const tree = createNode(getMenuManagementTree(), {
      authCode: 'System:Menu:Export',
      name: 'SystemMenuExport',
      pid: 201,
      status: 1,
      title: 'common.export',
      type: 'button',
    });

    expect(collectAccessCodesForRoles(tree, ['admin'])).toContain(
      'System:Menu:Export',
    );
  });

  it('updates an existing node', () => {
    const tree = updateNode(getMenuManagementTree(), 202, {
      hideInMenu: true,
      icon: 'carbon:deploy',
      path: '/system/department',
    });

    expect(findNodeById(tree, 202)?.path).toBe('/system/department');
    expect(findNodeById(tree, 202)?.meta?.hideInMenu).toBe(true);
    expect(findNodeById(tree, 202)?.meta?.icon).toBe('carbon:deploy');
  });

  it('checks name uniqueness independently from path uniqueness', () => {
    const tree = getMenuManagementTree();

    expect(nameExists(tree, 'SystemMenu')).toBe(true);
    expect(nameExists(tree, 'SystemMenu', 201)).toBe(false);
  });

  it('blocks creating duplicate route paths', () => {
    expect(() =>
      createNode(getMenuManagementTree(), {
        component: '/system/menu/list',
        name: 'SystemMenuCopy',
        path: '/system/menu',
        pid: 2,
        status: 1,
        title: 'system.menu.title',
        type: 'menu',
      }),
    ).toThrow(/path/i);
  });

  it('blocks updating a button with a duplicate auth code', () => {
    expect(() =>
      updateNode(getMenuManagementTree(), 20_102, {
        authCode: 'System:Menu:Create',
      }),
    ).toThrow(/authCode/i);
  });

  it('prevents moving a catalog into its own descendant', () => {
    const originalTree = getMenuManagementTree();
    const treeWithCatalog = createNode(originalTree, {
      name: 'SystemOperations',
      path: '/system/operations',
      pid: 2,
      status: 1,
      title: 'system.operations.title',
      type: 'catalog',
    });
    const originalIds = collectIds(originalTree);
    const createdCatalogId = [...collectIds(treeWithCatalog)].find(
      (id) => !originalIds.has(id),
    );
    expect(createdCatalogId).toBeDefined();

    const tree = createNode(treeWithCatalog, {
      name: 'SystemOperationsNested',
      path: '/system/operations/nested',
      pid: createdCatalogId,
      status: 1,
      title: 'system.operations.nested.title',
      type: 'catalog',
    });
    const nestedCatalogId = [...collectIds(tree)].find(
      (id) => !collectIds(treeWithCatalog).has(id),
    );
    expect(nestedCatalogId).toBeDefined();

    expect(() =>
      moveNode(tree, {
        draggedId: createdCatalogId as number,
        placement: 'inside',
        targetId: nestedCatalogId as number,
      }),
    ).toThrow(/descendant/i);
  });
});
