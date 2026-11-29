import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Newspaper,
  Plus,
  Loader,
  Search,
  Pencil,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react'
import { blogAPI } from '../services/api'
import toast from 'react-hot-toast'

type Post = {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  author_name: string
  published: boolean
  published_at?: string | null
  updated_at?: string | null
}

const NewsListing: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const data = await blogAPI.listAdmin()
      setPosts(Array.isArray(data) ? (data as Post[]) : [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load news')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return posts
    return posts.filter((p) => {
      const hay = [p.title, p.slug, p.excerpt || '', p.author_name || '']
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [posts, query])

  const togglePublish = async (p: Post) => {
    try {
      await blogAPI.update(p.id, { published: !p.published })
      toast.success(p.published ? 'Unpublished' : 'Published')
      await load()
    } catch (e: any) {
      toast.error(e.message || 'Update failed')
    }
  }

  const remove = async (p: Post) => {
    if (!window.confirm(`Delete “${p.title}”?`)) return
    try {
      await blogAPI.delete(p.id)
      toast.success('Deleted')
      await load()
    } catch (e: any) {
      toast.error(e.message || 'Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-3 rounded-lg shrink-0">
              <Newspaper className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">News</h1>
              <p className="mt-1 text-gray-600">
                All articles (drafts and published). Open the composer to create or edit content.
              </p>
            </div>
          </div>
          <Link
            to="/blog-news"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 shrink-0"
          >
            <Plus className="h-5 w-5" />
            New article
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search by title, slug, author…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16 text-gray-500">
            <Loader className="h-8 w-8 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 px-4 text-gray-500">
            {posts.length === 0 ? (
              <>
                <p className="mb-4">No articles yet.</p>
                <Link to="/blog-news" className="text-primary-600 font-medium hover:underline">
                  Write your first article
                </Link>
              </>
            ) : (
              <p>No posts match your search.</p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 hidden lg:table-cell">Slug</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 hidden md:table-cell">Author</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 hidden xl:table-cell">Updated</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/80">
                    <td className="py-3 px-4">
                      <p className="font-medium text-gray-900">{p.title}</p>
                      {p.excerpt && (
                        <p className="text-gray-500 text-xs mt-0.5 line-clamp-2 max-w-md">{p.excerpt}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-600 font-mono text-xs hidden lg:table-cell">
                      /{p.slug}
                    </td>
                    <td className="py-3 px-4 text-gray-700 hidden md:table-cell">{p.author_name}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                          p.published
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-xs hidden xl:table-cell whitespace-nowrap">
                      {p.updated_at
                        ? new Date(p.updated_at).toLocaleString()
                        : p.published_at
                          ? new Date(p.published_at).toLocaleString()
                          : '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1">
                        <Link
                          to={`/blog-news?edit=${encodeURIComponent(p.id)}`}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                        >
                          <Pencil className="h-4 w-4" />
                          <span className="hidden sm:inline">Edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => togglePublish(p)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                          title={p.published ? 'Unpublish' : 'Publish'}
                        >
                          {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(p)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default NewsListing
