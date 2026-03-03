# Universal Request Package (Full Parity) + Vue Query Integration Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Install `@tanstack/vue-query` and create a new package under `packages/` that is a **strict superset** of `@vben/request`: it must include all existing request features (interceptors, upload/download, SSE, token refresh flow, response modes, serializer modes) and add REST + GraphQL + Vue Query integration.

**Architecture:** Build `@vben/data-fetch` in `packages/effects/data-fetch` with two layers: (1) **compatibility layer** that preserves all current `@vben/request` capabilities and APIs, (2) **enhancement layer** adding GraphQL client + Vue Query integration helpers. Use contract tests against current `@vben/request` behavior before implementation.

**Tech Stack:** TypeScript, Axios, Fetch/AbortController, `@tanstack/vue-query`, Vitest.

---

## Must-Have Parity Scope (from `packages/effects/request`)

The new package must cover ALL of the following:
- `RequestClient` core methods: `request/get/post/put/delete`
- `paramsSerializer`: `brackets/comma/indices/repeat`
- `responseReturn`: `raw/body/data`
- request/response interceptor registration
- preset interceptors:
  - `defaultResponseInterceptor`
  - `authenticateResponseInterceptor` (includes refresh queue)
  - `errorMessageResponseInterceptor`
- file upload module
- file download module
- SSE module: `requestSSE/postSSE`
- type exports and public API ergonomics for app consumption

---

### Task 1: Freeze current behavior with contract tests (RED first)

**Files:**
- Create: `packages/effects/data-fetch/src/compat/contracts/request-client.contract.test.ts`
- Reference only: `packages/effects/request/src/request-client/**/*`

**Step 1: Write failing tests first**

Write contract tests that encode current behavior from `@vben/request` for:
- serializer modes
- responseReturn modes
- interceptor call order
- auth refresh queue behavior
- upload/download semantics
- SSE callback lifecycle

**Step 2: Run to verify RED**

Run: `pnpm test:unit packages/effects/data-fetch/src/compat/contracts/request-client.contract.test.ts`
Expected: FAIL (new package not implemented).

**Step 3: Do not implement yet**

Keep tests as non-negotiable baseline.

**Step 4: Commit contracts**

```bash
git add packages/effects/data-fetch/src/compat/contracts
git commit -m "test(request): add compatibility contracts for request features"
```

### Task 2: Scaffold new package and install Vue Query dependency

**Files:**
- Modify: `apps/web-antdv-next/package.json`
- Create: `packages/effects/data-fetch/package.json`
- Create: `packages/effects/data-fetch/tsconfig.json`
- Create: `packages/effects/data-fetch/src/index.ts`

**Step 1: Write failing export test**

Create `packages/effects/data-fetch/src/index.test.ts` expecting exports for:
- compatibility API (`createRequestClient`, preset interceptors, uploader/downloader/SSE helpers)
- `createRestClient`
- `createGraphqlClient`
- `createVbenQueryClient`

**Step 2: Run to verify RED**

Run: `pnpm test:unit packages/effects/data-fetch/src/index.test.ts`
Expected: FAIL.

**Step 3: Minimal implementation + dependency wiring**

- Add `@tanstack/vue-query` to:
  - `packages/effects/data-fetch/package.json`
  - `apps/web-antdv-next/package.json`
- add package skeleton + placeholder exports.

**Step 4: Run to verify GREEN**

Run: `pnpm test:unit packages/effects/data-fetch/src/index.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web-antdv-next/package.json packages/effects/data-fetch
git commit -m "feat(request): scaffold data-fetch package and vue-query deps"
```

### Task 3: Implement compatibility layer (full @vben/request parity)

**Files:**
- Create: `packages/effects/data-fetch/src/compat/request-client.ts`
- Create: `packages/effects/data-fetch/src/compat/types.ts`
- Create: `packages/effects/data-fetch/src/compat/preset-interceptors.ts`
- Create: `packages/effects/data-fetch/src/compat/modules/uploader.ts`
- Create: `packages/effects/data-fetch/src/compat/modules/downloader.ts`
- Create: `packages/effects/data-fetch/src/compat/modules/sse.ts`
- Modify: `packages/effects/data-fetch/src/index.ts`

**Step 1: Re-run contract tests (still RED)**

Run: `pnpm test:unit packages/effects/data-fetch/src/compat/contracts/request-client.contract.test.ts`
Expected: FAIL.

**Step 2: Implement minimal parity code**

Implement compatibility APIs so all contract tests pass. Prefer behavioral parity over refactor cleverness.

**Step 3: Verify GREEN against contracts**

Run: `pnpm test:unit packages/effects/data-fetch/src/compat/contracts/request-client.contract.test.ts`
Expected: PASS.

**Step 4: Add regression tests for edge cases**

