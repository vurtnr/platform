import type { RouteRecordStringComponent } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace MenuManagementApi {
  export const NodeTypes = [
    'button',
    'catalog',
    'embedded',
    'link',
    'menu',
  ] as const;

  export type MenuManagementNodeType = (typeof NodeTypes)[number];

  export interface MenuManagementNodeMeta {
    affixTab?: boolean;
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
    type: MenuManagementNodeType;
  }

  export interface MenuManagementNodePayload {
    affixTab?: boolean;
    authCode?: string;
    component?: string;
    hideInMenu?: boolean;
    icon?: string;
    iframeSrc?: string;
    keepAlive?: boolean;
    link?: string;
    name: string;
    path?: string;
    pid?: number;
    remark?: string;
    roles?: string[];
    status: 0 | 1;
    title: string;
    type: MenuManagementNodeType;
  }

  export interface MenuManagementSortPayload {
    draggedId: number;
    placement: 'after' | 'before' | 'inside';
    targetId: number;
  }
}

/**
 * 获取用户所有菜单
 */
export async function getAllMenusApi() {
  return requestClient.get<RouteRecordStringComponent[]>('/menu/all');
}

export async function getMenuManagementListApi() {
  return requestClient.get<MenuManagementApi.MenuManagementNode[]>(
    '/system/menu/list',
  );
}

export async function checkMenuNameExistsApi(name: string, id?: number) {
  return requestClient.get<boolean>('/system/menu/name-exists', {
    params: { id, name },
  });
}

export async function checkMenuPathExistsApi(path: string, id?: number) {
  return requestClient.get<boolean>('/system/menu/path-exists', {
    params: { id, path },
  });
}

export async function checkMenuAuthCodeExistsApi(
  authCode: string,
  id?: number,
) {
  return requestClient.get<boolean>('/system/menu/auth-code-exists', {
    params: { authCode, id },
  });
}

export async function createMenuManagementNodeApi(
  data: MenuManagementApi.MenuManagementNodePayload,
) {
  return requestClient.post<MenuManagementApi.MenuManagementNode[]>(
    '/system/menu',
    data,
  );
}

export async function updateMenuManagementNodeApi(
  id: number,
  data: Partial<MenuManagementApi.MenuManagementNodePayload>,
) {
  return requestClient.put<MenuManagementApi.MenuManagementNode[]>(
    `/system/menu/${id}`,
    data,
  );
}

export async function deleteMenuManagementNodeApi(id: number) {
  return requestClient.delete<MenuManagementApi.MenuManagementNode[]>(
    `/system/menu/${id}`,
  );
}

export async function sortMenuManagementNodeApi(
  data: MenuManagementApi.MenuManagementSortPayload,
) {
  return requestClient.post<MenuManagementApi.MenuManagementNode[]>(
    '/system/menu/sort',
    data,
  );
}
