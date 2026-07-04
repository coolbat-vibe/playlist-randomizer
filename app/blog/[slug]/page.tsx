import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";

import { getAllPostSlugs, getPostBySlug } from "@/lib/blog/mdx-loader";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: "Blog Post Not Found",
      alternates: {
        canonical: `https://playlistrandomizer.org/blog/${slug}`,
      },
    };
  }

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `https://playlistrandomizer.org/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: {
      "@type": "Organization",
      name: "Playlist Randomizer",
    },
    publisher: {
      "@type": "Organization",
      name: "Playlist Randomizer",
      url: "https://playlistrandomizer.org",
    },
    url: `https://playlistrandomizer.org/blog/${post.slug}`,
  };

  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <div className="container mx-auto px-4 py-16">
        <article className="mx-auto max-w-3xl">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">
            Blog
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            {post.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <time dateTime={post.date}>{post.date}</time>
            {post.author ? <span>{post.author}</span> : null}
            {post.tags?.map((tag) => (
              <span
                key={tag}
                className="glass-surface-background rounded-full border border-border bg-card px-3 py-1 text-xs font-medium uppercase tracking-wide text-card-foreground"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="prose prose-neutral mt-10 max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-primary">
            <MDXRemote source={post.content} />
          </div>

          <div className="mt-12">
            <Link
              href="/blog"
              className="inline-flex items-center text-sm font-medium text-primary hover:underline"
            >
              Back to Blog
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
