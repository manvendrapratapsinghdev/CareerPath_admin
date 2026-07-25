# CareerPath Admin Panel — Multi-Agent System

## PROJECT_SKILL_PROFILE

```
FRAMEWORK:              Next.js 16.1.6 (App Router)
REACT_VERSION:          19.2.3
TYPESCRIPT:             5 (strict mode)
ROUTER_TYPE:            App Router (app/ directory)
COMPONENT_TYPE_RATIO:   100% client ("use client") — no RSC usage
STATE_MANAGEMENT:       React hooks only (useState, useEffect, useCallback, useRef)
API_LAYER:              Axios wrapper at lib/api.ts with interceptors
AUTH_STRATEGY:          Cookie-based JWT (admin_token via js-cookie + middleware.ts)
STYLING:                Tailwind CSS 4 + shadcn/ui (base-nova) + Lucide icons
TESTING:                None configured
UI_LIBRARY:             11 shadcn/ui components in components/ui/
CUSTOM_COMPONENTS:      9 reusable components in components/
CODE_QUALITY_SCORE:     7/10 (consistent patterns, no testing)
TECHNICAL_DEBT_SCORE:   4/10 (no tests, no custom hooks, large page components)
TOTAL_LOC:              ~4017 across 42 TS/TSX files
LARGEST_COMPONENT:      streams/page.tsx (573 lines)
API_ENDPOINTS:          ~27 endpoints via lib/api.ts
ENV_VARS:               NEXT_PUBLIC_API_URL (default: http://localhost:5000)
```

## Route Map

```
/                           → redirect to /dashboard/streams
/login                      → Login page (client component)
/dashboard                  → redirect to /dashboard/streams
/dashboard/streams          → Stream & node tree management
/dashboard/nodes            → Node tree browser
/dashboard/categories       → redirect to streams
/dashboard/leaf-details     → Leaf node resource assignment
/dashboard/resources        → redirect to resources/books
/dashboard/resources/books  → Book CRUD
/dashboard/resources/careers    → Job sector CRUD
/dashboard/resources/institutes → Institute CRUD
```

## API Contract

All API calls go through `lib/api.ts` (Axios instance).
- Base URL: `NEXT_PUBLIC_API_URL || http://localhost:5000`
- Auth: Bearer token from `admin_token` cookie (request interceptor)
- 401 handling: Remove cookie + redirect to /login (response interceptor)
- Admin endpoints: `/api/admin/*`
- Public endpoints: `/api/*`

## Architecture Rules (ALL AGENTS MUST FOLLOW)

### File Placement
- New pages: `app/dashboard/<feature>/page.tsx`
- Feature components: `app/dashboard/<feature>/components/`
- Shared components: `components/`
- shadcn/ui components: `components/ui/`
- Hooks: `hooks/` (create if needed)
- API services: `lib/services/` (create if needed)
- Types: `lib/types.ts` (shared) or inline for page-local types

### Component Pattern
Every page component MUST:
1. Start with `"use client"`
2. Import `api` from `@/lib/api`
3. Import types from `@/lib/types`
4. Use `useState` for all state
5. Use `useEffect` for data fetching on mount
6. Use `useRouter` from `next/navigation` for navigation
7. Handle loading state with pulse animation skeleton
8. Handle errors with state + inline display
9. Use `CrudModal` for create/edit forms
10. Use `ConfirmDialog` for delete confirmation

### API Call Pattern
```typescript
const [items, setItems] = useState<Type[]>([])
const [loading, setLoading] = useState(true)

useEffect(() => {
  api.get('/api/admin/<resource>')
    .then(r => setItems(r.data))
    .catch(() => {})
    .finally(() => setLoading(false))
}, [])
```

### Error Handling Pattern
```typescript
const e = err as { response?: { data?: { error?: string } } }
setError(e.response?.data?.error || 'Fallback message')
```

### Form Pattern
- Controlled inputs with `useState<FormType>`
- Reset form on modal open
- Submit via `api.post()` or `api.put()`
- Refresh list after success
- Show error from API response

### Styling Conventions
- Tailwind utility classes only (no inline styles, no CSS modules)
- Use `cn()` from `lib/utils` for conditional classes
- Responsive grids: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`
- Cards use shadcn `Card` component
- Buttons use shadcn `Button` with variants
- Consistent spacing: `p-6`, `gap-4`, `space-y-4`
- Loading: `animate-pulse` skeleton placeholders

### Auth Rules
- Cookie name: `admin_token` (NEVER change this)
- Cookie options: `{ expires: 1, sameSite: 'strict' }`
- Logout: `Cookies.remove('admin_token')` + `router.push('/login')`
- Middleware protects `/dashboard/*` routes
- API interceptor handles 401 globally

### Shared Components Available
| Component | Purpose | Import |
|-----------|---------|--------|
| CrudModal | Create/Edit dialog | `@/components/CrudModal` |
| ConfirmDialog | Delete confirmation | `@/components/ConfirmDialog` |
| ResourcePicker | Multi-tab resource selector | `@/components/ResourcePicker` |
| EntityPicker | Simple multi-select | `@/components/EntityPicker` |
| LeafNodeFilter | Filter by leaf nodes | `@/components/LeafNodeFilter` |
| TagInput | Tag/chip input | `@/components/TagInput` |
| Sidebar | Dashboard navigation | `@/components/Sidebar` |

### Existing Types (lib/types.ts)
Stream, CareerNode, Book, Institute, JobSector, LeafNode, AssignmentForm

## Agent System

This project uses a multi-agent orchestration system defined in `.claude/agents/`.

### Agent Invocation
To execute a feature end-to-end, use the orchestrator:
```
/agents/orchestrator "Add user management page"
```

Individual agents can be invoked directly:
```
/agents/requirement-interpreter "Add user management with roles"
/agents/architecture-validator
/agents/code-generator <spec-from-interpreter>
/agents/review-qa
/agents/git-agent "feat: add user management page"
```

### Data Flow
```
User Request
    ↓
[Orchestrator] ←→ PROJECT_SKILL_PROFILE
    ↓
[Requirement Interpreter] → UI_SPEC
    ↓
[Architecture Validator] → VALIDATED_SPEC
    ↓
[Code Generator] → Generated Files
    ↓
[Review & QA Agent] → Issues/Fixes
    ↓
[Git Agent] → Branch + Commit + PR
```
