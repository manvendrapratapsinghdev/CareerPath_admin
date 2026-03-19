import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Book } from '@/lib/types'

interface BookFormProps {
  values: Partial<Book>
  onChange: (values: Partial<Book>) => void
}

export default function BookForm({ values, onChange }: BookFormProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="b-title">
          Title <span className="text-red-500">*</span>
        </Label>
        <Input
          id="b-title"
          value={values.title ?? ''}
          onChange={(e) => onChange({ ...values, title: e.target.value })}
          placeholder="e.g. Clean Code"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="b-author">Author</Label>
        <Input
          id="b-author"
          value={values.author ?? ''}
          onChange={(e) => onChange({ ...values, author: e.target.value })}
          placeholder="e.g. Robert C. Martin"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="b-url">URL (purchase / preview link)</Label>
        <Input
          id="b-url"
          value={values.url ?? ''}
          onChange={(e) => onChange({ ...values, url: e.target.value })}
          placeholder="https://..."
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="b-desc">Description</Label>
        <Textarea
          id="b-desc"
          value={values.description ?? ''}
          onChange={(e) => onChange({ ...values, description: e.target.value })}
          rows={3}
          className="resize-none"
          placeholder="Brief description of the book…"
        />
      </div>
    </>
  )
}
