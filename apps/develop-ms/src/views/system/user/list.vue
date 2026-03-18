<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import type { UserManagementApi } from '#/api';

import { Button, Card, Input, Modal, Select, Table, Tag } from 'antdv-next';

import UserEditorDrawer from './components/user-editor-drawer.vue';
import { useUserManagement } from './use-user-management';

const {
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
} = useUserManagement();

const filteredCount = computed(() => filteredUsers.value.length);
const systemUserCount = computed(
  () => users.value.filter((user) => user.isSystem).length,
);
const manualUserCount = computed(
  () => users.value.filter((user) => user.source === 'manual').length,
);
const focusedPreviewId = ref('');
const previewUser = computed(() => {
  if (focusedPreviewId.value) {
    const focusedUser = filteredUsers.value.find(
      (user) => user.id === focusedPreviewId.value,
    );

    if (focusedUser) {
      return focusedUser;
    }
  }

  return (
    filteredUsers.value.find((user) => selectedRowKeys.value.includes(user.id)) ??
    filteredUsers.value[0] ??
    null
  );
});
const isPreviewUserSelected = computed(
  () =>
    !!previewUser.value &&
    selectedRowKeys.value.includes(previewUser.value.id),
);
const selectedCount = computed(() => selectedRowKeys.value.length);
const activeRate = computed(() => {
  if (users.value.length === 0) {
    return '0%';
  }

  return `${Math.round((enabledUserCount.value / users.value.length) * 100)}%`;
});
const hasActiveFilters = computed(
  () =>
    userKeyword.value.trim().length > 0 ||
    statusFilter.value !== 'all' ||
    sourceFilter.value !== 'all' ||
    roleFilter.value !== 'all',
);
const canBatchDelete = computed(() => selectedUsers.value.length > 0);
const freezeableSelectedCount = computed(
  () =>
    selectedUsers.value.filter((user) => !user.isSystem && user.status === 1)
      .length,
);
const restorableSelectedCount = computed(
  () =>
    selectedUsers.value.filter((user) => !user.isSystem && user.status === 0)
      .length,
);
const canBatchFreeze = computed(() => freezeableSelectedCount.value > 0);
const canBatchRestore = computed(() => restorableSelectedCount.value > 0);
const batchDeleteLabel = computed(() =>
  selectedCount.value > 0 ? `批量删除 (${selectedCount.value})` : '批量删除',
);
const batchFreezeLabel = computed(() =>
  freezeableSelectedCount.value > 0
    ? `批量冻结 (${freezeableSelectedCount.value})`
    : '批量冻结',
);
const batchRestoreLabel = computed(() =>
  restorableSelectedCount.value > 0
    ? `批量解冻 (${restorableSelectedCount.value})`
    : '批量解冻',
);
const statusOptions = [
  { label: '全部状态', value: 'all' },
  { label: '启用中', value: '1' },
  { label: '已冻结', value: '0' },
];
const sourceOptions = [
  { label: '全部来源', value: 'all' },
  { label: '手动维护', value: 'manual' },
  { label: '种子账号', value: 'seed' },
  { label: 'HR 同步', value: 'hr' },
];
const roleFilterOptions = computed(() => [
  { label: '全部角色', value: 'all' },
  ...roleOptions.value,
]);
const tableScroll = {
  x: 1400,
};

const rowSelection = computed(() => ({
  getCheckboxProps: (record: any) => ({
    disabled: record.isSystem,
  }),
  onChange: (keys: Array<number | string>) => {
    updateSelectedRowKeys(keys.map((key) => String(key)));
  },
  preserveSelectedRowKeys: true,
  selectedRowKeys: selectedRowKeys.value,
}) as any);

watch(
  filteredUsers,
  (items) => {
    if (items.length === 0) {
      focusedPreviewId.value = '';
      return;
    }

    if (items.some((user) => user.id === focusedPreviewId.value)) {
      return;
    }

    const firstSelectedVisibleUser = items.find((user) =>
      selectedRowKeys.value.includes(user.id),
    );

    focusedPreviewId.value = firstSelectedVisibleUser?.id ?? items[0]?.id ?? '';
  },
  {
    immediate: true,
  },
);

watch(selectedRowKeys, (keys) => {
  if (keys.length === 0) {
    if (filteredUsers.value.some((user) => user.id === focusedPreviewId.value)) {
      return;
    }

    focusedPreviewId.value = filteredUsers.value[0]?.id ?? '';
    return;
  }

  if (keys.includes(focusedPreviewId.value)) {
    return;
  }

  const firstSelectedVisibleUser = filteredUsers.value.find((user) =>
    keys.includes(user.id),
  );

  if (firstSelectedVisibleUser) {
    focusedPreviewId.value = firstSelectedVisibleUser.id;
  }
});

