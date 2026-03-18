<script setup lang="ts">
import type { FormInstance } from 'antdv-next';

import { computed, nextTick, reactive, ref, watch } from 'vue';

import {
  Alert,
  Button,
  Empty,
  Form,
  FormItem,
  Input,
  Select,
  Switch,
  Tag,
  TextArea,
} from 'antdv-next';

import { $t } from '#/locales';

import type { MenuManagementDraft } from '../menu-management.helper';

const props = withDefaults(
  defineProps<{
    busy?: boolean;
    mode: 'create' | 'edit';
    model: MenuManagementDraft | null;
    parentLabel?: string;
    roleOptions: Array<{ label: string; value: string }>;
    saveDraft: (draft: MenuManagementDraft) => Promise<boolean>;
  }>(),
  {
    busy: false,
  },
);

const emit = defineEmits<{
  'cancel-create': [];
  'dirty-change': [dirty: boolean];
}>();

const formRef = ref<FormInstance>();

function createEmptyDraft(): MenuManagementDraft {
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
    pid: undefined,
    remark: '',
    roles: [],
    status: 1,
    title: '',
    type: 'menu',
  };
}

const formState = reactive(createEmptyDraft());
const snapshot = ref('');

const isCreateMode = computed(() => props.mode === 'create');
const isCatalog = computed(() => formState.type === 'catalog');
const isEmbedded = computed(() => formState.type === 'embedded');
const isLink = computed(() => formState.type === 'link');
const showLinkField = computed(() => isLink.value);
const showIframeField = computed(() => isEmbedded.value);
const showMenuSwitches = computed(() => ['embedded', 'link', 'menu'].includes(formState.type));

const rules = computed(() => ({
  component:
    formState.type === 'menu'
      ? [
          {
            message: $t('ui.formRules.required', [$t('system.menu.component')]),
            required: true,
            trigger: 'blur',
          },
        ]
      : [],
  iframeSrc: showIframeField.value
    ? [
        {
          message: $t('ui.formRules.required', ['Iframe URL']),
          required: true,
          trigger: 'blur',
        },
      ]
    : [],
  link: showLinkField.value
    ? [
        {
          message: $t('ui.formRules.required', ['URL']),
          required: true,
          trigger: 'blur',
        },
      ]
    : [],
  name: [
    {
      message: $t('ui.formRules.required', [$t('system.menu.menuName')]),
      required: true,
      trigger: 'blur',
    },
  ],
  path: [
    {
      message: $t('ui.formRules.required', [$t('system.menu.path')]),
      required: true,
      trigger: 'blur',
    },
  ],
  title: [
    {
      message: $t('ui.formRules.required', [$t('system.menu.menuTitle')]),
      required: true,
      trigger: 'blur',
    },
  ],
}));

function updateSnapshot() {
  snapshot.value = JSON.stringify(formState);
  emit('dirty-change', false);
}

function applyModel(model: MenuManagementDraft | null) {
  Object.assign(formState, createEmptyDraft(), model ?? createEmptyDraft());
  updateSnapshot();

  nextTick(() => {
    formRef.value?.clearValidate();
  });
}

watch(
  () => props.model,
  (value) => {
    applyModel(value);
  },
  {
    deep: true,
    immediate: true,
  },
);

watch(
  formState,
  () => {
    emit('dirty-change', JSON.stringify(formState) !== snapshot.value);
  },
  { deep: true },
);

async function submit() {
  if (!props.model) {
    return false;
  }

  const isValid = await formRef.value
    ?.validate()
    .then(() => true)
    .catch(() => false);

  if (!isValid) {
    return false;
  }

  const saved = await props.saveDraft({
    ...formState,
    roles: [...(formState.roles ?? [])],
  });

  if (saved) {
    updateSnapshot();
  }

  return saved;
}

defineExpose({
  submit,
});
</script>

