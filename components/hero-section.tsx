"use client";

import { useState, useEffect, useCallback, useMemo, useRef, memo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Star,
  Flame,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isPinnedHero } from "@/lib/pinned-movies";
import { getMovieImageCandidates } from "@/lib/image-helper";

interface HeroMovie {
  slug: string;
  name: string;
  origin_name?: string;
  thumb_url?: string;
  poster_url?: string;
  content?: string;
  quality?: string;
  lang?: string;
  year?: number;
  time?: string;
  category?: { name: string; slug: string }[];
  country?: { name: string; slug: string }[];
  director?: string[] | string;
  actor?: string[] | string;
  imdb?: { rating?: number; vote_average?: number };
  tmdb?: { vote_average?: number };
  episode_current?: string;
  episode_total?: string;
  view?: number;
}

interface HeroSectionProps {
  movies: HeroMovie[];
}

const INITIAL_SLIDE_DURATION = 14000;
const AUTO_SLIDE_DURATION = 7000;

function getAgeRating(movie: HeroMovie): string {
  const cats = Array.isArray(movie.category)
    ? movie.category.map((c) => c.name.toLowerCase()).join(" ")
    : "";
  if (cats.includes("kinh dị") || cats.includes("18+") || cats.includes("tội phạm"))
    return "T18";
  if (cats.includes("hành động") || cats.includes("chiến tranh") || cats.includes("hình sự"))
    return "T16";
  if (cats.includes("hoạt hình") || cats.includes("gia đình") || cats.includes("thiếu nhi"))
    return "P";
  return "T13";
}

function getEpisodeDisplay(movie: HeroMovie): string {
  if (movie.episode_current) {
    const cur = movie.episode_current.trim();
    const lower = cur.toLowerCase();
    if (lower === "full") return "Tập Hoàn Tất";
    if (
      lower.includes("hoàn tất") ||
      lower.includes("full") ||
      lower.startsWith("tập") ||
      cur.includes("(")
    ) {
      return cur;
    }
    if (movie.episode_total) return `Tập ${cur}/${movie.episode_total}`;
    return `Tập ${cur}`;
  }
  return "Bản Đẹp";
}

