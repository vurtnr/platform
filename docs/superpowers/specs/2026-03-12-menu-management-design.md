# Menu Management Design

Date: 2026-03-12
Target app: `apps/develop-ms`
Status: Approved for planning

## Goal

Add a menu management module to the current admin app with these capabilities:

- Manage `catalog` and `menu` nodes in a tree workspace.
- Maintain `button` permissions under a selected `menu` node.
- Support tree drag-and-drop for sort order and hierarchy changes.
- Add real CRUD support in `apps/backend-mock`.
- Make menu changes drive the current user's sidebar navigation.
- Make button permission changes drive the current user's `authCode`-based access checks.

## Confirmed Scope

The following constraints were confirmed during design:

- Button permissions are maintained under menu nodes, not as first-class items in the left navigation tree.
- Catalog and menu nodes must support drag-and-drop sorting and hierarchy adjustment.
- The module must include `backend-mock` CRUD APIs and real frontend integration.
- Menu and button changes must immediately affect the current logged-in user's navigation and button access checks.

## Non-Goals

- No role management UI in this iteration.
- No independent button tree view.
- No cascading delete for catalogs with child catalogs or child menus.
- No redesign of the app-wide visual language. The module should follow the existing `vben + antdv-next` admin style.

## Approaches Considered

### A. Tree Workspace + Detail Panel

Layout:

- Left: tree workspace for catalogs and menus only
- Right: selected node detail form
- Right lower section: button permissions for the selected menu

Pros:

- Best match for tree drag-and-drop maintenance
- Clear separation between structure editing and field editing
- Keeps button permissions visually attached to their menu
- Fits the current backend data model of `catalog`, `menu`, and `button`

Cons:

- Requires a custom workspace instead of a simple table page

### B. Tree Table + Drawer Editing

Layout:

- Single tree table with dense columns
- Drawer for create/edit actions

Pros:

- Higher data density
- Familiar CRUD pattern

Cons:

- Weaker hierarchy perception
- Button permissions look too close to first-class tree nodes
- Less suitable for drag-and-drop heavy maintenance

### C. Separate Structure Page + Permission Page

Layout:

- Structure maintenance on one tab/page
- Button permission maintenance on another tab/page

Pros:

- Simpler local interactions per page

Cons:

- Too much context switching
- Weakens the parent-child relationship between menus and their buttons

## Selected Approach

Use approach A: tree workspace plus detail panel.

Reasoning:

- The core task is structure maintenance plus attached button permission maintenance.
- The current mock data already models buttons as children of menu nodes.
- A split workspace makes drag-and-drop, node editing, and button maintenance understandable in one place.

## Information Architecture

The module is a single workspace page at:

- View file: `apps/develop-ms/src/views/system/menu/list.vue`
- Backend route component path: `/system/menu/list`

Page structure:

1. `Page` header
2. Top action bar
3. Left tree workspace
4. Right detail card
5. Right button-permission card

### Top Action Bar

Actions:

- Create catalog
- Create menu
- Expand all
- Collapse all
- Search by title, path, or auth code
- Refresh

Notes:

- Global actions live here.
- Node-local actions remain on the tree row for faster editing.

### Left Tree Workspace

Only display:

- `catalog`
- `menu`

Do not display:

- `button`

Capabilities:

- Select node
- Expand/collapse nodes
- Drag-and-drop reorder
- Drag-and-drop reparent
- Row-level quick actions:
  - Create child catalog
  - Create child menu
  - Edit
  - Delete

Drag rules:

- `catalog` can be dropped at root or under another `catalog`
- `menu` can be dropped at root or under a `catalog`
- `catalog` cannot become a child of `menu`
- `menu` cannot become a child of `button`
- `button` never participates in the left tree

### Right Detail Card

The right upper card edits the selected node.

For `catalog`:

- Display title
- Internal name
- Route path
- Icon
- Sort order
- Status
- Role visibility
- Remark

For `menu`:

- Display title
- Internal name
- Route path
- Component path
- Icon
- Sort order
- Status
- Role visibility
- Keep alive
- Affix tab
- Hide in menu
- Remark

Form behavior:

- Single edit surface, no full-screen editor
- Node switch with unsaved changes must prompt:
  - Save
  - Discard
  - Cancel switch

### Right Button Permission Card

Visible only when the selected node is a `menu`.

Per button item:

- Display title
- Internal name
- `authCode`
- Sort order
- Status
- Role visibility
- Remark

