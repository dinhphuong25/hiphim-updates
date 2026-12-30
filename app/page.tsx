// Static ISR: homepage is prerendered & cached on Vercel Edge CDN for 300s (5 minutes)
export const revalidate = 300;

import type { Metadata } from "next";
import ReactDOM from "react-dom";
import HomeClient from "@/components/home-client";
import {
  getCachedFeaturedMovies,
  getCachedNewUpdates,
  getCachedTopicMovies,
  slimHomeCardMovie,
} from "@/lib/data";
import { getMovieImageCandidates } from "@/lib/image-helper";
import { orderHeroMovies } from "@/lib/pinned-movies";

const TOPICS = [
  { name: "Chương Trình Truyền Hình", slug: "phim-bo" },
  { name: "Phim Điện Ảnh", slug: "phim-le" },
  { name: "Phim Hoạt Hình", slug: "hoat-hinh" },
];

export const metadata: Metadata = {
  title: "Hi Phim - Xem Phim Online HD Miễn Phí Mới Nhất 2026",
  description:
    "Hi Phim - Trang xem phim online HD miễn phí hàng đầu. Kho 50,000+ phim bộ, phim lẻ, anime vietsub mới nhất 2026. Tốc độ nhanh, không quảng cáo.",
  keywords: [
    "hi phim",
    "hiphim",
    "xem phim online",
    "phim HD miễn phí",
    "phim mới nhất",
    "phim bộ hay",
    "anime vietsub",
    "phim Hàn Quốc",
    "phim hành động",
  ],
  openGraph: {
    title: "Hi Phim - Xem Phim Online HD Vietsub Miễn Phí",
    description:
      "Kho 50,000+ phim bộ, phim lẻ chiếu rạp, anime vietsub mới nhất 2026. Tốc độ cao, chuẩn Full HD/4K, cập nhật liên tục hàng ngày.",
    url: "https://hiphim.one",
    siteName: "Hi Phim",
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Hi Phim - Xem Phim Online HD Vietsub Miễn Phí",
      },
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Hi Phim - Xem Phim Online HD Vietsub Miễn Phí",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hi Phim - Xem Phim Online HD Vietsub Miễn Phí",
    description:
      "Kho 50,000+ phim bộ, phim lẻ chiếu rạp, anime vietsub mới nhất 2026. Tốc độ cao, chuẩn Full HD/4K, cập nhật liên tục hàng ngày.",
    images: ["/og-image.jpg"],
  },
};

export default async function Home() {
  const [newUpdates, featuredList, ...topicMoviesList] = await Promise.all([
    getCachedNewUpdates(),
    getCachedFeaturedMovies(),
    getCachedTopicMovies("phim-bo", 6),
    getCachedTopicMovies("phim-le", 12),
    getCachedTopicMovies("hoat-hinh", 12),
  ]);

  const initialMovies = (newUpdates || []).slice(0, 12).map(slimHomeCardMovie);
  const featuredMovies = (featuredList || []).slice(0, 7);
  const topicLimits = [5, 12, 12];
  const topicsWithMovies = TOPICS.map((t, idx) => ({
    ...t,
    movies: (topicMoviesList[idx] || []).slice(0, topicLimits[idx]).map(slimHomeCardMovie),
  }));

  const heroCandidates = orderHeroMovies(
    [...featuredMovies, ...initialMovies].filter((m) => m?.thumb_url || m?.poster_url)
  );
  const firstHero = heroCandidates[0];
  if (firstHero) {
    const candidates = getMovieImageCandidates(firstHero, "backdrop", { optimize: true });
    if (candidates && candidates[0]) {
      ReactDOM.preload(candidates[0], { as: "image", fetchPriority: "high" });
    }
  }

  return (
    <HomeClient
      initialMovies={initialMovies}
      initialTopicsWithMovies={topicsWithMovies}
      topics={TOPICS}
      featuredMovies={featuredMovies}
    />
  );
}
