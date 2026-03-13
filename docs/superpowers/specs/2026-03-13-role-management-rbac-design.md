# Role Management RBAC Design

Date: 2026-03-13
Project: `apps/develop-ms`
Related module: `system/menu`

## Summary

Add a new `System Management / Role Management` module in the current project.
The module follows the existing workbench pattern already established by menu management and focuses on the relationship between:

- roles
- menus
- buttons
- role members

This phase explicitly excludes data-scope management.

## Goals

- Add a dedicated role management workbench page.
- Follow RBAC with `role -> permission node -> user` bindings.
- Reuse the existing menu-management tree as the single permission source.
- Support role CRUD, menu/button authorization, and direct role-member binding.
- Keep frontend and backend-mock behavior fully linked with stable editable mock state.

## Non-Goals

- Data scope
- User profile editing inside role management
- A second independent permission model outside the menu tree
- Complex org-policy inheritance beyond direct role bindings

## UX Direction

Selected layout: `Workbench`

Page structure:

- Left pane: role list workbench
- Right top: role basic info form
- Right middle: unified permission tree for `catalog/menu/button`
- Right bottom: role member binding area

Interaction principles:

- high-density admin workspace
- fast switching between roles
- permission relationships always visible
- independent scroll regions for role list and right-side content

## Core RBAC Model

### Entities

#### Role

- `id`
- `name`
- `code`
- `status`
- `remark`
- `isSystem`
- `memberCount`
- `createdAt`
- `updatedAt`

#### PermissionNode

Reuses the existing menu tree node model:

- `catalog`
- `menu`
- `button`

Source of truth remains menu management.

#### RolePermissionBinding

- `roleId`
- `nodeIds: number[]`

Stores all selected permission node ids across menu and button nodes.

#### RoleMemberBinding

- `roleId`
- `userIds: string[] | number[]`

Maintains which users belong to the current role.

### Rules

- Button permissions are only valid under their parent menu.
- Directory selection cascades to descendants.
- Partial selection must be visible through half-check states.
- System roles cannot be deleted.
- Role `code` must be globally unique.
- System role `code` is immutable.
- Saving a role requires at least one permission node.
- Disabled roles can still be viewed and edited, but member addition is blocked.

## Information Architecture

### Left Pane: Role List

Responsibilities:

- role search by name/code
- create role entry point
- show status and protected role markers
- show quick metrics per role

Each role item shows:

- role name
- role code
- enabled/disabled state
- member count
- selected menu count
- selected button count
- updated time

### Right Top: Role Detail

Fields:

- role name
- role code
- status
- remark

Actions:

- save
- enable/disable
- delete

### Right Middle: Unified Permission Tree

Capabilities:

- one tree for catalog, menu, and button
- checkbox authorization
- keyword filter
- expand all / collapse all
- optional checked-only mode

Visual distinctions:

- node type badge for catalog/menu/button
- half-check state always visible
- protected nodes can show warning badges

### Right Side Summary Rail

Shows:

- selected catalog count
- selected menu count
- selected button count
- validation errors
- high-risk warnings

### Right Bottom: Member Binding

Split into two zones:

- current members
- add members

Current members show:

- avatar
- name
- username
- department
- remove action

Add members supports:

- user search
- result list
- add-to-role action
- loading / empty / no-result states

## Key Interaction Flows

### Create Role

1. Click `New Role`
2. Enter role name and unique role code
3. Select menus and button permissions in the tree
4. Optionally bind members
5. Save role

### Edit Role Permissions

1. Select a role from the left pane
2. Tree and summary refresh immediately
3. Adjust menu/button selections
4. Save changes
5. Persist and rehydrate checked state on reload

### Bind Members

1. Select role
2. Search users in the add-member area
3. Add one or more users to the role
4. Current member list updates immediately
5. Remove action updates bindings immediately

## Frontend Design

## New Files

- `apps/develop-ms/src/api/core/role.ts`
- `apps/develop-ms/src/views/system/role/list.vue`
- `apps/develop-ms/src/views/system/role/use-role-management.ts`
- `apps/develop-ms/src/views/system/role/role-management.helper.ts`
- `apps/develop-ms/src/views/system/role/components/role-list-pane.vue`
- `apps/develop-ms/src/views/system/role/components/role-detail-form.vue`
- `apps/develop-ms/src/views/system/role/components/role-permission-tree.vue`
- `apps/develop-ms/src/views/system/role/components/role-permission-summary.vue`
- `apps/develop-ms/src/views/system/role/components/role-member-panel.vue`

## Reuse Strategy

Reuse existing menu-management assets where practical:

- workbench page layout
- independent scroll partitioning
- menu/button node model
- node title and icon helpers
- backend-driven permission tree source

Do not duplicate permission definitions for role management.

## Composable Responsibilities

`use-role-management.ts` owns:

- role list loading
- selected role state
- role form draft state
- permission tree state
- permission summary
- member list and user search state
- save/delete/assign/remove mutations

`role-management.helper.ts` owns pure logic:

- selected-node counting
- tree binding transforms
- checked/half-checked calculations
- summary derivation
- member deduplication
- payload shaping

## API Design

### Role CRUD

- `GET /system/role/list`
- `POST /system/role`
- `PUT /system/role/:id`
- `DELETE /system/role/:id`

### Permission Binding

- `GET /system/role/permission-tree`
- `GET /system/role/:id/permissions`
- `PUT /system/role/:id/permissions`

### Member Binding

- `GET /system/role/:id/members`
- `POST /system/role/:id/members`
- `DELETE /system/role/:id/members/:userId`

### Optional Support Endpoints

- `GET /system/role/code-exists`
- `GET /system/role/member-candidates`

## Backend Mock Design

Replace the current faker-based role list behavior with stable editable state.

New utility:

- `apps/backend-mock/utils/role-management.ts`

Responsibilities:

- role seed data
- role-permission bindings
- role-member bindings
- user candidate dataset
- CRUD operations
- uniqueness validation
- permission tree projection

Important constraint:

- role management must consume the same permission source used by menu management
- role management is a binding editor, not a second permission-definition system

## Validation and Error Handling

Frontend validation:

- required role name
- required unique role code
- at least one selected permission

Backend validation:

- duplicate role code rejected
- protected role deletion rejected
- duplicate member binding rejected
- invalid permission node ids rejected

UX feedback:

- inline validation for form fields
- summary rail warnings for permission completeness
- destructive action confirmation for delete and high-risk changes

## Testing Strategy

### Helper Tests

- selected menu/button counts
- parent-child authorization behavior
- checked and half-checked derivation
- member deduplication

### Backend Mock Tests

- role CRUD
- protected role delete rejection
- code uniqueness checks
- permission save and reload consistency
- member add/remove behavior

### Page Structure Tests

- workbench layout presence
- unified permission tree presence
- member binding panel presence
- linked role switching behavior

## Delivery Sequence

### Phase 1

Backend mock role domain model and stable APIs

### Phase 2

Role management workbench skeleton with real API linkage

### Phase 3

Unified permission tree authorization flow

### Phase 4

Role member binding flow

## Acceptance Criteria

The system is accepted when a user can:

1. Enter `System Management / Role Management`
2. Create a role
3. Assign menu and button permissions through one tree
4. Bind members directly inside the role page
5. Save and later reopen the role with permissions and members intact
6. See system-role protection and code uniqueness rules enforced

## Open Items

- Whether member search should support department filter in phase 1
- Whether summary rail should show diff-from-last-save states
- Whether role list needs status tabs in addition to free text search

Current recommendation:

- no department filter in phase 1
- no diff visualization in phase 1
- keep role list search lightweight first
