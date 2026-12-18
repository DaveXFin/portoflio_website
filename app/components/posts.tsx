import PostCard from 'app/components/post-card'
import {
  formatStamp,
  getBlogPosts,
  getExcerpt,
  getReadingMinutes,
} from 'app/blog/utils'

export function BlogPosts() {
  let allBlogs = getBlogPosts()

  if (allBlogs.length === 0) {
    return <p className="card card-text p-6 text-[15px] leading-6">No posts yet</p>
  }

  return (
    <div className="flex flex-col gap-4">
      {allBlogs
        .sort((a, b) => {
          if (
            new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt)
          ) {
            return -1
          }
          return 1
        })
        .map((post, index) => (
          <PostCard
            key={post.slug}
            index={index}
            slug={post.slug}
            title={post.metadata.title}
            publishedAt={post.metadata.publishedAt}
            stamp={formatStamp(post.metadata.publishedAt)}
            summary={post.metadata.summary}
            excerpt={getExcerpt(post.content)}
            minutes={getReadingMinutes(post.content)}
          />
        ))}
    </div>
  )
}
