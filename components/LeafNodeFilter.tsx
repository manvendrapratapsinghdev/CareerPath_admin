'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Filter, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import api from '@/lib/api'

interface LeafNodeStub {
  id: number
  name: string
  stream_name: string
  path: string
}

export type ResourceType = 'books' | 'institutes' | 'job_sectors'

interface LeafNodeFilterProps {
  resourceType: ResourceType
  /** Called with a Set of allowed IDs, or null when no filter is active */
  onFilterChange: (allowedIds: Set<number> | null) => void
}

// Fetch resource IDs for one leaf node using the ?node_id filter
async function fetchResourceIdsForNode(
  nodeId: number,
  resourceType: ResourceType
): Promise<{ nodeId: number; ids: number[] }> {
  const r = await api.get<{ id: number }[]>(`/api/admin/${resourceType}?node_id=${nodeId}`)
  return { nodeId, ids: r.data.map((item) => item.id) }
}

export default function LeafNodeFilter({ resourceType, onFilterChange }: Readonly<LeafNodeFilterProps>) {
  const [nodes, setNodes] = useState<LeafNodeStub[]>([])
  const [loadingNodes, setLoadingNodes] = useState(true)

  const [selectedIds, setSelectedIds] = useState<number[]>([])
  // Cache: nodeId → array of resource IDs for this resourceType
  const [idCache, setIdCache] = useState<Record<number, number[]>>({})
  const [fetchingDetail, setFetchingDetail] = useState(false)

  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Load leaf nodes once via the dedicated endpoint
  useEffect(() => {
    async function init() {
      try {
        const res = await api.get<LeafNodeStub[]>('/api/admin/nodes/leaves')
        setNodes(res.data)
      } finally {
        setLoadingNodes(false)
      }
    }
    init()
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // When selected nodes change, fetch missing resource-id lists then compute union
  useEffect(() => {
    if (selectedIds.length === 0) {
      onFilterChange(null)
      return
    }

    const missingIds = selectedIds.filter((id) => !(id in idCache))

    function computeAllowed(cache: Record<number, number[]>): Set<number> {
      const allowed = new Set<number>()
      for (const id of selectedIds) {
        for (const rid of cache[id] ?? []) allowed.add(rid)
      }
      return allowed
    }

    async function fetchAndUpdate() {
      setFetchingDetail(true)
      let newCache = { ...idCache }

      if (missingIds.length > 0) {
        const results = await Promise.allSettled(
          missingIds.map((id) => fetchResourceIdsForNode(id, resourceType))
        )
        for (const r of results) {
          if (r.status === 'fulfilled') {
            newCache = { ...newCache, [r.value.nodeId]: r.value.ids }
          }
        }
        setIdCache(newCache)
      }

      onFilterChange(computeAllowed(newCache))
      setFetchingDetail(false)
    }

    fetchAndUpdate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIds])

  function toggle(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  function clearAll() {
    setSelectedIds([])
  }

  const filteredNodes = nodes.filter((n) =>
    n.name.toLowerCase().includes(search.toLowerCase()) ||
    n.path.toLowerCase().includes(search.toLowerCase())
  )

  // Group by stream_name, preserving insertion order
  const streamNames = [...new Set(nodes.map((n) => n.stream_name))]
  const grouped = streamNames
    .map((sName) => ({
      streamName: sName,
      nodes: filteredNodes.filter((n) => n.stream_name === sName),
    }))
    .filter((g) => g.nodes.length > 0)

  const selectedNodes = nodes.filter((n) => selectedIds.includes(n.id))
  const isFiltering = selectedIds.length > 0

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex items-center gap-2 flex-wrap">
        {/* Trigger button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setOpen((v) => !v)}
          disabled={loadingNodes}
          className={cn(
            'gap-2 h-9',
            isFiltering && 'border-blue-500 text-blue-700 bg-blue-50 hover:bg-blue-100'
          )}
        >
          <Filter className="h-3.5 w-3.5" />
          {loadingNodes ? 'Loading…' : 'Filter by Career Path'}
          {isFiltering && (
            <span className="flex items-center justify-center h-4 min-w-[16px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-semibold">
              {selectedIds.length}
            </span>
          )}
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
        </Button>

        {/* Selected node tags */}
        {selectedNodes.map((n) => (
          <Badge
            key={n.id}
            variant="secondary"
            className="gap-1 pr-1.5 h-7 text-xs bg-blue-50 text-blue-700 border border-blue-200"
          >
            {n.name}
            <button
              onClick={() => toggle(n.id)}
              className="ml-0.5 hover:text-red-500 transition-colors"
              aria-label={`Remove ${n.name}`}
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}

        {isFiltering && (
          <button
            onClick={clearAll}
            className="text-xs text-slate-400 hover:text-slate-600 transition-colors underline underline-offset-2"
          >
            Clear all
          </button>
        )}

        {fetchingDetail && (
          <span className="text-xs text-slate-400 italic">Applying filter…</span>
        )}
      </div>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute top-full mt-2 left-0 z-50 w-80 rounded-xl border border-slate-200 bg-white shadow-xl p-3 space-y-2">
          <Input
            placeholder="Search career paths…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 text-sm"
          />

          <div className="max-h-64 overflow-y-auto space-y-3 pr-0.5">
            {grouped.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No results</p>
            ) : (
              grouped.map(({ streamName, nodes: streamNodes }) => (
                <div key={streamName}>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1 mb-1">
                    {streamName}
                  </p>
                  {streamNodes.map((n) => (
                    <label
                      key={n.id}
                      aria-label={n.name}
                      className="flex items-start gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(n.id)}
                        onChange={() => toggle(n.id)}
                        className="h-3.5 w-3.5 mt-0.5 accent-blue-600 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm text-slate-700 leading-snug">{n.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{n.path}</p>
                      </div>
                    </label>
                  ))}
                </div>
              ))
            )}
          </div>

          {isFiltering && (
            <div className="border-t pt-2">
              <button
                onClick={() => { clearAll(); setOpen(false) }}
                className="text-xs text-red-500 hover:text-red-700 transition-colors w-full text-center"
              >
                Clear filter
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
