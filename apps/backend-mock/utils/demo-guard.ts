const MUTATION_METHODS = new Set(['DELETE', 'PATCH', 'POST', 'PUT']);
const MUTABLE_SYSTEM_PREFIXES = [
  '/api/system/menu',
  '/api/system/role',
  '/api/system/user',
];

export function shouldBlockDemoMutation(method: string, path: string) {
  if (!MUTATION_METHODS.has(method)) {
    return false;
  }

  if (!path.startsWith('/api/system/')) {
    return false;
  }

  return !MUTABLE_SYSTEM_PREFIXES.some((prefix) => path.startsWith(prefix));
}