const columns: any[] = [
  {
    dataIndex: 'index',
    key: 'index',
    title: '#',
    width: 64,
  },
  {
    dataIndex: 'realName',
    key: 'realName',
    title: '用户',
    width: 220,
  },
  {
    dataIndex: 'employeeCode',
    key: 'employeeCode',
    title: '工号',
    width: 130,
  },
  {
    dataIndex: 'deptName',
    key: 'deptName',
    title: '部门',
    width: 180,
  },
  {
    dataIndex: 'roleName',
    key: 'roleName',
    title: '角色',
    width: 180,
  },
  {
    dataIndex: 'source',
    key: 'source',
    title: '来源',
    width: 100,
  },
  {
    dataIndex: 'status',
    key: 'status',
    title: '状态',
    width: 100,
  },
  {
    dataIndex: 'updatedAt',
    key: 'updatedAt',
    title: '更新时间',
    width: 180,
  },
  {
    dataIndex: 'operation',
    fixed: 'right' as const,
    key: 'operation',
    title: '操作',
    width: 220,
  },
];

function confirmDeleteUser(userIds: string[], userName?: string) {
  Modal.confirm({
    cancelText: '取消',
    content:
      userIds.length === 1
        ? `是否确认删除用户“${userName || ''}”？`
        : `是否确认删除已选中的 ${userIds.length} 个用户？`,
    okButtonProps: {
      danger: true,
    },
    okText: '确定',
    title: '删除确认',
    async onOk() {
      await deleteUsers(userIds);
    },
  });
}

function confirmFreezeUser(userIds: string[], userName?: string) {
  Modal.confirm({
    cancelText: '取消',
    content:
      userIds.length === 1
        ? `是否确认冻结用户“${userName || ''}”？`
        : `是否确认冻结已选中的 ${userIds.length} 个用户？`,
    okText: '确定',
    title: '冻结确认',
    async onOk() {
      await freezeUsers(userIds);
    },
  });
}

function confirmRestoreUser(userIds: string[], userName?: string) {
  Modal.confirm({
    cancelText: '取消',
    content:
      userIds.length === 1
        ? `是否确认解冻用户“${userName || ''}”？`
        : `是否确认解冻已选中的 ${userIds.length} 个用户？`,
    okText: '确定',
    title: '解冻确认',
    async onOk() {
      await unfreezeUsers(userIds);
    },
  });
}

function handleEditUser(record: any) {
  return openEditDrawer(record as UserManagementApi.UserRecord);
}

function handleDeleteSingle(record: any) {
  confirmDeleteUser([record.id], record.realName);
}

function handleFreezeSingle(record: any) {
  confirmFreezeUser([record.id], record.realName);
}

function handleRestoreSingle(record: any) {
  confirmRestoreUser([record.id], record.realName);
}

function handleBatchDelete() {
  confirmDeleteUser(selectedUsers.value.map((user) => user.id));
}

function handleBatchFreeze() {
  confirmFreezeUser(selectedUsers.value.map((user) => user.id));
}

function handleBatchRestore() {
  confirmRestoreUser(selectedUsers.value.map((user) => user.id));
}

function handlePreviewEdit() {
  if (!previewUser.value) {
    return;
  }

  return handleEditUser(previewUser.value);
}

function handlePreviewFreeze() {
  if (!previewUser.value) {
    return;
  }

  return handleFreezeSingle(previewUser.value);
}

function handlePreviewRestore() {
  if (!previewUser.value) {
    return;
  }

  return handleRestoreSingle(previewUser.value);
}

function handleRowPreview(record: UserManagementApi.UserRecord) {
  focusedPreviewId.value = record.id;
}

function getCustomRow(record: UserManagementApi.UserRecord) {
  return {
    onClick: () => handleRowPreview(record),
    style: {
      cursor: 'pointer',
    },
  };
}

function normalizeSelectValue(value: unknown) {
  return Array.isArray(value) ? 'all' : String(value ?? 'all');
}

function handleStatusFilterChange(value: unknown) {
  updateStatusFilter(normalizeSelectValue(value) as 'all' | '0' | '1');
}

function handleSourceFilterChange(value: unknown) {
  updateSourceFilter(
    normalizeSelectValue(value) as 'all' | 'hr' | 'manual' | 'seed',
  );
}

function handleRoleFilterChange(value: unknown) {
  updateRoleFilter(normalizeSelectValue(value));
}

