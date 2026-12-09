import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PageHeader from '../components/PageHeader'
import SEO from '../components/SEO'
import { API_BASE_URL } from '../config'

export default function BlogDetail() {
  const { slug } = useParams()
  const [blog, setBlog] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [blogRes, catsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/blogs/${slug}`),
          axios.get(`${API_BASE_URL}/blog-categories`)
        ])

        const data = blogRes.data
        if (data && data.isPublished === false) {
          setError('Blog post not found')
          setBlog(null)
        } else {
          setBlog(data)
          setCategories(Array.isArray(catsRes.data) ? catsRes.data : [])
        }
      } catch (err) {
        setError('Blog post not found')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    if (slug) {
      fetchData()
    }
  }, [slug])

  const formattedDate = blog?.date
    ? new Date(blog.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : ''

  const plainDescription = blog?.content
    ? blog.content.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 155)
    : ''

  const categoryName = categories.find(c => c.slug === blog?.category)?.name || blog?.category || 'Blog'

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col justify-between">
      <div>

        <SEO
          title={blog?.title || 'How to Build a Web Scraping Bot Using Python | Towasic Solutions'}
          description={
            plainDescription
              ? plainDescription
              : 'Learn how to build a Python web scraping bot, extract structured data from websites, handle requests, and automate data collection efficiently.'
          }
          path={`/blogs/${slug}`}
          image={blog?.featuredImage || '/assets/og-image.jpg'}
          type="article"
          structuredData={
            blog
              ? {
                  '@context': 'https://schema.org',
                  '@type': 'Article',
                  headline: blog.title,
                  description: plainDescription,
                  image: blog.featuredImage,
                  datePublished: blog.createdAt,
                  dateModified: blog.updatedAt || blog.createdAt,
                  author: { '@type': 'Person', name: blog.author || 'Admin' },
                  publisher: {
                    '@type': 'Organization',
                    name: 'Towasic Solutions',
                    logo: {
                      '@type': 'ImageObject',
                      url: 'https://towasicsolutions.com/assets/logo.png',
                    },
                  },
                }
              : null
          }
        />

        <Navbar />

        {/* Hero Section - Title Size Reduced */}
        <PageHeader
          title={
            loading ? 'Loading...' : (
              <span className="flex flex-col gap-1.5">
                {/* Category Name */}
                <span className="text-sm md:text-base font-bold uppercase tracking-wider opacity-80">
                  {categoryName} <span className="mx-2">›</span>
                </span>
                {/* Main Title - Size made smaller */}
                <span className="text-2xl md:text-3xl lg:text-4xl leading-tight">
                  {blog?.title || 'Blog Post'}
                </span>
              </span>
            )
          }
          description={formattedDate}
          image="/assets/blog.png"
          imageAlt={blog?.title || 'Blog Post'}
        />

        {/* Blog Content */}
        <div className="max-w-4xl mx-auto px-4 py-12 bg-white rounded-3xl shadow-md border border-gray-200 my-12">
          {loading ? (
            <div className="text-center py-10 font-semibold text-gray-500">Loading blog content...</div>
          ) : error ? (
            <div className="text-center py-10 text-red-500 font-semibold">{error}</div>
          ) : (
            <article className="prose max-w-none">

              {/* Neeche wala Title waisa hi hai, isme koi change nahi kiya */}
              <h1 className="text-3xl md:text-4xl font-extrabold text-brand-850 mb-4">{blog.title}</h1>

              <div className="flex items-center gap-4 text-sm text-gray-500 font-semibold mb-8 border-b pb-4">
                <span>{blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : 'N/A'}</span>
              </div>

              {blog.featuredImage && (
                <div className="mb-8 overflow-hidden rounded-2xl border">
                  <img src={blog.featuredImage} alt={blog.title} className="w-full object-cover max-h-[400px]" />
                </div>
              )}

              <div
                className="text-gray-700 leading-relaxed space-y-6 text-lg font-medium"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              {blog.tags && blog.tags.length > 0 && (
                <div className="mt-12 border-t pt-6">
                  <h3 className="font-bold text-gray-700 mb-2">Tags:</h3>
                  <div className="flex flex-wrap gap-2">
                    {blog.tags.map((tag, idx) => (
                      <span key={idx} className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-600 font-semibold">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}

          <div className="mt-12 border-t pt-6">
            <Link to="/blog" className="text-brand-600 hover:underline font-bold text-sm">
              ← Back to all blogs
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}