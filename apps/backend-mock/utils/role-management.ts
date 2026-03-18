import type {
  MenuManagementNode,
  MenuManagementRuntimeRoute,
} from './menu-management';
import type { UserInfo } from './mock-data';

import { getMenuManagementTree } from './menu-management';
import { MOCK_USERS } from './mock-data';

export interface CreateRoleInput {
  code: string;
  name: string;
  remark?: string;
  status: 0 | 1;
}

export interface UpdateRoleInput extends Partial<CreateRoleInput> {}

export interface RoleMemberRecord {
  homePath?: string;
  id: number;
  realName: string;
  roles: string[];
  username: string;
}

export interface RoleRecord {
  code: string;
  createdAt: string;
  id: string;
  isSystem: boolean;
  name: string;
  remark: string;
  status: 0 | 1;
  updatedAt: string;
}

export interface RoleListItem extends RoleRecord {
  buttonCount: number;
  catalogCount: number;
  memberCount: number;
  menuCount: number;
}

interface RoleSeed extends RoleRecord {
  initialMembers: string[];
}

const DEFAULT_TIMESTAMP = '2026-03-13 11:30:00';

const ROLE_SEEDS: RoleSeed[] = [
  {
    code: 'super',
    createdAt: DEFAULT_TIMESTAMP,
    id: 'role-super',
    initialMembers: ['vben'],
    isSystem: true,
    name: 'Super Administrator',
    remark: 'Protected super administrator role',
    status: 1,
    updatedAt: DEFAULT_TIMESTAMP,
  },
  {
    code: 'admin',
    createdAt: DEFAULT_TIMESTAMP,
    id: 'role-admin',
    initialMembers: ['admin'],
    isSystem: true,
    name: 'Administrator',
    remark: 'Protected administrator role',
    status: 1,
    updatedAt: DEFAULT_TIMESTAMP,
  },
  {
    code: 'user',
    createdAt: DEFAULT_TIMESTAMP,
    id: 'role-user',
    initialMembers: ['jack'],
    isSystem: true,
    name: 'User',
    remark: 'Protected default user role',
    status: 1,
    updatedAt: DEFAULT_TIMESTAMP,
  },
];

let roleRecords = createSeedRoleRecords();
let rolePermissionBindings = createSeedPermissionBindings();
let roleMemberBindings = createSeedMemberBindings();

function createSeedRoleRecords() {
  return ROLE_SEEDS.map(({ initialMembers: _initialMembers, ...role }) => ({ ...role }));
}

function createSeedPermissionBindings() {
  const permissionTree = getMenuManagementTree();

  return new Map(
    ROLE_SEEDS.map((role) => [
      role.id,
      collectSeedPermissionNodeIds(permissionTree, role.code),
    ]),
  );
}

function createSeedMemberBindings() {
  return new Map(
    ROLE_SEEDS.map((role) => [role.id, [...role.initialMembers]]),
  );
}

