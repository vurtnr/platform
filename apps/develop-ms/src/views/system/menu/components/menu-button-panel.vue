<script setup lang="ts">
import { computed, ref } from 'vue';

import { Button, Empty, Modal, Tag } from 'antdv-next';

import { $t } from '#/locales';

import {
  getNodeTitle,
  toMenuManagementDraft,
} from '../menu-management.helper';
import type {
  MenuManagementDraft,
  MenuManagementNode,
} from '../menu-management.helper';
import MenuButtonModal from './menu-button-modal.vue';

const props = withDefaults(
  defineProps<{
    busy?: boolean;
    buttons: MenuManagementNode[];
    canCreate: boolean;
    canDelete: boolean;
    canEdit: boolean;
    roleOptions: Array<{ label: string; value: string }>;
    saveButtonDraft: (
      draft: MenuManagementDraft,
      buttonId?: number,
    ) => Promise<boolean>;
    selectedMenu: MenuManagementNode;
    deleteButton: (id: number) => Promise<boolean>;
  }>(),
  {
    busy: false,
  },
);

function createButtonDraft(): MenuManagementDraft {
  return {
    affixTab: false,
    authCode: '',
    component: '',
    hideInMenu: false,
    icon: '',
    iframeSrc: '',
    keepAlive: false,
    link: '',
    name: '',
    path: '',
    pid: props.selectedMenu.id,
    remark: '',
    roles: [...(props.selectedMenu.roles ?? [])],
    status: 1,
    title: '',
    type: 'button',
  };
}

const modalOpen = ref(false);
const modalMode = ref<'create' | 'edit'>('create');
const editingButtonId = ref<number>();
const currentDraft = ref<MenuManagementDraft | null>(null);

const hasButtons = computed(() => props.buttons.length > 0);

function openCreate() {
  modalMode.value = 'create';
  editingButtonId.value = undefined;
  currentDraft.value = createButtonDraft();
  modalOpen.value = true;
}

function openEdit(button: MenuManagementNode) {
  modalMode.value = 'edit';
  editingButtonId.value = button.id;
  currentDraft.value = toMenuManagementDraft(button);
  modalOpen.value = true;
}

function confirmDelete(button: MenuManagementNode) {
  Modal.confirm({
    content: `删除后会立即刷新当前登录态中的按钮权限码：${button.authCode}`,
    okButtonProps: {
      danger: true,
    },
    okText: $t('common.delete'),
    title: $t('ui.actionMessage.deleteConfirm', [$t(getNodeTitle(button))]),
    async onOk() {
      await props.deleteButton(button.id);
    },
  });
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div
      class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/40 px-3 py-2"
    >
      <div>
        <div class="text-sm font-medium text-foreground">
          {{ $t(getNodeTitle(selectedMenu)) }}
        </div>
        <div class="text-xs text-muted-foreground">
          {{ selectedMenu.path }}
        </div>
      </div>
      <Button type="primary" :disabled="!canCreate" @click="openCreate">
        新增按钮权限
      </Button>
    </div>

    <div
      v-if="!hasButtons"
      class="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/30"
    >
      <Empty description="当前菜单还没有按钮权限，新增后会实时更新 authCode。" />
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="button in buttons"
        :key="button.id"
        class="rounded-2xl border border-border/70 bg-card px-4 py-3"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="truncate text-sm font-medium text-foreground">
                {{ $t(getNodeTitle(button)) }}
              </span>
              <Tag :color="button.status === 1 ? 'green' : 'default'">
                {{
                  button.status === 1
                    ? $t('common.enabled')
                    : $t('common.disabled')
                }}
              </Tag>
            </div>
            <div class="mt-1 break-all text-xs text-muted-foreground">
              {{ button.authCode }}
            </div>
            <div v-if="button.roles?.length" class="mt-3 flex flex-wrap gap-2">
              <Tag v-for="role in button.roles" :key="role" bordered>
                {{ role }}
              </Tag>
            </div>
            <div
              v-if="button.remark"
              class="mt-3 rounded-xl bg-muted/50 px-3 py-2 text-xs text-muted-foreground"
            >
              {{ button.remark }}
            </div>
          </div>
          <div class="flex items-center gap-2">
            <Button
              v-if="canEdit"
              size="small"
              type="text"
              @click="openEdit(button)"
            >
              {{ $t('common.edit') }}
            </Button>
            <Button
              v-if="canDelete"
              danger
              size="small"
              type="text"
              @click="confirmDelete(button)"
            >
              {{ $t('common.delete') }}
            </Button>
          </div>
        </div>
      </div>
    </div>

    <MenuButtonModal
      v-model:open="modalOpen"
      :busy="busy"
      :button-id="editingButtonId"
      :mode="modalMode"
      :model="currentDraft"
      :role-options="roleOptions"
      :save-draft="saveButtonDraft"
    />
  </div>
</template>
