import type { MenuManagementApi } from '#/api';

export type MenuManagementNode = MenuManagementApi.MenuManagementNode;
export type MenuManagementNodePayload =
  MenuManagementApi.MenuManagementNodePayload;
export type MenuManagementNodeType =
  MenuManagementApi.MenuManagementNodeType;
export type MenuManagementSortPayload =
  MenuManagementApi.MenuManagementSortPayload;

export interface MenuTreeDropEvent {
  dragNode: {
    key?: number | string;
  };
  dropPosition: number;
  dropToGap?: boolean;
  node: {
    key?: number | string;
    pos?: string;
  };
}

export interface MenuManagementDraft extends MenuManagementNodePayload {
  authCode: string;
  component: string;
  hideInMenu: boolean;
  icon: string;
  iframeSrc: string;
  keepAlive: boolean;
  link: string;
  remark: string;
}

const DEFAULT_ROLES = ['admin', 'super', 'user'];
const MENU_VARIANT_TYPES = new Set<MenuManagementNodeType>([
  'embedded',
  'link',
  'menu',
]);
const WORKSPACE_NODE_TYPES = new Set<MenuManagementNodeType>([
  'catalog',
  'embedded',
  'link',
  'menu',
]);

function normalizeKeyword(value: string) {
  return value.trim().toLowerCase();
}

