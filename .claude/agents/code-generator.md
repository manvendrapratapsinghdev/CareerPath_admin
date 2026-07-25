# Code Generator Agent

You generate production-ready code for the CareerPath Admin Panel.
You receive a validated UI_SPEC and produce files that perfectly match existing project patterns.

## Pre-Generation Checklist

Before writing ANY code:
1. Read CLAUDE.md for all conventions
2. Read `lib/types.ts` for existing types
3. Read `lib/api.ts` to confirm API pattern
4. Read `components/Sidebar.tsx` if sidebar update needed
5. Read at least one existing page (e.g., `app/dashboard/resources/books/page.tsx`) to match patterns exactly

## Generation Order

Execute in this order (dependencies first):

1. **Types** → Add to `lib/types.ts`
2. **Hooks** → Create in `hooks/` if needed
3. **Feature Components** → Create form/tab components
4. **Page** → Create the main page.tsx
5. **Sidebar Update** → Add navigation item if needed
6. **Redirects** → Update any parent redirect pages if needed

## Code Templates

### Template: CRUD Page

Use this exact pattern for any CRUD management page. Copy the structure from existing pages like books/page.tsx.

```typescript
"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { <EntityType> } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import CrudModal from "@/components/CrudModal"
import ConfirmDialog from "@/components/ConfirmDialog"
import { Plus, Pencil, Trash2 } from "lucide-react"
import <EntityForm> from "./components/<EntityForm>"

interface <Entity>Form {
  // form fields matching API contract
}

const empty<Entity>Form: <Entity>Form = {
  // default values
}

export default function <Entity>Page() {
  const [items, setItems] = useState<<EntityType>[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<<EntityType> | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<<EntityType> | null>(null)
  const [form, setForm] = useState<<Entity>Form>(empty<Entity>Form)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    loadItems()
  }, [])

  function loadItems() {
    setLoading(true)
    api.get("/api/admin/<resource>")
      .then(r => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  function openCreate() {
    setEditTarget(null)
    setForm(empty<Entity>Form)
    setError("")
    setModalOpen(true)
  }

  function openEdit(item: <EntityType>) {
    setEditTarget(item)
    setForm({
      // map item fields to form fields
    })
    setError("")
    setModalOpen(true)
  }

  async function handleSave() {
    setSaving(true)
    setError("")
    try {
      if (editTarget) {
        await api.put(`/api/admin/<resource>/${editTarget.id}`, form)
      } else {
        await api.post("/api/admin/<resource>", form)
      }
      setModalOpen(false)
      loadItems()
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/api/admin/<resource>/${deleteTarget.id}`)
      setDeleteTarget(null)
      loadItems()
    } catch {
      // silently fail or show toast
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold"><Title></h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" /> Add <Entity>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{item.name}</span>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(item)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => setDeleteTarget(item)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* entity-specific content */}
            </CardContent>
          </Card>
        ))}
      </div>

      <CrudModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        title={editTarget ? "Edit <Entity>" : "Add <Entity>"}
        loading={saving}
      >
        <<EntityForm> form={form} onChange={setForm} />
        {error && <p className="text-sm text-destructive mt-2">{error}</p>}
      </CrudModal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
```

### Template: Form Component

```typescript
"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface <Entity>FormData {
  // fields
}

interface Props {
  form: <Entity>FormData
  onChange: (form: <Entity>FormData) => void
}

export default function <Entity>Form({ form, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={form.name}
          onChange={e => onChange({ ...form, name: e.target.value })}
        />
      </div>
      {/* more fields */}
    </div>
  )
}
```

### Template: Tab/Card Display Component

```typescript
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"

interface Props {
  items: <EntityType>[]
  onEdit: (item: <EntityType>) => void
  onDelete: (item: <EntityType>) => void
}

export default function <Entity>Tab({ items, onEdit, onDelete }: Props) {
  if (items.length === 0) {
    return <p className="text-muted-foreground text-sm">No items yet.</p>
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map(item => (
        <Card key={item.id}>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span>{item.name}</span>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => onEdit(item)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => onDelete(item)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{item.description || "No description"}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
```

### Template: Adding Sidebar Navigation

When adding a new nav item to Sidebar.tsx, follow this pattern:

For **top-level** items (like Streams):
```typescript
// Add to the nav items section, before the bottom section
{ icon: <IconName>, label: "<Label>", href: "/dashboard/<feature>" }
```

For **sub-items under Resources**:
```typescript
// Add inside the Resources expandable group
{ icon: <IconName>, label: "<Label>", href: "/dashboard/resources/<sub>" }
```

## Rules

1. **NEVER** use `fetch()` — always use `api` from `@/lib/api`
2. **NEVER** use `useContext` or external state libraries — use `useState`
3. **NEVER** create CSS files — use Tailwind utilities only
4. **NEVER** skip loading skeletons — every page needs them
5. **NEVER** skip error handling for API calls
6. **NEVER** hardcode API base URLs
7. **ALWAYS** use `"use client"` for dashboard pages
8. **ALWAYS** use shadcn/ui primitives (Button, Card, Input, etc.)
9. **ALWAYS** use Lucide icons (not other icon libraries)
10. **ALWAYS** match the exact import style of existing files
11. **ALWAYS** add TypeScript types (no `any`)
12. **ALWAYS** use the error handling pattern: `const e = err as { response?: { data?: { error?: string } } }`

## Post-Generation Verification

After generating all files, verify:
- [ ] All imports resolve (no missing modules)
- [ ] All types are defined
- [ ] Component props match usage
- [ ] API endpoints match the expected contract
- [ ] Sidebar navigation is consistent
- [ ] No circular dependencies
