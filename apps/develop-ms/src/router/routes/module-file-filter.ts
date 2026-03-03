export function excludeTestRouteModules<T>(modules: Record<string, T>) {
  return Object.fromEntries(
    Object.entries(modules).filter(([path]) => {
      return !path.endsWith('.test.ts') && !path.endsWith('.spec.ts');
    }),
  ) as Record<string, T>;
}
