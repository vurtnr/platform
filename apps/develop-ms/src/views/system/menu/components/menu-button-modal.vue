<script setup lang="ts">
import type { FormInstance } from 'antdv-next';

import { computed, nextTick, reactive, ref, watch } from 'vue';

import {
  Form,
  FormItem,
  Input,
  Modal,
  Select,
  Switch,
  TextArea,
} from 'antdv-next';

import { $t } from '#/locales';

import type { MenuManagementDraft } from '../menu-management.helper';

const props = withDefaults(
  defineProps<{
    busy?: boolean;
    buttonId?: number;
    model: MenuManagementDraft | null;
    mode: 'create' | 'edit';
    open: boolean;
    roleOptions: Array<{ label: string; value: string }>;
    saveDraft: (
      draft: MenuManagementDraft,
      buttonId?: number,
    ) => Promise<boolean>;
  }>(),
  {
    busy: false,
    buttonId: undefined,
  },
);

const emit = defineEmits<{
  'update:open': [value: boolean];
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
    type: 'button',
  };
}

const formState = reactive(createEmptyDraft());

const modalTitle = computed(() => {
  return props.mode === 'create'
    ? '新增按钮权限'
    : '修改按钮权限';
});

const rules = {
  authCode: [
    {
      message: $t('ui.formRules.required', [$t('system.menu.authCode')]),
      required: true,
      trigger: 'blur',
    },
  ],
  name: [
    {
      message: $t('ui.formRules.required', [$t('system.menu.menuName')]),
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
};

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

function close() {
  emit('update:open', false);
}

async function submit() {
  const isValid = await formRef.value
    ?.validate()
    .then(() => true)
    .catch(() => false);

  if (!isValid) {
    return;
  }

  const saved = await props.saveDraft(
    {
      ...formState,
      roles: [...(formState.roles ?? [])],
      type: 'button',
    },
    props.buttonId,
  );

  if (saved) {
    close();
  }
}
</script>

<template>
  <Modal
    :confirm-loading="busy"
    :open="open"
    :title="modalTitle"
    @cancel="close"
    @ok="submit"
  >
    <Form ref="formRef" layout="vertical" :model="formState" :rules="rules">
      <FormItem name="title" :label="$t('system.menu.menuTitle')">
        <Input v-model:value="formState.title" allow-clear />
      </FormItem>
      <FormItem name="name" :label="$t('system.menu.menuName')">
        <Input v-model:value="formState.name" allow-clear />
      </FormItem>
      <FormItem name="authCode" :label="$t('system.menu.authCode')">
        <Input
          v-model:value="formState.authCode"
          allow-clear
          placeholder="System:Menu:Export"
        />
      </FormItem>
      <FormItem label="角色可见范围">
        <Select
          v-model:value="formState.roles"
          mode="tags"
          :options="roleOptions"
          placeholder="输入或选择角色"
        />
      </FormItem>
      <FormItem :label="$t('system.menu.status')">
        <Switch v-model:checked="formState.status" :checked-value="1" :un-checked-value="0" />
      </FormItem>
      <FormItem label="备注">
        <TextArea
          v-model:value="formState.remark"
          :auto-size="{ maxRows: 4, minRows: 3 }"
        />
      </FormItem>
    </Form>
  </Modal>
</template>
