import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { JobSector } from '@/lib/types'

interface SectorFormProps {
  values: Partial<JobSector>
  onChange: (values: Partial<JobSector>) => void
}

export default function SectorForm({ values, onChange }: SectorFormProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="s-name">
          Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="s-name"
          value={values.name ?? ''}
          onChange={(e) => onChange({ ...values, name: e.target.value })}
          placeholder="e.g. Information Technology"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="s-desc">Description</Label>
        <Textarea
          id="s-desc"
          value={values.description ?? ''}
          onChange={(e) => onChange({ ...values, description: e.target.value })}
          rows={3}
          className="resize-none"
          placeholder="Brief description of this sector…"
        />
      </div>
    </>
  )
}
