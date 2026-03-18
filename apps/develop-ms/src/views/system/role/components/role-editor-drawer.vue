<script setup lang="ts">
import { computed } from 'vue';

import { Button, Drawer, Empty, Form, FormItem, Input, Switch, Tag, TextArea } from 'antdv-next';

import type { MenuManagementApi } from '#/api';
import { $t } from '#/locales';

import type { RoleManagementDraft } from '../role-management.helper';

import RolePermissionTree from './role-permission-tree.vue';

const props = withDefaults(
  defineProps<{
    loading?: boolean;
    mode: 'create' | 'edit';
    model: RoleManagementDraft;
    onlyChecked: boolean;
    open: boolean;
    permissionExpandedKeys: number[];
    permissionKeyword: string;
    permissionSummary: {
      buttonCount: number;
      catalogCount: number;
      menuCount: number;
    };
    saving?: boolean;
    tree: MenuManagementApi.MenuManagementNode[];
  }>(),
  {
    loading: false,
    saving: false,
  },
);

const emit = defineEmits<{
  close: [];
  save: [];
  'update:model': [patch: Partial<Pick<RoleManagementDraft, 'name' | 'remark' | 'status'>>];
  'update:checkedKeys': [keys: number[]];
  'update:expandedKeys': [keys: number[]];
  'update:keyword': [value: string];
  'update:onlyChecked': [value: boolean];
}>();

const generatedRoleCode = computed(() => props.model.code || '--');
const drawerTitle = computed(() =>
  props.mode === 'create' ? '新增角色' : '编辑角色',
);
const permissionSelectionId = computed(() => props.model.id ?? 'draft-role');
</script>

<template>
  <Drawer
    :body-style="{ padding: '20px 20px 12px' }"
    :footer-style="{ padding: '14px 20px' }"
    :open="open"
    :title="drawerTitle"
    :width="720"
    @close="emit('close')"
  >
    <div class="flex h-full min-h-0 flex-col gap-4">
      <div
        class="rounded-[28px] border border-border/70 bg-[linear-gradient(135deg,rgba(24,119,255,0.12),rgba(15,23,42,0.02))] px-4 py-4"
      >
        <div class="flex flex-wrap items-center gap-2">
          <Tag color="blue">{{ mode === 'create' ? '新建草稿' : '角色编辑' }}</Tag>
          <Tag v-if="model.isSystem" color="gold">系统角色</Tag>
        </div>
        <div class="mt-3 text-sm text-muted-foreground">
          角色 ID 根据角色名称自动生成，创建后保持稳定；菜单树勾选结果会随保存一并提交。
        </div>
      </div>

      <div v-if="loading" class="flex min-h-[420px] items-center justify-center">
        <Empty description="角色数据加载中" />
      </div>

      <template v-else>
        <Form layout="vertical">
          <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
            <FormItem :label="$t('system.role.name')">
              <Input
                :value="model.name"
                allow-clear
                placeholder="例如：运营经理"
                @update:value="(value) => emit('update:model', { name: String(value ?? '') })"
              />
            </FormItem>

            <FormItem :label="$t('system.role.roleId')">
              <Input
                :value="generatedRoleCode"
                disabled
              />
            </FormItem>
          </div>

          <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
            <FormItem label="备注">
              <TextArea
                :auto-size="{ minRows: 3, maxRows: 5 }"
                :value="model.remark"
                placeholder="补充该角色的职责边界、适用业务线或协作说明"
                @update:value="(value) => emit('update:model', { remark: String(value ?? '') })"
              />
            </FormItem>

            <FormItem label="角色状态">
              <div
                class="flex h-[112px] items-center justify-between rounded-2xl border border-border/70 bg-muted/20 px-4"
              >
                <div>
                  <div class="text-sm font-medium text-foreground">
                    {{ model.status === 1 ? '启用中' : '已冻结' }}
                  </div>
                  <div class="mt-1 text-xs text-muted-foreground">
                    冻结后角色保留配置，但不可继续用于授权放行
                  </div>
                </div>
                <Switch
                  :checked="model.status === 1"
                  :disabled="model.isSystem"
                  @update:checked="
                    (value) => emit('update:model', { status: value ? 1 : 0 })
                  "
                />
              </div>
            </FormItem>
          </div>
        </Form>

        <div class="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div class="rounded-[28px] border border-border/70 bg-card p-4 shadow-sm">
            <div class="mb-3 flex items-center justify-between gap-3">
              <div>
                <div class="text-sm font-semibold text-foreground">菜单授权树</div>
                <div class="mt-1 text-xs text-muted-foreground">
                  勾选目录、菜单和按钮权限，保存时统一写入当前角色。
                </div>
              </div>
              <Tag color="processing">RBAC</Tag>
            </div>

            <RolePermissionTree
              :checked-keys="model.permissionIds"
              :expanded-keys="permissionExpandedKeys"
              :keyword="permissionKeyword"
              :loading="loading"
              :only-checked="onlyChecked"
              :saving="saving"
              :selected-role-id="permissionSelectionId"
              :show-save-button="false"
              :tree="tree"
              @update:checked-keys="(keys) => emit('update:checkedKeys', keys)"
              @update:expanded-keys="(keys) => emit('update:expandedKeys', keys)"
              @update:keyword="(value) => emit('update:keyword', value)"
              @update:only-checked="(value) => emit('update:onlyChecked', value)"
            />
          </div>

          <div class="rounded-[28px] border border-border/70 bg-card p-4 shadow-sm">
            <div class="text-sm font-semibold text-foreground">授权摘要</div>
            <div class="mt-4 grid gap-3">
              <div class="rounded-2xl bg-blue-50 px-4 py-3 text-blue-700">
                <div class="text-xs">目录</div>
                <div class="mt-1 text-2xl font-semibold">
                  {{ permissionSummary.catalogCount }}
                </div>
              </div>
              <div class="rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700">
                <div class="text-xs">菜单</div>
                <div class="mt-1 text-2xl font-semibold">
                  {{ permissionSummary.menuCount }}
                </div>
              </div>
              <div class="rounded-2xl bg-amber-50 px-4 py-3 text-amber-700">
                <div class="text-xs">按钮</div>
                <div class="mt-1 text-2xl font-semibold">
                  {{ permissionSummary.buttonCount }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <Button @click="emit('close')">{{ $t('common.cancel') }}</Button>
        <Button type="primary" :loading="saving" @click="emit('save')">
          {{ mode === 'create' ? $t('common.create') : $t('common.edit') }}
        </Button>
      </div>
    </template>
  </Drawer>
</template>
