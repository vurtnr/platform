# Role Management RBAC Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a new `System Management / Role Management` workbench that supports role CRUD, unified menu/button authorization, and direct member binding on top of the existing backend-driven permission system.

**Architecture:** Keep menu management as the only permission-definition source and add a new role-binding domain on the mock backend. The frontend reuses the existing workbench layout and access-refresh flow, while role APIs expose stable state instead of faker-generated table rows. Runtime menu visibility and auth codes must be derived from `user -> roles -> permission node bindings`, not from hardcoded user role arrays alone.

**Tech Stack:** Vue 3, TypeScript, Antdv Next, Pinia, backend-driven routes, Nitro/H3 mock APIs, Vitest, vue-tsc

---

## File Map

### Create

- `apps/backend-mock/utils/role-management.ts`
  Stable mock role domain: seed roles, permission bindings, member bindings, user lookup, mutation helpers, permission/code derivation helpers.
- `apps/backend-mock/utils/__tests__/role-management.test.ts`
  Covers role CRUD, protected delete, code uniqueness, permission persistence, member add/remove, and derived menu/auth code behavior.
- `apps/backend-mock/api/system/role/.post.ts`
  Create role.
- `apps/backend-mock/api/system/role/[id].put.ts`
  Update role base info.
- `apps/backend-mock/api/system/role/[id].delete.ts`
  Delete role when allowed.
- `apps/backend-mock/api/system/role/code-exists.ts`
  Role code uniqueness check.
- `apps/backend-mock/api/system/role/permission-tree.ts`
  Return the unified `catalog/menu/button` permission tree.
- `apps/backend-mock/api/system/role/[id]/permissions.get.ts`
  Return checked permission node ids for the selected role.
- `apps/backend-mock/api/system/role/[id]/permissions.put.ts`
  Persist checked permission node ids.
- `apps/backend-mock/api/system/role/[id]/members.get.ts`
  Return currently bound members.
- `apps/backend-mock/api/system/role/[id]/members.post.ts`
  Add members to a role.
- `apps/backend-mock/api/system/role/[id]/members/[userId].delete.ts`
  Remove one member from a role.
- `apps/backend-mock/api/system/role/member-candidates.ts`
  Search users that can be added to the selected role.
- `apps/develop-ms/src/api/core/role.ts`
  Frontend role API client.
- `apps/develop-ms/src/views/system/role/list.vue`
  Role workbench page.
- `apps/develop-ms/src/views/system/role/use-role-management.ts`
  Role page composable.
- `apps/develop-ms/src/views/system/role/role-management.helper.ts`
  Pure transforms for counts, checked states, payload shaping, member dedupe.
- `apps/develop-ms/src/views/system/role/components/role-list-pane.vue`
  Left role list with search/create/status summary.
- `apps/develop-ms/src/views/system/role/components/role-detail-form.vue`
  Role base form.
- `apps/develop-ms/src/views/system/role/components/role-permission-tree.vue`
  Unified permission tree with search and checked state handling.
- `apps/develop-ms/src/views/system/role/components/role-permission-summary.vue`
  Selected catalogs/menus/buttons counts and validation/risk messages.
- `apps/develop-ms/src/views/system/role/components/role-member-panel.vue`
  Current members + add-member search area.
- `apps/develop-ms/src/views/system/role/__tests__/layout-structure.test.ts`
  Page shell structure tests.
- `apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts`
  Pure frontend helper tests.
- `apps/develop-ms/src/views/system/role/__tests__/permission-tree-structure.test.ts`
  Static structure test for the unified tree component.
- `apps/develop-ms/src/views/system/role/__tests__/member-panel-structure.test.ts`
  Static structure test for member binding UI.
- `apps/develop-ms/src/router/routes/__tests__/backend-role-route.test.ts`
  Backend route resolution test for `/system/role`.

### Modify

- `apps/backend-mock/utils/menu-management.ts`
  Add the `SystemRole` menu node and role-operation button nodes so the permission source exposes role management.
