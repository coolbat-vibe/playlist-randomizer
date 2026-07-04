import type { MetadataRoute } from "next";

const lastModified = new Date();

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://playlistrandomizer.org",
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: "https://playlistrandomizer.org/youtube-playlist-randomizer",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://playlistrandomizer.org/youtube-true-shuffle",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://playlistrandomizer.org/youtube-playlist-search",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://playlistrandomizer.org/youtube-study-player",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://playlistrandomizer.org/youtube-sleep-timer",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://playlistrandomizer.org/youtube-playlist-loop",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://playlistrandomizer.org/modes",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: "https://playlistrandomizer.org/modes/study",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: "https://playlistrandomizer.org/modes/sleep",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: "https://playlistrandomizer.org/modes/workout",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: "https://playlistrandomizer.org/modes/discovery",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: "https://playlistrandomizer.org/blog",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: "https://playlistrandomizer.org/blog/getting-started",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: "https://playlistrandomizer.org/about",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: "https://playlistrandomizer.org/faq",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: "https://playlistrandomizer.org/history",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: "https://playlistrandomizer.org/favorites",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
