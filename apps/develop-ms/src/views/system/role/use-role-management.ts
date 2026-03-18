import { computed, ref } from 'vue';

import { useUserStore } from '@vben/stores';

import { message } from 'antdv-next';

import type { MenuManagementApi, RoleManagementApi } from '#/api';
import {
  checkRoleCodeExistsApi,
  createRoleApi,
  deleteRoleApi,
  getRoleManagementListApi,
  getRolePermissionTreeApi,
  getRolePermissionsApi,
  updateRoleApi,
  updateRolePermissionsApi,
} from '#/api';
import { refreshAccessState } from '#/router/refresh-access';
import { useAuthStore } from '#/store';

import type { RoleManagementDraft } from './role-management.helper';

import {
  buildRoleCode,
  createRoleDraft,
  summarizePermissionSelection,
  toRolePayload,
} from './role-management.helper';

function createEmptyDraft(): RoleManagementDraft {
  return {
    code: '',
    id: undefined,
    isSystem: false,
    name: '',
    permissionIds: [],
    remark: '',
    status: 1,
  };
}

function collectPermissionNodeIds(nodes: MenuManagementApi.MenuManagementNode[]) {
  const ids: number[] = [];

  const visit = (items: MenuManagementApi.MenuManagementNode[]) => {
    for (const item of items) {
      ids.push(item.id);
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(nodes);

  return ids;
}

export function useRoleManagement() {
  const authStore = useAuthStore();
  const userStore = useUserStore();

  const loading = ref(false);
  const actionLoading = ref(false);
  const drawerLoading = ref(false);
  const saving = ref(false);

  const roles = ref<RoleManagementApi.RoleRecord[]>([]);
  const roleKeyword = ref('');
  const selectedRowKeys = ref<string[]>([]);

  const drawerOpen = ref(false);
  const drawerMode = ref<'create' | 'edit'>('create');
  const roleDraft = ref<RoleManagementDraft>(createEmptyDraft());

  const permissionTree = ref<MenuManagementApi.MenuManagementNode[]>([]);
  const permissionKeyword = ref('');
  const permissionExpandedKeys = ref<number[]>([]);
  const permissionOnlyChecked = ref(false);

  const filteredRoles = computed(() => {
    const normalizedKeyword = roleKeyword.value.trim().toLowerCase();

    if (!normalizedKeyword) {
      return roles.value;
    }

    return roles.value.filter((role) => {
      return (
        role.name.toLowerCase().includes(normalizedKeyword) ||
        role.code.toLowerCase().includes(normalizedKeyword) ||
        role.remark.toLowerCase().includes(normalizedKeyword)
      );
    });
  });

  const selectedRoles = computed(() =>
    roles.value.filter((role) => selectedRowKeys.value.includes(role.id)),
  );

  const enabledRoleCount = computed(
    () => roles.value.filter((role) => role.status === 1).length,
  );

  const frozenRoleCount = computed(
    () => roles.value.filter((role) => role.status === 0).length,
  );

  const permissionSummary = computed(() =>
    summarizePermissionSelection(
      permissionTree.value,
      roleDraft.value.permissionIds,
    ),
  );

  const drawerTitle = computed(() =>
    drawerMode.value === 'create' ? '新增角色' : '编辑角色',
  );

  const isEditing = computed(() => drawerMode.value === 'edit');

  function resetPermissionFilters() {
    permissionKeyword.value = '';
    permissionOnlyChecked.value = false;
  }

  function syncGeneratedCode() {
    if (drawerMode.value !== 'create') {
      return;
    }

    roleDraft.value.code = buildRoleCode(
      roleDraft.value.name,
      roles.value.map((role) => role.code),
    );
  }

  async function ensurePermissionTree() {
    if (permissionTree.value.length > 0) {
      return;
    }

    permissionTree.value = await getRolePermissionTreeApi();
    permissionExpandedKeys.value = collectPermissionNodeIds(permissionTree.value);
  }

  async function loadRoles() {
    loading.value = true;

    try {
      await ensurePermissionTree();
      const result = await getRoleManagementListApi();

      roles.value = result.items;
      selectedRowKeys.value = selectedRowKeys.value.filter((id) =>
        roles.value.some((role) => role.id === id),
      );
    } finally {
      loading.value = false;
    }
  }

  async function refreshCurrentUserAccessIfNeeded(roleCodes: string[]) {
    const currentRoleCodes = userStore.userInfo?.roles ?? [];

    if (!roleCodes.some((roleCode) => currentRoleCodes.includes(roleCode))) {
      return;
    }

    await authStore.fetchUserInfo();
    await refreshAccessState();
  }

  function updateRoleKeyword(value: string) {
    roleKeyword.value = value;
  }

  function updatePermissionKeyword(value: string) {
    permissionKeyword.value = value;
  }

  function updatePermissionExpandedKeys(keys: number[]) {
    permissionExpandedKeys.value = keys;
  }

  function updatePermissionOnlyChecked(value: boolean) {
    permissionOnlyChecked.value = value;
  }

  function updateDraftPermissionIds(nodeIds: number[]) {
    roleDraft.value.permissionIds = [...new Set(nodeIds)];
  }

  function updateRoleDraft(
    patch: Partial<Pick<RoleManagementDraft, 'name' | 'remark' | 'status'>>,
  ) {
    roleDraft.value = {
      ...roleDraft.value,
      ...patch,
    };

    if (Reflect.has(patch, 'name')) {
      syncGeneratedCode();
    }
  }

  function clearDraft() {
    roleDraft.value = createEmptyDraft();
    resetPermissionFilters();
  }

  function closeDrawer() {
    drawerOpen.value = false;
    clearDraft();
  }

  async function openCreateDrawer() {
    await ensurePermissionTree();
    drawerMode.value = 'create';
    roleDraft.value = createEmptyDraft();
    syncGeneratedCode();
    resetPermissionFilters();
    drawerOpen.value = true;
  }

  async function openEditDrawer(role: RoleManagementApi.RoleRecord) {
    drawerLoading.value = true;

    try {
      await ensurePermissionTree();
      drawerMode.value = 'edit';
      roleDraft.value =
        createRoleDraft(role, await getRolePermissionsApi(role.id)) ??
        createEmptyDraft();
      resetPermissionFilters();
      drawerOpen.value = true;
    } finally {
      drawerLoading.value = false;
    }
  }

  async function saveRole() {
    const name = roleDraft.value.name.trim();
    const code = roleDraft.value.code.trim();

    if (!name) {
      message.error('角色名称不能为空');
      return false;
    }

    if (!code) {
      message.error('角色 ID 生成失败，请修改角色名称后重试');
      return false;
    }

    saving.value = true;

    try {
      let roleId = roleDraft.value.id;
      const previousCode = roleDraft.value.code;

      if (
        drawerMode.value === 'create' &&
        (await checkRoleCodeExistsApi(code))
      ) {
        message.error(`角色 ID \`${code}\` 已存在`);
        return false;
      }

      if (drawerMode.value === 'create') {
        const createdRole = await createRoleApi(toRolePayload(roleDraft.value));
        roleId = createdRole.id;
      } else if (roleId) {
        await updateRoleApi(roleId, toRolePayload(roleDraft.value));
      }

      if (!roleId) {
        throw new Error('Role id is missing after save');
      }

      await updateRolePermissionsApi(roleId, roleDraft.value.permissionIds);
      await loadRoles();
      await refreshCurrentUserAccessIfNeeded([previousCode]);
      drawerOpen.value = false;
      clearDraft();
      message.success('角色已保存');
      return true;
    } catch {
      message.error('角色保存失败');
      return false;
    } finally {
      saving.value = false;
    }
  }

  async function deleteRoles(roleIds: string[]) {
    const targets = roles.value.filter((role) => roleIds.includes(role.id));

    if (targets.length === 0) {
      return false;
    }

    actionLoading.value = true;

    try {
      await Promise.all(targets.map((role) => deleteRoleApi(role.id)));
      selectedRowKeys.value = selectedRowKeys.value.filter(
        (id) => !roleIds.includes(id),
      );

      if (roleDraft.value.id && roleIds.includes(roleDraft.value.id)) {
        closeDrawer();
      }

      await loadRoles();
      await refreshCurrentUserAccessIfNeeded(targets.map((role) => role.code));
      message.success('角色删除成功');
      return true;
    } catch {
      message.error('角色删除失败');
      return false;
    } finally {
      actionLoading.value = false;
    }
  }

  async function freezeRoles(roleIds: string[]) {
    const targets = roles.value.filter(
      (role) => roleIds.includes(role.id) && role.status !== 0,
    );

    if (targets.length === 0) {
      message.warning('没有可冻结的角色');
      return false;
    }

    actionLoading.value = true;

    try {
      await Promise.all(
        targets.map((role) =>
          updateRoleApi(role.id, {
            status: 0,
          }),
        ),
      );

      await loadRoles();

      if (
        roleDraft.value.id &&
        targets.some((role) => role.id === roleDraft.value.id)
      ) {
        roleDraft.value.status = 0;
      }

      await refreshCurrentUserAccessIfNeeded(targets.map((role) => role.code));
      message.success('角色已冻结');
      return true;
    } catch {
      message.error('角色冻结失败');
      return false;
    } finally {
      actionLoading.value = false;
    }
  }

  function batchDeleteSelected() {
    return deleteRoles(selectedRowKeys.value);
  }

  function batchFreezeSelected() {
    return freezeRoles(selectedRowKeys.value);
  }

  function updateSelectedRowKeys(keys: string[]) {
    selectedRowKeys.value = [...keys];
  }

  return {
    actionLoading,
    batchDeleteSelected,
    batchFreezeSelected,
    closeDrawer,
    deleteRoles,
    drawerLoading,
    drawerMode,
    drawerOpen,
    drawerTitle,
    enabledRoleCount,
    filteredRoles,
    freezeRoles,
    frozenRoleCount,
    isEditing,
    loadRoles,
    loading,
    openCreateDrawer,
    openEditDrawer,
    permissionExpandedKeys,
    permissionKeyword,
    permissionOnlyChecked,
    permissionSummary,
    permissionTree,
    roleDraft,
    roleKeyword,
    roles,
    saveRole,
    saving,
    selectedRoles,
    selectedRowKeys,
    updateDraftPermissionIds,
    updatePermissionExpandedKeys,
    updatePermissionKeyword,
    updatePermissionOnlyChecked,
    updateRoleDraft,
    updateRoleKeyword,
    updateSelectedRowKeys,
  };
}
