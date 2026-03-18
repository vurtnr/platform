import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const roleDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/role',
);

describe('role member panel structure', () => {
  it('renders current members and add-member search in one panel', () => {
    const content = readFileSync(
      path.join(roleDir, 'components/role-member-panel.vue'),
      'utf-8',
    );

    expect(content).toContain('current members');
    expect(content).toContain('member candidates');
    expect(content).toContain('remove-member');
  });
});
