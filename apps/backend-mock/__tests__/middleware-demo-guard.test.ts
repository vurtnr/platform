import { describe, expect, it } from 'vitest';

import { shouldBlockDemoMutation } from '../utils/demo-guard';

describe('api middleware demo guard', () => {
  it('allows menu and role mutations to pass through', () => {
    expect(shouldBlockDemoMutation('POST', '/api/system/menu')).toBe(false);
    expect(
      shouldBlockDemoMutation('PUT', '/api/system/role/role-admin/permissions'),
    ).toBe(false);
    expect(shouldBlockDemoMutation('PATCH', '/api/system/user/user-1')).toBe(false);
  });

  it('still blocks other system mutations in demo mode', () => {
    expect(shouldBlockDemoMutation('DELETE', '/api/system/dept/202')).toBe(true);
    expect(shouldBlockDemoMutation('PATCH', '/api/system/config/1')).toBe(true);
  });
});
