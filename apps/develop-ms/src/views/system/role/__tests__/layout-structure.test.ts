import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const roleDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/role',
);

describe('role management layout structure', () => {
  it('renders a table workbench with batch actions and a role editor drawer', () => {
    const content = readFileSync(path.join(roleDir, 'list.vue'), 'utf-8');

    expect(content).toContain('<Table');
    expect(content).toContain('rowSelection');
    expect(content).toContain('Modal.confirm');
    expect(content).toContain('批量删除');
    expect(content).toContain('批量冻结');
    expect(content).toContain('handleBatchDelete');
    expect(content).toContain('handleBatchFreeze');
    expect(content).toContain('openCreateDrawer');
    expect(content).toContain('<RoleEditorDrawer');
  });
});