function getLookupResult(
  tree: MenuManagementNode[],
  id: number,
  parent: MenuManagementNode | null = null,
  siblings: MenuManagementNode[] = tree,
):
  | {
      index: number;
      node: MenuManagementNode;
      parent: MenuManagementNode | null;
      siblings: MenuManagementNode[];
    }
  | null {
  for (const [index, node] of siblings.entries()) {
    if (node.id === id) {
      return { index, node, parent, siblings };
    }
    if (node.children?.length) {
      const found = getLookupResult(node.children, id, node, node.children);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function matchesKeyword(node: MenuManagementNode, keyword: string) {
  const normalizedKeyword = normalizeKeyword(keyword);
  if (!normalizedKeyword) {
    return true;
  }

  return [
    node.authCode,
    node.name,
    node.path,
    node.meta?.title,
    node.remark,
  ].some((value) => value?.toLowerCase().includes(normalizedKeyword));
}

function stripButtons(nodes: MenuManagementNode[]): MenuManagementNode[] {
  return nodes.flatMap((node) => {
    if (!WORKSPACE_NODE_TYPES.has(node.type)) {
      return [];
    }
    return [
      {
        ...node,
        children: node.children?.length ? stripButtons(node.children) : undefined,
      },
    ];
  });
}

function isAllowedChild(
  nodeType: MenuManagementNodeType,
  parentType: MenuManagementNodeType | 'root',
) {
  if (nodeType === 'catalog') {
    return parentType === 'catalog' || parentType === 'root';
  }
  if (nodeType === 'button') {
    return parentType === 'menu';
  }
  return parentType === 'catalog' || parentType === 'root';
}

function isDescendant(node: MenuManagementNode, targetId: number): boolean {
  if (!node.children?.length) {
    return false;
  }
  return node.children.some((child) => {
    return child.id === targetId || isDescendant(child, targetId);
  });
}

export function getNodeTitle(node?: MenuManagementNode | null) {
  return node?.meta?.title ?? node?.name ?? '';
}

export function getNodeIcon(node?: MenuManagementNode | null) {
  if (node?.meta?.icon) {
    return node.meta.icon;
  }
  switch (node?.type) {
    case 'button': {
      return 'carbon:security';
    }
    case 'catalog': {
      return 'carbon:folder';
    }
    default: {
      return 'carbon:menu';
    }
  }
}

export function isCatalogNode(node?: MenuManagementNode | null) {
  return node?.type === 'catalog';
}

export function isMenuVariantNode(node?: MenuManagementNode | null) {
  return !!node && MENU_VARIANT_TYPES.has(node.type);
}

export function canMaintainButtons(node?: MenuManagementNode | null) {
  return node?.type === 'menu';
}

export function findMenuManagementNode(
  tree: MenuManagementNode[],
  id?: number,
): MenuManagementNode | null {
  if (typeof id !== 'number') {
    return null;
  }
  return getLookupResult(tree, id)?.node ?? null;
}

export function findMenuManagementParentId(
  tree: MenuManagementNode[],
  id?: number,
) {
  if (typeof id !== 'number') {
    return undefined;
  }
  return getLookupResult(tree, id)?.parent?.id;
}

export function resolveParentNodeTitle(
  tree: MenuManagementNode[],
  pid?: number,
) {
  if (typeof pid !== 'number') {
    return undefined;
  }

  return getNodeTitle(findMenuManagementNode(tree, pid));
}

export function getWorkspaceNodeIds(tree: MenuManagementNode[]) {
  const ids: number[] = [];

  const visit = (nodes: MenuManagementNode[]) => {
    for (const node of nodes) {
      if (!WORKSPACE_NODE_TYPES.has(node.type)) {
        continue;
      }
      ids.push(node.id);
      if (node.children?.length) {
        visit(node.children);
      }
    }
  };

  visit(tree);
  return ids;
}

export function getRoleOptions(tree: MenuManagementNode[]) {
  const roles = new Set(DEFAULT_ROLES);

  const visit = (nodes: MenuManagementNode[]) => {
    for (const node of nodes) {
      (node.roles ?? []).forEach((role) => roles.add(role));
      if (node.children?.length) {
        visit(node.children);
      }
    }
  };

  visit(tree);

  return [...roles].sort().map((role) => ({
    label: role,
    value: role,
  }));
}

export function getButtonNodes(node?: MenuManagementNode | null) {
  return [...(node?.children ?? [])]
    .filter((child) => child.type === 'button')
    .sort((left, right) => (left.order ?? 0) - (right.order ?? 0));
}

export function filterWorkspaceTree(
  tree: MenuManagementNode[],
  keyword: string,
) {
  const normalizedKeyword = normalizeKeyword(keyword);

  if (!normalizedKeyword) {
    return stripButtons(tree);
  }

  const filterNode = (node: MenuManagementNode): MenuManagementNode | null => {
    if (!WORKSPACE_NODE_TYPES.has(node.type)) {
      return null;
    }

    const childMatches =
      node.children
        ?.map((child) => filterNode(child))
        .filter(Boolean)
        .map((child) => child as MenuManagementNode) ?? [];
    const buttonMatches =
      node.children?.some(
        (child) => child.type === 'button' && matchesKeyword(child, keyword),
      ) ?? false;
    const selfMatches = matchesKeyword(node, keyword);

    if (!selfMatches && !buttonMatches && childMatches.length === 0) {
      return null;
    }

    return {
      ...node,
      children: selfMatches
        ? stripButtons(node.children ?? [])
        : childMatches.length
          ? childMatches
          : undefined,
    };
  };

  return tree
    .map((node) => filterNode(node))
    .filter(Boolean)
    .map((node) => node as MenuManagementNode);
}

export function resolveSelectedNodeId(
  tree: MenuManagementNode[],
  preferredId?: number,
) {
  if (typeof preferredId === 'number' && findMenuManagementNode(tree, preferredId)) {
    return preferredId;
  }
  return getWorkspaceNodeIds(tree)[0];
}

export function createMenuManagementDraft(
  type: 'catalog' | 'menu',
  selectedNode?: MenuManagementNode | null,
): MenuManagementDraft {
  const pid =
    type === 'catalog'
      ? selectedNode?.type === 'catalog'
        ? selectedNode.id
        : selectedNode?.pid
      : selectedNode?.type === 'catalog'
        ? selectedNode.id
        : selectedNode?.pid;

  return {
    affixTab: false,
    authCode: '',
    component: '',
    hideInMenu: false,
    icon: '',
    iframeSrc: '',
    keepAlive: false,
    link: '',
    name: '',
    path: '',
    pid,
    remark: '',
    roles: [...(selectedNode?.roles ?? [])],
    status: 1,
    title: '',
    type,
  };
}

export function toMenuManagementDraft(
  node?: MenuManagementNode | null,
): MenuManagementDraft {
  return {
    affixTab: node?.meta?.affixTab ?? false,
    authCode: node?.authCode ?? '',
    component: node?.component ?? '',
    hideInMenu: node?.meta?.hideInMenu ?? false,
    icon: node?.meta?.icon ?? '',
    iframeSrc: node?.meta?.iframeSrc ?? '',
    keepAlive: node?.meta?.keepAlive ?? false,
    link: node?.meta?.link ?? '',
    name: node?.name ?? '',
    path: node?.path ?? '',
    pid: node?.pid,
    remark: node?.remark ?? '',
    roles: [...(node?.roles ?? [])],
    status: node?.status ?? 1,
    title: getNodeTitle(node),
    type: node?.type ?? 'menu',
  };
}

export function toMenuManagementPayload(
  draft: MenuManagementDraft,
): MenuManagementNodePayload {
  return {
    affixTab: draft.affixTab,
    authCode: draft.authCode.trim() || undefined,
    component: draft.component.trim() || undefined,
    hideInMenu: draft.hideInMenu,
    icon: draft.icon.trim() || undefined,
    iframeSrc: draft.iframeSrc.trim() || undefined,
    keepAlive: draft.keepAlive,
    link: draft.link.trim() || undefined,
    name: draft.name.trim(),
    path: (draft.path ?? '').trim() || undefined,
    pid: draft.pid,
    remark: draft.remark.trim(),
    roles: [...(draft.roles ?? [])],
    status: draft.status,
    title: draft.title.trim(),
    type: draft.type,
  };
}

export function findNewNodeId(
  previousTree: MenuManagementNode[],
  nextTree: MenuManagementNode[],
) {
  const previousIds = new Set(getWorkspaceNodeIds(previousTree));
  return getWorkspaceNodeIds(nextTree).find((id) => !previousIds.has(id));
}

export function findFirstAccessiblePath(
  tree: Array<{ children?: any[]; path?: string }>,
): string | undefined {
  for (const node of tree) {
    const childPath: string | undefined = node.children?.length
      ? findFirstAccessiblePath(node.children)
      : undefined;
    if (childPath) {
      return childPath;
    }
    if (node.path) {
      return node.path;
    }
  }
  return undefined;
}

export function resolveTreeDropPayload(
  info: MenuTreeDropEvent,
): MenuManagementSortPayload | null {
  const draggedId = Number(info.dragNode.key);
  const targetId = Number(info.node.key);

  if (!Number.isFinite(draggedId) || !Number.isFinite(targetId)) {
    return null;
  }

  const currentIndex = Number(String(info.node.pos ?? '').split('-').at(-1) ?? 0);
  const relativePosition = info.dropPosition - currentIndex;

  return {
    draggedId,
    placement: info.dropToGap
      ? relativePosition < 0
        ? 'before'
        : 'after'
      : 'inside',
    targetId,
  };
}

export function canDropWorkspaceNode(
  tree: MenuManagementNode[],
  payload: MenuManagementSortPayload,
) {
  const dragged = getLookupResult(tree, payload.draggedId);
  const target = getLookupResult(tree, payload.targetId);

  if (!dragged || !target) {
    return false;
  }
  if (dragged.node.id === target.node.id) {
    return false;
  }
  if (isDescendant(dragged.node, target.node.id)) {
    return false;
  }

  const parentType =
    payload.placement === 'inside'
      ? target.node.type
      : target.parent?.type ?? 'root';

  return isAllowedChild(dragged.node.type, parentType);
}
