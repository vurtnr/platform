<script setup lang="ts">
import { computed, h } from 'vue';

import type { MenuManagementApi } from '#/api';
import { $t } from '#/locales';

import { Button, Empty, Input, Spin, Switch, Tag, Tree } from 'antdv-next';

const props = withDefaults(
  defineProps<{
    checkedKeys: number[];
    expandedKeys: number[];
    keyword: string;
    loading?: boolean;
    onlyChecked: boolean;
    saving?: boolean;
    showSaveButton?: boolean;
    selectedRoleId?: string;
    tree: MenuManagementApi.MenuManagementNode[];
  }>(),
  {
    loading: false,
    saving: false,
    showSaveButton: true,
    selectedRoleId: undefined,
  },
);

const emit = defineEmits<{
  save: [];
  'update:checkedKeys': [keys: number[]];
  'update:expandedKeys': [keys: number[]];
  'update:keyword': [value: string];
  'update:onlyChecked': [value: boolean];
}>();

function matchesKeyword(node: MenuManagementApi.MenuManagementNode, keyword: string) {
  const normalizedKeyword = keyword.trim().toLowerCase();
  const translatedTitle = node.meta?.title ? $t(node.meta.title) : '';

  if (!normalizedKeyword) {
    return true;
  }

  return [
    node.authCode,
    node.meta?.title,
    translatedTitle,
    node.name,
    node.path,
  ].some((value) => value?.toLowerCase().includes(normalizedKeyword));
}

function getAllTreeKeys(nodes: MenuManagementApi.MenuManagementNode[]) {
  const keys: number[] = [];

  const visit = (items: MenuManagementApi.MenuManagementNode[]) => {
    for (const item of items) {
      keys.push(item.id);
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };

  visit(nodes);

  return keys;
}

function filterTree(
  nodes: MenuManagementApi.MenuManagementNode[],
  checkedKeySet: Set<number>,
  keyword: string,
  onlyChecked: boolean,
): MenuManagementApi.MenuManagementNode[] {
  return nodes.flatMap((node) => {
    const filteredChildren = node.children?.length
      ? filterTree(node.children, checkedKeySet, keyword, onlyChecked)
      : undefined;
    const isChecked = checkedKeySet.has(node.id);
    const visibleByChecked = !onlyChecked || isChecked || !!filteredChildren?.length;
    const visibleByKeyword =
      !keyword.trim() || matchesKeyword(node, keyword) || !!filteredChildren?.length;

    if (!visibleByChecked || !visibleByKeyword) {
      return [];
    }

    return [
      {
        ...node,
        children: filteredChildren?.length ? filteredChildren : undefined,
      },
    ];
  });
}

function getTypeColor(type: MenuManagementApi.MenuManagementNodeType) {
  switch (type) {
    case 'button': {
      return 'gold';
    }
    case 'catalog': {
      return 'blue';
    }
    default: {
      return 'green';
    }
  }
}

function getTypeLabel(type: MenuManagementApi.MenuManagementNodeType) {
  switch (type) {
    case 'button': {
      return '按钮';
    }
    case 'catalog': {
      return '目录';
    }
    default: {
      return '菜单';
    }
  }
}

const checkedKeySet = computed(() => new Set(props.checkedKeys));
const allTreeKeys = computed(() => getAllTreeKeys(props.tree));
const visibleTree = computed(() =>
  filterTree(props.tree, checkedKeySet.value, props.keyword, props.onlyChecked),
);
const treeData = computed(() => {
  const mapNode = (
    node: MenuManagementApi.MenuManagementNode,
  ): MenuManagementApi.MenuManagementNode & { children?: any[]; key: number } => ({
    ...node,
    children: node.children?.map(mapNode),
    key: node.id,
  });

  return visibleTree.value.map(mapNode);
});

function renderTreeTitle(node: Record<string, any>) {
  const currentNode = node as MenuManagementApi.MenuManagementNode;

  return h('div', { class: 'flex min-w-0 items-center gap-2' }, [
    h(
      'span',
      { class: 'truncate text-sm font-medium text-foreground' },
      $t(currentNode.meta?.title ?? currentNode.name),
    ),
    h(
      Tag,
      {
        bordered: false,
        color: getTypeColor(currentNode.type),
      },
      {
        default: () => getTypeLabel(currentNode.type),
      },
    ),
  ]);
}

function onCheck(value: any) {
  const keys = Array.isArray(value) ? value : value?.checked;

  emit(
    'update:checkedKeys',
    (keys ?? []).map((item: unknown) => Number(item)).filter(Number.isFinite),
  );
}

function onExpand(keys: Array<number | string>) {
  emit(
    'update:expandedKeys',
    keys.map((item) => Number(item)).filter(Number.isFinite),
  );
}

function onOnlyCheckedChange(value: unknown) {
  emit('update:onlyChecked', Boolean(value));
}
</script>

<template>
  <div class="flex min-h-[260px] flex-col gap-3">
    <div class="flex flex-col gap-3 rounded-2xl border border-border/70 bg-muted/20 px-3 py-3">
      <div class="flex flex-wrap gap-2">
        <Button class="expand-all" @click="emit('update:expandedKeys', allTreeKeys)">
          展开全部
        </Button>
        <Button @click="emit('update:expandedKeys', [])">收起全部</Button>
        <Button
          v-if="showSaveButton"
          type="primary"
          :disabled="!selectedRoleId"
          :loading="saving"
          @click="emit('save')"
        >
          保存授权
        </Button>
      </div>

      <div class="grid gap-3 lg:grid-cols-[minmax(0,1fr)_148px]">
        <Input
          :allow-clear="true"
          :value="keyword"
          placeholder="搜索目录、菜单、按钮或权限码"
          @update:value="(value) => emit('update:keyword', value)"
        />

        <div class="flex items-center justify-between rounded-2xl border border-border/70 bg-card px-3 py-2">
          <span class="text-sm text-muted-foreground">仅看已选</span>
          <Switch
            :checked="onlyChecked"
            @update:checked="onOnlyCheckedChange"
          />
        </div>
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto pr-1">
      <div v-if="loading" class="flex min-h-[220px] items-center justify-center">
        <Spin />
      </div>

      <Empty
        v-else-if="!selectedRoleId"
        description="先在左侧选择一个角色，再维护菜单与按钮授权"
      />

      <Empty
        v-else-if="!treeData.length"
        description="当前过滤条件下没有可展示的权限节点"
      />

      <Tree
        v-else
        checkable
        block-node
        default-expand-all
        :checked-keys="checkedKeys"
        :expanded-keys="expandedKeys"
        :tree-data="treeData"
        :title-render="renderTreeTitle"
        @check="onCheck"
        @expand="onExpand"
      />
    </div>
  </div>
</template>
