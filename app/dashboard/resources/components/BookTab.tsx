import { BookOpen, ExternalLink, Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Book } from '@/lib/types'

interface BookTabProps {
  books: Book[]
  onEdit: (book: Book) => void
  onDelete: (book: Book) => void
  onCreate: () => void
}

export default function BookTab({ books, onEdit, onDelete, onCreate }: BookTabProps) {
  if (books.length === 0) {
    return (
      <div className="text-center py-24 text-slate-400">
        <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
        <p className="text-sm mb-4">No books added yet.</p>
        <Button variant="outline" onClick={onCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Add your first book
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {books.map((b) => (
        <Card key={b.id} className="flex flex-col hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-start gap-3 min-w-0">
              <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm font-semibold leading-snug line-clamp-2">{b.title}</CardTitle>
                {b.author && <p className="text-xs text-slate-500 mt-0.5">{b.author}</p>}
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 pb-2">
            {b.description && (
              <p className="text-xs text-slate-500 line-clamp-2">{b.description}</p>
            )}
            {b.url && (
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline mt-1"
              >
                <ExternalLink className="h-3 w-3" /> Link
              </a>
            )}
          </CardContent>
          <CardFooter className="pt-0 gap-2 justify-end border-t border-slate-100">
            <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-blue-600" onClick={() => onEdit(b)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-red-600" onClick={() => onDelete(b)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
