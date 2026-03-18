<script setup lang="ts">
import type { RoleManagementApi } from '#/api';

import { Avatar, Button, Card, Empty, Input, Tag } from 'antdv-next';

const props = withDefaults(
  defineProps<{
    candidates: RoleManagementApi.RoleMemberRecord[];
    currentMembers: RoleManagementApi.RoleMemberRecord[];
    disabledAdd?: boolean;
    keyword: string;
    loading?: boolean;
    selectedRole: null | RoleManagementApi.RoleRecord;
    saving?: boolean;
  }>(),
  {
    disabledAdd: false,
    loading: false,
    saving: false,
  },
);

const emit = defineEmits<{
  'add-member': [username: string];
  'remove-member': [username: string];
  search: [];
  'update:keyword': [value: string];
}>();

function getInitial(name: string) {
  return name.trim().slice(0, 1).toUpperCase();
}
</script>

<template>
  <Card :bordered="false" class="shadow-sm">
    <template #title>角色成员</template>

    <div class="flex flex-col gap-4">
      <div
        class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/20 px-3 py-3"
      >
        <div class="flex flex-wrap gap-2">
          <Tag color="blue">{{ selectedRole?.name || '未选择角色' }}</Tag>
          <Tag :color="selectedRole?.status === 1 ? 'green' : 'default'">
            {{ selectedRole?.status === 1 ? '允许绑定成员' : '已禁用新增成员' }}
          </Tag>
        </div>
        <span class="text-xs text-muted-foreground">
          当前成员与候选用户共用一个工作区维护
        </span>
      </div>

      <div class="grid gap-4 xl:grid-cols-2">
        <section
          class="flex min-h-[260px] flex-col gap-3 rounded-2xl border border-border/70 bg-card px-3 py-3"
          data-section="current members"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-foreground">当前成员</div>
              <div class="text-xs text-muted-foreground">current members</div>
            </div>
            <Tag color="blue">{{ currentMembers.length }}</Tag>
          </div>

          <Empty
            v-if="!currentMembers.length && !loading"
            description="当前角色还没有绑定任何成员"
          />

          <div v-else class="flex flex-col gap-2">
            <div
              v-for="member in currentMembers"
              :key="member.username"
              class="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/20 px-3 py-3"
            >
              <div class="flex min-w-0 items-center gap-3">
                <Avatar class="bg-primary/15 text-primary">
                  {{ getInitial(member.realName || member.username) }}
                </Avatar>
                <div class="min-w-0">
                  <div class="truncate text-sm font-medium text-foreground">
                    {{ member.realName }}
                  </div>
                  <div class="truncate text-xs text-muted-foreground">
                    {{ member.username }}
                  </div>
                </div>
              </div>

              <Button
                class="remove-member"
                danger
                size="small"
                type="text"
                :loading="saving"
                @click="emit('remove-member', member.username)"
              >
                移除
              </Button>
            </div>
          </div>
        </section>

        <section
          class="flex min-h-[260px] flex-col gap-3 rounded-2xl border border-border/70 bg-card px-3 py-3"
          data-section="member candidates"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-foreground">候选成员</div>
              <div class="text-xs text-muted-foreground">member candidates</div>
            </div>
            <Tag color="gold">{{ candidates.length }}</Tag>
          </div>

          <div class="grid gap-3 lg:grid-cols-[minmax(0,1fr)_88px]">
            <Input
              :allow-clear="true"
              :value="keyword"
              placeholder="搜索用户名或姓名"
              @update:value="(value) => emit('update:keyword', value)"
            />
            <Button :loading="loading" @click="emit('search')">搜索</Button>
          </div>

          <div
            v-if="disabledAdd"
            class="rounded-2xl border border-dashed border-amber-300 bg-amber-50 px-3 py-3 text-sm text-amber-800"
          >
            当前角色为停用状态，不能新增成员绑定。
          </div>

          <Empty
            v-if="!candidates.length && !loading"
            description="没有可添加的候选用户"
          />

          <div v-else class="flex flex-col gap-2">
            <div
              v-for="candidate in candidates"
              :key="candidate.username"
              class="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/20 px-3 py-3"
            >
              <div class="flex min-w-0 items-center gap-3">
                <Avatar class="bg-emerald-500/15 text-emerald-700">
                  {{ getInitial(candidate.realName || candidate.username) }}
                </Avatar>
                <div class="min-w-0">
                  <div class="truncate text-sm font-medium text-foreground">
                    {{ candidate.realName }}
                  </div>
                  <div class="truncate text-xs text-muted-foreground">
                    {{ candidate.username }}
                  </div>
                </div>
              </div>

              <Button
                type="primary"
                ghost
                size="small"
                :disabled="disabledAdd"
                :loading="saving"
                @click="emit('add-member', candidate.username)"
              >
                加入角色
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </Card>
</template>
