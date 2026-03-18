import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const menuDir = path.resolve(
  process.cwd(),
  'apps/develop-ms/src/views/system/menu',
);

describe('menu management parent display', () => {
  it('passes a resolved parent label into the detail form', () => {
    const listContent = readFileSync(path.join(menuDir, 'list.vue'), 'utf-8');

    expect(listContent).toContain(':parent-label="currentParentLabel"');
  });

  it('shows the parent menu label instead of the raw pid', () => {
    const formContent = readFileSync(
      path.join(menuDir, 'components/menu-detail-form.vue'),
      'utf-8',
    );

    expect(formContent).toContain(":value=\"parentLabel ? $t(parentLabel) : 'root'\"");
    expect(formContent).not.toContain(":value=\"formState.pid ?? 'root'\"");
  });
});
