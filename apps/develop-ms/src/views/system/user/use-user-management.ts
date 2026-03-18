import { computed, ref } from 'vue';

import { useUserStore } from '@vben/stores';

import { message } from 'antdv-next';

import type { RoleManagementApi, UserManagementApi } from '#/api';
import {
  createManagedUserApi,
  deleteManagedUserApi,
  getRoleManagementListApi,
  getUserManagementListApi,
  updateManagedUserApi,
} from '#/api';
import { refreshAccessState } from '#/router/refresh-access';
import { useAuthStore } from '#/store';

export interface RoleSelectOption {
  label: string;
  value: string;
}

type UserSourceFilter = 'all' | 'hr' | 'manual' | 'seed';
type UserStatusFilter = 'all' | '0' | '1';

export interface UserManagementDraft {
  deptName: string;
  employeeCode: string;
  id?: string;
  isSystem: boolean;
  realName: string;
  roleCode: string;
  source: UserManagementApi.UserRecord['source'];
  status: 0 | 1;
  username: string;
}

function createEmptyDraft(): UserManagementDraft {
  return {
    deptName: '',
    employeeCode: '',
    id: undefined,
    isSystem: false,
    realName: '',
    roleCode: '',
    source: 'manual',
    status: 1,
    username: '',
  };
}

function normalizeDraft(draft: UserManagementDraft) {
  return {
    deptName: draft.deptName.trim(),
    employeeCode: draft.employeeCode.trim(),
    realName: draft.realName.trim(),
    roleCode: draft.roleCode.trim(),
    username: draft.username.trim(),
  };
}