- concurrent 401 refresh queue
- cancelled request passthrough
- SSE stream completion callback

**Step 5: Commit**

```bash
git add packages/effects/data-fetch/src/compat packages/effects/data-fetch/src/index.ts
git commit -m "feat(request): implement full request compatibility layer"
```

### Task 4: Add REST enhancement client on top of compatibility core

**Files:**
- Create: `packages/effects/data-fetch/src/rest/client.ts`
- Create: `packages/effects/data-fetch/src/rest/types.ts`
- Test: `packages/effects/data-fetch/src/rest/client.test.ts`
- Modify: `packages/effects/data-fetch/src/index.ts`

**Step 1: Write failing tests**

Cover typed REST helpers and per-request override with shared retry/timeout config.

**Step 2: Verify RED**

Run: `pnpm test:unit packages/effects/data-fetch/src/rest/client.test.ts`
Expected: FAIL.

**Step 3: Implement minimal REST client**

Build on compatibility core to avoid duplicated transport logic.

**Step 4: Verify GREEN**

Run: `pnpm test:unit packages/effects/data-fetch/src/rest/client.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/effects/data-fetch/src/rest packages/effects/data-fetch/src/index.ts
git commit -m "feat(request): add rest client on unified core"
```

### Task 5: Add GraphQL enhancement client

**Files:**
- Create: `packages/effects/data-fetch/src/graphql/client.ts`
- Create: `packages/effects/data-fetch/src/graphql/types.ts`
- Test: `packages/effects/data-fetch/src/graphql/client.test.ts`
- Modify: `packages/effects/data-fetch/src/index.ts`

**Step 1: Write failing tests**

Cover:
- `query/mutation` payload (`query`, `variables`, `operationName`)
- GraphQL `errors[]` normalization
- auth header and retry integration

**Step 2: Verify RED**

Run: `pnpm test:unit packages/effects/data-fetch/src/graphql/client.test.ts`
Expected: FAIL.

**Step 3: Implement minimal GraphQL client**

Use same core error model and cancellation behavior as REST.

**Step 4: Verify GREEN**

Run: `pnpm test:unit packages/effects/data-fetch/src/graphql/client.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/effects/data-fetch/src/graphql packages/effects/data-fetch/src/index.ts
git commit -m "feat(request): add graphql client"
```

### Task 6: Add Vue Query integration and app wiring

**Files:**
- Create: `packages/effects/data-fetch/src/query/client.ts`
- Create: `packages/effects/data-fetch/src/query/options.ts`
- Test: `packages/effects/data-fetch/src/query/client.test.ts`
- Create: `apps/web-antdv-next/src/api/query-client.ts`
- Modify: `apps/web-antdv-next/src/bootstrap.ts`
- Test: `apps/web-antdv-next/src/api/query-client.test.ts`

**Step 1: Write failing tests**

Cover:
- production-safe query defaults
- queryFn cancellation signal propagation
- query key builders for REST/GraphQL
- Vue plugin registration in app bootstrap

**Step 2: Verify RED**

Run:
- `pnpm test:unit packages/effects/data-fetch/src/query/client.test.ts`
- `pnpm test:unit apps/web-antdv-next/src/api/query-client.test.ts`
Expected: FAIL.

**Step 3: Implement minimal integration**

- implement `createVbenQueryClient`
- register `VueQueryPlugin` in app bootstrap

**Step 4: Verify GREEN**

Re-run the same two test commands; expected PASS.

**Step 5: Commit**

```bash
git add packages/effects/data-fetch/src/query apps/web-antdv-next/src/api/query-client.ts apps/web-antdv-next/src/bootstrap.ts apps/web-antdv-next/src/api/query-client.test.ts
git commit -m "feat(web): integrate vue-query with unified request package"
```

### Task 7: Migration guide, verification, and quality gates

**Files:**
- Create: `packages/effects/data-fetch/README.md`
- Modify: `docs/src/guide/essentials/development.md`

**Step 1: Document parity + upgrades**

Document exact migration mapping:
- old `@vben/request` API -> new `@vben/data-fetch` API
- REST usage examples
- GraphQL usage examples
- Vue Query setup
- parity guarantees + known differences (if any)

**Step 2: Run final verification**

Run:
- `pnpm test:unit`
- `pnpm check:type`

Expected: PASS.

**Step 3: Commit**

```bash
git add packages/effects/data-fetch/README.md docs/src/guide/essentials/development.md
git commit -m "docs(request): add full-parity migration and usage guide"
```

## Acceptance Criteria

- New package includes **all** capabilities from `packages/effects/request`.
- Compatibility contract tests pass and prevent regressions.
- New package also supports REST + GraphQL + Vue Query integration.
- `@tanstack/vue-query` is installed and wired in `web-antdv-next`.
- Full unit tests and type checks pass.
