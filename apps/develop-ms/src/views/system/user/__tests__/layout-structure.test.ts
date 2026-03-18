import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const userDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/user',
);

describe('user management layout structure', () => {
  it('renders a table workbench with batch actions and a user editor drawer', () => {
    const content = readFileSync(path.join(userDir, 'list.vue'), 'utf-8');

    expect(content).toContain('<Table');
    expect(content).toContain('rowSelection');
    expect(content).toContain('Modal.confirm');
    expect(content).toContain('handleBatchDelete');
    expect(content).toContain('handleBatchFreeze');
    expect(content).toContain('openCreateDrawer');
    expect(content).toContain('<UserEditorDrawer');
    expect(content).toContain('全部状态');
    expect(content).toContain('全部来源');
    expect(content).toContain('重置筛选');
    expect(content).toContain('当前聚焦用户');
    expect(content).toContain('handlePreviewEdit');
    expect(content).toContain('批量解冻');
    expect(content).toContain('handlePreviewRestore');
    expect(content).toContain('focusedPreviewId');
    expect(content).toContain(':custom-row="getCustomRow"');
    expect(content).toContain('handleRowPreview');
    expect(content).not.toContain('@search:hr');
    expect(content).not.toContain(':hr-options');
  });
});
