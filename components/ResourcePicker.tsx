'use client'

import { useState } from 'react'
import { Search, Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface ResourceTab<T extends { id: number }> {
  key: string
  label: string
  icon?: React.ReactNode
  items: T[]
  selected: number[]
  onToggle: (id: number) => void
  getLabel: (item: T) => string
  getSublabel?: (item: T) => string | null | undefined
}

interface ResourcePickerProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tabs: ResourceTab<any>[]
}

export default function ResourcePicker({ tabs }: ResourcePickerProps) {
  const [activeKey, setActiveKey] = useState(tabs[0]?.key ?? '')
  const [search, setSearch] = useState('')

  const activeTab = tabs.find((t) => t.key === activeKey) ?? tabs[0]

  function handleTabChange(key: string) {
    setActiveKey(key)
    setSearch('')
  }

  const filtered = activeTab
    ? activeTab.items.filter((item) => {
        const q = search.toLowerCase().trim()
        if (!q) return true
        const main = activeTab.getLabel(item).toLowerCase()
        const sub = activeTab.getSublabel?.(item)?.toLowerCase() ?? ''
        return main.includes(q) || sub.includes(q)
      })
    : []

  return (
    <div className="flex flex-col gap-0 border rounded-xl overflow-hidden bg-white">
      {/* Tab bar */}
      <div className="flex border-b bg-slate-50 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => handleTabChange(t.key)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
              t.key === activeKey
                ? 'border-blue-600 text-blue-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            )}
          >
            {t.icon && <span className="h-4 w-4 shrink-0">{t.icon}</span>}
            {t.label}
            {t.selected.length > 0 && (
              <Badge className="bg-blue-100 text-blue-700 border-blue-200 ml-0.5 text-[10px] px-1.5 py-0 h-4">
                {t.selected.length}
              </Badge>
            )}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <Input
            placeholder={`Search ${activeTab?.label.toLowerCase()}…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>
      </div>

      {/* List */}
      <div className="overflow-y-auto max-h-64 px-3 pb-3 space-y-1">
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-6">
            {activeTab?.items.length === 0
              ? `No ${activeTab.label.toLowerCase()} found. Add them in Resources first.`
              : 'No results match your search.'}
          </p>
        ) : (
          filtered.map((item) => {
            const isSelected = activeTab.selected.includes(item.id)
            const label = activeTab.getLabel(item)
            const sub = activeTab.getSublabel?.(item)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => activeTab.onToggle(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 text-left rounded-lg px-3 py-2 border transition-colors text-sm',
                  isSelected
                    ? 'bg-blue-50 border-blue-200 text-blue-900'
                    : 'bg-white border-slate-100 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                )}
              >
                {/* Checkbox */}
                <span
                  className={cn(
                    'h-4 w-4 rounded shrink-0 flex items-center justify-center border',
                    isSelected
                      ? 'bg-blue-600 border-blue-600'
                      : 'bg-white border-slate-300'
                  )}
                >
                  {isSelected && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                </span>

                {/* Label */}
                <span className="flex-1 min-w-0">
                  <span className="font-medium leading-tight block truncate">{label}</span>
                  {sub && (
                    <span className="text-xs text-slate-400 leading-tight block truncate">{sub}</span>
                  )}
                </span>
              </button>
            )
          })
        )}
      </div>

      {/* Footer summary */}
      <div className="border-t px-3 py-2 bg-slate-50 flex items-center gap-3 flex-wrap">
        {tabs.map((t) => (
          <span key={t.key} className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{t.selected.length}</span> {t.label.toLowerCase()} selected
          </span>
        ))}
      </div>
    </div>
  )
}
