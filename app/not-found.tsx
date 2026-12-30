"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { isSlugHidden } from "@/lib/hidden-movies";

const MovieDetailClientRescue = dynamic(
  () => import("@/components/movie/movie-client-rescue").then((m) => m.MovieDetailClientRescue),
  { ssr: false }
);
const WatchClientRescue = dynamic(
  () => import("@/components/movie/movie-client-rescue").then((m) => m.WatchClientRescue),
  { ssr: false }
);

function LightweightNotFoundCard() {
  return (
    <div className="min-h-[80vh] w-full flex flex-col items-center justify-center gap-4 bg-cinema-bg text-white px-4 text-center">
      <div className="text-6xl sm:text-7xl font-black text-brand-green/80 tracking-tighter">404</div>
      <h1 className="text-xl sm:text-2xl font-bold text-white">Không tìm thấy trang hoặc phim</h1>
      <p className="text-sm text-white/60 max-w-md">
        Nội dung bạn đang tìm có thể đã được di chuyển hoặc không còn tồn tại trên hệ thống.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex items-center justify-center h-11 px-6 rounded-full bg-brand-green hover:bg-brand-green-hover text-black font-extrabold text-sm transition-transform active:scale-95"
      >
        Về Trang Chủ
      </Link>
    </div>
  );
}

export default function NotFound() {
  const [rescueRoute, setRescueRoute] = useState<{
    type: "detail" | "watch" | "none";
    slug: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      setRescueRoute({ type: "none", slug: "" });
      return;
    }

    const pathname = window.location.pathname || "";
    const search = window.location.search || "";

    if (pathname.startsWith("/phim/")) {
      const slug = pathname.replace(/^\/phim\//, "").replace(/\/+$/, "").trim();
      if (slug && !isSlugHidden(slug)) {
        setRescueRoute({ type: "detail", slug });
        return;
      }
    }

    if (pathname.startsWith("/watch")) {
      const params = new URLSearchParams(search);
      const slug = params.get("slug")?.trim() || "";
      if (slug && !isSlugHidden(slug)) {
        setRescueRoute({ type: "watch", slug });
        return;
      }
    }

    setRescueRoute({ type: "none", slug: "" });
  }, []);

  if (!rescueRoute) {
    return (
      <div className="min-h-[80vh] w-full flex flex-col items-center justify-center gap-3 bg-cinema-bg text-white px-4">
        <div className="w-10 h-10 rounded-full border-2 border-brand-green/30 border-t-brand-green animate-spin" />
      </div>
    );
  }

  if (rescueRoute.type === "detail" && rescueRoute.slug) {
    return <MovieDetailClientRescue slug={rescueRoute.slug} />;
  }

  if (rescueRoute.type === "watch" && rescueRoute.slug) {
    return <WatchClientRescue slug={rescueRoute.slug} />;
  }

  return <LightweightNotFoundCard />;
}
