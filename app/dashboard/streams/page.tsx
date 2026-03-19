'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Layers, GitBranch, ChevronRight, Home, Leaf, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import CrudModal from '@/components/CrudModal'
import ConfirmDialog from '@/components/ConfirmDialog'
import ResourcePicker from '@/components/ResourcePicker'
import api from '@/lib/api'
import { CareerNode, Book, Institute, JobSector, AssignmentForm } from '@/lib/types'

interface Stream {
  id: number
  slug: string
  name: string
  intro: string | null
  root_node_ids: number[]
}

interface BreadcrumbItem { id: number; name: string }

// ── Slug helper ─────────────────────────────────────────────────────────────
function toSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9\s_]/g, '')
    .replaceAll(/\s+/g, '_')
    .replaceAll(/_+/g, '_')
}

// ── Stream form helpers ──────────────────────────────────────────────────────
const empty = (): Omit<Stream, 'id' | 'root_node_ids'> => ({ slug: '', name: '', intro: '' })

// ── Node form helpers ────────────────────────────────────────────────────────
interface NodeForm { slug: string; name: string; intro: string }
const emptyNode = (): NodeForm => ({ slug: '', name: '', intro: '' })
const emptyAssign = (): AssignmentForm => ({ book_ids: [], institute_ids: [], job_sector_ids: [] })

