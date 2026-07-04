import fs from "node:fs";
import path from "node:path";
import type { BlogPost } from "@/types/blog";

import matter from "gray-matter";

const blogContentDirectory = path.join(process.cwd(), "content", "blog");

type BlogFrontmatter = {
  title: string;
  description: string;
  date: string;
  author?: string;
  tags?: string[];
};

function readPostFile(fileName: string): BlogPost {
  const slug = fileName.replace(/\.mdx$/, "");
  const filePath = path.join(blogContentDirectory, fileName);
  const fileContents = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContents);
  const frontmatter = data as BlogFrontmatter;

  return {
    slug,
    title: frontmatter.title,
    description: frontmatter.description,
    date: frontmatter.date,
    author: frontmatter.author,
    tags: frontmatter.tags,
    content,
  };
}

export function getAllPosts(): BlogPost[] {
  return fs
    .readdirSync(blogContentDirectory)
    .filter((fileName) => fileName.endsWith(".mdx"))
    .map(readPostFile)
    .sort((firstPost, secondPost) => {
      return new Date(secondPost.date).getTime() - new Date(firstPost.date).getTime();
    });
}

export function getPostBySlug(slug: string): BlogPost | null {
  const filePath = path.join(blogContentDirectory, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  return readPostFile(`${slug}.mdx`);
}

export function getAllPostSlugs(): string[] {
  return fs
    .readdirSync(blogContentDirectory)
    .filter((fileName) => fileName.endsWith(".mdx"))
    .map((fileName) => fileName.replace(/\.mdx$/, ""));
}
