import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Newspaper, Plus, Loader, Upload, Pencil, X, ChevronLeft } from 'lucide-react'
import { blogAPI } from '../services/api'
import toast from 'react-hot-toast'

type Post = {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  body: string
  cover_image_url?: string | null
  author_name: string
  published: boolean
  published_at?: string | null
}

const BlogNews: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [body, setBody] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [coverUploading, setCoverUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [authorName, setAuthorName] = useState('WashLink')
  const [published, setPublished] = useState(false)
  /** When set, Save updates this post instead of creating a new one */
  const [editingId, setEditingId] = useState<string | null>(null)

  const load = async () => {
    try {
      setLoading(true)
      const data = await blogAPI.listAdmin()
      setPosts(Array.isArray(data) ? data : [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const startEdit = useCallback((p: Post) => {
    setEditingId(p.id)
    setTitle(p.title)
    setSlug(p.slug)
    setExcerpt(p.excerpt || '')
    setBody(p.body)
    setCoverUrl(p.cover_image_url || '')
    setAuthorName(p.author_name || 'WashLink')
    setPublished(p.published)
    if (fileInputRef.current) fileInputRef.current.value = ''
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const editId = searchParams.get('edit')
    if (!editId || loading) return
    if (posts.length === 0) return
    const p = posts.find((x) => x.id === editId)
    if (p) {
      startEdit(p)
    } else {
      toast.error('That article could not be found.')
    }
  }, [searchParams, posts, loading, startEdit])

  const resetForm = () => {
    setTitle('')
    setSlug('')
    setExcerpt('')
    setBody('')
    setCoverUrl('')
    setAuthorName('WashLink')
    setPublished(false)
    setEditingId(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const cancelEdit = () => {
    setSearchParams({}, { replace: true })
    resetForm()
  }

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      return
    }
    try {
      setCoverUploading(true)
      const res = await blogAPI.uploadCover(file)
      const url = typeof res?.url === 'string' ? res.url : ''
      if (!url) {
        toast.error('Upload did not return a URL')
        return
      }
      setCoverUrl(url)
      toast.success('Cover image uploaded')
    } catch (err: any) {
      toast.error(err?.message || 'Upload failed')
    } finally {
      setCoverUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) {
      toast.error('Title and body are required')
      return
    }
    const payload: Record<string, unknown> = {
      title: title.trim(),
      excerpt: excerpt.trim() || undefined,
      body: body.trim(),
      cover_image_url: coverUrl.trim() || undefined,
      author_name: authorName.trim() || 'WashLink',
      published,
    }
    if (slug.trim()) {
      payload.slug = slug.trim()
    }
    try {
      setSaving(true)
      let saved: Post | Record<string, unknown>
      if (editingId) {
        saved = await blogAPI.update(editingId, payload)
      } else {
        saved = await blogAPI.create(payload)
      }
      if (!saved || typeof saved !== 'object' || !('id' in saved)) {
        toast.error('Server did not return a saved article. Check your connection and try again.')
        return
      }
      toast.success(editingId ? 'Changes saved' : 'Article saved')
      setSearchParams({}, { replace: true })
      resetForm()
      await load()
    } catch (e: any) {
      toast.error(e.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <Link
          to="/news"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 mb-4"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to news list
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Write article</h1>
            <p className="mt-2 text-gray-600">
              Create or edit posts for the public website. Use <strong>News</strong> in the sidebar to see all
              articles, search, and open the live site link.
            </p>
          </div>
          <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-4 rounded-lg">
            <Newspaper className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            {editingId ? <Pencil className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            {editingId ? 'Edit article' : 'New article'}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
            >
              <X className="h-4 w-4" /> Cancel edit
            </button>
          ) : null}
        </div>
        {editingId ? (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
            You are editing an existing post. Click <strong>Save</strong> to write changes to the database.
          </p>
        ) : null}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Headline"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug (optional)</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="url-friendly-name"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short summary for listings"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Body (HTML or plain text)</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[160px] font-mono text-sm"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Full article content"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Cover image</label>
              <p className="text-xs text-gray-500 mb-2">
                Upload JPEG, PNG, WebP, or GIF (max 5 MB). You can still paste a URL below to override.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleCoverFile}
                />
                <button
                  type="button"
                  disabled={coverUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50"
                >
                  {coverUploading ? (
                    <Loader className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {coverUploading ? 'Uploading…' : 'Upload image'}
                </button>
                {coverUrl ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={coverUrl}
                      alt="Cover preview"
                      className="h-16 w-28 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      className="text-sm text-red-600 hover:underline"
                      onClick={() => {
                        setCoverUrl('')
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
              <label className="block text-sm font-medium text-gray-700 mt-3 mb-1">Or cover image URL</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://… (optional if you uploaded above)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            Publish immediately
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50"
          >
            {saving ? <Loader className="h-4 w-4 animate-spin" /> : editingId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId ? 'Save changes' : 'Save article'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default BlogNews
