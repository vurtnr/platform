<script setup lang="ts">
import { computed, h } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { Button, Empty, Spin, Tag, Tree } from 'antdv-next';

import { $t } from '#/locales';

import {
  getNodeIcon,
  getNodeTitle,
  resolveTreeDropPayload,
} from '../menu-management.helper';
import type {
  MenuManagementNode,
  MenuManagementSortPayload,
  MenuTreeDropEvent,
} from '../menu-management.helper';

const props = withDefaults(
  defineProps<{
    busy?: boolean;
    canCreate: boolean;
    canDelete: boolean;
    canEdit: boolean;
    expandedKeys: number[];
    loading?: boolean;
    selectedId?: number;
    tree: MenuManagementNode[];
  }>(),
  {
    busy: false,
    loading: false,
    selectedId: undefined,
  },
);

const emit = defineEmits<{
  'create-child': [payload: { parentId: number; type: 'catalog' | 'menu' }];
  'delete-node': [id: number];
  'drop-node': [payload: MenuManagementSortPayload];
  'edit-node': [id: number];
  select: [id: number];
  'update:expandedKeys': [keys: number[]];
}>();

const selectedKeys = computed(() =>
  typeof props.selectedId === 'number' ? [props.selectedId] : [],
);
const treeData = computed<
  Array<MenuManagementNode & { children?: any[]; key: number }>
>(() => {
  const mapNode = (
    node: MenuManagementNode,
  ): MenuManagementNode & { children?: any[]; key: number } => ({
    ...node,
    children: node.children?.map(mapNode),
    key: node.id,
  });

  return props.tree.map(mapNode);
});

function getNodeTypeLabel(node: MenuManagementNode) {
  switch (node.type) {
    case 'catalog': {
      return $t('system.menu.typeCatalog');
    }
    case 'embedded': {
      return $t('system.menu.typeEmbedded');
    }
    case 'link': {
      return $t('system.menu.typeLink');
    }
    default: {
      return $t('system.menu.typeMenu');
    }
  }
}

function getNodeTypeColor(type: MenuManagementNode['type']) {
  switch (type) {
    case 'catalog': {
      return 'blue';
    }
    case 'embedded': {
      return 'gold';
    }
    case 'link': {
      return 'default';
    }
    default: {
      return 'green';
    }
  }
}

function onExpand(keys: Array<number | string>) {
  emit(
    'update:expandedKeys',
    keys.map((key) => Number(key)).filter((key) => Number.isFinite(key)),
  );
}

function onSelect(keys: Array<number | string>) {
  const id = Number(keys[0]);
  if (Number.isFinite(id)) {
    emit('select', id);
  }
}

function onDrop(info: MenuTreeDropEvent) {
  const payload = resolveTreeDropPayload(info);

  if (payload) {
    emit('drop-node', payload);
  }
}

function renderTreeTitle(node: Record<string, any>) {
  const currentNode = node as MenuManagementNode;

  return h('div', { class: 'menu-tree-node flex min-w-0 items-start gap-3' }, [
    h(
      'div',
      {
        class:
          'flex size-8 flex-none items-center justify-center rounded-xl bg-muted text-muted-foreground',
      },
      [h(IconifyIcon, { class: 'size-4', icon: getNodeIcon(currentNode) })],
    ),
    h('div', { class: 'flex min-w-0 flex-1 flex-col overflow-hidden' }, [
      h('div', { class: 'flex min-w-0 items-center gap-2' }, [
        h(
          'span',
          { class: 'truncate text-sm font-medium text-foreground' },
          $t(getNodeTitle(currentNode)),
        ),
        h(
          Tag,
          {
            bordered: false,
            color: getNodeTypeColor(currentNode.type),
          },
          {
            default: () => getNodeTypeLabel(currentNode),
          },
        ),
      ]),
      h(
        'div',
        { class: 'mt-1 truncate text-xs text-muted-foreground' },
        currentNode.path || currentNode.name,
      ),
      h(
        'div',
        { class: 'tree-actions mt-2 flex flex-wrap items-center gap-1.5' },
        [
          props.canCreate && currentNode.type === 'catalog'
            ? h(
                Button,
                {
                  class: 'px-1.5 text-xs',
                  size: 'small',
                  type: 'text',
                  onClick: (event: MouseEvent) => {
                    event.stopPropagation();
                    emit('create-child', {
                      parentId: currentNode.id,
                      type: 'catalog',
                    });
                  },
                },
                {
                  default: () => '子目录',
                },
              )
            : null,
          props.canCreate && currentNode.type === 'catalog'
            ? h(
                Button,
                {
                  class: 'px-1.5 text-xs',
                  size: 'small',
                  type: 'text',
                  onClick: (event: MouseEvent) => {
                    event.stopPropagation();
                    emit('create-child', {
                      parentId: currentNode.id,
                      type: 'menu',
                    });
                  },
                },
                {
                  default: () => '子菜单',
                },
              )
            : null,
          props.canEdit
            ? h(
                Button,
                {
                  class: 'px-1.5 text-xs',
                  size: 'small',
                  type: 'text',
                  onClick: (event: MouseEvent) => {
                    event.stopPropagation();
                    emit('edit-node', currentNode.id);
                  },
                },
                {
                  default: () => $t('common.edit'),
                },
              )
            : null,
          props.canDelete
            ? h(
                Button,
                {
                  class: 'px-1.5 text-xs',
                  danger: true,
                  size: 'small',
                  type: 'text',
                  onClick: (event: MouseEvent) => {
                    event.stopPropagation();
                    emit('delete-node', currentNode.id);
                  },
                },
                {
                  default: () => $t('common.delete'),
                },
              )
            : null,
        ].filter(Boolean),
      ),
    ]),
  ]);
}
</script>

<template>
  <Spin :spinning="loading || busy" wrapper-class-name="min-h-0">
    <Tree
      v-if="tree.length > 0"
      block-node
      draggable
      :expanded-keys="expandedKeys"
      :field-names="{ children: 'children', key: 'key', title: 'name' }"
      :selected-keys="selectedKeys"
      :show-icon="false"
      :tree-data="treeData"
      :title-render="renderTreeTitle"
      @drop="onDrop"
      @expand="onExpand"
      @select="onSelect"
    />
    <div
      v-else
      class="flex min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/30"
    >
      <Empty :description="$t('common.noData')" />
    </div>
  </Spin>
</template>

<style scoped>
:deep(.ant-spin-nested-loading),
:deep(.ant-spin-container) {
  min-height: 0;
}

:deep(.ant-tree-node-content-wrapper) {
  width: 100%;
  padding-inline: 0;
}

:deep(.ant-tree-title) {
  width: 100%;
}

:deep(.tree-actions) {
  max-height: 0;
  overflow: hidden;
  opacity: 0;
  transition: max-height 0.2s ease, opacity 0.2s ease;
}

:deep(.ant-tree-node-content-wrapper:hover .tree-actions),
:deep(.ant-tree-node-content-wrapper.ant-tree-node-selected .tree-actions) {
  max-height: 48px;
  opacity: 1;
}
</style>
