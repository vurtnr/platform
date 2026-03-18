<script setup lang="ts">
import { computed, onMounted } from 'vue';

import { Page } from '@vben/common-ui';

import type { RoleManagementApi } from '#/api';

import { Button, Card, Input, Modal, Table, Tag } from 'antdv-next';

import RoleEditorDrawer from './components/role-editor-drawer.vue';
import { useRoleManagement } from './use-role-management';

const {
  actionLoading,
  closeDrawer,
  deleteRoles,
  drawerLoading,
  drawerMode,
  drawerOpen,
  freezeRoles,
  frozenRoleCount,
  enabledRoleCount,
  filteredRoles,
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
} = useRoleManagement();

const selectedCount = computed(() => selectedRowKeys.value.length);
const canBatchDelete = computed(() => selectedRoles.value.length > 0);
const freezeableSelectedCount = computed(
  () =>
    selectedRoles.value.filter((role) => !role.isSystem && role.status === 1)
      .length,
);
const canBatchFreeze = computed(() =>
  freezeableSelectedCount.value > 0,
);
const batchDeleteLabel = computed(() =>
  selectedCount.value > 0 ? `批量删除 (${selectedCount.value})` : '批量删除',
);
const batchFreezeLabel = computed(() =>
  freezeableSelectedCount.value > 0
    ? `批量冻结 (${freezeableSelectedCount.value})`
    : '批量冻结',
);
const tableScroll = {
  x: 1320,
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

const columns: any[] = [
  {
    dataIndex: 'index',
    key: 'index',
    title: '#',
    width: 64,
  },
  {
    dataIndex: 'name',
    key: 'name',
    title: '角色名',
    width: 240,
  },
  {
    dataIndex: 'code',
    key: 'code',
    title: '角色 ID',
    width: 180,
  },
  {
    dataIndex: 'menuCount',
    key: 'menuCount',
    title: '菜单数',
    width: 96,
  },
  {
    dataIndex: 'buttonCount',
    key: 'buttonCount',
    title: '按钮数',
    width: 96,
  },
  {
    dataIndex: 'memberCount',
    key: 'memberCount',
    title: '成员数',
    width: 96,
  },
  {
    dataIndex: 'status',
    key: 'status',
    title: '状态',
    width: 108,
  },
  {
    dataIndex: 'updatedAt',
    key: 'updatedAt',
    title: '更新时间',
    width: 180,
  },
  {
    dataIndex: 'remark',
    key: 'remark',
    title: '备注',
  },
  {
    dataIndex: 'operation',
    fixed: 'right' as const,
    key: 'operation',
    title: '操作',
    width: 220,
  },
];

function confirmDeleteRole(roleIds: string[], roleName?: string) {
  Modal.confirm({
    cancelText: '取消',
    content:
      roleIds.length === 1
        ? `是否确认删除角色“${roleName || ''}”？`
        : `是否确认删除已选中的 ${roleIds.length} 个角色？`,
    okButtonProps: {
      danger: true,
    },
    okText: '确定',
    title: '删除确认',
    async onOk() {
      await deleteRoles(roleIds);
    },
  });
}

function confirmFreezeRole(roleIds: string[], roleName?: string) {
  Modal.confirm({
    cancelText: '取消',
    content:
      roleIds.length === 1
        ? `是否确认冻结角色“${roleName || ''}”？`
        : `是否确认冻结已选中的 ${roleIds.length} 个角色？`,
    okText: '确定',
    title: '冻结确认',
    async onOk() {
      await freezeRoles(roleIds);
    },
  });
}

function handleEditRole(record: any) {
  return openEditDrawer(record as RoleManagementApi.RoleRecord);
}

function handleDeleteSingle(record: any) {
  confirmDeleteRole([record.id], record.name);
}

function handleFreezeSingle(record: any) {
  confirmFreezeRole([record.id], record.name);
}

function handleBatchDelete() {
  confirmDeleteRole(selectedRoles.value.map((role) => role.id));
}

function handleBatchFreeze() {
  confirmFreezeRole(selectedRoles.value.map((role) => role.id));
}

function getRowClassName(record: any) {
  if (record.isSystem) {
    return 'role-row-system';
  }

  if (record.status === 0) {
    return 'role-row-frozen';
  }

  return '';
}

onMounted(async () => {
  await loadRoles();
});
</script>

<template>
  <Page auto-content-height content-class="overflow-hidden !p-4">
    <div class="flex h-full min-h-0 flex-col gap-4">
      <div
        class="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-border/70 bg-[linear-gradient(135deg,rgba(24,119,255,0.14),rgba(15,23,42,0.02))] px-4 py-3 shadow-sm"
      >
        <div class="flex flex-wrap gap-2">
          <Tag color="blue">角色 {{ roles.length }}</Tag>
          <Tag color="green">启用 {{ enabledRoleCount }}</Tag>
          <Tag color="gold">冻结 {{ frozenRoleCount }}</Tag>
        </div>
        <span class="text-xs text-muted-foreground">
          表格化维护角色数据，菜单树授权统一收敛到右侧抽屉
        </span>
      </div>

      <Card :bordered="false" class="min-h-0 flex-1 overflow-hidden shadow-sm">
        <div class="flex h-full min-h-0 flex-col gap-4">
          <div
            class="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-border/70 bg-muted/20 px-4 py-3"
          >
            <div class="flex flex-wrap items-center gap-2">
              <Button type="primary" @click="openCreateDrawer">新增角色</Button>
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
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <div
                class="rounded-2xl border border-border/70 bg-card px-3 py-2 text-sm text-muted-foreground"
              >
                已选 {{ selectedCount }} 项
              </div>
              <Input
                :allow-clear="true"
                :value="roleKeyword"
                class="w-[280px]"
                placeholder="搜索角色名、角色 ID 或备注"
                @update:value="(value) => updateRoleKeyword(String(value ?? ''))"
              />
            </div>
          </div>

          <div class="min-h-0 flex-1 overflow-hidden rounded-[24px] border border-border/70">
            <Table
              :columns="columns"
              :data-source="filteredRoles"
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

                <template v-else-if="column.key === 'name'">
                  <div class="flex flex-col gap-1">
                    <div class="flex items-center gap-2">
                      <span class="font-medium text-foreground">{{ record.name }}</span>
                      <Tag v-if="record.isSystem" color="gold">系统角色</Tag>
                    </div>
                    <span class="text-xs text-muted-foreground">
                      {{ record.remark || '未设置角色说明' }}
                    </span>
                  </div>
                </template>

                <template v-else-if="column.key === 'code'">
                  <span class="font-mono text-sm text-foreground">{{ record.code }}</span>
                </template>

                <template v-else-if="column.key === 'status'">
                  <Tag :color="record.status === 1 ? 'success' : 'default'">
                    {{ record.status === 1 ? '启用' : '冻结' }}
                  </Tag>
                </template>

                <template v-else-if="column.key === 'remark'">
                  <span class="text-sm text-muted-foreground">
                    {{ record.remark || '--' }}
                  </span>
                </template>

                <template v-else-if="column.key === 'operation'">
                  <div class="flex items-center gap-1">
                    <Button
                      size="small"
                      type="link"
                      @click="handleEditRole(record)"
                    >
                      编辑
                    </Button>
                    <Button
                      size="small"
                      type="link"
                      danger
                      :disabled="record.isSystem"
                      @click="handleDeleteSingle(record)"
                    >
                      删除
                    </Button>
                    <Button
                      size="small"
                      type="link"
                      :disabled="record.isSystem || record.status === 0"
                      @click="handleFreezeSingle(record)"
                    >
                      冻结
                    </Button>
                  </div>
                </template>
              </template>
            </Table>
          </div>
        </div>
      </Card>
    </div>

    <RoleEditorDrawer
      :loading="drawerLoading"
      :mode="drawerMode"
      :model="roleDraft"
      :only-checked="permissionOnlyChecked"
      :open="drawerOpen"
      :permission-expanded-keys="permissionExpandedKeys"
      :permission-keyword="permissionKeyword"
      :permission-summary="permissionSummary"
      :saving="saving"
      :tree="permissionTree"
      @close="closeDrawer"
      @save="saveRole"
      @update:checked-keys="updateDraftPermissionIds"
      @update:expanded-keys="updatePermissionExpandedKeys"
      @update:keyword="updatePermissionKeyword"
      @update:model="updateRoleDraft"
      @update:only-checked="updatePermissionOnlyChecked"
    />
  </Page>
</template>

<style scoped>
:deep(.role-row-frozen > td) {
  background: rgba(148, 163, 184, 0.08);
}

:deep(.role-row-system > td) {
  background: rgba(250, 173, 20, 0.08);
}

:deep(.role-row-frozen:hover > td) {
  background: rgba(148, 163, 184, 0.12);
}

:deep(.role-row-system:hover > td) {
  background: rgba(250, 173, 20, 0.12);
}
</style>
