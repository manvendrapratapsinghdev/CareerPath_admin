'use client'

import { useEffect, useState } from 'react'
import { Pencil, Trash2, BookOpen, Plus, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import CrudModal from '@/components/CrudModal'
import ConfirmDialog from '@/components/ConfirmDialog'
import ResourcePicker from '@/components/ResourcePicker'
import api from '@/lib/api'
import { Book, Institute, JobSector, AssignmentForm } from '@/lib/types'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Stream { id: number; name: string }

type ExtendedLeafNode = {
  id: number
  slug: string
  name: string
  intro: string | null
  stream_id: number
  books: Book[]
  institutes: Institute[]
  job_sectors: JobSector[]
  has_details: boolean
}

const emptyForm = (): AssignmentForm => ({ book_ids: [], institute_ids: [], job_sector_ids: [] })

export default function LeafDetailsPage() {
  const [nodes, setNodes] = useState<ExtendedLeafNode[]>([])
  const [allBooks, setAllBooks] = useState<Book[]>([])
  const [allInstitutes, setAllInstitutes] = useState<Institute[]>([])
  const [allSectors, setAllSectors] = useState<JobSector[]>([])
  const [streams, setStreams] = useState<Stream[]>([])
  const [filterStream, setFilterStream] = useState<string>('all')
  const [filterNode, setFilterNode] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<ExtendedLeafNode | null>(null)
  const [form, setForm] = useState<AssignmentForm>(emptyForm())
  const [clearTarget, setClearTarget] = useState<ExtendedLeafNode | null>(null)
  const [clearing, setClearing] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    try {
      const [leafRes, booksRes, instsRes, sectorsRes, streamRes] = await Promise.all([
        api.get<{ id: number; slug: string; name: string; intro: string | null; is_leaf: boolean; stream_id: number }[]>(
          '/api/admin/nodes?is_leaf=true'
        ),
        api.get<Book[]>('/api/books'),
        api.get<Institute[]>('/api/institutes'),
        api.get<JobSector[]>('/api/job_sectors'),
        api.get<Stream[]>('/api/streams'),
      ])
      setAllBooks(booksRes.data)
      setAllInstitutes(instsRes.data)
      setAllSectors(sectorsRes.data)
      setStreams(streamRes.data)

      const withDetails: ExtendedLeafNode[] = await Promise.all(
        leafRes.data.map(async (n) => {
          try {
            const detailRes = await api.get<{ books: Book[]; institutes: Institute[]; job_sectors: JobSector[] }>(
              `/api/nodes/${n.id}/details`
            )
            const b = detailRes.data.books ?? []
            const i = detailRes.data.institutes ?? []
            const s = detailRes.data.job_sectors ?? []
            return {
              id: n.id, slug: n.slug, name: n.name, intro: n.intro,
              stream_id: n.stream_id,
              books: b, institutes: i, job_sectors: s,
              has_details: b.length > 0 || i.length > 0 || s.length > 0,
            }
          } catch {
            return {
              id: n.id, slug: n.slug, name: n.name, intro: n.intro,
              stream_id: n.stream_id,
              books: [], institutes: [], job_sectors: [],
              has_details: false,
            }
          }
        })
      )
      setNodes(withDetails)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  // Filter logic
  const nodesByStream = nodes.filter((n) => {
    if (filterStream !== 'all' && String(n.stream_id) !== filterStream) return false
    return true
  })

  const visibleNodes = filterNode === 'all'
    ? nodesByStream
    : nodesByStream.filter((n) => String(n.id) === filterNode)

  function handleStreamFilter(v: string) {
    setFilterStream(v)
    setFilterNode('all')
  }

  function toggle(arr: number[], id: number): number[] {
    return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]
  }

  function openEdit(n: ExtendedLeafNode) {
    setEditing(n)
    setForm({
      book_ids: n.books.map((b) => b.id),
      institute_ids: n.institutes.map((i) => i.id),
      job_sector_ids: n.job_sectors.map((s) => s.id),
    })
    setError('')
    setModalOpen(true)
  }

  async function handleSave() {
    if (!editing) return
    setSaving(true); setError('')
    try {
      await api.put(`/api/admin/nodes/${editing.id}/assignments`, form)
      setModalOpen(false); await load()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Save failed.')
    } finally { setSaving(false) }
  }

  async function handleClear() {
    if (!clearTarget) return
    setClearing(true)
    try {
      await api.put(`/api/admin/nodes/${clearTarget.id}/assignments`, {
        book_ids: [], institute_ids: [], job_sector_ids: [],
      })
      setClearTarget(null); await load()
    } finally { setClearing(false) }
  }

  const withDetails = visibleNodes.filter((n) => n.has_details)
  const withoutDetails = visibleNodes.filter((n) => !n.has_details)

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leaf Details</h1>
          <p className="text-sm text-slate-500 mt-1">Assign books, institutes and job sectors to terminal career nodes</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="text-sm px-3 py-1 gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {visibleNodes.length} of {nodes.length} leaf nodes
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <Select value={filterStream} onValueChange={(v) => handleStreamFilter(v ?? 'all')}>
          <SelectTrigger className="w-44 bg-white">
            <SelectValue>
              {filterStream === 'all' ? 'All Streams' : (streams.find((s) => String(s.id) === filterStream)?.name ?? 'All Streams')}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Streams</SelectItem>
            {streams.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterNode} onValueChange={(v) => setFilterNode(v ?? 'all')}>
          <SelectTrigger className="w-56 bg-white">
            <SelectValue>
              {filterNode === 'all' ? 'All Leaf Nodes' : (nodesByStream.find((n) => String(n.id) === filterNode)?.name ?? 'All Leaf Nodes')}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Leaf Nodes</SelectItem>
            {nodesByStream.map((n) => (
              <SelectItem key={n.id} value={String(n.id)}>{n.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : visibleNodes.length === 0 ? (
        <div className="text-center py-24 text-slate-400">
          <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{nodes.length === 0 ? 'No leaf nodes found. Create nodes with &quot;Leaf&quot; type first.' : 'No leaf nodes match the current filters.'}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {withDetails.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">
                With Details ({withDetails.length})
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {withDetails.map((n) => (
                  <Card key={n.id} className="flex flex-col hover:shadow-md transition-shadow border-slate-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <CardTitle className="text-base truncate">{n.name}</CardTitle>
                            <code className="text-xs text-slate-400 font-mono">{n.slug}</code>
                          </div>
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs shrink-0" variant="outline">
                          Details set
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 pb-3 space-y-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Recommended Books</p>
                        <div className="flex flex-wrap gap-1">
                          {n.books.length > 0
                            ? n.books.map((b) => (
                                <Badge key={b.id} variant="secondary" className="text-xs font-normal">
                                  {b.title}{b.author ? ` — ${b.author}` : ''}
                                </Badge>
                              ))
                            : <span className="text-xs text-slate-300 italic">None</span>}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Institutes</p>
                        <div className="flex flex-wrap gap-1">
                          {n.institutes.length > 0
                            ? n.institutes.map((inst) => (
                                <Badge key={inst.id} variant="outline" className="text-xs font-normal">
                                  {inst.name}{inst.city ? ` · ${inst.city}` : ''}
                                </Badge>
                              ))
                            : <span className="text-xs text-slate-300 italic">None</span>}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Job Sectors</p>
                        <div className="flex flex-wrap gap-1">
                          {n.job_sectors.length > 0
                            ? n.job_sectors.map((s) => (
                                <Badge key={s.id} className="bg-blue-50 text-blue-700 border-blue-200 text-xs font-normal" variant="outline">
                                  {s.name}
                                </Badge>
                              ))
                            : <span className="text-xs text-slate-300 italic">None</span>}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 gap-2 justify-end border-t border-slate-100">
                      <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-blue-600" onClick={() => openEdit(n)}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-red-600" onClick={() => setClearTarget(n)}>
                        <Trash2 className="h-3.5 w-3.5" /> Clear
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {withoutDetails.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                Missing Details ({withoutDetails.length})
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {withoutDetails.map((n) => (
                  <Card key={n.id} className="flex flex-col border-amber-200 bg-amber-50/30 hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <CardTitle className="text-base truncate">{n.name}</CardTitle>
                            <code className="text-xs text-slate-400 font-mono">{n.slug}</code>
                          </div>
                        </div>
                        <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs shrink-0" variant="outline">
                          No details
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 pb-3">
                      <p className="text-sm text-slate-400 italic">
                        {n.intro || 'No description or details added yet.'}
                      </p>
                    </CardContent>
                    <CardFooter className="pt-0 justify-end border-t border-amber-100">
                      <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-blue-600" onClick={() => openEdit(n)}>
                        <Plus className="h-3.5 w-3.5" /> Assign Resources
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <CrudModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        title={editing ? `Assign Resources — ${editing.name}` : 'Assign Resources'}
        loading={saving}
      >
        {error && (
          <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</p>
        )}
        <ResourcePicker
          tabs={[
            {
              key: 'books',
              label: 'Books',
              items: allBooks,
              selected: form.book_ids,
              onToggle: (id) => setForm((f) => ({ ...f, book_ids: toggle(f.book_ids, id) })),
              getLabel: (b: Book) => b.title,
              getSublabel: (b: Book) => b.author,
            },
            {
              key: 'institutes',
              label: 'Institutes',
              items: allInstitutes,
              selected: form.institute_ids,
              onToggle: (id) => setForm((f) => ({ ...f, institute_ids: toggle(f.institute_ids, id) })),
              getLabel: (i: Institute) => i.name,
              getSublabel: (i: Institute) => i.city,
            },
            {
              key: 'sectors',
              label: 'Job Sectors',
              items: allSectors,
              selected: form.job_sector_ids,
              onToggle: (id) => setForm((f) => ({ ...f, job_sector_ids: toggle(f.job_sector_ids, id) })),
              getLabel: (s: JobSector) => s.name,
              getSublabel: (s: JobSector) => s.description,
            },
          ]}
        />
      </CrudModal>

      <ConfirmDialog
        open={!!clearTarget}
        onClose={() => setClearTarget(null)}
        onConfirm={handleClear}
        loading={clearing}
        title={`Clear assignments for "${clearTarget?.name}"?`}
        description="This removes all book, institute and job sector assignments. The node itself will remain. This cannot be undone."
      />
    </div>
  )
}
