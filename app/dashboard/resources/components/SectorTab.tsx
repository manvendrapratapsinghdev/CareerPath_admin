import { Briefcase, Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { JobSector } from '@/lib/types'

interface SectorTabProps {
  sectors: JobSector[]
  onEdit: (sector: JobSector) => void
  onDelete: (sector: JobSector) => void
  onCreate: () => void
}

export default function SectorTab({ sectors, onEdit, onDelete, onCreate }: SectorTabProps) {
  if (sectors.length === 0) {
    return (
      <div className="text-center py-24 text-slate-400">
        <Briefcase className="h-10 w-10 mx-auto mb-3 opacity-30" />
        <p className="text-sm mb-4">No job sectors added yet.</p>
        <Button variant="outline" onClick={onCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Add your first job sector
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {sectors.map((s) => (
        <Card key={s.id} className="flex flex-col hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-start gap-3 min-w-0">
              <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                <Briefcase className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm font-semibold leading-snug">{s.name}</CardTitle>
              </div>
            </div>
          </CardHeader>
          {s.description && (
            <CardContent className="flex-1 pb-2">
              <p className="text-xs text-slate-500 line-clamp-3">{s.description}</p>
            </CardContent>
          )}
          <CardFooter className="pt-0 gap-2 justify-end border-t border-slate-100 mt-auto">
            <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-blue-600" onClick={() => onEdit(s)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button size="sm" variant="ghost" className="gap-1.5 text-slate-600 hover:text-red-600" onClick={() => onDelete(s)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
