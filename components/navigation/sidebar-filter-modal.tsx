"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Calendar, Check, Globe, Layers, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCountryCode, sortCountriesByPopularity } from "@/lib/countries";
import CategoryIcon from "@/components/ui/category-icon";

export interface SidebarFilterModalProps {
  activeModal: "categories" | "countries" | "years";
  categories: { slug: string; name: string }[];
  countries: { slug: string; name: string; code?: string }[];
  currentCategory: string | null;
  currentCountry: string | null;
  currentYear: string | null;
  currentYearNum: number;
  yearsList: number[];
  onClose: (e?: React.SyntheticEvent) => void;
  onSelectCategory: (slug: string, e?: React.SyntheticEvent) => void;
  onSelectCountry: (slug: string, e?: React.SyntheticEvent) => void;
  onSelectYear: (year: number | string, e?: React.SyntheticEvent) => void;
}

export default function SidebarFilterModal({
  activeModal,
  categories,
  countries,
  currentCategory,
  currentCountry,
  currentYear,
  currentYearNum,
  yearsList,
  onClose,
  onSelectCategory,
  onSelectCountry,
  onSelectYear,
}: SidebarFilterModalProps) {
  const modalScrollRef = useRef<HTMLDivElement>(null);
  const [modalScrolled, setModalScrolled] = useState(false);

  const displayedCountries = useMemo(() => sortCountriesByPopularity(countries), [countries]);

  useEffect(() => {
    setModalScrolled(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [activeModal, onClose]);

  const handleModalScrollToggle = () => {
    if (!modalScrollRef.current) return;
    modalScrollRef.current.scrollTo({
      top: modalScrolled ? 0 : modalScrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  };

  return (
    <div
      ref={modalScrollRef}
      onScroll={(e) => {
        setModalScrolled(e.currentTarget.scrollTop > 180);
      }}
      className="fixed inset-0 z-[150] overflow-y-auto bg-[#050807] overscroll-contain shadow-none modal-scroll custom-scrollbar select-none opacity-100 animate-in fade-in duration-200"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="min-h-full flex flex-col">
        <div className="sticky top-0 z-40 bg-[#050807]/95 backdrop-blur-md border-b border-white/10 shadow-[0_4px_25px_rgba(0,0,0,0.8)]">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-3 sm:pb-4 space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-brand-green/15 border border-brand-green/30 flex items-center justify-center text-brand-green shrink-0 shadow-[0_0_15px_rgba(32,214,107,0.2)]">
                  {activeModal === "categories" && <Layers className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4]" />}
                  {activeModal === "countries" && <Globe className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4]" />}
                  {activeModal === "years" && <Calendar className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4]" />}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight truncate">
                      {activeModal === "categories" && "Thể Loại Phim"}
                      {activeModal === "countries" && "Quốc Gia Điện Ảnh"}
                      {activeModal === "years" && "Năm Phát Hành"}
                    </h2>
                    <span className="text-[11px] sm:text-xs font-mono font-extrabold text-brand-green bg-brand-green/12 border border-brand-green/30 px-2.5 py-0.5 rounded-full shrink-0">
                      {activeModal === "categories" && `${categories.length} THỂ LOẠI`}
                      {activeModal === "countries" && `${countries.length} QUỐC GIA`}
                      {activeModal === "years" && `NĂM ${currentYearNum}`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-white/50 mt-0.5 truncate">
                    {activeModal === "categories" && "Chọn thể loại phim muốn xem"}
                    {activeModal === "countries" && "Chọn quốc gia sản xuất"}
                    {activeModal === "years" && "Chọn năm phát hành"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <kbd className="hidden sm:inline-flex items-center px-2 py-1 rounded text-[10px] font-mono text-white/40 bg-white/5 border border-white/10">
                  ESC Đóng
                </kbd>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 sm:p-2.5 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white border border-white/10 transition-all shrink-0 active:scale-95 cursor-pointer"
                  aria-label="Đóng bảng"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16 sm:pb-24 flex-1">
          {activeModal === "categories" && (
            <div>
              {categories.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4.5 pb-10">
                  {categories.map((cat, idx) => {
                    const active = currentCategory === cat.slug;
                    return (
                      <button
                        key={`${cat.slug}-${idx}`}
                        type="button"
                        onClick={(e) => onSelectCategory(cat.slug, e)}
                        className={cn(
                          "group relative flex items-center justify-between min-h-[66px] sm:min-h-[74px] p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-200 active:scale-95 min-w-0 cursor-pointer shadow-sm hover:-translate-y-0.5",
                          active
                            ? "bg-brand-green/[0.14] text-brand-green border-brand-green/60 font-black shadow-[0_0_24px_rgba(32,214,107,0.22)] ring-1 ring-brand-green/30"
                            : "bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] hover:border-brand-green/40 hover:shadow-[0_8px_20px_rgba(0,0,0,0.4),0_0_12px_rgba(32,214,107,0.12)] text-white"
                        )}
                      >
                        <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
                          <div
                            className={cn(
                              "w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 shadow-sm",
                              active
                                ? "bg-brand-green/20 border border-brand-green/40 text-brand-green scale-105 shadow-[0_0_12px_rgba(32,214,107,0.25)]"
                                : "bg-white/[0.06] group-hover:bg-brand-green/15 border border-white/10 group-hover:border-brand-green/35 text-white/70 group-hover:text-brand-green group-hover:scale-105"
                            )}
                          >
                            <CategoryIcon
                              slug={cat.slug}
                              name={cat.name}
                              size={21}
                              className={active ? "text-brand-green" : "text-white/70 group-hover:text-brand-green"}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "text-sm sm:text-base font-extrabold tracking-tight truncate block group-hover:text-brand-green transition-colors",
                                active ? "text-brand-green font-black" : "text-white"
                              )}
                            >
                              {cat.name}
                            </span>
                            <span className="text-[11px] font-semibold text-white/40 block truncate mt-0.5">
                              Thể loại phim
                            </span>
                          </div>
                        </div>

                        {active && (
                          <div className="w-6 h-6 rounded-full bg-brand-green/20 border border-brand-green/50 flex items-center justify-center shrink-0 ml-2 shadow-[0_0_10px_rgba(32,214,107,0.3)]">
                            <Check className="w-3.5 h-3.5 text-brand-green stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-20 text-center text-white/40 text-sm sm:text-base">
                  Đang tải danh sách thể loại...
                </div>
              )}
            </div>
          )}

          {activeModal === "countries" && (
            <div>
              {displayedCountries.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4.5 pb-10">
                  {displayedCountries.map((c) => {
                    const active = currentCountry === c.slug;
                    const code = c.code || getCountryCode(c.slug) || getCountryCode(c.name);
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={(e) => onSelectCountry(c.slug, e)}
                        className={cn(
                          "group relative flex items-center justify-between min-h-[66px] sm:min-h-[74px] p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-200 active:scale-95 min-w-0 cursor-pointer shadow-sm hover:-translate-y-0.5",
                          active
                            ? "bg-brand-green/[0.14] text-brand-green border-brand-green/60 font-black shadow-[0_0_24px_rgba(32,214,107,0.22)] ring-1 ring-brand-green/30"
                            : "bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] hover:border-brand-green/40 hover:shadow-[0_8px_20px_rgba(0,0,0,0.4),0_0_12px_rgba(32,214,107,0.12)] text-white"
                        )}
                      >
                        <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
                          <div
                            className={cn(
                              "w-11 h-7 sm:w-12 sm:h-8 rounded-lg overflow-hidden border border-white/20 shadow-md shrink-0 bg-black/40 flex items-center justify-center transition-all duration-200",
                              active
                                ? "border-brand-green/50 scale-105 shadow-[0_0_12px_rgba(32,214,107,0.3)]"
                                : "group-hover:scale-105 group-hover:border-brand-green/40"
                            )}
                          >
                            {!code || code === "WW" ? (
                              <Globe className="w-5 h-5 text-brand-green" />
                            ) : (
                              <img
                                src={`https://flagcdn.com/w160/${code.toLowerCase()}.png`}
                                alt={c.name}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-200"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "text-sm sm:text-base font-extrabold tracking-tight truncate block group-hover:text-brand-green transition-colors",
                                active ? "text-brand-green font-black" : "text-white"
                              )}
                            >
                              {c.name}
                            </span>
                            <span className="text-[11px] font-semibold text-white/40 block truncate mt-0.5">
                              Điện ảnh {c.name}
                            </span>
                          </div>
                        </div>

                        {active && (
                          <div className="w-6 h-6 rounded-full bg-brand-green/20 border border-brand-green/50 flex items-center justify-center shrink-0 ml-2 shadow-[0_0_10px_rgba(32,214,107,0.3)]">
                            <Check className="w-3.5 h-3.5 text-brand-green stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-20 text-center text-white/40 text-sm sm:text-base">
                  Đang tải danh sách quốc gia...
                </div>
              )}
            </div>
          )}

          {activeModal === "years" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 pb-10">
              {yearsList.map((y) => {
                const active = currentYear === String(y);
                const isLatest = y >= currentYearNum - 1;
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={(e) => onSelectYear(y, e)}
                    className={cn(
                      "group relative h-16 sm:h-18 px-3 sm:px-4 rounded-2xl border text-center transition-all duration-200 active:scale-95 min-w-0 flex flex-col items-center justify-center cursor-pointer shadow-sm hover:-translate-y-0.5",
                      active
                        ? "bg-brand-green/[0.14] text-brand-green border-brand-green/60 font-black shadow-[0_0_24px_rgba(32,214,107,0.22)] ring-1 ring-brand-green/30"
                        : "bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] hover:border-brand-green/40 hover:shadow-[0_8px_20px_rgba(0,0,0,0.4),0_0_12px_rgba(32,214,107,0.12)] text-white"
                    )}
                  >
                    {isLatest && !active && (
                      <span className="absolute top-1.5 right-2 px-1.5 py-0.5 rounded-full text-[9px] font-black text-brand-green bg-brand-green/15 border border-brand-green/35 uppercase tracking-tighter">
                        MỚI
                      </span>
                    )}
                    <span
                      className={cn(
                        "text-base sm:text-xl font-mono tracking-tight transition-colors",
                        active ? "font-black text-brand-green scale-105" : "font-extrabold text-white group-hover:text-brand-green"
                      )}
                    >
                      {y}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 mt-0.5">
                      {y >= 2020 ? "Thập niên 20" : y >= 2010 ? "Thập niên 10" : y >= 2000 ? "Thập niên 00" : "Kinh điển"}
                    </span>

                    {active && (
                      <div className="absolute top-1.5 left-2 w-4 h-4 rounded-full bg-brand-green/20 flex items-center justify-center shadow-[0_0_6px_rgba(32,214,107,0.4)]">
                        <Check className="w-2.5 h-2.5 text-brand-green stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {modalScrolled && (
          <div className="fixed right-4 sm:right-8 bottom-6 sm:bottom-8 z-50 animate-in fade-in zoom-in-95 duration-200 pointer-events-auto">
            <button
              type="button"
              onClick={handleModalScrollToggle}
              className="group flex items-center gap-1.5 sm:gap-2 p-2.5 sm:px-3.5 sm:py-2.5 rounded-full bg-[#050807]/95 hover:bg-black text-brand-green border border-brand-green/50 hover:border-brand-green shadow-[0_4px_25px_rgba(0,0,0,0.85),0_0_15px_rgba(32,214,107,0.3)] backdrop-blur-md transition-all duration-200 active:scale-95 cursor-pointer hover:shadow-[0_0_20px_rgba(32,214,107,0.5)]"
              title="Cuộn lên đầu trang"
              aria-label="Cuộn lên đầu trang"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.8] transition-transform group-hover:-translate-y-0.5" />
              <span className="hidden sm:inline text-xs font-bold text-white pr-0.5">Lên đầu</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