- `apps/backend-mock/utils/mock-data.ts`
  Keep user seed data, but remove any assumptions that hardcode permission derivation only from static role arrays.
- `apps/backend-mock/api/system/role/list.ts`
  Replace faker-table behavior with stable role list data from `role-management.ts`.
- `apps/backend-mock/api/menu/all.ts`
  Resolve visible menus from role-permission bindings.
- `apps/backend-mock/api/auth/codes.ts`
  Resolve auth codes from role-permission bindings.
- `apps/backend-mock/api/user/info.ts`
  Return current user info with roles resolved from the role-management domain.
- `apps/backend-mock/utils/jwt-utils.ts`
  Rehydrate token user info using dynamic role resolution instead of stale static role arrays.
- `apps/develop-ms/src/api/core/index.ts`
  Export the new role API client.
- `apps/develop-ms/src/locales/langs/zh-CN/system.json`
  Add role-management labels and microcopy.
- `apps/develop-ms/src/locales/langs/en-US/system.json`
  Add English role-management labels and microcopy.
- `apps/develop-ms/src/router/routes/__tests__/backend-menu-route.test.ts`
  Keep the existing menu route assertion green while adding role route coverage in the new test file.

## Chunk 1: Backend Permission Source and Role Domain

### Task 1: Add Role Management Nodes to the Shared Permission Tree

**Files:**
- Modify: `apps/backend-mock/utils/menu-management.ts`
- Modify: `apps/backend-mock/utils/__tests__/menu-management.test.ts`
- Modify: `apps/develop-ms/src/locales/langs/zh-CN/system.json`
- Modify: `apps/develop-ms/src/locales/langs/en-US/system.json`
- Create: `apps/develop-ms/src/views/system/role/list.vue`
- Create: `apps/develop-ms/src/router/routes/__tests__/backend-role-route.test.ts`
- Test: `apps/backend-mock/utils/__tests__/menu-management.test.ts`
- Test: `apps/develop-ms/src/router/routes/__tests__/backend-role-route.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
it('includes the system role page and role action buttons in the permission tree', () => {
  const tree = getMenuManagementTree();
  expect(JSON.stringify(tree)).toContain('/system/role');
  expect(JSON.stringify(tree)).toContain('System:Role:Create');
  expect(JSON.stringify(tree)).toContain('System:Role:AssignMember');
});
```

```ts
it('maps the system role entry to the role workbench page', async () => {
  const pageMap = import.meta.glob('../../../views/**/*.vue');
  const routes = await generateRoutesByBackend({ ... });
  expect(findRouteByName(routes, 'SystemRole')?.component).toBe(
    pageMap['../../../views/system/role/list.vue'],
  );
});
```

- [ ] **Step 2: Run the targeted tests and verify they fail**

Run:

```bash
pnpm exec vitest run \
  apps/backend-mock/utils/__tests__/menu-management.test.ts \
  apps/develop-ms/src/router/routes/__tests__/backend-role-route.test.ts
```

Expected:

- FAIL because `/system/role` and role action auth codes do not exist yet
- FAIL because `views/system/role/list.vue` does not exist yet

- [ ] **Step 3: Implement the minimal tree and route support**

Add one new system child node in `apps/backend-mock/utils/menu-management.ts`:

```ts
{
  component: '/system/role/list',
  id: 203,
  meta: { icon: 'carbon:user-role', title: 'system.role.title' },
  name: 'SystemRole',
  path: '/system/role',
  pid: 2,
  roles: ['admin', 'super'],
  status: 1,
  type: 'menu',
  children: [
    { id: 20_301, authCode: 'System:Role:Create', ... type: 'button' },
    { id: 20_302, authCode: 'System:Role:Edit', ... type: 'button' },
    { id: 20_303, authCode: 'System:Role:Delete', ... type: 'button' },
    { id: 20_304, authCode: 'System:Role:AssignPermission', ... type: 'button' },
    { id: 20_305, authCode: 'System:Role:AssignMember', ... type: 'button' },
  ],
}
```

