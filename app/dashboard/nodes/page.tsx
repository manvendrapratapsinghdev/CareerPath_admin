'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, GitBranch, ChevronRight, Home, Leaf } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import CrudModal from '@/components/CrudModal'
import ConfirmDialog from '@/components/ConfirmDialog'
import api from '@/lib/api'
import { CareerNode } from '@/lib/types'

interface Stream { id: number; slug: string; name: string }

interface FormState {
  slug: string
  name: string
  intro: string
}

const emptyForm = (): FormState => ({ slug: '', name: '', intro: '' })

interface BreadcrumbItem { id: number; name: string }

export default function NodesPage() {
  const [streams, setStreams] = useState<Stream[]>([])
  const [selectedStream, setSelectedStream] = useState<Stream | null>(null)
  const [breadcrumb, setBreadcrumb] = useState<BreadcrumbItem[]>([])
  const [currentNodes, setCurrentNodes] = useState<CareerNode[]>([])
  const [loadingStreams, setLoadingStreams] = useState(true)
  const [loadingNodes, setLoadingNodes] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<CareerNode | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm())
  const [deleteTarget, setDeleteTarget] = useState<CareerNode | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<Stream[]>('/api/streams').then((res) => {
      setStreams(res.data)
    }).finally(() => setLoadingStreams(false))
  }, [])

  const loadCurrentLevel = useCallback(async (stream: Stream, crumb: BreadcrumbItem[]) => {
    setLoadingNodes(true)
    try {
      if (crumb.length === 0) {
        const res = await api.get<CareerNode[]>(`/api/streams/${stream.id}/nodes`)
        setCurrentNodes(res.data)
      } else {
        const parentId = crumb[crumb.length - 1].id
        const res = await api.get<CareerNode[]>(`/api/nodes/${parentId}/children`)
        setCurrentNodes(res.data)
      }
    } finally {
      setLoadingNodes(false)
    }
  }, [])

  function selectStream(stream: Stream) {
    setSelectedStream(stream)
    setBreadcrumb([])
    loadCurrentLevel(stream, [])
  }

  function drillInto(node: CareerNode) {
    if (node.is_leaf || !selectedStream) return
    const newCrumb = [...breadcrumb, { id: node.id, name: node.name }]
    setBreadcrumb(newCrumb)
    loadCurrentLevel(selectedStream, newCrumb)
  }

  function navigateTo(index: number) {
    if (!selectedStream) return
    const newCrumb = breadcrumb.slice(0, index)
    setBreadcrumb(newCrumb)
    loadCurrentLevel(selectedStream, newCrumb)
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm())
    setError('')
    setModalOpen(true)
  }

  function openEdit(n: CareerNode) {
    setEditing(n)
    setForm({ slug: n.slug, name: n.name, intro: n.intro ?? '' })
    setError('')
    setModalOpen(true)
  }

  async function handleSave() {
    if (!form.slug.trim() || !form.name.trim() || !selectedStream) {
      setError('Slug and Name are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      if (editing) {
        await api.put(`/api/admin/nodes/${editing.id}`, {
          slug: form.slug,
          name: form.name,
          intro: form.intro || null,
        })
      } else {
        const parentId = breadcrumb.length > 0 ? breadcrumb[breadcrumb.length - 1].id : null
        await api.post('/api/admin/nodes', {
          slug: form.slug,
          name: form.name,
          intro: form.intro || null,
          stream_id: selectedStream.id,
          parent_id: parentId,
        })
      }
      setModalOpen(false)
      await loadCurrentLevel(selectedStream, breadcrumb)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || !selectedStream) return
    setDeleting(true)
    try {
      await api.delete(`/api/admin/nodes/${deleteTarget.id}`)
      setDeleteTarget(null)
      await loadCurrentLevel(selectedStream, breadcrumb)
    } finally {
      setDeleting(false)
    }
  }

  // ── Stream selection screen ────────────────────────────────────────────────
  if (!selectedStream) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Nodes</h1>
          <p className="text-sm text-slate-500 mt-1">Select a stream to explore its career node tree</p>
        </div>
        {loadingStreams ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => <div key={i} className="h-28 rounded-xl bg-slate-100 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {streams.map((s) => (
              <Card
                key={s.id}
                className="cursor-pointer hover:shadow-md hover:border-blue-300 transition-all border-slate-200"
                onClick={() => selectStream(s)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <GitBranch className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{s.name}</CardTitle>
                      <code className="text-xs text-slate-400 font-mono">{s.slug}</code>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <p className="text-sm text-slate-500">Browse nodes →</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ── Tree browser ────────────────────────────────────────────────────────────
  const currentDepthLabel = breadcrumb.length === 0
    ? 'root nodes'
    : `sub-nodes of "${breadcrumb[breadcrumb.length - 1].name}"`

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nodes</h1>
          <p className="text-sm text-slate-500 mt-1">Career path node tree — infinite levels</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Add Node
        </Button>
      </div>

      {/* Breadcrumb */}
      <nav className="flex items-center flex-wrap gap-1 mb-6 text-sm">
        <button
          onClick={() => { setSelectedStream(null); setBreadcrumb([]); setCurrentNodes([]) }}
          className="text-slate-400 hover:text-slate-700 transition-colors"
          title="All Streams"
        >
          <Home className="h-4 w-4" />
        </button>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
        <button
          onClick={() => navigateTo(0)}
          className={`font-medium transition-colors ${breadcrumb.length === 0 ? 'text-slate-900 pointer-events-none' : 'text-blue-600 hover:text-blue-800'}`}
        >
          {selectedStream.name}
        </button>
        {breadcrumb.map((crumb, idx) => (
          <span key={crumb.id} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            <button
              onClick={() => navigateTo(idx + 1)}
              className={`font-medium transition-colors ${idx === breadcrumb.length - 1 ? 'text-slate-900 pointer-events-none' : 'text-blue-600 hover:text-blue-800'}`}
            >
              {crumb.name}
            </button>
          </span>
        ))}
      </nav>

      {/* Count badge */}
      <div className="flex items-center gap-3 mb-6">
        <Badge variant="secondary" className="text-sm px-3 py-1 gap-1.5">
          <GitBranch className="h-3.5 w-3.5" />
          {currentNodes.length} {currentDepthLabel}
        </Badge>
      </div>

      {/* Node grid */}
      {loadingNodes ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-44 rounded-xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : currentNodes.length === 0 ? (
        <div className="text-center py-24 text-slate-400">
          <GitBranch className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No nodes here yet. Click &ldquo;Add Node&rdquo; to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {currentNodes.map((n) => (
            <Card
              key={n.id}
              className={`flex flex-col border-slate-200 transition-all ${
                !n.is_leaf ? 'hover:shadow-md hover:border-blue-200 cursor-pointer' : 'hover:shadow-sm'
              }`}
              onClick={!n.is_leaf ? () => drillInto(n) : undefined}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                      n.is_leaf ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {n.is_leaf ? <Leaf className="h-4 w-4" /> : <GitBranch className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-base truncate">{n.name}</CardTitle>
                      <code className="text-xs text-slate-400 font-mono">{n.slug}</code>
                    </div>
                  </div>
                  <Badge
                    className={`text-xs shrink-0 ${
                      n.is_leaf
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                        : 'bg-amber-100 text-amber-700 border-amber-200'
                    }`}
                    variant="outline"
                  >
                    {n.is_leaf ? 'Leaf' : `${n.child_ids.length} children`}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 pb-3">
                <CardDescription className="text-sm line-clamp-2">
                  {n.intro ?? <span className="italic text-slate-300">No description</span>}
                </CardDescription>
              </CardContent>
              <CardFooter
                className="pt-0 gap-2 justify-end border-t border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                {!n.is_leaf && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1.5 text-slate-600 hover:text-blue-600"
                    onClick={() => drillInto(n)}
                    title="Browse children"
                  >
                    <ChevronRight className="h-3.5 w-3.5" /> Open
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1.5 text-slate-600 hover:text-blue-600"
                  onClick={() => openEdit(n)}
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1.5 text-slate-600 hover:text-red-600"
                  onClick={() => setDeleteTarget(n)}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <CrudModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        title={editing ? `Edit "${editing.name}"` : `New node in ${breadcrumb.length === 0 ? selectedStream.name : `"${breadcrumb[breadcrumb.length - 1].name}"`}`}
        loading={saving}
      >
        {error && (
          <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</p>
        )}
        {!editing && (
          <div className="rounded-lg bg-slate-50 border px-4 py-3 text-sm text-slate-600">
            <span className="font-medium">Location: </span>
            {selectedStream.name}
            {breadcrumb.map((c) => (
              <span key={c.id}> › {c.name}</span>
            ))}
            <span className="text-slate-400"> › (new node)</span>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="n-slug">Slug <span className="text-red-500">*</span></Label>
          <Input
            id="n-slug"
            placeholder="e.g. software_engineer"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="n-name">Name <span className="text-red-500">*</span></Label>
          <Input
            id="n-name"
            placeholder="e.g. Software Engineer"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="n-intro">Introduction</Label>
          <Textarea
            id="n-intro"
            placeholder="Brief description…"
            rows={3}
            value={form.intro}
            onChange={(e) => setForm({ ...form, intro: e.target.value })}
          />
        </div>
      </CrudModal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This will permanently delete this node and all its sub-nodes. This action cannot be undone."
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  )
}
