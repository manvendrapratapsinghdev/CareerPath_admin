import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Institute } from '@/lib/types'

interface InstituteFormProps {
  values: Partial<Institute>
  onChange: (values: Partial<Institute>) => void
}

export default function InstituteForm({ values, onChange }: InstituteFormProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="i-name">
          Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="i-name"
          value={values.name ?? ''}
          onChange={(e) => onChange({ ...values, name: e.target.value })}
          placeholder="e.g. IIT Bombay"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="i-city">City</Label>
        <Input
          id="i-city"
          value={values.city ?? ''}
          onChange={(e) => onChange({ ...values, city: e.target.value })}
          placeholder="e.g. Mumbai"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="i-website">Website</Label>
        <Input
          id="i-website"
          value={values.website ?? ''}
          onChange={(e) => onChange({ ...values, website: e.target.value })}
          placeholder="https://..."
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="i-desc">Description</Label>
        <Textarea
          id="i-desc"
          value={values.description ?? ''}
          onChange={(e) => onChange({ ...values, description: e.target.value })}
          rows={3}
          className="resize-none"
          placeholder="Brief description…"
        />
      </div>
    </>
  )
}
