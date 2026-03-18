<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page } from '@vben/common-ui';

import { Button, Card, Empty, Modal, Tag } from 'antdv-next';

import { $t } from '#/locales';

import {
  findMenuManagementNode,
  getWorkspaceNodeIds,
  type MenuManagementSortPayload,
} from './menu-management.helper';
import MenuButtonPanel from './components/menu-button-panel.vue';
import MenuDetailForm from './components/menu-detail-form.vue';
import MenuToolbar from './components/menu-toolbar.vue';
import MenuTreePane from './components/menu-tree-pane.vue';
import { useMenuManagement } from './use-menu-management';

type PendingIntent =
  | { id: number; kind: 'select' }
  | { kind: 'create'; sourceId?: number; type: 'catalog' | 'menu' }
  | null;

const detailFormRef = ref<{ submit: () => Promise<boolean> }>();
const hasDirtyDraft = ref(false);
const pendingIntent = ref<PendingIntent>(null);
const switchGuardOpen = ref(false);

const { hasAccessByCodes } = useAccess();
  const {
    cancelCreate,
    currentButtons,
    currentDraft,
    currentParentLabel,
    deleteButton,
    deleteNode,
  expandAll,
  formMode,
  keyword,
  loadTree,
  mutationLoading,
  roleOptions,
  saveButtonDraft,
  saveMenuDraft,
  selectNode,
  selectedId,
  selectedNode,
  setExpandedKeys,
  sortWorkspaceNode,
  startCreate,
  tree,
  treeLoading,
  visibleExpandedKeys,
  workspaceTree,
} = useMenuManagement();

const canCreate = computed(() => hasAccessByCodes(['System:Menu:Create']));
const canEdit = computed(() => hasAccessByCodes(['System:Menu:Edit']));
const canDelete = computed(() => hasAccessByCodes(['System:Menu:Delete']));

const workspaceCount = computed(() => getWorkspaceNodeIds(tree.value).length);
const buttonCount = computed(() =>
  tree.value.reduce((count, node) => count + countButtons(node), 0),
);
const canShowButtonPanel = computed(() => selectedNode.value?.type === 'menu');

function countButtons(node: (typeof tree.value)[number]): number {
  return (node.children ?? []).reduce((count, child) => {
    return count + (child.type === 'button' ? 1 : 0) + countButtons(child);
  }, 0);
}

function executeIntent(intent: Exclude<PendingIntent, null>) {
  if (intent.kind === 'select') {
    selectNode(intent.id);
    return;
  }

  startCreate(
    intent.type,
    typeof intent.sourceId === 'number'
      ? findMenuManagementNode(tree.value, intent.sourceId)
      : selectedNode.value,
  );
}

function runWithDirtyGuard(intent: Exclude<PendingIntent, null>) {
  if (!hasDirtyDraft.value) {
    executeIntent(intent);
    return;
  }

  pendingIntent.value = intent;
  switchGuardOpen.value = true;
}

function requestSelectNode(id: number) {
  if (selectedId.value === id && formMode.value === 'edit') {
    return;
  }

  runWithDirtyGuard({ id, kind: 'select' });
}

function requestCreate(type: 'catalog' | 'menu') {
  runWithDirtyGuard({ kind: 'create', type });
}

async function saveAndContinue() {
  const saved = await detailFormRef.value?.submit();

  if (!saved || !pendingIntent.value) {
    return;
  }

  const intent = pendingIntent.value;
  pendingIntent.value = null;
  switchGuardOpen.value = false;
  executeIntent(intent);
}

function discardAndContinue() {
  if (!pendingIntent.value) {
    return;
  }

  hasDirtyDraft.value = false;
  const intent = pendingIntent.value;
  pendingIntent.value = null;
  switchGuardOpen.value = false;
  executeIntent(intent);
}

function cancelGuard() {
  pendingIntent.value = null;
  switchGuardOpen.value = false;
}

function confirmDeleteNode(id: number) {
  Modal.confirm({
    content: '删除菜单节点会同步刷新当前侧栏；删除菜单时会一并删除其按钮权限。',
    okButtonProps: {
      danger: true,
    },
    okText: $t('common.delete'),
    title: $t('ui.actionMessage.deleteConfirm', [$t('system.menu.name')]),
    async onOk() {
      await deleteNode(id);
    },
  });
}

async function handleDrop(payload: MenuManagementSortPayload) {
  await sortWorkspaceNode(payload);
}

onMounted(async () => {
  await loadTree();
});
</script>

