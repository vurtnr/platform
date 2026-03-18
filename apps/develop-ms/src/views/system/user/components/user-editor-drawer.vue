<script setup lang="ts">
import type { FormInstance } from 'antdv-next';

import { computed, nextTick, ref, watch } from 'vue';

import {
  Alert,
  Button,
  Drawer,
  Empty,
  Form,
  FormItem,
  Input,
  Select,
  Switch,
  Tag,
} from 'antdv-next';

import { $t } from '#/locales';

import type { RoleSelectOption, UserManagementDraft } from '../use-user-management';

const props = withDefaults(
  defineProps<{
    loading?: boolean;
    mode: 'create' | 'edit';
    model: UserManagementDraft;
    open: boolean;
    roleOptions: RoleSelectOption[];
    saving?: boolean;
  }>(),
  {
    loading: false,
    saving: false,
  },
);

const emit = defineEmits<{
  close: [];
  save: [];
  'update:model': [
    patch: Partial<
      Pick<
        UserManagementDraft,
        'deptName' | 'employeeCode' | 'realName' | 'roleCode' | 'status' | 'username'
      >
    >,
  ];
}>();

const formRef = ref<FormInstance>();
const rules = {
  deptName: [
    {
      message: '请输入所属部门',
      required: true,
      trigger: 'blur',
    },
  ],
  employeeCode: [
    {
      message: '请输入工号',
      required: true,
      trigger: 'blur',
    },
    {
      message: '工号仅支持字母、数字和短横线',
      pattern: /^[A-Za-z0-9-]{2,32}$/,
      trigger: 'blur',
    },
  ],
  realName: [
    {
      message: '请输入用户姓名',
      required: true,
      trigger: 'blur',
    },
    {
      message: '用户姓名至少 2 个字符',
      min: 2,
      trigger: 'blur',
    },
  ],
  roleCode: [
    {
      message: '请选择角色',
      required: true,
      trigger: 'change',
    },
  ],
  username: [
    {
      message: '请输入登录账号',
      required: true,
      trigger: 'blur',
    },
    {
      message: '账号需为 3-32 位字母、数字、点、下划线或短横线',
      pattern: /^[A-Za-z0-9._-]{3,32}$/,
      trigger: 'blur',
    },
  ],
};

const drawerTitle = computed(() =>
  props.mode === 'create' ? '新增用户' : '编辑用户',
);
const identityReadonly = computed(
  () => props.mode === 'edit' && props.model.isSystem,
);
const statusReadonly = computed(() => props.model.isSystem);
const profileCompletion = computed(
  () =>
    [
      props.model.realName,
      props.model.username,
      props.model.employeeCode,
      props.model.deptName,
      props.model.roleCode,
    ].filter((value) => value.trim()).length,
);
const profileCompletionPercent = computed(
  () => `${Math.round((profileCompletion.value / 5) * 100)}%`,
);
const sourceLabel = computed(() => {
  if (props.model.source === 'seed') {
    return '种子账号';
  }

  if (props.model.source === 'hr') {
    return 'HR 同步';
  }

  return '手动维护';
});
const sourceColor = computed(() => {
  if (props.model.source === 'seed') {
    return 'gold';
  }

  if (props.model.source === 'hr') {
    return 'processing';
  }

  return 'cyan';
});

watch(
  () => [props.open, props.mode, props.model.id],
  () => {
    nextTick(() => {
      formRef.value?.clearValidate();
    });
  },
  {
    immediate: true,
  },
);

