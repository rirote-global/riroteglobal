// Blog posts live as Markdown in src/pages/blog/. This reads their frontmatter so the
// /blog index and /llms.txt list the same posts the sitemap picks up from the glob there.
export interface BlogPost {
  /** Site path, e.g. /blog/how-we-cut-nimnim-laundry-aws-bill-by-50-percent */
  path: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  author: string;
  tags: string[];
}

interface PostModule {
  frontmatter: {
    title: string;
    description: string;
    date: Date | string;
    author?: string;
    tags?: string[];
  };
}

const modules = import.meta.glob<PostModule>('../pages/blog/*.md', { eager: true });

const toIsoDate = (date: Date | string): string =>
  (date instanceof Date ? date.toISOString() : String(date)).slice(0, 10);

/** Every post, newest first. */
export const BLOG_POSTS: BlogPost[] = Object.entries(modules)
  .map(([file, mod]) => ({
    path: `/blog/${file.replace(/^.*\//, '').replace(/\.md$/, '')}`,
    title: mod.frontmatter.title,
    description: mod.frontmatter.description,
    date: toIsoDate(mod.frontmatter.date),
    author: mod.frontmatter.author ?? 'Rirote Global',
    tags: mod.frontmatter.tags ?? [],
  }))
  .sort((a, b) => b.date.localeCompare(a.date));

export const BLOG_PATH = '/blog';