Create a minimal placeholder page in `apps/develop-ms/src/views/system/role/list.vue` that only renders:

```vue
<Page auto-content-height :title="$t('system.role.title')">
  <Card :bordered="false">role management workbench placeholder</Card>
</Page>
```

Add locale keys:

```json
"role": {
  "title": "角色管理",
  "name": "角色"
}
```

- [ ] **Step 4: Re-run the targeted tests and verify they pass**

Run the same Vitest command from Step 2.

Expected:

- PASS for the new role menu node
- PASS for backend route mapping to `views/system/role/list.vue`

- [ ] **Step 5: Commit**

```bash
git add \
  apps/backend-mock/utils/menu-management.ts \
  apps/backend-mock/utils/__tests__/menu-management.test.ts \
  apps/develop-ms/src/views/system/role/list.vue \
  apps/develop-ms/src/router/routes/__tests__/backend-role-route.test.ts \
  apps/develop-ms/src/locales/langs/zh-CN/system.json \
  apps/develop-ms/src/locales/langs/en-US/system.json
git commit -m "feat(role): add role management permission nodes"
```

### Task 2: Build a Stable Role Domain and Runtime Permission Resolution

**Files:**
- Create: `apps/backend-mock/utils/role-management.ts`
- Create: `apps/backend-mock/utils/__tests__/role-management.test.ts`
- Modify: `apps/backend-mock/utils/mock-data.ts`
- Modify: `apps/backend-mock/utils/jwt-utils.ts`
- Modify: `apps/backend-mock/api/menu/all.ts`
- Modify: `apps/backend-mock/api/auth/codes.ts`
- Modify: `apps/backend-mock/api/user/info.ts`
- Test: `apps/backend-mock/utils/__tests__/role-management.test.ts`

- [ ] **Step 1: Write the failing backend domain tests**

```ts
it('derives menus and auth codes from role bindings for a username', () => {
  expect(getMenuRoutesForUsername('admin')).toContainEqual(
    expect.objectContaining({ path: '/system/role' }),
  );
  expect(getAccessCodesForUsername('admin')).toContain('System:Role:Create');
});

it('prevents deleting system roles and duplicate role codes', () => {
  expect(() => deleteRole(systemRoleId)).toThrow(/protected/i);
  expect(() => createRole({ code: 'admin', ... })).toThrow(/code/i);
});

it('adds and removes role members without duplicates', () => {
  addRoleMembers(roleId, ['jack']);
  expect(() => addRoleMembers(roleId, ['jack'])).toThrow(/duplicate/i);
  removeRoleMember(roleId, 'jack');
});
```

- [ ] **Step 2: Run the backend domain test and verify it fails**

Run:

```bash
pnpm exec vitest run apps/backend-mock/utils/__tests__/role-management.test.ts
```

Expected:

- FAIL because `role-management.ts` does not exist yet

- [ ] **Step 3: Implement the role domain and runtime resolution**

Create `apps/backend-mock/utils/role-management.ts` with these focused exports:

```ts
export function getRoleList(): RoleRecord[] {}
export function createRole(input: CreateRoleInput): RoleRecord[] {}
export function updateRole(id: string, input: UpdateRoleInput): RoleRecord[] {}
export function deleteRole(id: string): RoleRecord[] {}
export function getPermissionTree(): MenuManagementNode[] {}
export function getPermissionNodeIdsForRole(roleId: string): number[] {}
export function updateRolePermissions(roleId: string, nodeIds: number[]): RoleRecord[] {}
export function getMembersForRole(roleId: string): RoleMemberRecord[] {}
export function addRoleMembers(roleId: string, userIds: string[]): RoleMemberRecord[] {}
export function removeRoleMember(roleId: string, userId: string): RoleMemberRecord[] {}
export function getRoleCodesForUsername(username: string): string[] {}
export function getMenuRoutesForUsername(username: string) {}
export function getAccessCodesForUsername(username: string) {}
```

Implementation rules:

