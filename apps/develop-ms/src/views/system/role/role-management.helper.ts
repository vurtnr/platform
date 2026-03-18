import type { MenuManagementApi, RoleManagementApi } from '#/api';

export type RoleManagementMember = RoleManagementApi.RoleMemberRecord;
export type RoleManagementPermissionNode = MenuManagementApi.MenuManagementNode;

export interface RoleManagementDraft {
  code: string;
  id?: string;
  isSystem?: boolean;
  name: string;
  permissionIds: number[];
  remark: string;
  status: 0 | 1;
}

function hashValue(value: string) {
  let hash = 0;

  for (const char of value) {
    hash = Math.imul(31, hash) + char.codePointAt(0)!;
    hash |= 0;
  }

  return Math.abs(hash).toString(36);
}

function normalizeRoleCodeValue(value: string) {
  return value.trim().toLowerCase();
}

export function buildRoleCode(name: string, existingCodes: string[]) {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return '';
  }

  const asciiBase = trimmedName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

  const baseCode = asciiBase || `role-${hashValue(trimmedName).slice(0, 6)}`;
  const normalizedExisting = new Set(existingCodes.map(normalizeRoleCodeValue));

  if (!normalizedExisting.has(baseCode)) {
    return baseCode;
  }

  let suffix = 2;
  let nextCode = `${baseCode}-${suffix}`;

  while (normalizedExisting.has(nextCode)) {
    suffix += 1;
    nextCode = `${baseCode}-${suffix}`;
  }

  return nextCode;
}

export function createRoleDraft(
  role?: null | RoleManagementApi.RoleRecord,
  permissionIds: number[] = [],
): null | RoleManagementDraft {
  if (!role) {
    return null;
  }

  return {
    code: role.code,
    id: role.id,
    isSystem: role.isSystem,
    name: role.name,
    permissionIds: [...permissionIds],
    remark: role.remark,
    status: role.status,
  };
}

export function summarizePermissionSelection(
  tree: RoleManagementPermissionNode[],
  checkedNodeIds: number[],
) {
  const checkedIdSet = new Set(checkedNodeIds);
  const summary = {
    buttonCount: 0,
    catalogCount: 0,
    menuCount: 0,
  };

  const visit = (nodes: RoleManagementPermissionNode[]) => {
    for (const node of nodes) {
      if (checkedIdSet.has(node.id)) {
        if (node.type === 'button') {
          summary.buttonCount += 1;
        } else if (node.type === 'catalog') {
          summary.catalogCount += 1;
        } else if (node.type === 'menu') {
          summary.menuCount += 1;
        }
      }
      if (node.children?.length) {
        visit(node.children);
      }
    }
  };

  visit(tree);

  return summary;
}

export function filterCandidateMembers(
  currentMembers: RoleManagementMember[],
  candidates: RoleManagementMember[],
) {
  const currentMemberKeys = new Set(
    currentMembers.map((member) => `${member.id}:${member.username}`),
  );

  return candidates.filter(
    (candidate) =>
      !currentMemberKeys.has(`${candidate.id}:${candidate.username}`),
  );
}

export function toRolePayload(draft: RoleManagementDraft) {
  return {
    code: draft.code.trim(),
    name: draft.name.trim(),
    remark: draft.remark.trim(),
    status: (draft.status === 0 ? 0 : 1) as 0 | 1,
  };
}

export function toMemberBindPayload(userIds: string[]) {
  return {
    userIds: [...new Set(userIds.map((item) => item.trim()).filter(Boolean))],
  };
}
