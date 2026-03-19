'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CrudModal from '@/components/CrudModal'
import ConfirmDialog from '@/components/ConfirmDialog'
import LeafNodeFilter from '@/components/LeafNodeFilter'
import api from '@/lib/api'
import { Institute } from '@/lib/types'
import InstituteTab from '../components/InstituteTab'
import InstituteForm from '../components/InstituteForm'

export default function InstitutesPage() {
  const [institutes, setInstitutes] = useState<Institute[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editingInstitute, setEditingInstitute] = useState<Institute | null>(null)
  const [instituteForm, setInstituteForm] = useState<Partial<Institute>>({})
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [allowedIds, setAllowedIds] = useState<Set<number> | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await api.get<Institute[]>('/api/admin/institutes')
      setInstitutes(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditingInstitute(null)
    setInstituteForm({ name: '', city: '', website: '', description: '' })
    setError('')
    setModalOpen(true)
  }

  function openEdit(inst: Institute) {
    setEditingInstitute(inst)
    setInstituteForm({ name: inst.name, city: inst.city ?? '', website: inst.website ?? '', description: inst.description ?? '' })
    setError('')
    setModalOpen(true)
  }

  async function save() {
    if (!instituteForm.name?.trim()) { setError('Name is required'); return }
    setSaving(true); setError('')
    try {
      if (editingInstitute) {
        await api.put(`/api/admin/institutes/${editingInstitute.id}`, instituteForm)
      } else {
        await api.post('/api/admin/institutes', instituteForm)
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
      await api.delete(`/api/admin/institutes/${deleteTarget.id}`)
      setDeleteTarget(null)
      await load()
    } finally { setDeleting(false) }
  }

  const modalTitle = editingInstitute ? `Edit Institute — ${editingInstitute.name}` : 'New Institute'
  const displayedInstitutes = allowedIds ? institutes.filter((i) => allowedIds.has(i.id)) : institutes

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Institutes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage institutes — assign them to career nodes in Leaf Details
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          New Institute
        </Button>
      </div>

      <div className="mb-5">
        <LeafNodeFilter resourceType="institutes" onFilterChange={setAllowedIds} />
      </div>

      {allowedIds !== null && (
        <p className="text-xs text-slate-500 mb-4">
          Showing <span className="font-semibold text-slate-700">{displayedInstitutes.length}</span> of {institutes.length} institutes assigned to selected career paths
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <InstituteTab
          institutes={displayedInstitutes}
          onEdit={openEdit}
          onDelete={(i) => setDeleteTarget({ id: i.id, name: i.name })}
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
        <InstituteForm values={instituteForm} onChange={setInstituteForm} />
      </CrudModal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Institute"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