function collectSeedPermissionNodeIds(
  nodes: MenuManagementNode[],
  roleCode: string,
): number[] {
  const ids = new Set<number>();

  const visit = (items: MenuManagementNode[]) => {
    for (const item of items) {
      if (item.status !== 1) {
        continue;
      }
      if (item.roles?.includes(roleCode)) {
        ids.add(item.id);
      }
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(nodes);
  return [...ids].sort((left, right) => left - right);
}

function cloneRole(role: RoleRecord): RoleRecord {
  return { ...role };
}

function buildNodeTypeLookup(nodes: MenuManagementNode[]) {
  const lookup = new Map<number, MenuManagementNode['type']>();

  const visit = (items: MenuManagementNode[]) => {
    for (const item of items) {
      lookup.set(item.id, item.type);
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(nodes);

  return lookup;
}

function normalizeRoleCode(code: string) {
  return code.trim().toLowerCase();
}

function findRoleByCode(roleCode: string) {
  const normalizedRoleCode = normalizeRoleCode(roleCode);

  return roleRecords.find((item) => item.code === normalizedRoleCode);
}

function ensureRoleById(roleId: string) {
  const role = roleRecords.find((item) => item.id === roleId);

  if (!role) {
    throw new Error(`Role ${roleId} not found`);
  }

  return role;
}

function ensureUsernamesExist(usernames: string[]) {
  for (const username of usernames) {
    const user = MOCK_USERS.find((item) => item.username === username);
    if (!user) {
      throw new Error(`User ${username} not found`);
    }
  }
}

function getRoleNodeIds(roleId: string) {
  return rolePermissionBindings.get(roleId) ?? [];
}

function getCombinedNodeIdsForRoleCodes(roleCodes: string[]) {
  const nodeIds = new Set<number>();

  for (const roleCode of roleCodes) {
    const role = roleRecords.find((item) => item.code === roleCode);
    if (!role || role.status !== 1) {
      continue;
    }
    for (const nodeId of getRoleNodeIds(role.id)) {
      nodeIds.add(nodeId);
    }
  }

  return nodeIds;
}

function filterTreeByNodeIds(
  nodes: MenuManagementNode[],
  selectedNodeIds: Set<number>,
): MenuManagementNode[] {
  const result: MenuManagementNode[] = [];

  for (const node of nodes) {
    if (node.status !== 1) {
      continue;
    }

    const filteredChildren = node.children
      ? filterTreeByNodeIds(node.children, selectedNodeIds)
      : undefined;
    const isSelected = selectedNodeIds.has(node.id);
    const shouldInclude =
      node.type === 'button' ? isSelected : isSelected || !!filteredChildren?.length;

    if (!shouldInclude) {
      continue;
    }

    result.push({
      ...node,
      children: filteredChildren?.length ? filteredChildren : undefined,
    });
  }

  return result;
}

function mapRuntimeRoutes(nodes: MenuManagementNode[]): MenuManagementRuntimeRoute[] {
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
    const mappedChildren = node.children ? mapRuntimeRoutes(node.children) : undefined;

    return [
      {
        ...rest,
        children: mappedChildren?.length ? mappedChildren : undefined,
        meta,
      },
    ];
  });
}

function collectAccessCodesFromNodeIds(
  nodes: MenuManagementNode[],
  selectedNodeIds: Set<number>,
) {
  const codes = new Set<string>();

  const visit = (items: MenuManagementNode[]) => {
    for (const item of items) {
      if (item.status !== 1) {
        continue;
      }
      if (item.type === 'button' && item.authCode && selectedNodeIds.has(item.id)) {
        codes.add(item.authCode);
      }
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(nodes);
  return [...codes];
}

function sanitizeMemberUser(user: UserInfo): RoleMemberRecord {
  return {
    homePath: user.homePath,
    id: user.id,
    realName: user.realName,
    roles: getRoleCodesForUsername(user.username),
    username: user.username,
  };
}

function nextRoleId() {
  return `role-${Date.now()}-${roleRecords.length + 1}`;
}

function summarizeRolePermissions(roleId: string) {
  const nodeTypeLookup = buildNodeTypeLookup(getPermissionTree());
  const summary = {
    buttonCount: 0,
    catalogCount: 0,
    menuCount: 0,
  };

  for (const nodeId of getRoleNodeIds(roleId)) {
    const nodeType = nodeTypeLookup.get(nodeId);
    if (!nodeType) {
      continue;
    }
    if (nodeType === 'button') {
      summary.buttonCount += 1;
      continue;
    }
    if (nodeType === 'catalog') {
      summary.catalogCount += 1;
      continue;
    }
    if (nodeType === 'menu') {
      summary.menuCount += 1;
    }
  }

  return summary;
}

function toRoleListItem(role: RoleRecord): RoleListItem {
  const permissionSummary = summarizeRolePermissions(role.id);

  return {
    ...cloneRole(role),
    ...permissionSummary,
    memberCount: (roleMemberBindings.get(role.id) ?? []).length,
  };
}

export function resetRoleManagementState() {
  roleRecords = createSeedRoleRecords();
  rolePermissionBindings = createSeedPermissionBindings();
  roleMemberBindings = createSeedMemberBindings();
}

export function getRoleList() {
  return roleRecords.map(toRoleListItem);
}

export function createRole(input: CreateRoleInput) {
  const code = normalizeRoleCode(input.code);

  if (!code) {
    throw new Error('Role code is required');
  }

  if (roleRecords.some((item) => item.code === code)) {
    throw new Error(`Role code ${code} already exists`);
  }

  const now = DEFAULT_TIMESTAMP;
  const nextRole: RoleRecord = {
    code,
    createdAt: now,
    id: nextRoleId(),
    isSystem: false,
    name: input.name.trim(),
    remark: input.remark?.trim() ?? '',
    status: input.status,
    updatedAt: now,
  };

  roleRecords = [...roleRecords, nextRole];
  rolePermissionBindings.set(nextRole.id, []);
  roleMemberBindings.set(nextRole.id, []);

  return cloneRole(nextRole);
}

export function updateRole(roleId: string, input: UpdateRoleInput) {
  const role = ensureRoleById(roleId);
  const nextCode =
    typeof input.code === 'string' ? normalizeRoleCode(input.code) : role.code;

  if (role.isSystem && nextCode !== role.code) {
    throw new Error('System role code is protected');
  }
  if (roleRecords.some((item) => item.id !== roleId && item.code === nextCode)) {
    throw new Error(`Role code ${nextCode} already exists`);
  }

  const nextRole: RoleRecord = {
    ...role,
    code: nextCode,
    name: input.name?.trim() ?? role.name,
    remark: input.remark?.trim() ?? role.remark,
    status: input.status ?? role.status,
    updatedAt: DEFAULT_TIMESTAMP,
  };

  roleRecords = roleRecords.map((item) => (item.id === roleId ? nextRole : item));

  return cloneRole(nextRole);
}

export function deleteRole(roleId: string) {
  const role = ensureRoleById(roleId);

  if (role.isSystem) {
    throw new Error('Cannot delete protected system role');
  }

  roleRecords = roleRecords.filter((item) => item.id !== roleId);
  rolePermissionBindings.delete(roleId);
  roleMemberBindings.delete(roleId);

  return getRoleList();
}

export function getPermissionTree() {
  return getMenuManagementTree();
}

export function getRole(roleId: string) {
  return cloneRole(ensureRoleById(roleId));
}

export function getPermissionNodeIdsForRole(roleId: string) {
  ensureRoleById(roleId);
  return [...getRoleNodeIds(roleId)];
}

export function updateRolePermissions(roleId: string, nodeIds: number[]) {
  ensureRoleById(roleId);

  const validNodeIds = new Set<number>();
  const permissionTree = getPermissionTree();

  const visit = (items: MenuManagementNode[]) => {
    for (const item of items) {
      validNodeIds.add(item.id);
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(permissionTree);

  const nextNodeIds = [...new Set(nodeIds)].filter((item) => validNodeIds.has(item));
  rolePermissionBindings.set(roleId, nextNodeIds.sort((left, right) => left - right));

  return getPermissionNodeIdsForRole(roleId);
}

export function getMembersForRole(roleId: string) {
  ensureRoleById(roleId);
  const usernames = roleMemberBindings.get(roleId) ?? [];

  return usernames
    .map((username) => MOCK_USERS.find((item) => item.username === username))
    .filter((item): item is UserInfo => Boolean(item))
    .map(sanitizeMemberUser);
}

export function addRoleMembers(roleId: string, usernames: string[]) {
  ensureRoleById(roleId);

  const currentMembers = new Set(roleMemberBindings.get(roleId) ?? []);
  const nextUsernames = usernames.map((item) => item.trim()).filter(Boolean);

  ensureUsernamesExist(nextUsernames);

  for (const username of nextUsernames) {
    if (currentMembers.has(username)) {
      throw new Error(`Duplicate role member: ${username}`);
    }
    currentMembers.add(username);
  }

  roleMemberBindings.set(roleId, [...currentMembers]);

  return getMembersForRole(roleId);
}

export function removeRoleMember(roleId: string, username: string) {
  ensureRoleById(roleId);

  const nextMembers = (roleMemberBindings.get(roleId) ?? []).filter(
    (item) => item !== username,
  );

  roleMemberBindings.set(roleId, nextMembers);

  return getMembersForRole(roleId);
}

export function clearRoleBindingsForUsername(username: string) {
  roleMemberBindings = new Map(
    [...roleMemberBindings.entries()].map(([roleId, usernames]) => [
      roleId,
      usernames.filter((item) => item !== username),
    ]),
  );
}

export function replaceRoleBindingUsername(
  currentUsername: string,
  nextUsername: string,
) {
  if (currentUsername === nextUsername) {
    return;
  }

  roleMemberBindings = new Map(
    [...roleMemberBindings.entries()].map(([roleId, usernames]) => [
      roleId,
      usernames.map((item) => (item === currentUsername ? nextUsername : item)),
    ]),
  );
}

export function setExclusiveRoleForUsername(username: string, roleCode: string) {
  const role = findRoleByCode(roleCode);

  if (!role) {
    throw new Error(`Role ${roleCode} not found`);
  }

  if (role.status !== 1) {
    throw new Error(`Role ${roleCode} is disabled`);
  }

  clearRoleBindingsForUsername(username);
  roleMemberBindings.set(role.id, [
    ...new Set([...(roleMemberBindings.get(role.id) ?? []), username]),
  ]);

  return getRoleCodesForUsername(username);
}

export function getRoleCodesForUsername(username: string) {
  return roleRecords
    .filter((role) => (roleMemberBindings.get(role.id) ?? []).includes(username))
    .map((role) => role.code);
}

export function roleCodeExists(code: string, roleId?: string) {
  const normalizedCode = normalizeRoleCode(code);

  return roleRecords.some((role) => {
    if (!normalizedCode || role.code !== normalizedCode) {
      return false;
    }

    return typeof roleId === 'string' ? role.id !== roleId : true;
  });
}

export function getMenuRoutesForUsername(username: string) {
  const permissionTree = getPermissionTree();
  const selectedNodeIds = getCombinedNodeIdsForRoleCodes(getRoleCodesForUsername(username));

  return mapRuntimeRoutes(filterTreeByNodeIds(permissionTree, selectedNodeIds));
}

export function getAccessCodesForUsername(username: string) {
  const permissionTree = getPermissionTree();
  const selectedNodeIds = getCombinedNodeIdsForRoleCodes(getRoleCodesForUsername(username));

  return collectAccessCodesFromNodeIds(permissionTree, selectedNodeIds);
}

export function getMemberCandidates(roleId: string, keyword?: string) {
  ensureRoleById(roleId);

  const currentMembers = new Set(
    getMembersForRole(roleId).map((member) => member.username),
  );
  const normalizedKeyword = keyword?.trim().toLowerCase() ?? '';

  return MOCK_USERS.filter((user) => !currentMembers.has(user.username))
    .filter((user) => {
      if (!normalizedKeyword) {
        return true;
      }

      return (
        user.username.toLowerCase().includes(normalizedKeyword) ||
        user.realName.toLowerCase().includes(normalizedKeyword)
      );
    })
    .map(sanitizeMemberUser);
}

export function resolveUserInfoByUsername(
  username: string,
): null | Omit<UserInfo, 'password'> {
  const user = MOCK_USERS.find((item) => item.username === username);

  if (!user) {
    return null;
  }

  const { password: _password, ...userinfo } = user;

  return {
    ...userinfo,
    roles: getRoleCodesForUsername(username),
  };
}
