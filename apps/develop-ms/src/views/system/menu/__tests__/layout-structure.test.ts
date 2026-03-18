import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const menuDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/menu',
);

describe('menu management layout structure', () => {
  it('removes the page hero description and keeps the content area overflow-contained', () => {
    const content = readFileSync(path.join(menuDir, 'list.vue'), 'utf-8');

    expect(content).not.toContain(
      '维护目录、菜单和按钮权限，改动会实时刷新当前登录态的侧栏和 authCode。',
    );
    expect(content).toContain('content-class="overflow-hidden !p-4"');
    expect(content).toContain(
      'class="grid min-h-0 flex-1 gap-4 xl:grid-cols-[360px_minmax(0,1fr)]"',
    );
    expect(content).toContain('class="grid min-h-0 gap-4 overflow-y-auto pr-1"');
    expect(content).toContain(
      'class="min-h-0 flex-1 overflow-y-auto pr-1"',
    );
  });

  it('renders tree actions in a wrapped secondary row instead of inline overlap', () => {
    const content = readFileSync(
      path.join(menuDir, 'components/menu-tree-pane.vue'),
      'utf-8',
    );

    expect(content).toContain('menu-tree-node flex min-w-0 items-start gap-3');
    expect(content).toContain(
      "class: 'tree-actions mt-2 flex flex-wrap items-center gap-1.5'",
    );
    expect(content).toContain(
      "class: 'flex min-w-0 flex-1 flex-col overflow-hidden'",
    );
  });
});
