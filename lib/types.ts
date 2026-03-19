/** Shared TypeScript types used across the admin panel. */

export interface Stream {
  id: number
  slug: string
  name: string
  intro: string | null
  root_node_ids: number[]
}

export interface CareerNode {
  id: number
  slug: string
  name: string
  intro: string | null
  stream_id: number
  parent_id: number | null
  is_leaf: boolean
  child_ids: number[]
}

export interface Book {
  id: number
  title: string
  author: string | null
  url: string | null
  description: string | null
}

export interface Institute {
  id: number
  name: string
  city: string | null
  website: string | null
  description: string | null
}

export interface JobSector {
  id: number
  name: string
  description: string | null
}

export interface LeafNode {
  id: number
  slug: string
  name: string
  intro: string | null
  books: Book[]
  institutes: Institute[]
  job_sectors: JobSector[]
  has_details: boolean
}

export interface AssignmentForm {
  book_ids: number[]
  institute_ids: number[]
  job_sector_ids: number[]
}
