<script setup lang="ts">
import type { RoleManagementApi } from '#/api';

import { Card, Tag } from 'antdv-next';

const props = defineProps<{
  selectedRole: null | RoleManagementApi.RoleRecord;
  summary: {
    buttonCount: number;
    catalogCount: number;
    menuCount: number;
  };
}>();
</script>

<template>
  <Card :bordered="false" class="shadow-sm">
    <template #title>授权摘要</template>

    <div class="flex flex-col gap-4">
      <div class="grid grid-cols-3 gap-2">
        <div class="rounded-2xl bg-blue-50 px-3 py-3 text-center">
          <div class="text-xs text-blue-700">目录</div>
          <div class="mt-1 text-lg font-semibold text-blue-900">
            {{ summary.catalogCount }}
          </div>
        </div>
        <div class="rounded-2xl bg-emerald-50 px-3 py-3 text-center">
          <div class="text-xs text-emerald-700">菜单</div>
          <div class="mt-1 text-lg font-semibold text-emerald-900">
            {{ summary.menuCount }}
          </div>
        </div>
        <div class="rounded-2xl bg-amber-50 px-3 py-3 text-center">
          <div class="text-xs text-amber-700">按钮</div>
          <div class="mt-1 text-lg font-semibold text-amber-900">
            {{ summary.buttonCount }}
          </div>
        </div>
      </div>

      <div
        class="rounded-2xl border border-border/70 bg-muted/30 px-3 py-3 text-sm text-muted-foreground"
      >
        <div class="font-medium text-foreground">
          {{ selectedRole?.name || '未选择角色' }}
        </div>
        <div class="mt-1">
          当前阶段先完成工作台骨架，下一节接入统一权限树与实时统计。
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <Tag color="blue">目录先行</Tag>
        <Tag color="green">菜单联动</Tag>
        <Tag color="gold">按钮细粒度</Tag>
      </div>
    </div>
  </Card>
</template>