- Seed `admin`, `super`, and `user` as protected system roles.
- Treat role `code` as the runtime role identifier.
- Build menu/auth-code derivation from selected permission node ids, not from node `roles`.
- Keep `MOCK_USERS` as the user source, but compute current roles via member bindings.
- Update `jwt-utils.ts` so `verifyAccessToken()` returns fresh role codes from `getRoleCodesForUsername(username)`.
- Update `api/menu/all.ts` and `api/auth/codes.ts` to call the username-based helpers instead of the old role-array-based helpers.

- [ ] **Step 4: Re-run the backend domain test and verify it passes**

Run:

```bash
pnpm exec vitest run apps/backend-mock/utils/__tests__/role-management.test.ts
```

Expected:

- PASS with stable role CRUD and username-based permission resolution

- [ ] **Step 5: Commit**

```bash
git add \
  apps/backend-mock/utils/role-management.ts \
  apps/backend-mock/utils/__tests__/role-management.test.ts \
  apps/backend-mock/utils/mock-data.ts \
  apps/backend-mock/utils/jwt-utils.ts \
  apps/backend-mock/api/menu/all.ts \
  apps/backend-mock/api/auth/codes.ts \
  apps/backend-mock/api/user/info.ts
git commit -m "feat(role): add mock role domain and permission resolution"
```

### Task 3: Expose Role CRUD, Permission, and Member APIs

**Files:**
- Modify: `apps/backend-mock/api/system/role/list.ts`
- Create: `apps/backend-mock/api/system/role/.post.ts`
- Create: `apps/backend-mock/api/system/role/[id].put.ts`
- Create: `apps/backend-mock/api/system/role/[id].delete.ts`
- Create: `apps/backend-mock/api/system/role/code-exists.ts`
- Create: `apps/backend-mock/api/system/role/permission-tree.ts`
- Create: `apps/backend-mock/api/system/role/[id]/permissions.get.ts`
- Create: `apps/backend-mock/api/system/role/[id]/permissions.put.ts`
- Create: `apps/backend-mock/api/system/role/[id]/members.get.ts`
- Create: `apps/backend-mock/api/system/role/[id]/members.post.ts`
- Create: `apps/backend-mock/api/system/role/[id]/members/[userId].delete.ts`
- Create: `apps/backend-mock/api/system/role/member-candidates.ts`
- Test: `apps/backend-mock/utils/__tests__/role-management.test.ts`

- [ ] **Step 1: Add one failing contract-style test to the role domain suite**

Extend `apps/backend-mock/utils/__tests__/role-management.test.ts` with a thin contract assertion:

```ts
it('returns list rows with permission and member counts for the role table', () => {
  expect(getRoleList()[0]).toEqual(
    expect.objectContaining({
      code: expect.any(String),
      memberCount: expect.any(Number),
      menuCount: expect.any(Number),
      buttonCount: expect.any(Number),
    }),
  );
});
```

- [ ] **Step 2: Run the suite and verify it fails**

Run:

```bash
pnpm exec vitest run apps/backend-mock/utils/__tests__/role-management.test.ts
```

Expected:

- FAIL because the list rows do not yet expose the counts needed by the workbench

- [ ] **Step 3: Implement the H3 route wrappers**

Use `role-management.ts` in each endpoint. Keep the routes thin:

```ts
export default eventHandler(async (event) => {
  verifyAccessToken(event) || unAuthorizedResponse(event);
  return useResponseSuccess(getPermissionTree());
});
```

For `list.ts`, replace faker pagination with stable role rows from the utility. Preserve the existing response envelope shape used by the frontend table/list APIs.

For `member-candidates.ts`, return filtered `MOCK_USERS` rows excluding users already bound to the selected role.

- [ ] **Step 4: Re-run the backend suite and verify it passes**

Run:

```bash
pnpm exec vitest run apps/backend-mock/utils/__tests__/role-management.test.ts
```

Expected:

- PASS with table-ready role rows and endpoint wrappers compiling cleanly

- [ ] **Step 5: Commit**

