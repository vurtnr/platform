type MenuNodeType = 'button' | 'catalog' | 'embedded' | 'link' | 'menu';

type Placement = 'after' | 'before' | 'inside';

interface MenuManagementNodeMeta {
  activeIcon?: string;
  activePath?: string;
  affixTab?: boolean;
  badge?: string;
  badgeType?: string;
  badgeVariants?: string;
  hideInMenu?: boolean;
  icon?: string;
  iframeSrc?: string;
  keepAlive?: boolean;
  link?: string;
  title: string;
}

export interface MenuManagementNode {
  authCode?: string;
  children?: MenuManagementNode[];
  component?: string;
  id: number;
  meta?: MenuManagementNodeMeta;
  name: string;
  order?: number;
  path?: string;
  pid?: number;
  remark?: string;
  roles?: string[];
  status: 0 | 1;
  type: MenuNodeType;
}

export interface MenuManagementRuntimeRoute {
  children?: MenuManagementRuntimeRoute[];
  component?: string;
  id: number;
  meta?: MenuManagementNodeMeta & {
    order?: number;
  };
  name: string;
  order?: number;
  path?: string;
  pid?: number;
  remark?: string;
  status: 0 | 1;
}

export interface SortNodeInput extends MoveNodeInput {}

interface MoveNodeInput {
  draggedId: number;
  placement: Placement;
  targetId: number;
}

interface CreateNodeInput {
  affixTab?: boolean;
  authCode?: string;
  component?: string;
  hideInMenu?: boolean;
  icon?: string;
  iframeSrc?: string;
  keepAlive?: boolean;
  link?: string;
  path?: string;
  pid?: number;
  remark?: string;
  roles?: string[];
  status: 0 | 1;
  title: string;
  type: MenuNodeType;
  name: string;
}

type UpdateNodeInput = Partial<CreateNodeInput> & {
  remark?: string;
};

interface TreeLookupResult {
  index: number;
  node: MenuManagementNode;
  parent: MenuManagementNode | null;
  siblings: MenuManagementNode[];
}