Interaction:

- List current buttons under the menu
- Create button
- Edit button
- Delete button

The recommended edit pattern is a lightweight modal instead of full inline editing because:

- Each button record is small
- Validation is easier
- It avoids overloading the right panel

## Interaction Rules

### Create

- `Create catalog` uses current context when possible.
- `Create menu` uses current context when possible.
- If a catalog is selected, new menu defaults under that catalog.
- If a menu is selected, top action `Create menu` defaults to a sibling menu.
- Tree-row quick action `Create child menu` explicitly creates a child under a catalog.

### Save

- Detail form saves the selected node.
- Save is explicit, not auto-save.
- Validation errors stay at field level.

### Drag-and-Drop

- Update the local tree immediately after drop.
- Persist through a dedicated sort API.
- On failure, revert to the pre-drop tree state and show an error message.

### Delete

- Catalog delete is blocked when child catalogs or child menus exist.
- Menu delete also removes its button permissions.
- Delete confirmation must clearly state impact.
- The `/system/menu` seed menu should not be deletable.

### Search

- Search filters the visible workspace by title, path, or auth code.
- Matches on auth code should surface the parent menu path clearly even though buttons are not shown in the tree as nodes.

## Data Model

Use one unified tree as the source of truth.

Node types:

- `catalog`
- `menu`
- `button`
- Existing compatibility types such as `link` and `embedded` remain supported and are treated as menu variants in the management UI

Shared fields:

- `id`
- `pid`
- `type`
- `title`
- `name`
- `status`
- `order`
- `roles`
- `remark`

Catalog and menu fields:

- `path`
- `icon`

Menu-only fields:

- `component`
- `keepAlive`
- `affixTab`
- `hideInMenu`

Button-only fields:

- `authCode`

Why both `title` and `name`:

- `title` is the business-facing display label
- `name` is the stable internal identifier for routes and node identity

This avoids coupling the management UI to incomplete locale keys.

### Management Shape vs Runtime Route Shape

The management tree does not need to match the final backend route shape one-to-one.

Management tree nodes may use flat business fields such as:

- `title`
- `icon`
- `keepAlive`
- `affixTab`
- `hideInMenu`

Runtime route derivation must convert those fields into the route shape expected by backend access generation, especially:

- `meta.title`
- `meta.icon`
- `meta.keepAlive`
- `meta.affixTab`
- `meta.hideInMenu`

This keeps the management form simple while preserving compatibility with the existing route-generation pipeline.

## Validation Rules

Global uniqueness:

- `path` must be globally unique among catalogs and menus
- `name` must be globally unique across all nodes
- `authCode` must be globally unique across buttons

Required rules:

- `path` required for catalog and menu
- `component` required for menu where route rendering depends on a page component
- `authCode` required for button

Status rules:

- Disabled nodes do not appear in generated user menus or generated access codes

## Backend Mock API Design

Existing APIs to keep:

- `GET /api/system/menu/list`
- `GET /api/system/menu/name-exists`
- `GET /api/system/menu/path-exists`

New APIs to add:

- `POST /api/system/menu`
- `PUT /api/system/menu/:id`
- `DELETE /api/system/menu/:id`
- `POST /api/system/menu/sort`
- `GET /api/system/menu/auth-code-exists`

Response style should follow current `backend-mock` helpers:

- `useResponseSuccess`
- `useResponseError`

## Runtime Derivation

The management tree becomes the only source of truth. Other runtime APIs derive from it.

### `GET /api/system/menu/list`

Returns:

- Full management tree
- Includes `catalog`, `menu`, and `button`

Used by:

- Menu management module

### `GET /api/menu/all`

Derive from the unified tree:

- Keep only enabled nodes
- Keep only nodes visible to the current user's roles
- Strip `button` nodes
- Convert to backend route format expected by `generateRoutesByBackend`

Used by:

- Sidebar menu generation
- Backend access-mode route generation

### `GET /api/auth/codes`

Derive from the unified tree:

- Keep only enabled button nodes
- Keep only buttons visible to the current user's roles
- Return `authCode[]`

Used by:

- `v-access`
- `useAccess().hasAccessByCodes`

## Permission and Navigation Integration

This module must change the live app state, not only the management page.

### Access Mode

`apps/develop-ms` should override app preferences to use backend access mode:

- `preferences.app.accessMode = 'backend'`

Reason:

- The current app default is `frontend`
- Live sidebar refresh from `/api/menu/all` only becomes meaningful when backend mode is active

### Refresh Flow After Successful Mutation

After create, update, delete, or sort:

1. Reload management tree data for the page
2. Reset previously generated dynamic routes before rebuilding access state
3. Re-run backend access generation to rebuild live `accessibleRoutes`
4. Update router state with the regenerated routes
5. Update `accessStore.accessRoutes`
6. Update `accessStore.accessMenus`
7. Request fresh `/api/auth/codes`
8. Update `accessStore.accessCodes`
9. If the current route is no longer accessible, redirect to:
   - user home path, or
   - default home path, or
   - first accessible route

The refresh helper should reset stale dynamic routes first, then reuse the existing backend access-generation path instead of manually patching menus only. This avoids states where:

- the sidebar shows a menu entry whose route has not been added to the router
- removed or renamed menu routes remain registered and still resolve unexpectedly

This refresh flow should be centralized in one frontend helper instead of duplicated across components.

## Frontend Module Breakdown

Primary view:

- `apps/develop-ms/src/views/system/menu/list.vue`

Local components:

- `menu-toolbar.vue`
- `menu-tree-pane.vue`
- `menu-detail-form.vue`
- `menu-button-panel.vue`

Local logic files:

- `use-menu-management.ts`
- `menu-management.helper.ts`

API layer changes:

- Extend `apps/develop-ms/src/api/core/menu.ts`

Optional shared helper:

- Add one page-level access refresh helper in `apps/develop-ms/src/store` or the module composable
- That helper should call the existing backend access-generation pipeline so route objects, menus, and live router state stay aligned

## UI and UX Guidance

Follow the existing admin visual language.

Do:

- Use the existing `Page` container
- Use card-based panels
- Keep the workspace dense but readable
- Use the current primary color for active states and main actions

Do not:

- Introduce a new page shell
- Introduce a separate visual brand for this page
- Turn button permissions into tree nodes

Layout rhythm:

- Outer content padding: consistent with `Page`
- Panel gaps: `12px` to `14px`
- Default left/right proportion: about `4:6`

State design:

- Loading state for tree and detail pane
- Empty state when no tree exists
- Error state with retry action
- Dirty form notice before switching nodes
- Clear drop target feedback during drag
- Field-level validation errors
- Focus-visible styles for keyboard navigation

## Testing Strategy

Prioritize unit coverage on pure logic and derivation.

### Unit Tests

Add tests for:

- Tree search and node lookup
- Tree insert, update, delete
- Drag-and-drop reordering and reparenting normalization
- Deriving `/api/menu/all` from the unified tree
- Deriving `/api/auth/codes` from the unified tree
- Converting management-tree nodes into backend route records with correct `meta` fields
- Unique-field validation helpers
- Access refresh helper behavior
- Resetting stale dynamic routes before access regeneration

### Component Tests

At minimum:

- Button permission panel appears only when selected node is `menu`
- Unsaved-change prompt appears when switching nodes with dirty form data

### Route / Integration Safety

Add at least one test to guarantee:

- `/system/menu/list.vue` resolves correctly through backend route generation and does not fall back to not-found

### Validation Commands

Before implementation completion:

- `pnpm test:unit`
- `pnpm check:type`

## Acceptance Criteria

The design is complete when the implementation can satisfy all of the following:

1. A menu management page exists at `/system/menu`.
2. The left workspace shows only catalogs and menus.
3. Catalog and menu nodes support drag-and-drop reorder and reparent.
4. The right detail form edits the selected node with unsaved-change protection.
5. Button permissions are maintained only under menu nodes.
6. `backend-mock` supports create, update, delete, list, sort, and uniqueness checks for menu management.
7. `/api/menu/all` is derived from the unified tree and updates the live sidebar.
8. Live route objects are regenerated after mutations so sidebar entries and router state remain aligned.
9. `/api/auth/codes` is derived from the unified tree and updates live button-level access checks.
10. Invalid current routes after permission changes are handled safely by redirect.
11. The page follows the existing admin visual language without introducing a separate design system.

## Risks and Guardrails

Main risks:

- Keeping multiple menu data sources in sync
- Enabling backend access mode without refreshing current access state correctly
- Letting drag-and-drop produce invalid parent-child combinations

Guardrails:

- One unified tree source of truth
- Centralized access refresh helper
- Explicit drag validation before persistence
- Explicit delete restrictions for catalogs and protected system entries