function getSourceColor(source: UserManagementApi.UserRecord['source']) {
  switch (source) {
    case 'manual': {
      return 'cyan';
    }
    case 'seed': {
      return 'gold';
    }
    default: {
      return 'processing';
    }
  }
}

function getSourceLabel(source: UserManagementApi.UserRecord['source']) {
  switch (source) {
    case 'manual': {
      return '手动';
    }
    case 'seed': {
      return '种子';
    }
    default: {
      return 'HR';
    }
  }
}

function getUserAvatarLabel(record: {
  realName?: string;
  username?: string;
}) {
  return (record.realName || record.username || '?').slice(0, 1).toUpperCase();
}

function getRowClassName(record: any) {
  const classNames = [];

  if (record.id === focusedPreviewId.value) {
    classNames.push('user-row-focused');
  }

  if (record.isSystem) {
    classNames.push('user-row-system');
  }

  if (record.status === 0) {
    classNames.push('user-row-frozen');
  }

  return classNames.join(' ');
}

onMounted(async () => {
  await loadUsers();
});
</script>

<template>
  <Page auto-content-height content-class="overflow-hidden !p-4">
    <div class="flex h-full min-h-0 flex-col gap-4">
      <div class="grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_repeat(3,minmax(0,1fr))]">
        <div
          class="rounded-[30px] border border-border/70 bg-[linear-gradient(135deg,rgba(24,119,255,0.15),rgba(56,189,248,0.08),rgba(15,23,42,0.02))] px-5 py-5 shadow-sm"
        >
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="space-y-3">
              <div class="flex flex-wrap items-center gap-2">
                <Tag color="blue">用户管理</Tag>
                <Tag color="green">启用率 {{ activeRate }}</Tag>
                <Tag color="gold">系统保护 {{ systemUserCount }}</Tag>
              </div>
              <div>
                <div class="text-[22px] font-semibold tracking-tight text-foreground">
                  统一管理账号资料、组织归属与角色授权
                </div>
                <div class="mt-2 max-w-[680px] text-sm leading-6 text-muted-foreground">
                  当前模块已切换为手动维护模式，新增与编辑都在抽屉内完成；支持按状态、来源和角色快速筛选。
                </div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <Button type="primary" @click="openCreateDrawer">新增用户</Button>
              <Button :disabled="!hasActiveFilters" ghost @click="resetFilters">
                清空筛选
              </Button>
            </div>
          </div>
        </div>

        <div class="rounded-[24px] border border-border/70 bg-card px-4 py-4 shadow-sm">
          <div class="text-xs text-muted-foreground">账号总量</div>
          <div class="mt-2 text-3xl font-semibold text-foreground">{{ users.length }}</div>
          <div class="mt-2 text-xs text-muted-foreground">
            当前命中 {{ filteredCount }} 条记录
          </div>
        </div>

        <div class="rounded-[24px] border border-border/70 bg-card px-4 py-4 shadow-sm">
          <div class="text-xs text-muted-foreground">启用账号</div>
          <div class="mt-2 text-3xl font-semibold text-emerald-600">
            {{ enabledUserCount }}
          </div>
          <div class="mt-2 text-xs text-muted-foreground">
            冻结账号 {{ frozenUserCount }}
          </div>
        </div>

        <div class="rounded-[24px] border border-border/70 bg-card px-4 py-4 shadow-sm">
          <div class="text-xs text-muted-foreground">手动维护</div>
          <div class="mt-2 text-3xl font-semibold text-sky-600">
            {{ manualUserCount }}
          </div>
          <div class="mt-2 text-xs text-muted-foreground">
            系统保护 {{ systemUserCount }}
          </div>
        </div>
      </div>

      <Card :bordered="false" class="min-h-0 flex-1 overflow-hidden shadow-sm">
        <div class="flex h-full min-h-0 flex-col gap-4">
          <div
            class="rounded-[24px] border border-border/70 bg-muted/20 px-4 py-4"
          >
            <div class="grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_180px_180px_220px_auto]">
              <Input
                :allow-clear="true"
                :value="userKeyword"
                placeholder="搜索姓名、用户名、工号、部门或角色"
                @update:value="(value) => updateUserKeyword(String(value ?? ''))"
              />
              <Select
                :options="statusOptions"
                :value="statusFilter"
                placeholder="状态"
                @update:value="handleStatusFilterChange"
              />
              <Select
                :options="sourceOptions"
                :value="sourceFilter"
                placeholder="来源"
                @update:value="handleSourceFilterChange"
              />
              <Select
                :options="roleFilterOptions"
                :value="roleFilter"
                placeholder="角色"
                @update:value="handleRoleFilterChange"
              />
              <Button :disabled="!hasActiveFilters" ghost @click="resetFilters">
                重置筛选
              </Button>
            </div>

            <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <Button
                  danger
                  ghost
                  :disabled="!canBatchDelete"
                  @click="handleBatchDelete"
                >
                  {{ batchDeleteLabel }}
                </Button>
                <Button
                  ghost
                  :disabled="!canBatchFreeze"
                  @click="handleBatchFreeze"
                >
                  {{ batchFreezeLabel }}
                </Button>
                <Button
                  ghost
                  :disabled="!canBatchRestore"
                  @click="handleBatchRestore"
                >
                  {{ batchRestoreLabel }}
                </Button>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <div
                  class="rounded-2xl border border-border/70 bg-card px-3 py-2 text-sm text-muted-foreground"
                >
                  当前结果 {{ filteredCount }} / {{ users.length }}
                </div>
                <div
                  class="rounded-2xl border border-border/70 bg-card px-3 py-2 text-sm text-muted-foreground"
                >
                  已选 {{ selectedCount }} 项
                </div>
              </div>
            </div>
          </div>

          <div class="min-h-0 flex-1 overflow-hidden rounded-[24px] border border-border/70">
            <div
              v-if="previewUser"
              class="grid gap-3 border-b border-border/70 bg-muted/10 p-4 xl:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]"
            >
              <div class="rounded-[22px] border border-border/70 bg-card px-4 py-4 shadow-sm">
                <div class="flex items-start justify-between gap-4">
                  <div class="flex items-center gap-3">
                    <div
                      class="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(24,119,255,0.16),rgba(56,189,248,0.16))] text-base font-semibold text-sky-700"
                    >
                      {{ getUserAvatarLabel(previewUser) }}
                    </div>
                    <div>
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-base font-semibold text-foreground">
                          {{ previewUser.realName }}
                        </span>
                        <Tag color="blue">当前聚焦用户</Tag>
                        <Tag v-if="isPreviewUserSelected" color="processing">已选中</Tag>
                        <Tag v-if="previewUser.isSystem" color="gold">系统用户</Tag>
                        <Tag :color="getSourceColor(previewUser.source)">
                          {{ getSourceLabel(previewUser.source) }}
                        </Tag>
                      </div>
                      <div class="mt-1 text-sm text-muted-foreground">
                        {{ previewUser.username }} · {{ previewUser.employeeCode }}
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center gap-2">
                    <Button ghost size="small" @click="handlePreviewEdit">
                      编辑资料
                    </Button>
                    <Button
                      ghost
                      size="small"
                      :disabled="previewUser.isSystem"
                      @click="
                        previewUser.status === 1
                          ? handlePreviewFreeze()
                          : handlePreviewRestore()
                      "
                    >
                      {{ previewUser.status === 1 ? '冻结账号' : '解冻账号' }}
                    </Button>
                  </div>
                </div>

                <div class="mt-4 text-sm text-muted-foreground">
                  当前聚焦用户来自
                  <span class="font-medium text-foreground">{{ previewUser.deptName }}</span>
                  ，最近更新时间为
                  <span class="font-medium text-foreground">{{ previewUser.updatedAt }}</span>
                  ，可点击下方表格任意一行快速切换预览焦点。
                </div>
              </div>

              <div class="rounded-[22px] border border-border/70 bg-card px-4 py-4 shadow-sm">
                <div class="text-xs text-muted-foreground">所属部门</div>
                <div class="mt-2 text-lg font-semibold text-foreground">
                  {{ previewUser.deptName }}
                </div>
                <div class="mt-2 text-xs text-muted-foreground">组织归属即时同步到资料卡</div>
              </div>

              <div class="rounded-[22px] border border-border/70 bg-card px-4 py-4 shadow-sm">
                <div class="text-xs text-muted-foreground">当前角色</div>
                <div class="mt-2 text-lg font-semibold text-foreground">
                  {{ previewUser.roleName || '未分配角色' }}
                </div>
                <div class="mt-2 text-xs text-muted-foreground">权限将随角色配置即时更新</div>
              </div>

              <div class="rounded-[22px] border border-border/70 bg-card px-4 py-4 shadow-sm">
                <div class="text-xs text-muted-foreground">账号状态</div>
                <div
                  :class="
                    previewUser.status === 1 ? 'text-emerald-600' : 'text-slate-500'
                  "
                  class="mt-2 text-lg font-semibold"
                >
                  {{ previewUser.status === 1 ? '启用中' : '已冻结' }}
                </div>
                <div class="mt-2 text-xs text-muted-foreground">
                  {{ previewUser.status === 1 ? '可参与登录和权限校验' : '冻结后不再允许登录' }}
                </div>
              </div>
            </div>

            <Table
              :columns="columns"
              :custom-row="getCustomRow"
              :data-source="filteredUsers"
              :loading="loading || actionLoading"
              :pagination="false"
              :row-class-name="getRowClassName"
              :row-selection="rowSelection"
              :scroll="tableScroll"
              row-key="id"
              size="middle"
              sticky
            >
              <template #bodyCell="{ column, index, record }">
                <template v-if="column.key === 'index'">
                  <span class="text-sm text-muted-foreground">{{ index + 1 }}</span>
                </template>

                <template v-else-if="column.key === 'realName'">
                  <div class="flex items-center gap-3">
                    <div
                      class="flex h-10 w-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(24,119,255,0.16),rgba(56,189,248,0.16))] text-sm font-semibold text-sky-700"
                    >
                      {{ getUserAvatarLabel(record) }}
                    </div>
                    <div class="flex flex-col gap-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-medium text-foreground">{{ record.realName }}</span>
                        <Tag v-if="record.isSystem" color="gold">系统用户</Tag>
                      </div>
                      <span class="text-xs text-muted-foreground">
                        {{ record.username }}
                      </span>
                    </div>
                  </div>
                </template>

                <template v-else-if="column.key === 'deptName'">
                  <span class="text-sm font-medium text-foreground">
                    {{ record.deptName }}
                  </span>
                </template>

                <template v-else-if="column.key === 'roleName'">
                  <Tag :color="record.roleName ? 'blue' : 'default'">
                    {{ record.roleName || '未分配角色' }}
                  </Tag>
                </template>

                <template v-else-if="column.key === 'source'">
                  <Tag :color="getSourceColor(record.source)">
                    {{ getSourceLabel(record.source) }}
                  </Tag>
                </template>

                <template v-else-if="column.key === 'status'">
                  <Tag :color="record.status === 1 ? 'success' : 'default'">
                    {{ record.status === 1 ? '启用' : '冻结' }}
                  </Tag>
                </template>

                <template v-else-if="column.key === 'operation'">
                  <div class="flex items-center gap-1">
                    <Button
                      size="small"
                      type="link"
                      @click.stop="handleEditUser(record)"
                    >
                      编辑
                    </Button>
                    <Button
                      size="small"
                      type="link"
                      danger
                      :disabled="record.isSystem"
                      @click.stop="handleDeleteSingle(record)"
                    >
                      删除
                    </Button>
                    <Button
                      size="small"
                      type="link"
                      :disabled="record.isSystem"
                      @click.stop="
                        record.status === 1
                          ? handleFreezeSingle(record)
                          : handleRestoreSingle(record)
                      "
                    >
                      {{ record.status === 1 ? '冻结' : '解冻' }}
                    </Button>
                  </div>
                </template>
              </template>

              <template #emptyText>
                <div class="flex flex-col items-center gap-3 py-12">
                  <div class="text-sm font-medium text-foreground">暂无符合条件的用户</div>
                  <div class="text-xs text-muted-foreground">
                    可尝试调整关键字或重置当前筛选条件
                  </div>
                  <Button v-if="hasActiveFilters" ghost size="small" @click="resetFilters">
                    清空筛选
                  </Button>
                </div>
              </template>
            </Table>
          </div>
        </div>
      </Card>
    </div>

    <UserEditorDrawer
      :loading="drawerLoading"
      :mode="drawerMode"
      :model="userDraft"
      :open="drawerOpen"
      :role-options="roleOptions"
      :saving="saving"
      @close="closeDrawer"
      @save="saveUser"
      @update:model="updateDraft"
    />
  </Page>
</template>

<style scoped>
:deep(.user-row-frozen > td) {
  background: rgba(148, 163, 184, 0.08);
}

:deep(.user-row-system > td) {
  background: rgba(250, 173, 20, 0.08);
}

:deep(.user-row-focused > td) {
  background: rgba(24, 119, 255, 0.08);
  box-shadow: inset 0 1px 0 rgba(24, 119, 255, 0.16),
    inset 0 -1px 0 rgba(24, 119, 255, 0.16);
}

:deep(.user-row-frozen:hover > td) {
  background: rgba(148, 163, 184, 0.12);
}

:deep(.user-row-system:hover > td) {
  background: rgba(250, 173, 20, 0.12);
}

:deep(.user-row-focused:hover > td) {
  background: rgba(24, 119, 255, 0.12);
}
</style>