const MENU_MANAGEMENT_TREE_SEED: MenuManagementNode[] = [
  {
    component: '/dashboard/workspace/index',
    id: 1,
    meta: {
      icon: 'carbon:workspace',
      title: 'page.dashboard.workspace',
    },
    name: 'Workspace',
    order: 0,
    path: '/workspace',
    roles: ['admin', 'super', 'user'],
    status: 1,
    type: 'menu',
  },
  {
    children: [
      {
        children: [
          {
            authCode: 'System:Menu:Create',
            id: 20_101,
            meta: { title: 'common.create' },
            name: 'SystemMenuCreate',
            order: 0,
            pid: 201,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Menu:Edit',
            id: 20_102,
            meta: { title: 'common.edit' },
            name: 'SystemMenuEdit',
            order: 1,
            pid: 201,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Menu:Delete',
            id: 20_103,
            meta: { title: 'common.delete' },
            name: 'SystemMenuDelete',
            order: 2,
            pid: 201,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
        ],
        component: '/system/menu/list',
        id: 201,
        meta: {
          icon: 'carbon:menu',
          title: 'system.menu.title',
        },
        name: 'SystemMenu',
        order: 0,
        path: '/system/menu',
        pid: 2,
        roles: ['admin', 'super'],
        status: 1,
        type: 'menu',
      },
      {
        children: [
          {
            authCode: 'System:Role:Create',
            id: 20_301,
            meta: { title: 'common.create' },
            name: 'SystemRoleCreate',
            order: 0,
            pid: 203,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Role:Edit',
            id: 20_302,
            meta: { title: 'common.edit' },
            name: 'SystemRoleEdit',
            order: 1,
            pid: 203,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Role:Delete',
            id: 20_303,
            meta: { title: 'common.delete' },
            name: 'SystemRoleDelete',
            order: 2,
            pid: 203,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Role:AssignPermission',
            id: 20_304,
            meta: { title: 'common.authorize' },
            name: 'SystemRoleAssignPermission',
            order: 3,
            pid: 203,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Role:AssignMember',
            id: 20_305,
            meta: { title: 'system.role.assignMember' },
            name: 'SystemRoleAssignMember',
            order: 4,
            pid: 203,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
        ],
        component: '/system/role/list',
        id: 203,
        meta: {
          icon: 'carbon:user-role',
          title: 'system.role.title',
        },
        name: 'SystemRole',
        order: 1,
        path: '/system/role',
        pid: 2,
        roles: ['admin', 'super'],
        status: 1,
        type: 'menu',
      },
      {
        children: [
          {
            authCode: 'System:User:Create',
            id: 20_501,
            meta: { title: 'common.create' },
            name: 'SystemUserCreate',
            order: 0,
            pid: 204,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:User:Edit',
            id: 20_502,
            meta: { title: 'common.edit' },
            name: 'SystemUserEdit',
            order: 1,
            pid: 204,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:User:Delete',
            id: 20_503,
            meta: { title: 'common.delete' },
            name: 'SystemUserDelete',
            order: 2,
            pid: 204,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:User:Freeze',
            id: 20_504,
            meta: { title: 'common.disable' },
            name: 'SystemUserFreeze',
            order: 3,
            pid: 204,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
        ],
        component: '/system/user/list',
        id: 204,
        meta: {
          icon: 'carbon:user-multiple',
          title: 'system.user.title',
        },
        name: 'SystemUser',
        order: 2,
        path: '/system/user',
        pid: 2,
        roles: ['admin', 'super'],
        status: 1,
        type: 'menu',
      },
      {
        children: [
          {
            authCode: 'System:Dept:Create',
            id: 20_401,
            meta: { title: 'common.create' },
            name: 'SystemDeptCreate',
            order: 0,
            pid: 202,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Dept:Edit',
            id: 20_402,
            meta: { title: 'common.edit' },
            name: 'SystemDeptEdit',
            order: 1,
            pid: 202,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
          {
            authCode: 'System:Dept:Delete',
            id: 20_403,
            meta: { title: 'common.delete' },
            name: 'SystemDeptDelete',
            order: 2,
            pid: 202,
            roles: ['admin', 'super'],
            status: 1,
            type: 'button',
          },
        ],
        component: '/system/dept/list',
        id: 202,
        meta: {
          icon: 'carbon:container-services',
          title: 'system.dept.title',
        },
        name: 'SystemDept',
        order: 3,
        path: '/system/dept',
        pid: 2,
        roles: ['admin', 'super'],
        status: 1,
        type: 'menu',
      },
    ],
    id: 2,
    meta: {
      badge: 'new',
      badgeType: 'normal',
      badgeVariants: 'primary',
      icon: 'carbon:settings',
      title: 'system.title',
    } as MenuManagementNodeMeta & {
      badge?: string;
      badgeType?: string;
      badgeVariants?: string;
    },
    name: 'System',
    order: 9997,
    path: '/system',
    roles: ['admin', 'super'],
    status: 1,
    type: 'catalog',
  },
  {
    children: [
      {
        component: 'IFrameView',
        id: 901,
        meta: {
          icon: 'carbon:book',
          iframeSrc: 'https://doc.vben.pro',
          title: 'demos.vben.document',
        },
        name: 'VbenDocument',
        order: 0,
        path: '/vben-admin/document',
        pid: 9,
        roles: ['admin', 'super', 'user'],
        status: 1,
        type: 'embedded',
      },
    ],
    id: 9,
    meta: {
      icon: 'carbon:data-center',
      title: 'demos.vben.title',
    },
    name: 'Project',
    order: 9998,
    path: '/vben-admin',
    roles: ['admin', 'super', 'user'],
    status: 1,
    type: 'catalog',
  },
];

let menuManagementTree = structuredClone(MENU_MANAGEMENT_TREE_SEED);

function cloneTree(tree: MenuManagementNode[]) {
  return structuredClone(tree);
}

function hasRoleAccess(node: MenuManagementNode, roles: string[]) {
  const requiredRoles = node.roles ?? [];
  if (requiredRoles.length === 0) {
    return true;
  }
  return requiredRoles.some((role) => roles.includes(role));
}

function getMaxNodeId(nodes: MenuManagementNode[]): number {
  let max = 0;
  const traverse = (items: MenuManagementNode[]) => {
    for (const item of items) {
      max = Math.max(max, item.id);
      if (item.children?.length) {
        traverse(item.children);
      }
    }
  };
  traverse(nodes);
  return max;
}

function normalizeSiblingOrders(nodes: MenuManagementNode[]) {
  nodes.forEach((node, index) => {
    node.order = index;
  });
}

function getTrimmedValue(value?: string) {
  return value?.trim();
}

function buildNodeMeta(
  input: Partial<CreateNodeInput>,
  currentMeta: MenuManagementNodeMeta = { title: input.title ?? '' },
): MenuManagementNodeMeta {
  return {
    ...currentMeta,
    ...(input.affixTab !== undefined ? { affixTab: input.affixTab } : {}),
    ...(input.hideInMenu !== undefined ? { hideInMenu: input.hideInMenu } : {}),
    ...(input.icon !== undefined ? { icon: input.icon } : {}),
    ...(input.iframeSrc !== undefined ? { iframeSrc: input.iframeSrc } : {}),
    ...(input.keepAlive !== undefined ? { keepAlive: input.keepAlive } : {}),
    ...(input.link !== undefined ? { link: input.link } : {}),
    title: input.title ?? currentMeta.title,
  };
}

function isDescendantNode(node: MenuManagementNode, targetId: number): boolean {
  if (!node.children?.length) {
    return false;
  }

  return node.children.some((child) => {
    return child.id === targetId || isDescendantNode(child, targetId);
  });
}

function lookupNode(
  tree: MenuManagementNode[],
  id: number,
  parent: MenuManagementNode | null = null,
  siblings: MenuManagementNode[] = tree,
): TreeLookupResult | null {
  for (const [index, node] of siblings.entries()) {
    if (node.id === id) {
      return { index, node, parent, siblings };
    }
    if (node.children?.length) {
      const found = lookupNode(node.children, id, node, node.children);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function isAllowedChild(
  nodeType: MenuNodeType,
  parentType: MenuNodeType | 'root',
): boolean {
  if (nodeType === 'button') {
    return parentType === 'menu';
  }
  if (nodeType === 'catalog') {
    return parentType === 'catalog' || parentType === 'root';
  }
  return parentType === 'catalog' || parentType === 'root';
}

function filterTreeByRoles(
  nodes: MenuManagementNode[],
  roles: string[],
): MenuManagementNode[] {
  const result: MenuManagementNode[] = [];

  for (const node of nodes) {
    if (node.status !== 1 || !hasRoleAccess(node, roles)) {
      continue;
    }
    const filteredChildren = node.children
      ? filterTreeByRoles(node.children, roles)
      : undefined;
    result.push({
      ...node,
      children: filteredChildren?.length ? filteredChildren : undefined,
    });
  }

  return result;
}

export function getMenuManagementTree() {
  return cloneTree(menuManagementTree);
}

export function resetMenuManagementTree() {
  menuManagementTree = cloneTree(MENU_MANAGEMENT_TREE_SEED);
}

export function replaceMenuManagementTree(tree: MenuManagementNode[]) {
  menuManagementTree = cloneTree(tree);
}

export function getMenuManagementRoutesForRoles(roles: string[]) {
  return deriveMenuRoutesForRoles(menuManagementTree, roles);
}

export function getAccessCodesForRoles(roles: string[]) {
  return collectAccessCodesForRoles(menuManagementTree, roles);
}

export function findNodeById(
  tree: MenuManagementNode[],
  id: number,
): MenuManagementNode | null {
  return lookupNode(tree, id)?.node ?? null;
}

export function deriveMenuRoutesForRoles(
  tree: MenuManagementNode[],
  roles: string[],
): MenuManagementRuntimeRoute[] {
  const filteredTree = filterTreeByRoles(tree, roles);

  const mapRoutes = (
    nodes: MenuManagementNode[],
  ): MenuManagementRuntimeRoute[] => {
    return nodes.flatMap((node) => {
      if (node.type === 'button') {
        return [];
      }

      const { authCode: _authCode, roles: _roles, type: _type, ...rest } = node;
      const meta = {
        title: node.meta?.title ?? node.name,
        ...(node.meta ?? {}),
        ...(typeof node.order === 'number' ? { order: node.order } : {}),
      };
      const mappedChildren = node.children ? mapRoutes(node.children) : undefined;
      return [
        {
          ...rest,
          children: mappedChildren?.length ? mappedChildren : undefined,
          meta,
        },
      ];
    });
  };

  return mapRoutes(filteredTree);
}

export function collectAccessCodesForRoles(
  tree: MenuManagementNode[],
  roles: string[],
) {
  const filteredTree = filterTreeByRoles(tree, roles);
  const codes: string[] = [];

  const traverse = (nodes: MenuManagementNode[]) => {
    for (const node of nodes) {
      if (node.type === 'button' && node.authCode) {
        codes.push(node.authCode);
      }
      if (node.children?.length) {
        traverse(node.children);
      }
    }
  };

  traverse(filteredTree);
  return codes;
}

export function pathExists(
  tree: MenuManagementNode[],
  path: string,
  id?: number,
) {
  const traverse = (nodes: MenuManagementNode[]): boolean => {
    return nodes.some((node) => {
      if (
        node.path &&
        node.path === path &&
        (typeof id !== 'number' || node.id !== id)
      ) {
        return true;
      }
      return node.children ? traverse(node.children) : false;
    });
  };
  return traverse(tree);
}

export function nameExists(
  tree: MenuManagementNode[],
  name: string,
  id?: number,
) {
  const traverse = (nodes: MenuManagementNode[]): boolean => {
    return nodes.some((node) => {
      if (node.name === name && (typeof id !== 'number' || node.id !== id)) {
        return true;
      }
      return node.children ? traverse(node.children) : false;
    });
  };
  return traverse(tree);
}

export function authCodeExists(
  tree: MenuManagementNode[],
  authCode: string,
  id?: number,
) {
  const traverse = (nodes: MenuManagementNode[]): boolean => {
    return nodes.some((node) => {
      if (
        node.authCode &&
        node.authCode === authCode &&
        (typeof id !== 'number' || node.id !== id)
      ) {
        return true;
      }
      return node.children ? traverse(node.children) : false;
    });
  };
  return traverse(tree);
}

export function deleteNode(tree: MenuManagementNode[], id: number) {
  const nextTree = cloneTree(tree);
  const target = lookupNode(nextTree, id);

  if (!target) {
    throw new Error(`Node ${id} not found`);
  }

  if (target.node.path === '/system/menu') {
    throw new Error('Cannot delete protected system menu');
  }

  if (target.node.type === 'catalog' && target.node.children?.length) {
    throw new Error('Cannot delete catalog with child nodes');
  }

  target.siblings.splice(target.index, 1);
  normalizeSiblingOrders(target.siblings);

  return nextTree;
}

export function createNode(
  tree: MenuManagementNode[],
  input: CreateNodeInput,
) {
  const nextTree = cloneTree(tree);
  const nextId = getMaxNodeId(nextTree) + 1;
  const parent =
    typeof input.pid === 'number' ? lookupNode(nextTree, input.pid) : null;
  const parentType = parent?.node.type ?? 'root';
  const name = getTrimmedValue(input.name);
  const title = getTrimmedValue(input.title);
  const authCode = getTrimmedValue(input.authCode);
  const component = getTrimmedValue(input.component);
  const path = getTrimmedValue(input.path);

  if (!isAllowedChild(input.type, parentType)) {
    throw new Error('Invalid parent type');
  }
  if (!name) {
    throw new Error('name is required');
  }
  if (!title) {
    throw new Error('title is required');
  }
  if (nameExists(nextTree, name)) {
    throw new Error('name already exists');
  }
  if (input.type === 'button') {
    if (!authCode) {
      throw new Error('authCode is required');
    }
    if (authCodeExists(nextTree, authCode)) {
      throw new Error('authCode already exists');
    }
  } else {
    if (!path) {
      throw new Error('path is required');
    }
    if (pathExists(nextTree, path)) {
      throw new Error('path already exists');
    }
    if (input.type === 'menu' && !component) {
      throw new Error('component is required');
    }
  }

  const siblings = parent ? (parent.node.children ?? []) : nextTree;
  const nextNode: MenuManagementNode = {
    authCode: input.type === 'button' ? authCode : undefined,
    component: input.type === 'button' ? undefined : component,
    id: nextId,
    meta: buildNodeMeta({ ...input, title }),
    name,
    order: siblings.length,
    path: input.type === 'button' ? undefined : path,
    pid: input.pid,
    remark: input.remark,
    roles: input.roles ?? [],
    status: input.status,
    type: input.type,
  };

  siblings.push(nextNode);
  if (parent?.node) {
    parent.node.children = siblings;
  }
  normalizeSiblingOrders(siblings);

  return nextTree;
}

export function updateNode(
  tree: MenuManagementNode[],
  id: number,
  patch: UpdateNodeInput,
) {
  const nextTree = cloneTree(tree);
  const target = lookupNode(nextTree, id);

  if (!target) {
    throw new Error(`Node ${id} not found`);
  }
  const nextName = getTrimmedValue(patch.name) ?? target.node.name;
  const nextTitle =
    getTrimmedValue(patch.title) ?? target.node.meta?.title ?? target.node.name;
  const nextAuthCode =
    patch.authCode !== undefined
      ? getTrimmedValue(patch.authCode)
      : target.node.authCode;
  const nextComponent =
    patch.component !== undefined
      ? getTrimmedValue(patch.component)
      : target.node.component;
  const nextPath =
    patch.path !== undefined ? getTrimmedValue(patch.path) : target.node.path;
  const nextType = patch.type ?? target.node.type;
  const nextParentType = target.parent?.type ?? 'root';

  if (!isAllowedChild(nextType, nextParentType)) {
    throw new Error('Invalid parent type');
  }
  if (!nextName) {
    throw new Error('name is required');
  }
  if (!nextTitle) {
    throw new Error('title is required');
  }
  if (nameExists(nextTree, nextName, id)) {
    throw new Error('name already exists');
  }
  if (nextType === 'button') {
    if (!nextAuthCode) {
      throw new Error('authCode is required');
    }
    if (authCodeExists(nextTree, nextAuthCode, id)) {
      throw new Error('authCode already exists');
    }
  } else {
    if (!nextPath) {
      throw new Error('path is required');
    }
    if (pathExists(nextTree, nextPath, id)) {
      throw new Error('path already exists');
    }
    if (nextType === 'menu' && !nextComponent) {
      throw new Error('component is required');
    }
  }

  target.node.authCode = nextType === 'button' ? nextAuthCode : undefined;
  target.node.component = nextType === 'button' ? undefined : nextComponent;
  target.node.meta = buildNodeMeta(
    { ...patch, title: nextTitle },
    target.node.meta ?? { title: nextTitle },
  );
  target.node.name = nextName;
  target.node.path = nextType === 'button' ? undefined : nextPath;
  target.node.remark = patch.remark ?? target.node.remark;
  target.node.roles = patch.roles ?? target.node.roles;
  target.node.status = patch.status ?? target.node.status;
  target.node.type = nextType;

  return nextTree;
}

export function moveNode(tree: MenuManagementNode[], input: MoveNodeInput) {
  const nextTree = cloneTree(tree);
  const dragged = lookupNode(nextTree, input.draggedId);
  const target = lookupNode(nextTree, input.targetId);

  if (!dragged || !target) {
    throw new Error('Dragged or target node not found');
  }
  if (input.draggedId === input.targetId) {
    throw new Error('Cannot move node onto itself');
  }
  if (isDescendantNode(dragged.node, input.targetId)) {
    throw new Error('Cannot move node into its descendant');
  }

  const node = dragged.node;
  dragged.siblings.splice(dragged.index, 1);
  normalizeSiblingOrders(dragged.siblings);

  if (input.placement === 'inside') {
    if (!isAllowedChild(node.type, target.node.type)) {
      throw new Error('Invalid target parent type');
    }
    target.node.children ||= [];
    target.node.children.push(node);
    node.pid = target.node.id;
    normalizeSiblingOrders(target.node.children);
    return nextTree;
  }

  const siblingTargetParent = target.parent;
  const parentType = siblingTargetParent?.type ?? 'root';

  if (!isAllowedChild(node.type, parentType)) {
    throw new Error('Invalid sibling parent type');
  }

  const insertIndex =
    input.placement === 'before' ? target.index : target.index + 1;
  target.siblings.splice(insertIndex, 0, node);
  node.pid = siblingTargetParent?.id;
  normalizeSiblingOrders(target.siblings);

  return nextTree;
}

export function createMenuManagementNode(input: CreateNodeInput) {
  menuManagementTree = createNode(menuManagementTree, input);
  return getMenuManagementTree();
}

export function updateMenuManagementNode(id: number, patch: UpdateNodeInput) {
  menuManagementTree = updateNode(menuManagementTree, id, patch);
  return getMenuManagementTree();
}

export function deleteMenuManagementNode(id: number) {
  menuManagementTree = deleteNode(menuManagementTree, id);
  return getMenuManagementTree();
}

export function sortMenuManagementNode(input: SortNodeInput) {
  menuManagementTree = moveNode(menuManagementTree, input);
  return getMenuManagementTree();
}