```bash
git add apps/backend-mock/api/system/role apps/backend-mock/utils/__tests__/role-management.test.ts
git commit -m "feat(role): expose role management mock APIs"
```

## Chunk 2: Frontend Role Workbench Foundation

### Task 4: Create Frontend Role API Client and Helper Tests

**Files:**
- Create: `apps/develop-ms/src/api/core/role.ts`
- Modify: `apps/develop-ms/src/api/core/index.ts`
- Create: `apps/develop-ms/src/views/system/role/role-management.helper.ts`
- Create: `apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts`

- [ ] **Step 1: Write the failing helper tests**

```ts
it('summarizes selected catalogs, menus, and buttons from checked node ids', () => {
  expect(summarizePermissionSelection(tree, [2, 203, 20_301])).toEqual({
    buttonCount: 1,
    catalogCount: 1,
    menuCount: 1,
  });
});

it('deduplicates member candidates against current members', () => {
  expect(filterCandidateMembers(currentMembers, candidates)).toHaveLength(1);
});
```

- [ ] **Step 2: Run the helper tests and verify they fail**

Run:

```bash
pnpm exec vitest run apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts
```

Expected:

- FAIL because helper module does not exist yet

- [ ] **Step 3: Implement the helper module and API client**

Create helper exports such as:

```ts
export function summarizePermissionSelection(tree, checkedIds) {}
export function filterCandidateMembers(currentMembers, candidates) {}
export function toRolePayload(draft) {}
export function toMemberBindPayload(userIds: string[]) {}
```

Create `apps/develop-ms/src/api/core/role.ts` with:

```ts
export async function getRoleManagementListApi() {}
export async function checkRoleCodeExistsApi(code: string, id?: string) {}
export async function getRolePermissionTreeApi() {}
export async function getRolePermissionsApi(id: string) {}
export async function updateRolePermissionsApi(id: string, nodeIds: number[]) {}
export async function getRoleMembersApi(id: string) {}
export async function addRoleMembersApi(id: string, userIds: string[]) {}
export async function removeRoleMemberApi(id: string, userId: string) {}
```

- [ ] **Step 4: Re-run the helper tests and verify they pass**

Run the same Vitest command from Step 2.

Expected:

- PASS with deterministic permission counts and member dedupe behavior

- [ ] **Step 5: Commit**

```bash
git add \
  apps/develop-ms/src/api/core/role.ts \
  apps/develop-ms/src/api/core/index.ts \
  apps/develop-ms/src/views/system/role/role-management.helper.ts \
  apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts
git commit -m "feat(role): add frontend role api and helpers"
```

### Task 5: Build the Role Workbench Shell and Base Components

**Files:**
- Modify: `apps/develop-ms/src/views/system/role/list.vue`
- Create: `apps/develop-ms/src/views/system/role/use-role-management.ts`
- Create: `apps/develop-ms/src/views/system/role/components/role-list-pane.vue`
- Create: `apps/develop-ms/src/views/system/role/components/role-detail-form.vue`
- Create: `apps/develop-ms/src/views/system/role/components/role-permission-summary.vue`
- Create: `apps/develop-ms/src/views/system/role/__tests__/layout-structure.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/layout-structure.test.ts`

- [ ] **Step 1: Write the failing page shell test**

```ts
it('renders a workbench with left role list, right detail area, and member section', () => {
  const content = readFileSync(path.join(roleDir, 'list.vue'), 'utf-8');
  expect(content).toContain('xl:grid-cols-[280px_minmax(0,1fr)]');
  expect(content).toContain('<RoleListPane');
  expect(content).toContain('<RolePermissionSummary');
  expect(content).toContain('role-member-panel');
});
```

- [ ] **Step 2: Run the page shell test and verify it fails**

Run:

```bash
pnpm exec vitest run apps/develop-ms/src/views/system/role/__tests__/layout-structure.test.ts
```

Expected:

- FAIL because the workbench shell does not exist yet

- [ ] **Step 3: Implement the workbench shell**

