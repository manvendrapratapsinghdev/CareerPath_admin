'use client'

import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'

interface EntityPickerProps<T extends { id: number }> {
  label: string
  all: T[]
  selected: number[]
  onToggle: (id: number) => void
  getLabel: (item: T) => string
  getSublabel?: (item: T) => string | null
}

export default function EntityPicker<T extends { id: number }>({
  label,
  all,
  selected,
  onToggle,
  getLabel,
  getSublabel,
}: EntityPickerProps<T>) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {all.length === 0 ? (
        <p className="text-xs text-slate-400 italic">
          No {label.toLowerCase()} found. Go to Resources to add some first.
        </p>
      ) : (
        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto border rounded-lg p-2.5 bg-slate-50">
          {all.map((item) => {
            const isSelected = selected.includes(item.id)
            const sub = getSublabel?.(item)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggle(item.id)}
                className={cn(
                  'flex flex-col items-start text-left rounded-lg px-2.5 py-1.5 border text-xs transition-colors',
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
                )}
              >
                <span className="font-medium leading-tight">{getLabel(item)}</span>
                {sub && (
                  <span
                    className={cn(
                      'text-[10px] leading-tight mt-0.5',
                      isSelected ? 'text-blue-100' : 'text-slate-400'
                    )}
                  >
                    {sub}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
      <p className="text-xs text-slate-400">{selected.length} selected</p>
    </div>
  )
}
