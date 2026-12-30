"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { SiteConfig } from "@/lib/site-config";

interface AdminFeaturedTabProps {
  config: SiteConfig;
  setConfig: React.Dispatch<React.SetStateAction<SiteConfig | null>>;
  newSlug: string;
  setNewSlug: React.Dispatch<React.SetStateAction<string>>;
  handleSaveConfig: (override?: Partial<SiteConfig>) => void;
  handleAddSlug: (e: React.FormEvent) => void;
  handleMoveSlug: (index: number, direction: "up" | "down") => void;
  handleRemoveSlug: (slugToRemove: string) => void;
}

export default function AdminFeaturedTab({
  config,
  setConfig,
  newSlug,
  setNewSlug,
  handleSaveConfig,
  handleAddSlug,
  handleMoveSlug,
  handleRemoveSlug,
}: AdminFeaturedTabProps) {
  return (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-white">Quản Lý Ghim Phim Nổi Bật</h2>
                <p className="text-xs text-white/50">
                  Các bộ phim này sẽ xuất hiện trên thanh trượt Banner Hero đầu trang chủ. Thứ tự từ trên xuống dưới tương ứng với vị trí hiển thị từ trái qua phải.
                </p>
              </div>

              {/* Cấu hình tự động ghim phim mới */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Tự động ghim phim mới cập nhật lên Hero Banner</span>
                    </div>
                    <p className="text-xs text-white/50 max-w-xl">
                      Khi bật, hệ thống sẽ tự động đưa các phim mới phát hành vào danh sách ghim (sau các phim ghim cố định bên dưới), giúp trang chủ luôn tươi mới.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = {
                        ...config,
                        autoPinNewMovies: config.autoPinNewMovies === false ? true : false,
                      };
                      setConfig(updated);
                      handleSaveConfig(updated);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer shrink-0 ${
                      config.autoPinNewMovies !== false
                        ? "bg-brand-green/20 text-brand-green border border-brand-green/40 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
                        : "bg-white/5 text-white/40 border border-white/10"
                    }`}
                  >
                    {config.autoPinNewMovies !== false ? "ĐANG BẬT" : "ĐANG TẮT"}
                  </button>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-white/5 text-xs text-white/70">
                  <span>Số lượng phim mới tự động ghim thêm:</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={config.autoPinLimit ?? 5}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 5;
                      const updated = {
                        ...config,
                        autoPinLimit: val,
                      };
                      setConfig(updated);
                      handleSaveConfig(updated);
                    }}
                    className="w-16 bg-black/60 border border-white/15 rounded-lg px-2.5 py-1 text-center font-bold text-white focus:outline-none focus:border-brand-green"
                  />
                  <span className="text-white/40">phim</span>
                </div>
              </div>

              {/* Add New Movie Slug Form */}
              <form onSubmit={handleAddSlug} className="flex gap-2">
                <input
                  type="text"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="Nhập slug phim (ví dụ: deadpool-va-wolverine hoặc doremon-2026)..."
                  className="flex-1 bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-brand-green"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-hover text-black font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ghim Phim</span>
                </button>
              </form>

              {/* Pinned Slugs List */}
              <div className="space-y-2">
                {config.featuredSlugs.map((slug, idx) => (
                  <div
                    key={slug}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-black/40 border border-white/10 text-[11px] font-black text-brand-green flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-mono text-xs text-white truncate font-bold">{slug}</span>
                      <Link
                        href={`/watch?slug=${slug}`}
                        target="_blank"
                        className="text-white/30 hover:text-brand-green transition-colors"
                        title="Xem phim"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveSlug(idx, "up")}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 disabled:opacity-20 cursor-pointer"
                        title="Lên trên"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMoveSlug(idx, "down")}
                        disabled={idx === config.featuredSlugs.length - 1}
                        className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 disabled:opacity-20 cursor-pointer"
                        title="Xuống dưới"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleRemoveSlug(slug)}
                        className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors ml-1 cursor-pointer"
                        title="Bỏ ghim"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
  );
}
