import { MetadataRoute } from "next";
import PhimApi from "@/libs/phimapi.com";
import { filterHiddenMovies } from "@/lib/hidden-movies";

export const revalidate = 3600; // Re-generate sitemap every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hiphim.one";
  const api = new PhimApi();

  try {
    // Fetch multiple pages of movies in parallel for fast sitemap generation
    const [p1, p2, p3, p4, p5, categories] = await Promise.all([
      api.newAdding(1).catch(() => [[]]),
      api.newAdding(2).catch(() => [[]]),
      api.newAdding(3).catch(() => [[]]),
      api.newAdding(4).catch(() => [[]]),
      api.newAdding(5).catch(() => [[]]),
      api.listCategories().catch(() => []),
    ]);
    const page1 = p1[0] || [];
    const page2 = p2[0] || [];
    const page3 = p3[0] || [];
    const page4 = p4[0] || [];
    const page5 = p5[0] || [];
    const allMovies = filterHiddenMovies([...page1, ...page2, ...page3, ...page4, ...page5]);

    const topics = api.listTopics();

    // Core pages — highest priority
    const routes: MetadataRoute.Sitemap = [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1.0,
      },
      {
        url: `${baseUrl}/new-updates`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${baseUrl}/bang-xep-hang`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${baseUrl}/tai-app`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      },
    ];

    // Topic pages — important for category SEO
    const topicRoutes: MetadataRoute.Sitemap = topics.map((topic: any) => ({
      url: `${baseUrl}/?topic=${topic.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

    // Category pages
    const categoryList = Array.isArray(categories) ? categories : [];
    const categoryRoutes: MetadataRoute.Sitemap = categoryList.map((category: any) => ({
      url: `${baseUrl}/?category=${category.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

    // Movie detail pages — canonical SEO route for each movie
    const movieRoutes: MetadataRoute.Sitemap = allMovies.map((movie: any) => {
      const rawTime = movie.modified?.time || movie.modified_time;
      const parsed = rawTime ? new Date(rawTime) : null;
      return {
        url: `${baseUrl}/phim/${movie.slug}`,
        lastModified: parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    });

    return [...routes, ...topicRoutes, ...categoryRoutes, ...movieRoutes];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1.0,
      },
    ];
  }
}
