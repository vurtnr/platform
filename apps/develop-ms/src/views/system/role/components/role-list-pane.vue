<script setup lang="ts">
import type { RoleManagementApi } from '#/api';

import { Button, Card, Empty, Input, Tag } from 'antdv-next';

const props = withDefaults(
  defineProps<{
    canCreate?: boolean;
    keyword: string;
    loading?: boolean;
    roles: RoleManagementApi.RoleRecord[];
    selectedRoleId?: string;
  }>(),
  {
    canCreate: true,
    loading: false,
    selectedRoleId: undefined,
  },
);

const emit = defineEmits<{
  create: [];
  select: [roleId: string];
  'update:keyword': [value: string];
}>();

function getStatusColor(status: 0 | 1) {
  return status === 1 ? 'green' : 'default';
}

function getStatusLabel(status: 0 | 1) {
  return status === 1 ? '启用' : '停用';
}
</script>

<template>
  <Card :bordered="false" class="role-list-pane min-h-0 shadow-sm">
    <template #title>
      <div class="flex items-center justify-between gap-2">
        <span>角色列表</span>
        <Tag color="blue">{{ roles.length }}</Tag>
      </div>
    </template>

    <div class="flex h-full min-h-0 flex-col gap-3">
      <div class="flex flex-wrap gap-2">
        <Button type="primary" :disabled="!canCreate" @click="emit('create')">
          新建角色
        </Button>
      </div>

      <Input
        :allow-clear="true"
        :value="keyword"
        placeholder="搜索角色名、编码或备注"
        @update:value="(value) => emit('update:keyword', value)"
      />

      <div class="min-h-0 flex-1 overflow-y-auto pr-1">
        <Empty
          v-if="!roles.length && !loading"
          description="暂无角色，点击上方按钮创建"
        />

        <div v-else class="flex flex-col gap-2">
          <button
            v-for="role in roles"
            :key="role.id"
            type="button"
            class="w-full rounded-2xl border px-3 py-3 text-left transition"
            :class="
              role.id === selectedRoleId
                ? 'border-primary bg-primary/6 shadow-sm'
                : 'border-border/70 bg-card hover:border-primary/40 hover:bg-muted/30'
            "
            @click="emit('select', role.id)"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-semibold text-foreground">
                  {{ role.name }}
                </div>
                <div class="mt-1 truncate text-xs text-muted-foreground">
                  {{ role.code }}
                </div>
              </div>

              <Tag :color="getStatusColor(role.status)">
                {{ getStatusLabel(role.status) }}
              </Tag>
            </div>

            <div class="mt-3 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
              <div class="rounded-xl bg-muted/50 px-2 py-1">
                成员 {{ role.memberCount }}
              </div>
              <div class="rounded-xl bg-muted/50 px-2 py-1">
                菜单 {{ role.menuCount }}
              </div>
              <div class="rounded-xl bg-muted/50 px-2 py-1">
                按钮 {{ role.buttonCount }}
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  </Card>
</template>
