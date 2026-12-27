"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  X,
  Home,
  Clapperboard,
  Tv,
  Film,
  Cat,
  RefreshCw,
  Trophy,
  Layers,
  Globe,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { instantMovieStore } from "@/lib/instant-movie-store";

interface MobileExploreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCategories: () => void;
  onOpenCountries: () => void;
  onOpenYears: () => void;
  categoriesCount?: number;
  countriesCount?: number;
}

interface MenuItem {
  id: string;
  label: string;
  href?: string;
  action?: "categories" | "countries" | "years";
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  typeList?: string;
}

const PRIMARY_ITEMS: MenuItem[] = [
  { id: "home", label: "Trang Chủ", href: "/", icon: Home },
  { id: "phim-chieu-rap", label: "Chiếu Rạp", href: "/?typeList=phim-chieu-rap", typeList: "phim-chieu-rap", icon: Clapperboard },
  { id: "phim-bo", label: "Phim Bộ", href: "/?typeList=phim-bo", typeList: "phim-bo", icon: Tv },
  { id: "phim-le", label: "Phim Lẻ", href: "/?typeList=phim-le", typeList: "phim-le", icon: Film },
  { id: "hoat-hinh", label: "Hoạt Hình", href: "/?typeList=hoat-hinh", typeList: "hoat-hinh", icon: Cat },
  { id: "new-updates", label: "Mới Cập Nhật", href: "/new-updates", icon: RefreshCw },
];

const BROWSE_ITEMS: MenuItem[] = [
  { id: "bang-xep-hang", label: "Bảng Xếp Hạng", href: "/bang-xep-hang", icon: Trophy },
  { id: "categories", label: "Thể Loại", action: "categories", icon: Layers },
  { id: "countries", label: "Quốc Gia", action: "countries", icon: Globe },
  { id: "years", label: "Năm Phát Hành", action: "years", icon: Calendar },
];

export default function MobileExploreSheet({
  isOpen,
  onClose,
  onOpenCategories,
  onOpenCountries,
  onOpenYears,
}: MobileExploreSheetProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY !== null && e.changedTouches[0].clientY - touchStartY > 60) {
      onClose();
    }
    setTouchStartY(null);
  };

  const renderTile = (item: MenuItem) => {
    const inner = (
      <div className="flex items-center justify-between h-[50px] px-2.5 rounded-2xl bg-[var(--midnight-elevated)]/75 hover:bg-[#1D2B46] border border-[var(--midnight-border)] hover:border-brand-green/45 active:scale-[0.97] transition-all duration-150 group cursor-pointer">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-brand-green/12 border border-brand-green/25 flex items-center justify-center shrink-0 group-hover:bg-brand-green/20 transition-colors">
            <item.icon className="w-3.5 h-3.5 text-brand-green" strokeWidth={2} />
          </div>
          <span className="text-[12.5px] sm:text-[13px] font-bold text-white/95 group-hover:text-white truncate">
            {item.label}
          </span>
        </div>
        {item.action && (
          <ChevronRight className="w-3.5 h-3.5 text-slate-400/70 group-hover:text-brand-green shrink-0" />
        )}
      </div>
    );

    if (item.action) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            onClose();
            if (item.action === "categories") onOpenCategories();
            if (item.action === "countries") onOpenCountries();
            if (item.action === "years") onOpenYears();
          }}
          className="w-full text-left"
        >
          {inner}
        </button>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href || "/"}
        scroll={false}
        onClick={onClose}
        onTouchStart={() => {
          if (item.typeList) instantMovieStore.prefetch(item.typeList);
        }}
        onMouseEnter={() => {
          if (item.typeList) instantMovieStore.prefetch(item.typeList);
        }}
        className="w-full"
      >
        {inner}
      </Link>
    );
  };

  return (
    <div
      className="lg:hidden fixed inset-0 z-[150] flex items-end justify-center select-none animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md" />

      {/* Bottom Sheet Container */}
      <div
        id="mobile-explore-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Menu danh mục"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-h-[88dvh] flex flex-col bg-[var(--midnight-surface)]/95 backdrop-blur-xl border-t border-[var(--midnight-border)] rounded-t-[26px] shadow-[0_-16px_56px_rgba(0,0,0,0.9)] overflow-hidden animate-in slide-in-from-bottom duration-250 ease-out"
      >
        {/* Top bar: swipe handle + Close button ("Đóng") */}
        <div
          className="relative flex items-center justify-end px-4 pt-3 pb-2.5 border-b border-[var(--midnight-border)] shrink-0"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Kéo hoặc bấm để đóng"
            className="absolute left-1/2 -translate-x-1/2 top-2.5 w-11 h-1.5 rounded-full bg-slate-400/30 active:bg-slate-300/50 transition-colors cursor-pointer"
          />

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[var(--nav-glass-surface)] hover:bg-[#1E2940] border border-[var(--midnight-border)] text-white/85 hover:text-white text-xs font-bold transition-colors cursor-pointer active:scale-95 shrink-0"
            aria-label="Đóng menu"
          >
            <X className="w-3.5 h-3.5" />
            <span>Đóng</span>
          </button>
        </div>

        {/* Scrollable Menu Grid */}
        <div
          ref={scrollRef}
          className="relative z-10 flex-1 overflow-y-auto modal-scroll custom-scrollbar overscroll-contain p-3.5 sm:p-4 space-y-4"
        >
          <div className="grid grid-cols-2 gap-2.5">{PRIMARY_ITEMS.map(renderTile)}</div>

          <div className="border-t border-[var(--midnight-border)] pt-3.5">
            <div className="grid grid-cols-2 gap-2.5">{BROWSE_ITEMS.map(renderTile)}</div>
          </div>

          <div className="pt-1 pb-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex items-center justify-center">
            <span className="text-[11.5px] font-medium text-slate-400/70 tracking-wide">
              Kéo xuống để đóng
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