async function handleSave() {
  const isValid = await formRef.value
    ?.validate()
    .then(() => true)
    .catch(() => false);

  if (!isValid) {
    return;
  }

  emit('save');
}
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
          <Tag color="blue">{{ mode === 'create' ? '新建账号' : '账号编辑' }}</Tag>
          <Tag :color="sourceColor">{{ sourceLabel }}</Tag>
          <Tag v-if="model.isSystem" color="gold">系统保护</Tag>
        </div>
        <div class="mt-3 text-sm text-muted-foreground">
          直接维护用户基础资料、组织归属与角色授权，保存后立即同步登录态与权限绑定。
        </div>
      </div>

      <Alert
        v-if="mode === 'create'"
        message="创建后会立即生成登录账号，并写入当前 mock 用户池与角色绑定。"
        show-icon
        type="info"
      />

      <Alert
        v-if="model.isSystem"
        message="系统用户的账号资料和状态受保护，建议仅调整角色信息。"
        show-icon
        type="warning"
      />

      <div v-if="loading" class="flex min-h-[320px] items-center justify-center">
        <Empty description="用户数据加载中" />
      </div>

      <template v-else>
        <Form ref="formRef" layout="vertical" :model="model" :rules="rules">
          <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
            <div class="grid gap-4 sm:grid-cols-2">
              <FormItem label="用户姓名" name="realName" required>
                <Input
                  :value="model.realName"
                  :disabled="identityReadonly"
                  allow-clear
                  placeholder="例如：Mia Chen"
                  @update:value="
                    (value) => emit('update:model', { realName: String(value ?? '') })
                  "
                />
              </FormItem>

              <FormItem label="登录账号" name="username" required>
                <Input
                  :value="model.username"
                  :disabled="identityReadonly"
                  allow-clear
                  placeholder="例如：mia"
                  @update:value="
                    (value) => emit('update:model', { username: String(value ?? '') })
                  "
                />
              </FormItem>

              <FormItem label="工号" name="employeeCode" required>
                <Input
                  :value="model.employeeCode"
                  :disabled="identityReadonly"
                  allow-clear
                  placeholder="例如：E1032"
                  @update:value="
                    (value) => emit('update:model', { employeeCode: String(value ?? '') })
                  "
                />
              </FormItem>

              <FormItem label="所属部门" name="deptName" required>
                <Input
                  :value="model.deptName"
                  :disabled="identityReadonly"
                  allow-clear
                  placeholder="例如：数据产品部"
                  @update:value="
                    (value) => emit('update:model', { deptName: String(value ?? '') })
                  "
                />
              </FormItem>

              <FormItem class="sm:col-span-2" label="角色配置" name="roleCode" required>
                <Select
                  :options="roleOptions"
                  :value="model.roleCode || undefined"
                  placeholder="为当前用户选择一个角色"
                  @update:value="
                    (value) => emit('update:model', { roleCode: String(value ?? '') })
                  "
                />
              </FormItem>
            </div>

            <div class="grid content-start gap-3">
              <div class="rounded-2xl border border-border/70 bg-card px-4 py-4 shadow-sm">
                <div class="text-xs text-muted-foreground">账号标识</div>
                <div class="mt-2 text-lg font-semibold text-foreground">
                  {{ model.username || (mode === 'create' ? 'new-user' : '--') }}
                </div>
                <div class="mt-1 text-xs text-muted-foreground">
                  用于登录校验和权限刷新识别
                </div>
              </div>

              <div
                :class="
                  model.status === 1
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                "
                class="rounded-2xl px-4 py-4"
              >
                <div class="text-xs">账号状态</div>
                <div class="mt-1 text-2xl font-semibold">
                  {{ model.status === 1 ? '启用中' : '已冻结' }}
                </div>
                <div class="mt-1 text-xs">
                  {{ model.status === 1 ? '可正常登录并参与授权校验' : '冻结后将无法继续登录系统' }}
                </div>
                <div class="mt-4 flex items-center justify-between gap-3">
                  <span class="text-sm font-medium">立即生效</span>
                  <Switch
                    :checked="model.status === 1"
                    :disabled="statusReadonly"
                    checked-children="启用"
                    un-checked-children="冻结"
                    @update:checked="
                      (value) => emit('update:model', { status: value ? 1 : 0 })
                    "
                  />
                </div>
              </div>

              <div class="rounded-2xl border border-border/70 bg-muted/20 px-4 py-4">
                <div class="text-xs text-muted-foreground">资料完整度</div>
                <div class="mt-1 text-2xl font-semibold text-foreground">
                  {{ profileCompletion }}/5
                </div>
                <div class="mt-3 h-2 overflow-hidden rounded-full bg-border/60">
                  <div
                    :style="{ width: profileCompletionPercent }"
                    class="h-full rounded-full bg-[linear-gradient(90deg,rgba(24,119,255,0.9),rgba(56,189,248,0.9))] transition-all"
                  />
                </div>
                <div class="mt-1 text-xs text-muted-foreground">
                  补全姓名、账号、工号、部门和角色后即可提交
                </div>
              </div>
            </div>
          </div>
        </Form>
      </template>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <Button @click="emit('close')">{{ $t('common.cancel') }}</Button>
        <Button type="primary" :loading="saving" @click="handleSave">
          {{ mode === 'create' ? '创建用户' : '保存修改' }}
        </Button>
      </div>
    </template>
  </Drawer>
</template>