<template>
  <Page auto-content-height content-class="overflow-hidden !p-4">
    <div class="flex h-full min-h-0 flex-col gap-4">
      <div
        class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm"
      >
        <div class="flex flex-wrap gap-2">
          <Tag color="blue">结构节点 {{ workspaceCount }}</Tag>
          <Tag color="green">按钮权限 {{ buttonCount }}</Tag>
          <Tag color="gold">
            当前模式 {{ formMode === 'create' ? '新建' : '编辑' }}
          </Tag>
        </div>
        <span class="text-xs text-muted-foreground">
          拖拽排序即时生效，按钮权限与菜单节点联动维护
        </span>
      </div>

      <MenuToolbar
        :can-create="canCreate"
        :keyword="keyword"
        :loading="treeLoading || mutationLoading"
        @collapse-all="setExpandedKeys([])"
        @create-catalog="requestCreate('catalog')"
        @create-menu="requestCreate('menu')"
        @expand-all="expandAll"
        @refresh="loadTree(selectedId)"
        @update:keyword="(value) => (keyword = value)"
      />

      <div class="grid min-h-0 flex-1 gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card :bordered="false" class="menu-tree-card min-h-0 shadow-sm">
          <template #title>
            <div class="flex items-center justify-between gap-3">
              <span>菜单树</span>
              <span class="text-xs font-normal text-muted-foreground">
                左侧固定，支持拖拽调整层级
              </span>
            </div>
          </template>
          <div class="min-h-0 flex-1 overflow-y-auto pr-1">
            <MenuTreePane
              :busy="mutationLoading"
              :can-create="canCreate"
              :can-delete="canDelete"
              :can-edit="canEdit"
              :expanded-keys="visibleExpandedKeys"
              :loading="treeLoading"
              :selected-id="selectedId"
              :tree="workspaceTree"
              @create-child="({ parentId, type }) => runWithDirtyGuard({ kind: 'create', sourceId: parentId, type })"
              @delete-node="confirmDeleteNode"
              @drop-node="handleDrop"
              @edit-node="requestSelectNode"
              @select="requestSelectNode"
              @update:expandedKeys="setExpandedKeys"
            />
          </div>
        </Card>

        <div class="grid min-h-0 gap-4 overflow-y-auto pr-1">
          <Card :bordered="false" class="shadow-sm">
            <template #title>
              <div class="flex flex-wrap items-center gap-2">
                <span>
                  {{
                    formMode === 'create'
                      ? $t('ui.actionTitle.create', [$t('system.menu.name')])
                      : $t('ui.actionTitle.edit', [$t('system.menu.name')])
                  }}
                </span>
                <Tag v-if="selectedNode" color="processing">
                  {{ selectedNode.type }}
                </Tag>
              </div>
            </template>
            <MenuDetailForm
              ref="detailFormRef"
              :busy="mutationLoading"
              :mode="formMode"
              :model="currentDraft"
              :parent-label="currentParentLabel"
              :role-options="roleOptions"
              :save-draft="saveMenuDraft"
              @cancel-create="cancelCreate"
              @dirty-change="(value) => (hasDirtyDraft = value)"
            />
          </Card>

          <Card :bordered="false" class="shadow-sm">
            <template #title>按钮权限</template>
            <MenuButtonPanel
              v-if="canShowButtonPanel && selectedNode"
              :busy="mutationLoading"
              :buttons="currentButtons"
              :can-create="canCreate"
              :can-delete="canDelete"
              :can-edit="canEdit"
              :delete-button="deleteButton"
              :role-options="roleOptions"
              :save-button-draft="saveButtonDraft"
              :selected-menu="selectedNode"
            />
            <div
              v-else
              class="flex min-h-[260px] items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/30"
            >
              <Empty description="选择一个菜单节点后，在这里维护附属按钮权限。" />
            </div>
          </Card>
        </div>
      </div>
    </div>

    <Modal
      :closable="false"
      :footer="null"
      :mask-closable="false"
      :open="switchGuardOpen"
      title="切换前处理未保存内容"
    >
      <div class="space-y-4">
        <p class="text-sm text-muted-foreground">
          当前详情表单存在未保存修改。请选择保存后继续，或放弃当前改动。
        </p>
        <div class="flex justify-end gap-2">
          <Button @click="cancelGuard">{{ $t('common.cancel') }}</Button>
          <Button @click="discardAndContinue">放弃修改</Button>
          <Button type="primary" @click="saveAndContinue">
            保存并继续
          </Button>
        </div>
      </div>
    </Modal>
  </Page>
</template>

<style scoped>
.menu-tree-card {
  display: flex;
  flex-direction: column;
}

.menu-tree-card:deep(.ant-card-head) {
  flex: 0 0 auto;
}

.menu-tree-card:deep(.ant-card-body) {
  display: flex;
  min-height: 0;
  flex: 1 1 auto;
  flex-direction: column;
  padding: 12px;
}
</style>
