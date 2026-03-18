import type {
  ApplicationConfig,
  VbenAdminProAppConfigRaw,
} from '@vben/types/global';

function isLocalPreviewHost(hostname?: string) {
  return ['0.0.0.0', '127.0.0.1', 'localhost'].includes(hostname ?? '');
}

export function resolveAppConfigApiURL(
  config: VbenAdminProAppConfigRaw,
  options: {
    hostname?: string;
    isProduction: boolean;
  },
) {
  const { hostname, isProduction } = options;

  if (
    isProduction &&
    config.VITE_GLOB_LOCAL_API_URL &&
    isLocalPreviewHost(hostname)
  ) {
    return config.VITE_GLOB_LOCAL_API_URL;
  }

  return config.VITE_GLOB_API_URL;
}

/**
 * 由 vite-inject-app-config 注入的全局配置
 */
export function useAppConfig(
  env: Record<string, any>,
  isProduction: boolean,
): ApplicationConfig {
  // 生产环境下，直接使用 window._VBEN_ADMIN_PRO_APP_CONF_ 全局变量
  const config = isProduction
    ? window._VBEN_ADMIN_PRO_APP_CONF_
    : (env as VbenAdminProAppConfigRaw);

  const { VITE_GLOB_AUTH_DINGDING_CORP_ID, VITE_GLOB_AUTH_DINGDING_CLIENT_ID } =
    config;

  const applicationConfig: ApplicationConfig = {
    apiURL: resolveAppConfigApiURL(config, {
      hostname:
        typeof window !== 'undefined' ? window.location.hostname : undefined,
      isProduction,
    }),
    auth: {},
  };
  if (VITE_GLOB_AUTH_DINGDING_CORP_ID && VITE_GLOB_AUTH_DINGDING_CLIENT_ID) {
    applicationConfig.auth.dingding = {
      clientId: VITE_GLOB_AUTH_DINGDING_CLIENT_ID,
      corpId: VITE_GLOB_AUTH_DINGDING_CORP_ID,
    };
  }

  return applicationConfig;
}
