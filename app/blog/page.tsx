import type { Metadata } from "next";
import Link from "next/link";

import { getAllPosts } from "@/lib/blog/mdx-loader";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Read upcoming articles about playlist playback, true shuffle behavior, listening workflows, and YouTube music habits.",
  alternates: { canonical: "https://playlistrandomizer.org/blog" },
};

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <main className="flex-1 text-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-5xl">
          <header className="text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
              Playlist guides and ideas
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              Blog
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">
              Read practical articles on true shuffle, smarter playlist habits,
              and ways to get more variety out of long YouTube listening
              sessions.
            </p>
          </header>

          <div className="mt-12 grid gap-6">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="glass-surface-background rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <time dateTime={post.date}>{post.date}</time>
                  {post.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium uppercase tracking-wide"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h2 className="mt-4 text-2xl font-semibold tracking-tight">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary">
                    {post.title}
                  </Link>
                </h2>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {post.description}
                </p>

                <div className="mt-6">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center text-sm font-medium text-primary hover:underline"
                  >
                    Read article
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
