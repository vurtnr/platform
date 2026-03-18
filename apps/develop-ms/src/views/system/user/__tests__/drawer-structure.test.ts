import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const userDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/user',
);

describe('user editor drawer structure', () => {
  it('renders a richer manual user profile form inside the drawer', () => {
    const content = readFileSync(
      path.join(userDir, 'components/user-editor-drawer.vue'),
      'utf-8',
    );

    expect(content).toContain('<Drawer');
    expect(content).not.toContain('show-search');
    expect(content).not.toContain('@search=');
    expect(content).toContain('用户姓名');
    expect(content).toContain('登录账号');
    expect(content).toContain('工号');
    expect(content).toContain('所属部门');
    expect(content).toContain('角色配置');
    expect(content).toContain('账号状态');
    expect(content).toContain('资料完整度');
    expect(content).toContain('创建后会立即生成登录账号');
    expect(content).toContain('const rules');
    expect(content).toContain('handleSave');
  });
});
