import { BlogPosts } from 'app/components/posts'

export const metadata = {
  title: 'Blog',
  description: 'Read my blog.',
}

export default function Page() {
  return (
    <section>
      <h1 className="intro-title text-2xl font-medium tracking-tight mb-8">My updates</h1>
      <BlogPosts />
    </section>
  )
}
