<script setup lang="ts">
import { Button, Input } from 'antdv-next';

import { $t } from '#/locales';

const props = withDefaults(
  defineProps<{
    canCreate: boolean;
    keyword: string;
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  'collapse-all': [];
  'create-catalog': [];
  'create-menu': [];
  'expand-all': [];
  refresh: [];
  'update:keyword': [value: string];
}>();
</script>

<template>
  <div
    class="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="flex flex-wrap gap-2">
      <Button
        type="primary"
        :disabled="!canCreate"
        @click="emit('create-catalog')"
      >
        {{ $t('ui.actionTitle.create', [$t('system.menu.typeCatalog')]) }}
      </Button>
      <Button
        type="primary"
        ghost
        :disabled="!canCreate"
        @click="emit('create-menu')"
      >
        {{ $t('ui.actionTitle.create', [$t('system.menu.typeMenu')]) }}
      </Button>
      <Button @click="emit('expand-all')">展开全部</Button>
      <Button @click="emit('collapse-all')">收起全部</Button>
      <Button :loading="loading" @click="emit('refresh')">
        {{ $t('common.refresh') }}
      </Button>
    </div>
    <Input
      class="sm:max-w-80"
      :allow-clear="true"
      :value="keyword"
      placeholder="搜索标题、路径或权限码"
      @update:value="(value) => emit('update:keyword', value)"
    />
  </div>
</template>
