# Execution Example: "Add user management page"

This document shows the complete end-to-end flow of implementing a feature using the multi-agent system.

---

## Step 1: User Request

```
"Add a user management page where admins can see all users, create new users, edit existing users, and delete users. Each user has a name, email, role (admin/editor/viewer), and status (active/inactive)."
```

## Step 2: Orchestrator Initializes

```
ORCHESTRATOR_STATE = {
  current_task: "Add user management page",
  phase: "interpret",
  status: "running",
  retry_count: 0,
  escalation_needed: false
}
```

## Step 3: Requirement Interpreter Output

```json
{
  "feature_name": "user-management",
  "description": "Admin CRUD page for managing users with roles and status",

  "pages": [
    {
      "path": "/dashboard/users",
      "file": "app/dashboard/users/page.tsx",
      "type": "crud_page",
      "description": "User list with create/edit/delete",
      "reuses_components": ["CrudModal", "ConfirmDialog"],
      "state_needed": [
        { "name": "users", "type": "User[]" },
        { "name": "loading", "type": "boolean" },
        { "name": "modalOpen", "type": "boolean" },
        { "name": "editTarget", "type": "User | null" },
        { "name": "deleteTarget", "type": "User | null" },
        { "name": "form", "type": "UserFormData" },
        { "name": "saving", "type": "boolean" },
        { "name": "deleting", "type": "boolean" },
        { "name": "error", "type": "string" }
      ],
      "api_calls": [
        { "method": "GET", "endpoint": "/api/admin/users", "purpose": "List users" },
        { "method": "POST", "endpoint": "/api/admin/users", "purpose": "Create user" },
        { "method": "PUT", "endpoint": "/api/admin/users/{id}", "purpose": "Update user" },
        { "method": "DELETE", "endpoint": "/api/admin/users/{id}", "purpose": "Delete user" }
      ]
    }
  ],

  "components": [
    {
      "name": "UserForm",
      "file": "app/dashboard/users/components/UserForm.tsx",
      "location": "feature-local",
      "props": [
        { "name": "form", "type": "UserFormData" },
        { "name": "onChange", "type": "(form: UserFormData) => void" }
      ],
      "description": "Form with name, email, role select, status switch",
      "reuses": ["Input", "Label", "Select", "Switch"]
    }
  ],

  "hooks": [],

  "types": [
    {
      "name": "User",
      "fields": [
        { "name": "id", "type": "number" },
        { "name": "name", "type": "string" },
        { "name": "email", "type": "string" },
        { "name": "role", "type": "'admin' | 'editor' | 'viewer'" },
        { "name": "is_active", "type": "boolean" },
        { "name": "created_at", "type": "string | null" }
      ],
      "location": "lib/types.ts"
    }
  ],

  "api_endpoints": [
    { "method": "GET", "path": "/api/admin/users", "exists": false },
    { "method": "POST", "path": "/api/admin/users", "exists": false },
    { "method": "PUT", "path": "/api/admin/users/{id}", "exists": false },
    { "method": "DELETE", "path": "/api/admin/users/{id}", "exists": false }
  ],

  "sidebar_changes": {
    "needed": true,
    "section": "top-level",
    "icon": "Users",
    "label": "Users"
  },

  "backend_dependencies": [
    "Backend needs /api/admin/users CRUD endpoints",
    "Backend needs User model with role enum"
  ]
}
```

## Step 4: Architecture Validator Output

```
All 10 checks: PASS
- /dashboard/users does not collide with any existing route
- Uses CrudModal + ConfirmDialog (reuse validated)
- Route is under /dashboard/* (auth middleware covers it)
- API calls use lib/api.ts pattern
- Types follow project conventions
- Sidebar addition follows existing pattern
```

## Step 5: Code Generator Creates Files

### File 1: `lib/types.ts` (append)

```typescript
// ... existing types ...

export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
  is_active: boolean
  created_at: string | null
}
```

### File 2: `app/dashboard/users/components/UserForm.tsx`

```typescript
"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

interface UserFormData {
  name: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
  is_active: boolean
}

interface Props {
  form: UserFormData
  onChange: (form: UserFormData) => void
}

export default function UserForm({ form, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={form.name}
          onChange={e => onChange({ ...form, name: e.target.value })}
          placeholder="Full name"
        />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={form.email}
          onChange={e => onChange({ ...form, email: e.target.value })}
          placeholder="user@example.com"
        />
      </div>
      <div>
        <Label htmlFor="role">Role</Label>
        <Select value={form.role} onValueChange={v => onChange({ ...form, role: v as UserFormData['role'] })}>
          <SelectTrigger>
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
            <SelectItem value="viewer">Viewer</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="active">Active</Label>
        <Switch
          id="active"
          checked={form.is_active}
          onCheckedChange={v => onChange({ ...form, is_active: v })}
        />
      </div>
    </div>
  )
}
```

### File 3: `app/dashboard/users/page.tsx`

Full CRUD page following the template with User-specific fields.

### File 4: `components/Sidebar.tsx` (modification)

Add Users icon import and nav item:
```typescript
import { Users } from "lucide-react"
// ... in nav items array:
{ icon: Users, label: "Users", href: "/dashboard/users" }
```

## Step 6: QA Agent Results

```
QA_REPORT = {
  status: "PASSED",
  checks: {
    typescript: "PASS",
    build: "PASS",
    security: "PASS",
    patterns: "PASS",
    performance: "PASS"
  },
  issues_found: [],
  auto_fixes_applied: 0,
  blockers: [],
  warnings: [
    "Backend endpoints /api/admin/users do not exist yet — page will show empty state until backend is ready"
  ]
}
```

## Step 7: Git Agent Actions

```bash
git checkout -b feat/user-management
git add lib/types.ts
git add app/dashboard/users/
git add components/Sidebar.tsx
git commit -m "feat(users): add user management page with CRUD operations

- Add User type to shared types
- Create UserForm component with name, email, role, status fields
- Create users CRUD page with list, create, edit, delete
- Add Users navigation item to sidebar

Backend dependency: /api/admin/users endpoints needed"
```

## Step 8: Orchestrator Final State

```
ORCHESTRATOR_STATE = {
  current_task: "Add user management page",
  phase: "git",
  status: "complete",
  retry_count: 0,
  escalation_needed: false
}
```

**User notification:**
```
Feature "user-management" implemented successfully.

Created:
  - app/dashboard/users/page.tsx (CRUD page)
  - app/dashboard/users/components/UserForm.tsx (form component)

Modified:
  - lib/types.ts (added User interface)
  - components/Sidebar.tsx (added Users nav item)

Branch: feat/user-management
Route: /dashboard/users

Note: Backend endpoints /api/admin/users need to be created.
The page will show an empty state until the backend is ready.
```

---

## Failure Scenario Example

If during Step 6, `npx tsc --noEmit` had failed with:

```
app/dashboard/users/page.tsx(15,3): error TS2304: Cannot find name 'UserFormData'.
```

The QA agent would:
1. Detect: Missing type export/import
2. Auto-fix: Add the interface to the page file or import from UserForm
3. Re-run: `npx tsc --noEmit`
4. If passes → continue to git
5. If fails again → escalate to user with error details