export function useUserManagement() {
  const authStore = useAuthStore();
  const userStore = useUserStore();

  const loading = ref(false);
  const actionLoading = ref(false);
  const drawerLoading = ref(false);
  const saving = ref(false);

  const users = ref<UserManagementApi.UserRecord[]>([]);
  const roles = ref<RoleManagementApi.RoleRecord[]>([]);
  const roleFilter = ref('all');
  const sourceFilter = ref<UserSourceFilter>('all');
  const statusFilter = ref<UserStatusFilter>('all');
  const userKeyword = ref('');
  const selectedRowKeys = ref<string[]>([]);

  const drawerOpen = ref(false);
  const drawerMode = ref<'create' | 'edit'>('create');
  const userDraft = ref<UserManagementDraft>(createEmptyDraft());

  const filteredUsers = computed(() => {
    const normalizedKeyword = userKeyword.value.trim().toLowerCase();

    return users.value.filter((user) => {
      const matchesKeyword =
        !normalizedKeyword ||
        user.realName.toLowerCase().includes(normalizedKeyword) ||
        user.username.toLowerCase().includes(normalizedKeyword) ||
        user.employeeCode.toLowerCase().includes(normalizedKeyword) ||
        user.deptName.toLowerCase().includes(normalizedKeyword) ||
        user.roleName.toLowerCase().includes(normalizedKeyword);

      const matchesStatus =
        statusFilter.value === 'all' ||
        String(user.status) === statusFilter.value;
      const matchesSource =
        sourceFilter.value === 'all' || user.source === sourceFilter.value;
      const matchesRole =
        roleFilter.value === 'all' || user.roleCode === roleFilter.value;

      return matchesKeyword && matchesStatus && matchesSource && matchesRole;
    });
  });

  const selectedUsers = computed(() =>
    users.value.filter((user) => selectedRowKeys.value.includes(user.id)),
  );

  const enabledUserCount = computed(
    () => users.value.filter((user) => user.status === 1).length,
  );

  const frozenUserCount = computed(
    () => users.value.filter((user) => user.status === 0).length,
  );

  const roleOptions = computed<RoleSelectOption[]>(() =>
    roles.value
      .filter((role) => role.status === 1)
      .map((role) => ({
        label: role.name,
        value: role.code,
      })),
  );

  async function ensureRoleOptions() {
    if (roles.value.length > 0) {
      return;
    }

    const result = await getRoleManagementListApi();
    roles.value = result.items;
  }

  async function loadUsers() {
    loading.value = true;

    try {
      const [userResult, roleResult] = await Promise.all([
        getUserManagementListApi(),
        getRoleManagementListApi(),
      ]);

      users.value = userResult.items;
      roles.value = roleResult.items;
      selectedRowKeys.value = selectedRowKeys.value.filter((id) =>
        users.value.some((user) => user.id === id),
      );
    } finally {
      loading.value = false;
    }
  }

  async function refreshCurrentUserIfNeeded(
    affectedUsernames: string[],
    nextStatus?: 0 | 1,
  ) {
    const currentUsername = userStore.userInfo?.username;

    if (!currentUsername || !affectedUsernames.includes(currentUsername)) {
      return;
    }

    if (nextStatus === 0) {
      await authStore.logout(false);
      return;
    }

    try {
      await authStore.fetchUserInfo();
      await refreshAccessState();
    } catch {
      await authStore.logout(false);
    }
  }

  function updateUserKeyword(value: string) {
    userKeyword.value = value;
  }

  function updateStatusFilter(value: UserStatusFilter) {
    statusFilter.value = value;
  }

  function updateSourceFilter(value: UserSourceFilter) {
    sourceFilter.value = value;
  }

  function updateRoleFilter(value: string) {
    roleFilter.value = value;
  }

  function resetFilters() {
    roleFilter.value = 'all';
    sourceFilter.value = 'all';
    statusFilter.value = 'all';
    userKeyword.value = '';
  }

  function updateSelectedRowKeys(keys: string[]) {
    selectedRowKeys.value = [...keys];
  }

  function updateDraft(
    patch: Partial<
      Pick<
        UserManagementDraft,
        'deptName' | 'employeeCode' | 'realName' | 'roleCode' | 'status' | 'username'
      >
    >,
  ) {
    userDraft.value = {
      ...userDraft.value,
      ...patch,
    };
  }

  function clearDraft() {
    userDraft.value = createEmptyDraft();
  }

  function closeDrawer() {
    drawerOpen.value = false;
    drawerLoading.value = false;
    clearDraft();
  }

  async function openCreateDrawer() {
    drawerLoading.value = true;

    try {
      await ensureRoleOptions();
      userDraft.value = createEmptyDraft();
      drawerMode.value = 'create';
      drawerOpen.value = true;
    } finally {
      drawerLoading.value = false;
    }
  }

  async function openEditDrawer(user: UserManagementApi.UserRecord) {
    drawerLoading.value = true;

    try {
      await ensureRoleOptions();
      drawerMode.value = 'edit';
      userDraft.value = {
        deptName: user.deptName,
        employeeCode: user.employeeCode,
        id: user.id,
        isSystem: user.isSystem,
        realName: user.realName,
        roleCode: user.roleCode,
        source: user.source,
        status: user.status,
        username: user.username,
      };
      drawerOpen.value = true;
    } finally {
      drawerLoading.value = false;
    }
  }

  async function saveUser() {
    const normalizedDraft = normalizeDraft(userDraft.value);

    if (!normalizedDraft.realName) {
      message.error('请输入用户姓名');
      return false;
    }

    if (!normalizedDraft.username) {
      message.error('请输入登录账号');
      return false;
    }

    if (!normalizedDraft.employeeCode) {
      message.error('请输入工号');
      return false;
    }

    if (!normalizedDraft.deptName) {
      message.error('请输入所属部门');
      return false;
    }

    if (!normalizedDraft.roleCode) {
      message.error('请先为用户分配角色');
      return false;
    }

    saving.value = true;

    try {
      const previousUsername = userDraft.value.username;
      const payload = {
        ...normalizedDraft,
        status: userDraft.value.status,
      };
      const savedUser = userDraft.value.id
        ? await updateManagedUserApi(userDraft.value.id, payload)
        : await createManagedUserApi(payload);

      await loadUsers();
      closeDrawer();
      await refreshCurrentUserIfNeeded(
        [previousUsername, savedUser.username].filter(Boolean) as string[],
        savedUser.status,
      );
      message.success('用户已保存');
      return true;
    } catch {
      message.error('用户保存失败');
      return false;
    } finally {
      saving.value = false;
    }
  }

  async function deleteUsers(userIds: string[]) {
    const targets = users.value.filter((user) => userIds.includes(user.id));

    if (targets.length === 0) {
      return false;
    }

    actionLoading.value = true;

    try {
      await Promise.all(targets.map((user) => deleteManagedUserApi(user.id)));
      selectedRowKeys.value = selectedRowKeys.value.filter(
        (id) => !userIds.includes(id),
      );
      closeDrawer();

      if (
        targets.some((user) => user.username === userStore.userInfo?.username)
      ) {
        message.success('用户删除成功');
        await authStore.logout(false);
        return true;
      }

      await loadUsers();
      message.success('用户删除成功');
      return true;
    } catch {
      message.error('用户删除失败');
      return false;
    } finally {
      actionLoading.value = false;
    }
  }

  async function updateUsersStatus(userIds: string[], nextStatus: 0 | 1) {
    const targets = users.value.filter(
      (user) => userIds.includes(user.id) && user.status !== nextStatus,
    );

    if (targets.length === 0) {
      message.warning(nextStatus === 0 ? '没有可冻结的用户' : '没有可解冻的用户');
      return false;
    }

    actionLoading.value = true;

    try {
      const currentUsername = userStore.userInfo?.username;

      await Promise.all(
        targets.map((user) =>
          updateManagedUserApi(user.id, {
            status: nextStatus,
          }),
        ),
      );

      await refreshCurrentUserIfNeeded(
        targets.map((user) => user.username),
        nextStatus,
      );

      if (
        nextStatus === 0 &&
        currentUsername &&
        targets.some((user) => user.username === currentUsername)
      ) {
        message.success('用户已冻结');
        return true;
      }

      await loadUsers();
      message.success(nextStatus === 0 ? '用户已冻结' : '用户已解冻');
      return true;
    } catch {
      message.error(nextStatus === 0 ? '用户冻结失败' : '用户解冻失败');
      return false;
    } finally {
      actionLoading.value = false;
    }
  }

  async function freezeUsers(userIds: string[]) {
    return updateUsersStatus(userIds, 0);
  }

  async function unfreezeUsers(userIds: string[]) {
    return updateUsersStatus(userIds, 1);
  }

  return {
    actionLoading,
    closeDrawer,
    deleteUsers,
    drawerLoading,
    drawerMode,
    drawerOpen,
    enabledUserCount,
    filteredUsers,
    freezeUsers,
    frozenUserCount,
    loadUsers,
    loading,
    openCreateDrawer,
    openEditDrawer,
    resetFilters,
    roleFilter,
    roleOptions,
    saveUser,
    saving,
    selectedRowKeys,
    selectedUsers,
    sourceFilter,
    statusFilter,
    unfreezeUsers,
    updateDraft,
    updateRoleFilter,
    updateSelectedRowKeys,
    updateSourceFilter,
    updateStatusFilter,
    updateUserKeyword,
    userDraft,
    userKeyword,
    users,
  };
}
