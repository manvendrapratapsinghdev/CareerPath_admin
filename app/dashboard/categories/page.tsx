import { redirect } from 'next/navigation'

// Categories route redirects to Streams, which now handles the full node tree.
export default function CategoriesPage() {
  redirect('/dashboard/streams')
}