export default function StreamsPage() {
  // ── Stream CRUD state ──────────────────────────────────────────────────────
  const [streams, setStreams] = useState<Stream[]>([])
  const [loading, setLoading] = useState(true)
  const [streamModal, setStreamModal] = useState(false)
  const [savingStream, setSavingStream] = useState(false)
  const [editingStream, setEditingStream] = useState<Stream | null>(null)
  const [form, setForm] = useState(empty())
  const [streamSlugEdited, setStreamSlugEdited] = useState(false)
  const [deleteStreamTarget, setDeleteStreamTarget] = useState<Stream | null>(null)
  const [deletingStream, setDeletingStream] = useState(false)
  const [streamError, setStreamError] = useState('')

  // ── Tree browser state ─────────────────────────────────────────────────────
  const [selectedStream, setSelectedStream] = useState<Stream | null>(null)
  const [breadcrumb, setBreadcrumb] = useState<BreadcrumbItem[]>([])
  const [currentNodes, setCurrentNodes] = useState<CareerNode[]>([])
  const [loadingNodes, setLoadingNodes] = useState(false)

  // ── Node CRUD state ────────────────────────────────────────────────────────
  const [nodeModal, setNodeModal] = useState(false)
  const [savingNode, setSavingNode] = useState(false)
  const [editingNode, setEditingNode] = useState<CareerNode | null>(null)
  const [nodeForm, setNodeForm] = useState<NodeForm>(emptyNode())
  const [nodeSlugEdited, setNodeSlugEdited] = useState(false)
  const [deleteNodeTarget, setDeleteNodeTarget] = useState<CareerNode | null>(null)
  const [deletingNode, setDeletingNode] = useState(false)
  const [nodeError, setNodeError] = useState('')

  // ── Leaf assignment state ──────────────────────────────────────────────────
  const [assignModal, setAssignModal] = useState(false)
  const [assignTarget, setAssignTarget] = useState<CareerNode | null>(null)
  const [assignForm, setAssignForm] = useState<AssignmentForm>(emptyAssign())
  const [savingAssign, setSavingAssign] = useState(false)
  const [assignError, setAssignError] = useState('')
  const [allBooks, setAllBooks] = useState<Book[]>([])
  const [allInstitutes, setAllInstitutes] = useState<Institute[]>([])
  const [allSectors, setAllSectors] = useState<JobSector[]>([])
  const [loadingResources, setLoadingResources] = useState(false)

  // ── Load streams ──────────────────────────────────────────────────────────
  async function loadStreams() {
    setLoading(true)
    try {
      const res = await api.get<Stream[]>('/api/streams')
      setStreams(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadStreams() }, [])

  // ── Load node level ───────────────────────────────────────────────────────
  const loadLevel = useCallback(async (stream: Stream, crumb: BreadcrumbItem[]) => {
    setLoadingNodes(true)
    try {
      const res = crumb.length === 0
        ? await api.get<CareerNode[]>(`/api/streams/${stream.id}/nodes`)
        : await api.get<CareerNode[]>(`/api/nodes/${crumb.at(-1)!.id}/children`)
      setCurrentNodes(res.data)
    } finally {
      setLoadingNodes(false)
    }
  }, [])

  // ── Stream CRUD handlers ──────────────────────────────────────────────────
  function openCreateStream() {
    setEditingStream(null); setForm(empty()); setStreamSlugEdited(false); setStreamError(''); setStreamModal(true)
  }
  function openEditStream(s: Stream) {
    setEditingStream(s); setForm({ slug: s.slug, name: s.name, intro: s.intro ?? '' }); setStreamSlugEdited(true); setStreamError(''); setStreamModal(true)
  }
  async function handleSaveStream() {
    if (!form.slug.trim() || !form.name.trim()) { setStreamError('Slug and Name are required.'); return }
    setSavingStream(true); setStreamError('')
    try {
      if (editingStream) {
        await api.put(`/api/admin/streams/${editingStream.id}`, form)
      } else {
        await api.post('/api/admin/streams', form)
      }
      setStreamModal(false); await loadStreams()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setStreamError(e.response?.data?.error || 'Save failed.')
    } finally { setSavingStream(false) }
  }
  async function handleDeleteStream() {
    if (!deleteStreamTarget) return
    setDeletingStream(true)
    try {
      await api.delete(`/api/admin/streams/${deleteStreamTarget.id}`)
      setDeleteStreamTarget(null); await loadStreams()
    } finally { setDeletingStream(false) }
  }

  // ── Tree navigation ───────────────────────────────────────────────────────
  function enterStream(s: Stream) {
    setSelectedStream(s); setBreadcrumb([]); loadLevel(s, [])
  }
  function drillInto(node: CareerNode) {
    if (node.is_leaf || !selectedStream) return
    const crumb = [...breadcrumb, { id: node.id, name: node.name }]
    setBreadcrumb(crumb); loadLevel(selectedStream, crumb)
  }
  function navigateTo(index: number) {
    if (!selectedStream) return
    const crumb = breadcrumb.slice(0, index)
    setBreadcrumb(crumb); loadLevel(selectedStream, crumb)
  }
  function exitTree() {
    setSelectedStream(null); setBreadcrumb([]); setCurrentNodes([])
  }

  // ── Node CRUD handlers ────────────────────────────────────────────────────
  function openCreateNode() {
    setEditingNode(null); setNodeForm(emptyNode()); setNodeSlugEdited(false); setNodeError(''); setNodeModal(true)
  }
  function openEditNode(n: CareerNode) {
    setEditingNode(n); setNodeForm({ slug: n.slug, name: n.name, intro: n.intro ?? '' }); setNodeSlugEdited(true); setNodeError(''); setNodeModal(true)
  }
  async function handleSaveNode() {
    if (!nodeForm.slug.trim() || !nodeForm.name.trim() || !selectedStream) {
      setNodeError('Slug and Name are required.'); return
    }
    setSavingNode(true); setNodeError('')
    try {
      if (editingNode) {
        await api.put(`/api/admin/nodes/${editingNode.id}`, {
          slug: nodeForm.slug, name: nodeForm.name, intro: nodeForm.intro || null,
        })
      } else {
        await api.post('/api/admin/nodes', {
          slug: nodeForm.slug, name: nodeForm.name, intro: nodeForm.intro || null,
          stream_id: selectedStream.id,
          parent_id: breadcrumb.length > 0 ? breadcrumb.at(-1)!.id : null,
        })
      }
      setNodeModal(false); await loadLevel(selectedStream, breadcrumb)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setNodeError(e.response?.data?.error || 'Save failed.')
    } finally { setSavingNode(false) }
  }
  async function handleDeleteNode() {
    if (!deleteNodeTarget || !selectedStream) return
    setDeletingNode(true)
    try {
      await api.delete(`/api/admin/nodes/${deleteNodeTarget.id}`)
      setDeleteNodeTarget(null); await loadLevel(selectedStream, breadcrumb)
    } finally { setDeletingNode(false) }
  }

  // ── Leaf assignment handlers ──────────────────────────────────────────────
  async function openAssign(node: CareerNode) {
    setAssignTarget(node); setAssignError(''); setAssignModal(true)
    // Lazily load resources + current assignments
    if (allBooks.length === 0 && allInstitutes.length === 0 && allSectors.length === 0) {
      setLoadingResources(true)
      try {
        const [bRes, iRes, sRes] = await Promise.all([
          api.get<Book[]>('/api/books'),
          api.get<Institute[]>('/api/institutes'),
          api.get<JobSector[]>('/api/job_sectors'),
        ])
        setAllBooks(bRes.data); setAllInstitutes(iRes.data); setAllSectors(sRes.data)
      } finally { setLoadingResources(false) }
    }
    try {
      const res = await api.get<{ books: Book[]; institutes: Institute[]; job_sectors: JobSector[] }>(
        `/api/nodes/${node.id}/details`
      )
      setAssignForm({
        book_ids: (res.data.books ?? []).map((b) => b.id),
        institute_ids: (res.data.institutes ?? []).map((i) => i.id),
        job_sector_ids: (res.data.job_sectors ?? []).map((s) => s.id),
      })
    } catch { setAssignForm(emptyAssign()) }
  }
  function toggleAssign(field: keyof AssignmentForm, id: number) {
    setAssignForm((f) => {
      const current = f[field]
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
      return { ...f, [field]: next }
    })
  }
  async function handleSaveAssign() {
    if (!assignTarget) return
    setSavingAssign(true); setAssignError('')
    try {
      await api.put(`/api/admin/nodes/${assignTarget.id}/assignments`, assignForm)
      setAssignModal(false)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setAssignError(e.response?.data?.error || 'Save failed.')
    } finally { setSavingAssign(false) }
  }

  // ── RENDER: Stream list (default) ─────────────────────────────────────────
  if (!selectedStream) {
    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Streams</h1>
            <p className="text-sm text-slate-500 mt-1">Top-level career stream groupings — click a card to explore its tree</p>
          </div>
          <Button onClick={openCreateStream} className="gap-2">
            <Plus className="h-4 w-4" /> Add Stream
          </Button>
        </div>

        <div className="mb-6 flex items-center gap-3">
          <Badge variant="secondary" className="text-sm px-3 py-1 gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            {streams.length} {streams.length === 1 ? 'stream' : 'streams'}
          </Badge>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => <div key={i} className="h-44 rounded-xl bg-slate-100 animate-pulse" />)}
          </div>
        ) : streams.length === 0 ? (
          <div className="text-center py-24 text-slate-400">
            <Layers className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No streams yet. Click &quot;Add Stream&quot; to create one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {streams.map((s) => (
              <Card
                key={s.id}
                className="flex flex-col hover:shadow-md transition-shadow border-slate-200 cursor-pointer hover:border-blue-300"
                onClick={() => enterStream(s)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Layers className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-base truncate">{s.name}</CardTitle>
                        <code className="text-xs text-slate-400 font-mono">{s.slug}</code>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {s.root_node_ids.length} {s.root_node_ids.length === 1 ? 'root node' : 'root nodes'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pb-3">
                  <CardDescription className="text-sm line-clamp-3">
                    {s.intro || <span className="italic text-slate-300">No description</span>}
                  </CardDescription>
                </CardContent>
                <CardFooter className="pt-0 gap-2 justify-end border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                  <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-blue-600" onClick={() => openEditStream(s)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-red-600" onClick={() => setDeleteStreamTarget(s)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Stream Create/Edit Modal */}
        <CrudModal open={streamModal} onClose={() => setStreamModal(false)} onSubmit={handleSaveStream}
          title={editingStream ? `Edit "${editingStream.name}"` : 'New Stream'} loading={savingStream}>
          {streamError && (
            <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">{streamError}</p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="s-name">Name <span className="text-red-500">*</span></Label>
            <Input
              id="s-name"
              placeholder="e.g. Science & Technology"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value
                setForm((f) => ({ ...f, name, slug: streamSlugEdited ? f.slug : toSlug(name) }))
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-slug">Slug <span className="text-red-500">*</span></Label>
            <Input
              id="s-slug"
              placeholder="e.g. science_technology"
              value={form.slug}
              onChange={(e) => { setStreamSlugEdited(true); setForm((f) => ({ ...f, slug: e.target.value })) }}
            />
            <p className="text-xs text-slate-400">Auto-generated from name. You can edit it manually.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-intro">Introduction</Label>
            <Textarea id="s-intro" placeholder="Brief description of this stream…" rows={3} value={form.intro ?? ''} onChange={(e) => setForm({ ...form, intro: e.target.value })} />
          </div>
        </CrudModal>

        {/* Stream Delete Confirm */}
        <ConfirmDialog
          open={!!deleteStreamTarget} onClose={() => setDeleteStreamTarget(null)}
          onConfirm={handleDeleteStream} loading={deletingStream}
          title={`Delete "${deleteStreamTarget?.name}"?`}
          description="This will permanently delete the stream and all its nodes. This cannot be undone."
        />
      </div>
    )
  }

  // ── RENDER: Node tree ─────────────────────────────────────────────────────
  const depthLabel = breadcrumb.length === 0
    ? 'root nodes'
    : `sub-nodes of "${breadcrumb.at(-1)!.name}"`

  const parentName = breadcrumb.length === 0 ? selectedStream.name : `"${breadcrumb.at(-1)!.name}"`
  const nodeModalTitle = editingNode ? `Edit "${editingNode.name}"` : `New node in ${parentName}`

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{selectedStream.name}</h1>
          <p className="text-sm text-slate-500 mt-1">Career path node tree</p>
        </div>
        <Button onClick={openCreateNode} className="gap-2">
          <Plus className="h-4 w-4" /> Add Node
        </Button>
      </div>

      {/* Breadcrumb */}
      <nav className="flex items-center flex-wrap gap-1 mb-6 text-sm">
        <button onClick={exitTree} className="text-slate-400 hover:text-slate-700 transition-colors" title="All Streams">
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

      <div className="flex items-center gap-3 mb-6">
        <Badge variant="secondary" className="text-sm px-3 py-1 gap-1.5">
          <GitBranch className="h-3.5 w-3.5" />
          {currentNodes.length} {depthLabel}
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
                n.is_leaf ? 'hover:shadow-sm' : 'hover:shadow-md hover:border-blue-200 cursor-pointer'
              }`}
              onClick={n.is_leaf ? undefined : () => drillInto(n)}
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
                      n.is_leaf ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-700 border-amber-200'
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
              <CardFooter className="pt-0 gap-2 justify-end border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                {n.is_leaf && (
                  <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-emerald-600" onClick={() => openAssign(n)}>
                    <BookOpen className="h-3.5 w-3.5" /> Details
                  </Button>
                )}
                {!n.is_leaf && (
                  <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-blue-600" onClick={() => drillInto(n)}>
                    <ChevronRight className="h-3.5 w-3.5" /> Open
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-blue-600" onClick={() => openEditNode(n)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-red-600" onClick={() => setDeleteNodeTarget(n)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Node Create/Edit Modal */}
      <CrudModal open={nodeModal} onClose={() => setNodeModal(false)} onSubmit={handleSaveNode}
        title={nodeModalTitle}
        loading={savingNode}>
        {nodeError && (
          <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">{nodeError}</p>
        )}
        {!editingNode && (
          <div className="rounded-lg bg-slate-50 border px-4 py-3 text-sm text-slate-600">
            <span className="font-medium">Location: </span>
            {selectedStream.name}
            {breadcrumb.map((c) => <span key={c.id}> › {c.name}</span>)}
            <span className="text-slate-400"> › (new node)</span>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="n-name">Name <span className="text-red-500">*</span></Label>
          <Input
            id="n-name"
            placeholder="e.g. Software Engineer"
            value={nodeForm.name}
            onChange={(e) => {
              const name = e.target.value
              setNodeForm((f) => ({ ...f, name, slug: nodeSlugEdited ? f.slug : toSlug(name) }))
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="n-slug">Slug <span className="text-red-500">*</span></Label>
          <Input
            id="n-slug"
            placeholder="e.g. software_engineer"
            value={nodeForm.slug}
            onChange={(e) => { setNodeSlugEdited(true); setNodeForm((f) => ({ ...f, slug: e.target.value })) }}
          />
          <p className="text-xs text-slate-400">Auto-generated from name. You can edit it manually.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="n-intro">Introduction</Label>
          <Textarea id="n-intro" placeholder="Brief description…" rows={3} value={nodeForm.intro} onChange={(e) => setNodeForm({ ...nodeForm, intro: e.target.value })} />
        </div>
      </CrudModal>

      {/* Node Delete Confirm */}
      <ConfirmDialog
        open={!!deleteNodeTarget} onClose={() => setDeleteNodeTarget(null)}
        onConfirm={handleDeleteNode} loading={deletingNode}
        title={`Delete "${deleteNodeTarget?.name}"?`}
        description="This will permanently delete this node and all its sub-nodes. This action cannot be undone."
      />

      {/* Leaf Assignment Modal */}
      <CrudModal open={assignModal} onClose={() => setAssignModal(false)} onSubmit={handleSaveAssign}
        title={`Details — ${assignTarget?.name}`} loading={savingAssign}>
        {assignError && (
          <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">{assignError}</p>
        )}
        {loadingResources ? (
          <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Loading resources…</div>
        ) : (
          <ResourcePicker
            tabs={[
              {
                key: 'books', label: 'Books', items: allBooks,
                selected: assignForm.book_ids,
                onToggle: (id) => toggleAssign('book_ids', id),
                getLabel: (b: Book) => b.title,
                getSublabel: (b: Book) => b.author,
              },
              {
                key: 'institutes', label: 'Institutes', items: allInstitutes,
                selected: assignForm.institute_ids,
                onToggle: (id) => toggleAssign('institute_ids', id),
                getLabel: (i: Institute) => i.name,
                getSublabel: (i: Institute) => i.city,
              },
              {
                key: 'sectors', label: 'Job Sectors', items: allSectors,
                selected: assignForm.job_sector_ids,
                onToggle: (id) => toggleAssign('job_sector_ids', id),
                getLabel: (s: JobSector) => s.name,
              },
            ]}
          />
        )}
      </CrudModal>
    </div>
  )
}
