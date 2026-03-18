<script setup lang="ts">
import { Page } from '@vben/common-ui';

import { Alert, Card } from 'antdv-next';

import { $t } from '#/locales';
</script>

<template>
  <Page
    auto-content-height
    :title="$t('system.dept.title')"
    description="预留的系统部门页占位，用于保持 backend 菜单路由完整可达。"
  >
    <Card :bordered="false" class="shadow-sm">
      <Alert
        show-icon
        type="info"
        message="当前项目已切到 backend 菜单模式，这个占位页用于保证系统菜单中的部门入口不会落到 404。"
      />
    </Card>
  </Page>
</template>
