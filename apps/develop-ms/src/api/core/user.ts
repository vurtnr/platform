import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace UserManagementApi {
  export interface UserRecord {
    createdAt: string;
    deptName: string;
    employeeCode: string;
    hrUserId: string;
    id: string;
    isSystem: boolean;
    realName: string;
    roleCode: string;
    roleName: string;
    source: 'hr' | 'manual' | 'seed';
    status: 0 | 1;
    updatedAt: string;
    username: string;
  }

  export interface UserListResult {
    items: UserRecord[];
    total: number;
  }

  export interface UserPayload {
    deptName: string;
    employeeCode: string;
    realName: string;
    roleCode: string;
    status?: 0 | 1;
    username: string;
  }
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return requestClient.get<UserInfo>('/user/info');
}

export async function getUserManagementListApi(params?: Record<string, any>) {
  return requestClient.get<UserManagementApi.UserListResult>('/system/user/list', {
    params,
  });
}

export async function createManagedUserApi(data: UserManagementApi.UserPayload) {
  return requestClient.post<UserManagementApi.UserRecord>('/system/user', data);
}

export async function updateManagedUserApi(
  id: string,
  data: Partial<UserManagementApi.UserPayload>,
) {
  return requestClient.put<UserManagementApi.UserRecord>(`/system/user/${id}`, data);
}

export async function deleteManagedUserApi(id: string) {
  return requestClient.delete<UserManagementApi.UserRecord[]>(`/system/user/${id}`);
}
