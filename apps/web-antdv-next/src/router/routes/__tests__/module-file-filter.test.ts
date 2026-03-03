import { describe, expect, it } from 'vitest';

import { excludeTestRouteModules } from '../module-file-filter';

describe('excludeTestRouteModules', () => {
  it('filters out test and spec route modules', () => {
    const modules = {
      './modules/dashboard.ts': { default: [] },
      './modules/menu-structure.test.ts': { default: [] },
      './modules/profile.spec.ts': { default: [] },
      './modules/profile.ts': { default: [] },
    } as const;

    expect(Object.keys(excludeTestRouteModules(modules))).toEqual([
      './modules/dashboard.ts',
      './modules/profile.ts',
    ]);
  });
});
