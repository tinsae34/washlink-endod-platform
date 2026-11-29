import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, User } from 'lucide-react'
import apiService from '../services/api'

type BlogPostDetail = {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  body?: string
  cover_image_url?: string | null
  author_name?: string
  published_at?: string | null
}

function looksLikeHtml(s: string) {
  return /<\/?[a-z][\s\S]*>/i.test(s)
}

function ArticleBody({ body }: { body: string }) {
  if (!body.trim()) return null
  if (looksLikeHtml(body)) {
    return (
      <div
        className="blog-article-body max-w-none text-gray-800 leading-relaxed
          [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:mt-8 [&_h1]:mb-4
          [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-3
          [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2
          [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4
          [&_a]:text-[#1A9379] [&_a]:underline [&_img]:rounded-xl [&_img]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-[#1A9379]/40 [&_blockquote]:pl-4 [&_blockquote]:italic"
        dangerouslySetInnerHTML={{ __html: body }}
      />
    )
  }
  return (
    <div className="whitespace-pre-wrap text-gray-800 leading-relaxed text-lg">
      {body}
    </div>
  )
}

const BlogPostPage = () => {
  const { slug } = useParams<{ slug: string }>()
  const location = useLocation()
  const listPath = location.pathname.startsWith('/news') ? '/news' : '/blog'
  const [post, setPost] = useState<BlogPostDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) {
      setLoading(false)
      setError('Missing article link.')
      return
    }
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      const res = await apiService.getBlogPostBySlug(slug)
      if (cancelled) return
      if (res.error) {
        setError(typeof res.error === 'string' ? res.error : 'Could not load this article.')
        setPost(null)
      } else if (res.data && typeof res.data === 'object' && 'title' in res.data) {
        setPost(res.data as BlogPostDetail)
      } else {
        setError('Invalid response from server.')
        setPost(null)
      }
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [slug])

  useEffect(() => {
    if (post?.title) {
      document.title = `${post.title} | WashLink Blog`
    }
    return () => {
      document.title = 'WashLink'
    }
  }, [post?.title])

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-20">
      <article className="container mx-auto px-4 max-w-3xl">
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 text-[#1A9379] font-medium mb-8 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to blog
        </Link>

        {loading && (
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="h-48 bg-gray-200 rounded-2xl" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-2xl border border-red-100 p-8 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Link to={listPath} className="text-[#1A9379] font-medium hover:underline">
              Return to blog
            </Link>
          </div>
        )}

        {!loading && !error && post && (
          <>
            <header className="mb-8">
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4 leading-tight">{post.title}</h1>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                {post.author_name && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-4 h-4" /> {post.author_name}
                  </span>
                )}
                {post.published_at && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" /> {new Date(post.published_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                )}
              </div>
            </header>

            {post.cover_image_url && (
              <div className="mb-10 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                <img src={post.cover_image_url} alt="" className="w-full max-h-[420px] object-cover" />
              </div>
            )}

            {post.excerpt && (
              <p className="text-xl text-gray-600 border-l-4 border-[#1A9379] pl-4 mb-10 leading-relaxed">
                {post.excerpt}
              </p>
            )}

            <ArticleBody body={post.body || ''} />
          </>
        )}
      </article>
    </div>
  )
}

export default BlogPostPage
