import fs from 'fs'
import path from 'path'

type Metadata = {
  title: string
  publishedAt: string
  summary: string
  image?: string
}

function parseFrontmatter(fileContent: string) {
  let frontmatterRegex = /---\s*([\s\S]*?)\s*---/
  let match = frontmatterRegex.exec(fileContent)
  let frontMatterBlock = match![1]
  let content = fileContent.replace(frontmatterRegex, '').trim()
  let frontMatterLines = frontMatterBlock.trim().split('\n')
  let metadata: Partial<Metadata> = {}

  frontMatterLines.forEach((line) => {
    let [key, ...valueArr] = line.split(': ')
    let value = valueArr.join(': ').trim()
    value = value.replace(/^['"](.*)['"]$/, '$1') // Remove quotes
    metadata[key.trim() as keyof Metadata] = value
  })

  return { metadata: metadata as Metadata, content }
}

function getMDXFiles(dir) {
  return fs.readdirSync(dir).filter((file) => path.extname(file) === '.mdx')
}

function readMDXFile(filePath) {
  let rawContent = fs.readFileSync(filePath, 'utf-8')
  return parseFrontmatter(rawContent)
}

function getMDXData(dir) {
  let mdxFiles = getMDXFiles(dir)
  return mdxFiles.map((file) => {
    let { metadata, content } = readMDXFile(path.join(dir, file))
    let slug = path.basename(file, path.extname(file))

    return {
      metadata,
      slug,
      content,
    }
  })
}

export function getBlogPosts() {
  return getMDXData(path.join(process.cwd(), 'app', 'blog', 'posts'))
}

/* The opening paragraph of a post as plain text, for previews. Skips headings,
   lists, quotes, code and JSX, and strips Markdown marks. */
export function getExcerpt(content: string, maxLength = 280) {
  let paragraph =
    content
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .find(
        (block) =>
          block && !/^(#|[-*+] |\d+\. |>|<|```|import |export |\|)/.test(block)
      ) ?? ''

  let text = paragraph
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links keep their text
    .replace(/[*`]|~~/g, '') // emphasis and code marks
    .replace(/\s+/g, ' ')
    .trim()

  if (text.length <= maxLength) {
    return text
  }

  let cut = text.lastIndexOf(' ', maxLength)
  return text.slice(0, cut > 0 ? cut : maxLength).replace(/[.,;:!?-]+$/, '') + '…'
}

/* Reading time at about 200 words a minute, never less than one minute */
export function getReadingMinutes(content: string) {
  let words = content.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

/* A post date as a fixed-width stamp, 2025-11-25 becomes 2025.11.25 */
export function formatStamp(date: string) {
  return date.slice(0, 10).replaceAll('-', '.')
}
