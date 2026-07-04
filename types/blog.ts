/** Blog post metadata and content type. */

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  author?: string;
  tags?: string[];
  content: string;
};
