import { describe, expect, it } from 'vitest';

import { resolveAppConfigApiURL } from '../use-app-config';

describe('resolveAppConfigApiURL', () => {
  const config = {
    VITE_GLOB_API_URL: 'https://mock-napi.vben.pro/api',
    VITE_GLOB_AUTH_DINGDING_CLIENT_ID: '',
    VITE_GLOB_AUTH_DINGDING_CORP_ID: '',
    VITE_GLOB_LOCAL_API_URL: 'http://127.0.0.1:5320/api',
  };

  it('keeps the remote api in production for non-local hosts', () => {
    expect(
      resolveAppConfigApiURL(config, {
        hostname: 'demo.vben.pro',
        isProduction: true,
      }),
    ).toBe('https://mock-napi.vben.pro/api');
  });

  it('switches to the local mock api for localhost preview', () => {
    expect(
      resolveAppConfigApiURL(config, {
        hostname: '127.0.0.1',
        isProduction: true,
      }),
    ).toBe('http://127.0.0.1:5320/api');
  });

  it('keeps the configured api in development mode', () => {
    expect(
      resolveAppConfigApiURL(config, {
        hostname: '127.0.0.1',
        isProduction: false,
      }),
    ).toBe('https://mock-napi.vben.pro/api');
  });
});