<template>
  <div v-if="!model" class="flex min-h-[360px] items-center justify-center">
    <Empty description="选择左侧节点开始维护详细信息" />
  </div>
  <div v-else class="flex flex-col gap-4">
    <Alert
      v-if="isCreateMode"
      show-icon
      type="info"
      message="新建节点会立即写入 mock 菜单树，并同步刷新当前登录态的侧栏和权限码。"
    />
    <div
      class="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-muted/40 px-3 py-2"
    >
      <Tag color="processing">{{ formState.type }}</Tag>
      <span class="text-sm text-muted-foreground">
        {{ formState.path || formState.name || '填写节点信息后保存' }}
      </span>
    </div>
    <Form ref="formRef" layout="vertical" :model="formState" :rules="rules">
      <div class="grid gap-4 md:grid-cols-2">
        <FormItem name="title" :label="$t('system.menu.menuTitle')">
          <Input v-model:value="formState.title" allow-clear />
        </FormItem>
        <FormItem name="name" :label="$t('system.menu.menuName')">
          <Input v-model:value="formState.name" allow-clear />
        </FormItem>
        <FormItem name="path" :label="$t('system.menu.path')">
          <Input v-model:value="formState.path" allow-clear />
        </FormItem>
        <FormItem name="icon" :label="$t('system.menu.icon')">
          <Input
            v-model:value="formState.icon"
            allow-clear
            placeholder="carbon:menu"
          />
        </FormItem>
        <FormItem
          v-if="!isCatalog"
          name="component"
          :label="$t('system.menu.component')"
        >
          <Input
            v-model:value="formState.component"
            allow-clear
            placeholder="/system/menu/list"
          />
        </FormItem>
        <FormItem v-if="showIframeField" name="iframeSrc" label="Iframe URL">
          <Input
            v-model:value="formState.iframeSrc"
            allow-clear
            placeholder="https://example.com"
          />
        </FormItem>
        <FormItem v-if="showLinkField" name="link" label="Link URL">
          <Input
            v-model:value="formState.link"
            allow-clear
            placeholder="https://example.com"
          />
        </FormItem>
        <FormItem :label="$t('system.menu.status')">
          <Switch v-model:checked="formState.status" :checked-value="1" :un-checked-value="0" />
        </FormItem>
        <FormItem :label="$t('system.menu.parent')">
          <Input :value="parentLabel ? $t(parentLabel) : 'root'" disabled />
        </FormItem>
        <FormItem class="md:col-span-2" label="角色可见范围">
          <Select
            v-model:value="formState.roles"
            mode="tags"
            :options="roleOptions"
            placeholder="输入或选择角色"
          />
        </FormItem>
        <FormItem
          v-if="showMenuSwitches"
          :label="$t('system.menu.keepAlive')"
        >
          <Switch v-model:checked="formState.keepAlive" />
        </FormItem>
        <FormItem
          v-if="showMenuSwitches"
          :label="$t('system.menu.affixTab')"
        >
          <Switch v-model:checked="formState.affixTab" />
        </FormItem>
        <FormItem
          v-if="showMenuSwitches"
          :label="$t('system.menu.hideInMenu')"
        >
          <Switch v-model:checked="formState.hideInMenu" />
        </FormItem>
        <FormItem class="md:col-span-2" label="备注">
          <TextArea
            v-model:value="formState.remark"
            :auto-size="{ maxRows: 4, minRows: 3 }"
          />
        </FormItem>
      </div>
    </Form>
    <div class="flex justify-end gap-2 border-t border-border/70 pt-4">
      <Button v-if="isCreateMode" @click="emit('cancel-create')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="primary" :loading="busy" @click="submit">
        {{
          isCreateMode
            ? $t('ui.actionTitle.create', [$t('system.menu.name')])
            : $t('ui.actionTitle.edit', [$t('system.menu.name')])
        }}
      </Button>
    </div>
  </div>
</template>
