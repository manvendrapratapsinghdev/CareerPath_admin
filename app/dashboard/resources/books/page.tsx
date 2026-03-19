'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CrudModal from '@/components/CrudModal'
import ConfirmDialog from '@/components/ConfirmDialog'
import LeafNodeFilter from '@/components/LeafNodeFilter'
import api from '@/lib/api'
import { Book } from '@/lib/types'
import BookTab from '../components/BookTab'
import BookForm from '../components/BookForm'

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [bookForm, setBookForm] = useState<Partial<Book>>({})
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [allowedIds, setAllowedIds] = useState<Set<number> | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await api.get<Book[]>('/api/admin/books')
      setBooks(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditingBook(null)
    setBookForm({ title: '', author: '', url: '', description: '' })
    setError('')
    setModalOpen(true)
  }

  function openEdit(b: Book) {
    setEditingBook(b)
    setBookForm({ title: b.title, author: b.author ?? '', url: b.url ?? '', description: b.description ?? '' })
    setError('')
    setModalOpen(true)
  }

  async function save() {
    if (!bookForm.title?.trim()) { setError('Title is required'); return }
    setSaving(true); setError('')
    try {
      if (editingBook) {
        await api.put(`/api/admin/books/${editingBook.id}`, bookForm)
      } else {
        await api.post('/api/admin/books', bookForm)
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
      await api.delete(`/api/admin/books/${deleteTarget.id}`)
      setDeleteTarget(null)
      await load()
    } finally { setDeleting(false) }
  }

  const modalTitle = editingBook ? `Edit Book — ${editingBook.title}` : 'New Book'
  const displayedBooks = allowedIds ? books.filter((b) => allowedIds.has(b.id)) : books

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Books</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage books — assign them to career nodes in Leaf Details
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          New Book
        </Button>
      </div>

      <div className="mb-5">
        <LeafNodeFilter resourceType="books" onFilterChange={setAllowedIds} />
      </div>

      {allowedIds !== null && (
        <p className="text-xs text-slate-500 mb-4">
          Showing <span className="font-semibold text-slate-700">{displayedBooks.length}</span> of {books.length} books assigned to selected career paths
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <BookTab
          books={displayedBooks}
          onEdit={openEdit}
          onDelete={(b) => setDeleteTarget({ id: b.id, name: b.title })}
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
        <BookForm values={bookForm} onChange={setBookForm} />
      </CrudModal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Book"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