function HeroSectionComponent({ movies }: HeroSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasAdvancedOnce, setHasAdvancedOnce] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const slideDuration = hasAdvancedOnce ? AUTO_SLIDE_DURATION : INITIAL_SLIDE_DURATION;

  const validMovies = useMemo(() => {
    return (movies || [])
      .filter((m) => m?.thumb_url || m?.poster_url)
      .slice(0, 7);
  }, [movies]);

  const current = validMovies[currentIndex] || validMovies[0];

  const backdropCandidates = useMemo(
    () => getMovieImageCandidates(current, "backdrop", { optimize: true }),
    [current]
  );
  const [backdropIdx, setBackdropIdx] = useState(0);
  const [backdropError, setBackdropError] = useState(false);

  useEffect(() => {
    setBackdropIdx(0);
    setBackdropError(false);
  }, [currentIndex]);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning || index === currentIndex) return;
      setHasAdvancedOnce(true);
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex(index);
        setIsTransitioning(false);
      }, 220);
    },
    [isTransitioning, currentIndex]
  );

  const next = useCallback(() => {
    if (validMovies.length <= 1) return;
    goTo((currentIndex + 1) % validMovies.length);
  }, [currentIndex, validMovies.length, goTo]);

  const prev = useCallback(() => {
    if (validMovies.length <= 1) return;
    goTo((currentIndex - 1 + validMovies.length) % validMovies.length);
  }, [currentIndex, validMovies.length, goTo]);

  // Auto-slide single timer (longer first slide keeps Hero #1 locked as LCP)
  useEffect(() => {
    if (isPaused || validMovies.length <= 1) return;

    const timer = setTimeout(() => {
      next();
    }, slideDuration);

    return () => clearTimeout(timer);
  }, [isPaused, next, validMovies.length, currentIndex, slideDuration]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [next, prev]);

  // Touch Swipe Gestures for Mobile
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartXRef.current === null || touchEndXRef.current === null) return;
    const distance = touchStartXRef.current - touchEndXRef.current;
    if (distance > 45) {
      next();
    } else if (distance < -45) {
      prev();
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  if (!current || !current.slug) return null;

  const backdropUrl =
    !backdropError && backdropCandidates.length > 0
      ? backdropCandidates[backdropIdx]
      : "";

  const rawRating =
    current.imdb?.rating ||
    (current.imdb as any)?.vote_average ||
    current.tmdb?.vote_average;
  const rating = Number(rawRating);
  const displayRating = !isNaN(rating) && rating > 0 ? rating.toFixed(1) : "8.5";

  const cleanContent = current.content
    ? current.content
        .replace(/<[^>]*>/g, "")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, "&")
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&nbsp;/g, " ")
        .trim()
    : "";

  const categories = Array.isArray(current.category) ? current.category : [];
  const pinned = isPinnedHero(current.slug);
  const ageRating = getAgeRating(current);
  const episodeStatus = getEpisodeDisplay(current);

  return (
    <>
      <section
        className="relative w-full overflow-hidden select-none bg-cinema-bg touch-pan-y min-h-[438px] sm:min-h-[clamp(560px,68vh,680px)]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        aria-label="Phim Nổi Bật Trên Trang Chủ"
      >
        {/* 1. Backdrop Background Image with Smooth Cross-fade */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full transition-[opacity,transform] duration-500 ease-out transform-gpu",
            isTransitioning ? "opacity-0 scale-103" : "opacity-100 scale-100"
          )}
        >
          {backdropUrl ? (
            <Image
              src={backdropUrl}
              alt={current.name}
              fill
              priority
              loading="eager"
              fetchPriority="high"
              className="object-cover object-center lg:object-[70%_center]"
              sizes="(max-width: 768px) 100vw, (max-width: 1440px) 100vw, 1440px"
              quality={85}
              onError={() => {
                if (backdropIdx + 1 < backdropCandidates.length) {
                  setBackdropIdx((i) => i + 1);
                } else {
                  setBackdropError(true);
                }
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-[#070b09]" />
          )}

          {/* Desktop Cinematic Vignette & Deep Text Scrim */}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#050807] via-[#050807]/90 via-38% to-transparent w-[70%] lg:w-[58%] pointer-events-none" />

          {/* Mobile Full Scrim */}
          <div className="md:hidden absolute inset-0 bg-gradient-to-t from-[#050807] via-[#050807]/85 via-60% to-transparent pointer-events-none" />

          {/* Smooth bottom blend into subsequent page sections */}
          <div className="absolute bottom-0 left-0 right-0 h-20 sm:h-32 bg-gradient-to-t from-[#050807] via-[#050807]/60 to-transparent pointer-events-none" />

          {/* Subtle top shade for top nav readability */}
          <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#050807]/80 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* 2. Main Content Container */}
        <div className="relative z-20 h-full w-full px-3.5 sm:px-6 lg:px-6 xl:px-8 flex flex-col justify-start lg:justify-center pt-20 sm:pt-24 lg:pt-24 pb-2 sm:pb-8 min-h-[438px] sm:min-h-[inherit]">
          <div className="w-full max-w-xl lg:max-w-2xl space-y-3.5 sm:space-y-4 relative z-30">
            {/* Top Trending Ribbon Badge */}
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-green/12 border border-brand-green/30 text-brand-green text-[11px] font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(32,214,107,0.2)]">
                <Flame className="w-3 h-3 fill-brand-green text-brand-green" />
                <span>TOP #{String(currentIndex + 1).padStart(2, "0")} THỊNH HÀNH</span>
              </div>
            </div>

            {/* Movie Title & Origin Name */}
            <div
              className={cn(
                "transition-[opacity,transform] duration-300 space-y-1",
                isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
              )}
            >
              <h1
                className={cn(
                  "font-bold leading-snug tracking-tight uppercase line-clamp-2 text-white",
                  pinned
                    ? "text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black leading-[1.1] drop-shadow-[0_4px_22px_rgba(0,0,0,0.85)]"
                    : "text-lg sm:text-xl md:text-2xl lg:text-[27px] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]"
                )}
              >
                {current.name}
              </h1>
              {current.origin_name && current.origin_name !== current.name && (
                <p
                  className={cn(
                    "font-medium tracking-wide drop-shadow-md italic line-clamp-1",
                    pinned ? "text-sm sm:text-[15px] text-brand-green" : "text-xs sm:text-[12px] text-white/55"
                  )}
                >
                  {current.origin_name}
                </p>
              )}
            </div>

            {/* Metadata Badges Strip */}
            <div
              className={cn(
                "flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-white/85 transition-[opacity,transform] duration-300 font-medium",
                isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
              )}
            >
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/30 text-amber-300 font-bold">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>IMDb {displayRating}</span>
              </div>

              <span className="px-2 py-0.5 rounded-md bg-white/[0.08] border border-white/15 text-white font-bold tracking-wide">
                {current.quality || "FHD"}
              </span>

              <span className="px-2 py-0.5 rounded-md bg-white/[0.08] border border-white/15 text-white/90 font-semibold">
                {ageRating}
              </span>

              {current.year && (
                <span className="px-2 py-0.5 rounded-md bg-white/[0.08] border border-white/15 text-white/80">
                  {current.year}
                </span>
              )}

              <span className="px-2 py-0.5 rounded-md bg-white/[0.08] border border-white/15 text-white/80">
                {episodeStatus}
              </span>

              {current.lang && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-white/[0.08] border border-white/15 text-white/80">
                  {current.lang}
                </span>
              )}
            </div>

            {/* Category / Genre Pills */}
            {categories.length > 0 && (
              <div
                className={cn(
                  "flex flex-wrap items-center gap-1.5 pt-0.5 transition-[opacity,transform] duration-300",
                  isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
                )}
              >
                {categories.slice(0, 4).map((cat, idx) => (
                  <Link
                    key={`${cat.slug}-${idx}`}
                    href={`/?category=${cat.slug}`}
                    className="px-2.5 py-0.5 rounded-lg bg-white/[0.06] hover:bg-brand-green/20 hover:text-brand-green hover:border-brand-green/40 border border-white/10 text-white/75 text-[11.5px] font-medium transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Storyline / Synopsis */}
            {cleanContent && (
              <p
                className={cn(
                  "text-xs sm:text-[13px] text-white/75 leading-relaxed line-clamp-2 sm:line-clamp-3 max-w-lg transition-[opacity,transform] duration-300 font-normal drop-shadow-md pt-0.5",
                  isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
                )}
              >
                {cleanContent}
              </p>
            )}

            {/* Action Buttons Strip */}
            <div
              className={cn(
                "flex items-center gap-3 pt-1.5 sm:pt-2 transition-[opacity,transform] duration-300",
                isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
              )}
            >
              <Link
                href={`/watch?slug=${current.slug}`}
                className="group h-12 sm:h-13 pl-5 pr-6 rounded-full bg-gradient-to-tr from-[#20D66B] via-[#2AE376] to-[#10B981] hover:brightness-110 text-black flex items-center gap-2 shadow-[0_0_28px_rgba(32,214,107,0.55)] hover:scale-[1.03] active:scale-95 transition-all shrink-0 cursor-pointer"
                title="Xem phim ngay"
                aria-label="Xem phim ngay"
              >
                <Play className="w-5 h-5 fill-black text-black group-hover:scale-110 transition-transform" />
                <span className="text-[13px] sm:text-sm font-extrabold uppercase tracking-wide">Xem ngay</span>
              </Link>

            </div>
          </div>

        </div>
      </section>

    </>
  );
}

export default memo(HeroSectionComponent);