Use the existing menu-management page as the reference pattern:

- left pane fixed-width role list
- right side independently scrollable content
- top form card
- middle permission area with summary rail
- bottom member binding section

Initialize `use-role-management.ts` with:

```ts
const selectedRoleId = ref<string>();
const roles = ref<RoleListItem[]>([]);
const roleDraft = ref<RoleDraft | null>(null);
const checkedPermissionIds = ref<number[]>([]);
const members = ref<RoleMemberRecord[]>([]);
```

Keep `list.vue` layout-only first. Do not add all mutations yet.

- [ ] **Step 4: Re-run the page shell test and verify it passes**

Run the same Vitest command from Step 2.

Expected:

- PASS with the required workbench structure

- [ ] **Step 5: Commit**

```bash
git add apps/develop-ms/src/views/system/role
git commit -m "feat(role): scaffold role management workbench"
```

## Chunk 3: Permission Tree, Members, and End-to-End Integration

### Task 6: Implement the Unified Permission Tree and Summary Rail

**Files:**
- Create: `apps/develop-ms/src/views/system/role/components/role-permission-tree.vue`
- Create: `apps/develop-ms/src/views/system/role/__tests__/permission-tree-structure.test.ts`
- Modify: `apps/develop-ms/src/views/system/role/use-role-management.ts`
- Modify: `apps/develop-ms/src/views/system/role/list.vue`
- Test: `apps/develop-ms/src/views/system/role/__tests__/permission-tree-structure.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts`

- [ ] **Step 1: Write the failing tree structure test**

```ts
it('renders one checkbox tree with search, expand controls, and checked-only filter', () => {
  const content = readFileSync(path.join(roleDir, 'components/role-permission-tree.vue'), 'utf-8');
  expect(content).toContain('checkable');
  expect(content).toContain('onlyChecked');
  expect(content).toContain('expand-all');
});
```

- [ ] **Step 2: Run the permission-tree tests and verify they fail**

Run:

```bash
pnpm exec vitest run \
  apps/develop-ms/src/views/system/role/__tests__/permission-tree-structure.test.ts \
  apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts
```

Expected:

- FAIL because the tree component does not exist yet

- [ ] **Step 3: Implement the permission tree flow**

Wire the tree to these API calls:

```ts
await getRolePermissionTreeApi();
await getRolePermissionsApi(selectedRoleId.value!);
await updateRolePermissionsApi(selectedRoleId.value!, checkedIds.value);
```

Behavior to implement:

- one tree for catalog/menu/button
- checked and half-checked states
- keyword filter
- expand/collapse all
- checked-only mode
- summary rail fed by `summarizePermissionSelection()`
- call `refreshAccessState()` after permission save if the current user is bound to the edited role

- [ ] **Step 4: Re-run the permission-tree tests and verify they pass**

Run the same Vitest command from Step 2.

Expected:

- PASS for structure and summary logic

- [ ] **Step 5: Commit**

```bash
git add \
  apps/develop-ms/src/views/system/role/components/role-permission-tree.vue \
  apps/develop-ms/src/views/system/role/components/role-permission-summary.vue \
  apps/develop-ms/src/views/system/role/use-role-management.ts \
  apps/develop-ms/src/views/system/role/list.vue \
  apps/develop-ms/src/views/system/role/__tests__/permission-tree-structure.test.ts \
  apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts
git commit -m "feat(role): add unified permission tree"
```

### Task 7: Implement Role Member Binding

**Files:**
- Create: `apps/develop-ms/src/views/system/role/components/role-member-panel.vue`
- Create: `apps/develop-ms/src/views/system/role/__tests__/member-panel-structure.test.ts`
- Modify: `apps/develop-ms/src/views/system/role/use-role-management.ts`
- Modify: `apps/develop-ms/src/views/system/role/list.vue`
- Test: `apps/develop-ms/src/views/system/role/__tests__/member-panel-structure.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts`

- [ ] **Step 1: Write the failing member-panel test**

