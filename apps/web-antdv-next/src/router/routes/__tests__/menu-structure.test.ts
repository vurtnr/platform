import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

describe('left menu route modules', () => {
  const modulesDir = path.resolve(
    process.cwd(),
    'apps/web-antdv-next/src/router/routes/modules',
  );

  it('keeps only dashboard and profile route modules', () => {
    const files = readdirSync(modulesDir)
      .filter((item) => item.endsWith('.ts') && !item.endsWith('.test.ts'))
      .sort();

    expect(files).toEqual(['dashboard.ts', 'profile.ts']);
  });

  it('keeps overview and its children', () => {
    const content = readFileSync(path.join(modulesDir, 'dashboard.ts'), 'utf-8');

    expect(content).toContain("path: '/dashboard'");
    expect(content).toContain("path: '/analytics'");
    expect(content).toContain("path: '/workspace'");
  });

  it('keeps profile as a non-menu route', () => {
    const content = readFileSync(path.join(modulesDir, 'profile.ts'), 'utf-8');

    expect(content).toContain("path: '/profile'");
    expect(content).toContain('hideInMenu: true');
  });
});
