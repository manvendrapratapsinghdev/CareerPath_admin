'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CrudModal from '@/components/CrudModal'
import ConfirmDialog from '@/components/ConfirmDialog'
import LeafNodeFilter from '@/components/LeafNodeFilter'
import api from '@/lib/api'
import { JobSector } from '@/lib/types'
import SectorTab from '../components/SectorTab'
import SectorForm from '../components/SectorForm'

export default function CareersPage() {
  const [sectors, setSectors] = useState<JobSector[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editingSector, setEditingSector] = useState<JobSector | null>(null)
  const [sectorForm, setSectorForm] = useState<Partial<JobSector>>({})
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [allowedIds, setAllowedIds] = useState<Set<number> | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await api.get<JobSector[]>('/api/admin/job_sectors')
      setSectors(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditingSector(null)
    setSectorForm({ name: '', description: '' })
    setError('')
    setModalOpen(true)
  }

  function openEdit(s: JobSector) {
    setEditingSector(s)
    setSectorForm({ name: s.name, description: s.description ?? '' })
    setError('')
    setModalOpen(true)
  }

  async function save() {
    if (!sectorForm.name?.trim()) { setError('Name is required'); return }
    setSaving(true); setError('')
    try {
      if (editingSector) {
        await api.put(`/api/admin/job_sectors/${editingSector.id}`, sectorForm)
      } else {
        await api.post('/api/admin/job_sectors', sectorForm)
      }
      setModalOpen(false)
      await load()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Save failed.')
    } finally { setSaving(false) }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/api/admin/job_sectors/${deleteTarget.id}`)
      setDeleteTarget(null)
      await load()
    } finally { setDeleting(false) }
  }

  const modalTitle = editingSector ? `Edit Career Sector — ${editingSector.name}` : 'New Career Sector'
  const displayedSectors = allowedIds ? sectors.filter((s) => allowedIds.has(s.id)) : sectors

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Career Sectors</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage career / job sectors — assign them to career nodes in Leaf Details
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          New Career Sector
        </Button>
      </div>

      <div className="mb-5">
        <LeafNodeFilter resourceType="job_sectors" onFilterChange={setAllowedIds} />
      </div>

      {allowedIds !== null && (
        <p className="text-xs text-slate-500 mb-4">
          Showing <span className="font-semibold text-slate-700">{displayedSectors.length}</span> of {sectors.length} career sectors assigned to selected career paths
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <SectorTab
          sectors={displayedSectors}
          onEdit={openEdit}
          onDelete={(s) => setDeleteTarget({ id: s.id, name: s.name })}
          onCreate={openCreate}
        />
      )}

      <CrudModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        loading={saving}
        onSubmit={save}
      >
        <SectorForm values={sectorForm} onChange={setSectorForm} />
      </CrudModal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Career Sector"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
