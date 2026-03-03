import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

describe('route module glob pattern', () => {
  it('excludes vitest files at glob source', () => {
    const indexPath = path.resolve(
      process.cwd(),
      'apps/web-antdv-next/src/router/routes/index.ts',
    );
    const content = readFileSync(indexPath, 'utf-8');

    expect(content).toContain("'!./modules/**/*.test.ts'");
    expect(content).toContain("'!./modules/**/*.spec.ts'");
  });
});
