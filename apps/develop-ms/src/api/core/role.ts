import type { MenuManagementApi } from './menu';

import { requestClient } from '#/api/request';

export namespace RoleManagementApi {
  export interface RoleRecord {
    buttonCount: number;
    catalogCount: number;
    code: string;
    createdAt: string;
    id: string;
    isSystem: boolean;
    memberCount: number;
    menuCount: number;
    name: string;
    remark: string;
    status: 0 | 1;
    updatedAt: string;
  }

  export interface RoleListResult {
    items: RoleRecord[];
    total: number;
  }

  export interface RolePayload {
    code: string;
    name: string;
    remark?: string;
    status: 0 | 1;
  }

  export interface RoleMemberRecord {
    homePath?: string;
    id: number;
    realName: string;
    roles: string[];
    username: string;
  }
}

export async function getRoleManagementListApi(params?: Record<string, any>) {
  return requestClient.get<RoleManagementApi.RoleListResult>('/system/role/list', {
    params,
  });
}

export async function createRoleApi(data: RoleManagementApi.RolePayload) {
  return requestClient.post<RoleManagementApi.RoleRecord>('/system/role', data);
}

export async function updateRoleApi(
  id: string,
  data: Partial<RoleManagementApi.RolePayload>,
) {
  return requestClient.put<RoleManagementApi.RoleRecord>(`/system/role/${id}`, data);
}

export async function deleteRoleApi(id: string) {
  return requestClient.delete<RoleManagementApi.RoleRecord[]>(`/system/role/${id}`);
}

export async function checkRoleCodeExistsApi(code: string, id?: string) {
  return requestClient.get<boolean>('/system/role/code-exists', {
    params: { code, id },
  });
}

export async function getRolePermissionTreeApi() {
  return requestClient.get<MenuManagementApi.MenuManagementNode[]>(
    '/system/role/permission-tree',
  );
}

export async function getRolePermissionsApi(id: string) {
  return requestClient.get<number[]>(`/system/role/${id}/permissions`);
}

export async function updateRolePermissionsApi(id: string, nodeIds: number[]) {
  return requestClient.put<number[]>(`/system/role/${id}/permissions`, {
    nodeIds,
  });
}

export async function getRoleMembersApi(id: string) {
  return requestClient.get<RoleManagementApi.RoleMemberRecord[]>(
    `/system/role/${id}/members`,
  );
}

export async function addRoleMembersApi(id: string, userIds: string[]) {
  return requestClient.post<RoleManagementApi.RoleMemberRecord[]>(
    `/system/role/${id}/members`,
    {
      userIds,
    },
  );
}

export async function removeRoleMemberApi(id: string, userId: string) {
  return requestClient.delete<RoleManagementApi.RoleMemberRecord[]>(
    `/system/role/${id}/members/${userId}`,
  );
}

export async function getRoleMemberCandidatesApi(roleId: string, keyword?: string) {
  return requestClient.get<RoleManagementApi.RoleMemberRecord[]>(
    '/system/role/member-candidates',
    {
      params: {
        keyword,
        roleId,
      },
    },
  );
}