```ts
it('renders current members and add-member search in one panel', () => {
  const content = readFileSync(path.join(roleDir, 'components/role-member-panel.vue'), 'utf-8');
  expect(content).toContain('current members');
  expect(content).toContain('member candidates');
  expect(content).toContain('remove-member');
});
```

- [ ] **Step 2: Run the member-panel tests and verify they fail**

Run:

```bash
pnpm exec vitest run \
  apps/develop-ms/src/views/system/role/__tests__/member-panel-structure.test.ts \
  apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts
```

Expected:

- FAIL because the member panel does not exist yet

- [ ] **Step 3: Implement member binding**

Component behavior:

- current member list with remove action
- search input for candidates
- add button per candidate
- disabled add flow when the role status is disabled

Composable behavior:

```ts
await getRoleMembersApi(selectedRoleId.value!);
await searchRoleMemberCandidatesApi(selectedRoleId.value!, keyword.value);
await addRoleMembersApi(selectedRoleId.value!, [userId]);
await removeRoleMemberApi(selectedRoleId.value!, userId);
```

Also:

- if current login user gains or loses the edited role, call `refreshAccessState()`
- keep member list and candidate list in sync after each mutation

- [ ] **Step 4: Re-run the member-panel tests and verify they pass**

Run the same Vitest command from Step 2.

Expected:

- PASS for the member binding structure and helper behavior

- [ ] **Step 5: Commit**

```bash
git add \
  apps/develop-ms/src/views/system/role/components/role-member-panel.vue \
  apps/develop-ms/src/views/system/role/__tests__/member-panel-structure.test.ts \
  apps/develop-ms/src/views/system/role/use-role-management.ts \
  apps/develop-ms/src/views/system/role/list.vue
git commit -m "feat(role): add role member binding"
```

### Task 8: Run Full Focused Verification and Finish the Module

**Files:**
- Modify: `apps/develop-ms/src/api/core/index.ts` (if needed to export any missing role APIs)
- Modify: any changed files from Tasks 1-7 that fail verification
- Test: `apps/backend-mock/utils/__tests__/menu-management.test.ts`
- Test: `apps/backend-mock/utils/__tests__/role-management.test.ts`
- Test: `apps/develop-ms/src/router/routes/__tests__/backend-role-route.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/layout-structure.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/permission-tree-structure.test.ts`
- Test: `apps/develop-ms/src/views/system/role/__tests__/member-panel-structure.test.ts`

- [ ] **Step 1: Run the complete focused test suite**

Run:

```bash
pnpm exec vitest run \
  apps/backend-mock/utils/__tests__/menu-management.test.ts \
  apps/backend-mock/utils/__tests__/role-management.test.ts \
  apps/develop-ms/src/router/routes/__tests__/backend-role-route.test.ts \
  apps/develop-ms/src/views/system/role/__tests__/layout-structure.test.ts \
  apps/develop-ms/src/views/system/role/__tests__/role-management.helper.test.ts \
  apps/develop-ms/src/views/system/role/__tests__/permission-tree-structure.test.ts \
  apps/develop-ms/src/views/system/role/__tests__/member-panel-structure.test.ts
```

Expected:

- PASS across backend role domain, route mapping, and frontend structure/helper coverage

- [ ] **Step 2: Run typecheck**

Run:

```bash
pnpm -F @vben/develop-ms typecheck
```

Expected:

- PASS with no TypeScript errors

- [ ] **Step 3: Perform manual runtime verification**

Run the existing dev servers, then verify:

1. Login as `admin / 123456`
2. Sidebar shows `System Management / Role Management`
3. Create a new role
4. Assign menu and button permissions
5. Add one member
6. Refresh the page and confirm state persists

- [ ] **Step 4: Fix any failing verification issues and re-run the broken checks**

Only re-run the minimal failing commands first, then re-run the full focused suite.

- [ ] **Step 5: Commit**

```bash
git add apps/backend-mock apps/develop-ms
git commit -m "feat(role): complete role management rbac workbench"
```

