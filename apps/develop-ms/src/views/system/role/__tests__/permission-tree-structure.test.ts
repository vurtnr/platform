import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const roleDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/role',
);

describe('role permission tree structure', () => {
  it('renders one checkbox tree with search, expand controls, and checked-only filter', () => {
    const content = readFileSync(
      path.join(roleDir, 'components/role-permission-tree.vue'),
      'utf-8',
    );

    expect(content).toContain('checkable');
    expect(content).toContain('onlyChecked');
    expect(content).toContain('expand-all');
    expect(content).toContain("$t(currentNode.meta?.title ?? currentNode.name)");
  });
});
