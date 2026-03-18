<script setup lang="ts">
import type { FormInstance } from 'antdv-next';

import { nextTick, reactive, ref, watch } from 'vue';

import type { RoleManagementApi } from '#/api';

import { Button, Card, Empty, Form, FormItem, Input, Switch, Tag, TextArea } from 'antdv-next';

import type { RoleManagementDraft } from '../role-management.helper';

const props = withDefaults(
  defineProps<{
    loading?: boolean;
    model: null | RoleManagementDraft;
    selectedRole: null | RoleManagementApi.RoleRecord;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  delete: [];
  save: [];
  'update:model': [draft: RoleManagementDraft];
}>();

const formRef = ref<FormInstance>();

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

const formState = reactive(createEmptyDraft());

watch(
  () => props.model,
  (value) => {
    Object.assign(formState, createEmptyDraft(), value ?? createEmptyDraft());
    nextTick(() => {
      formRef.value?.clearValidate();
    });
  },
  {
    deep: true,
    immediate: true,
  },
);

watch(
  formState,
  () => {
    emit('update:model', { ...formState });
  },
  { deep: true },
);
</script>

<template>
  <Card :bordered="false" class="shadow-sm">
    <template #title>
      <div class="flex flex-wrap items-center gap-2">
        <span>角色信息</span>
        <Tag v-if="selectedRole?.isSystem" color="gold">系统角色</Tag>
        <Tag v-if="selectedRole" :color="selectedRole.status === 1 ? 'green' : 'default'">
          {{ selectedRole.status === 1 ? '启用中' : '已停用' }}
        </Tag>
      </div>
    </template>

    <div v-if="!model" class="flex min-h-[260px] items-center justify-center">
      <Empty description="从左侧选择角色，或创建一个新的角色草稿" />
    </div>

    <div v-else class="flex flex-col gap-4">
      <div
        class="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-muted/30 px-3 py-2"
      >
        <Tag color="blue">{{ formState.code || 'new-role' }}</Tag>
        <span class="text-sm text-muted-foreground">
          角色基础信息和开关会在这里统一维护
        </span>
      </div>

      <Form ref="formRef" layout="vertical" :model="formState">
        <div class="grid gap-4 md:grid-cols-2">
          <FormItem label="角色名称" name="name">
            <Input v-model:value="formState.name" allow-clear placeholder="例如：运营经理" />
          </FormItem>

          <FormItem label="角色编码" name="code">
            <Input
              v-model:value="formState.code"
              allow-clear
              :disabled="!!selectedRole?.isSystem"
              placeholder="例如：ops-manager"
            />
          </FormItem>
        </div>

        <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px]">
          <FormItem label="备注" name="remark">
            <TextArea
              v-model:value="formState.remark"
              :auto-size="{ minRows: 3, maxRows: 5 }"
              placeholder="补充该角色的职责范围和注意事项"
            />
          </FormItem>

          <FormItem label="角色状态" name="status">
            <div class="rounded-2xl border border-border/70 bg-card px-3 py-3">
              <Switch
                :checked="formState.status === 1"
                checked-children="启用"
                un-checked-children="停用"
                @update:checked="(value) => (formState.status = value ? 1 : 0)"
              />
            </div>
          </FormItem>
        </div>
      </Form>

      <div class="flex flex-wrap items-center justify-end gap-2">
        <Button :loading="loading" type="primary" @click="emit('save')">
          保存角色
        </Button>
        <Button
          danger
          :disabled="!selectedRole || selectedRole.isSystem"
          @click="emit('delete')"
        >
          删除角色
        </Button>
      </div>
    </div>
  </Card>
</template>
