import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const roleDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/role',
);

describe('role editor drawer structure', () => {
  it('contains role name, generated role id, and permission tree fields in the drawer', () => {
    const content = readFileSync(
      path.join(roleDir, 'components/role-editor-drawer.vue'),
      'utf-8',
    );

    expect(content).toContain('<Drawer');
    expect(content).toContain('generatedRoleCode');
    expect(content).toContain("$t('system.role.roleId')");
    expect(content).toContain('<RolePermissionTree');
  });
});
