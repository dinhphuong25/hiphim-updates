"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Cpu,
  Crown,
  Database,
  ExternalLink,
  Film,
  Layers,
  Megaphone,
  Radio,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import type { SiteConfig } from "@/lib/site-config";
import {
  formatDurationSeconds,
  formatRelativeTime,
} from "@/components/admin/admin-utils";

interface AdminOverviewTabProps {
  config: SiteConfig;
  setConfig: React.Dispatch<React.SetStateAction<SiteConfig | null>>;
  apiPing: number | null;
  isCheckingPing: boolean;
  isSyncing: boolean;
  isLoadingUsers: boolean;
  usersList: any[];
  totalUsersCount: number;
  verifiedUsersCount: number;
  active24hCount: number;
  watchingUsers: any[];
  watchingCount: number;
  totalFavorites: number;
  totalWatchHistory: number;
  switchTab: (tab: any) => void;
  checkApiHealth: () => void;
  fetchUsers: (forceFresh?: boolean) => void;
  handleSaveConfig: (override?: Partial<SiteConfig>) => void;
  handleTriggerSync: () => void;
  openBanModal: (u: any, type: "temp" | "perm") => void;
}

export default function AdminOverviewTab({
  config,
  setConfig,
  apiPing,
  isCheckingPing,
  isSyncing,
  isLoadingUsers,
  usersList,
  totalUsersCount,
  verifiedUsersCount,
  active24hCount,
  watchingUsers,
  watchingCount,
  totalFavorites,
  totalWatchHistory,
  switchTab,
  checkApiHealth,
  fetchUsers,
  handleSaveConfig,
  handleTriggerSync,
  openBanModal,
}: AdminOverviewTabProps) {
  return (
            <div className="space-y-5">
              {/* 1. Hero Greeting & Operational Status Banner */}
              <div className="relative overflow-hidden rounded-xl bg-[#11161A] border border-white/[0.08] p-5 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.08] text-zinc-300 text-[11px] font-mono">
                        <Crown className="w-3 h-3 text-amber-400/80" />
                        Admin Workspace
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Trực Tuyến
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      Xin chào, Ban Quản Trị
                    </h2>

                    <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                      Toàn bộ nền tảng Hi Phim đang trong trạng thái vận hành ổn định. Giám sát các luồng xem phim, thành viên và phân phối nội dung.
                    </p>

                    {/* Operational health badges */}
                    <div className="flex items-center gap-2 pt-2 flex-wrap text-xs">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.06] text-zinc-300 text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Hệ thống: Bình thường</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.06] text-zinc-300 text-[11px]">
                        <span className={`w-1.5 h-1.5 rounded-full ${config.maintenance.enabled ? "bg-amber-400" : "bg-emerald-500"}`} />
                        <span>Bảo trì: {config.maintenance.enabled ? "Đang BẬT" : "Đang Tắt"}</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.06] text-zinc-300 text-[11px]">
                        <span className={`w-1.5 h-1.5 rounded-full ${config.announcement.enabled ? "bg-emerald-500" : "bg-zinc-600"}`} />
                        <span>Banner: {config.announcement.enabled ? "Đang Hiện" : "Đang Ẩn"}</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.06] text-zinc-300 text-[11px] font-mono">
                        <Activity className="w-3 h-3 text-zinc-400" />
                        <span>API: {apiPing !== null && apiPing > 0 ? `${apiPing}ms` : "..."}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right quick shortcut buttons */}
                  <div className="flex flex-row lg:flex-col gap-2 shrink-0">
                    <button
                      onClick={() => switchTab("users")}
                      className="flex-1 lg:flex-initial flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Quản lý thành viên</span>
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-400 border border-white/[0.06]">
                        {totalUsersCount}
                      </span>
                    </button>

                    <button
                      onClick={() => switchTab("featured")}
                      className="flex-1 lg:flex-initial flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Film className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Phim ghim trang chủ</span>
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-400 border border-white/[0.06]">
                        {config.featuredSlugs.length}
                      </span>
                    </button>

                    <button
                      onClick={() => switchTab("settings")}
                      className="flex-1 lg:flex-initial flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Cấu hình toàn trang</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Four Master Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Metric Card 1: Users */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-zinc-400">Thành Viên</span>
                      <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-300">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{totalUsersCount}</span>
                      <span className="text-xs text-zinc-500">tài khoản</span>
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-zinc-400">
                      <div className="flex items-center justify-between">
                        <span>Đã xác thực OTP:</span>
                        <strong className="text-emerald-400 font-mono font-medium">
                          {verifiedUsersCount} ({totalUsersCount > 0 ? Math.round((verifiedUsersCount / totalUsersCount) * 100) : 0}%)
                        </strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Hoạt động 24h qua:</span>
                        <strong className="text-zinc-200 font-mono font-medium">{active24hCount}</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => switchTab("users")}
                    className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Quản lý thành viên</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                  </button>
                </div>

                {/* Metric Card 2: Live Watching Monitor */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-zinc-400">Đang Xem Trực Tiếp</span>
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <Radio className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{watchingCount}</span>
                      <span className="text-xs text-zinc-500">thành viên</span>
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-zinc-400">
                      <div className="flex items-center justify-between">
                        <span>Lịch sử tích lũy:</span>
                        <strong className="text-zinc-200 font-mono font-medium">{totalWatchHistory} lượt</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Danh sách yêu thích:</span>
                        <strong className="text-zinc-200 font-mono font-medium">{totalFavorites} phim</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => switchTab("users")}
                    className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Xem danh sách trực tuyến</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                  </button>
                </div>

                {/* Metric Card 3: Featured Movies */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-zinc-400">Phim Ghim Trang Chủ</span>
                      <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-300">
                        <Film className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{config.featuredSlugs.length}</span>
                      <span className="text-xs text-zinc-500">phim trên Hero</span>
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-zinc-400">
                      <div className="flex items-center justify-between">
                        <span>Vị trí hiển thị:</span>
                        <strong className="text-zinc-200 font-medium">Slider Trang Chủ</strong>
                      </div>
                      <div className="flex items-center justify-between truncate">
                        <span>Phim Top 1:</span>
                        <strong className="text-zinc-200 font-mono font-medium truncate max-w-[120px]" title={config.featuredSlugs[0] || "Chưa có"}>
                          {config.featuredSlugs[0] || "Chưa có"}
                        </strong>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => switchTab("featured")}
                    className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Quản lý phim ghim</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                  </button>
                </div>

                {/* Metric Card 4: Upstream API Health */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-zinc-400">Nguồn Phim PhimAPI</span>
                      <button
                        onClick={checkApiHealth}
                        disabled={isCheckingPing}
                        className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                        title="Đo lại tốc độ phản hồi"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isCheckingPing ? "animate-spin" : ""}`} />
                      </button>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                        {apiPing === null ? "..." : apiPing === -1 ? "Lỗi" : `${apiPing}ms`}
                      </span>
                      <span className="text-xs text-zinc-500">độ trễ (ping)</span>
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-zinc-400">
                      <div className="flex items-center justify-between">
                        <span>Nhà cung cấp:</span>
                        <strong className="text-zinc-200 font-mono font-medium">phimapi.com</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Trạng thái VOD:</span>
                        <strong className="text-emerald-400 font-medium">Ổn định &amp; CDN</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={checkApiHealth}
                    className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Kiểm tra lại kết nối</span>
                    <RefreshCw className={`w-3.5 h-3.5 ${isCheckingPing ? "animate-spin" : ""}`} />
                  </button>
                </div>
              </div>

              {/* 3. Live Watching & Activity Monitor (REAL-TIME STREAM HUD) */}
              <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/10 shadow-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-green/15 border border-brand-green/30 flex items-center justify-center text-brand-green shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                      <Radio className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-white">
                          Giám Sát Người Dùng Đang Xem Phim Thời Gian Thực
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-brand-green/20 text-brand-green text-[10px] font-black uppercase tracking-wider">
                          LIVE HUD
                        </span>
                      </div>
                      <p className="text-xs text-white/50 mt-0.5">
                        Theo dõi tức thì tập phim, tiến trình phát sóng và thành viên đang thưởng thức nội dung.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => fetchUsers(true)}
                      disabled={isLoadingUsers}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUsers ? "animate-spin text-brand-green" : ""}`} />
                      <span>Cập nhật</span>
                    </button>
                    <button
                      onClick={() => switchTab("users")}
                      className="px-3.5 py-1.5 rounded-xl bg-brand-green/15 hover:bg-brand-green/25 text-brand-green border border-brand-green/30 text-xs font-bold transition-all cursor-pointer"
                    >
                      Xem toàn bộ ({totalUsersCount})
                    </button>
                  </div>
                </div>

                {/* If watching users exist */}
                {watchingUsers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 pt-2">
                    {watchingUsers.map((u) => {
                      const cw = u.currentWatching!;
                      const cwPercent =
                        cw.duration > 0
                          ? Math.min(100, Math.round((cw.currentTime / cw.duration) * 100))
                          : 0;
                      const isSuper = u.role === "superadmin";
                      const initial = (u.name || u.email || "U").charAt(0).toUpperCase();

                      return (
                        <div
                          key={u.id}
                          className="p-4 rounded-2xl bg-gradient-to-b from-white/[0.04] to-black/60 border border-brand-green/30 hover:border-brand-green/50 transition-all shadow-lg space-y-3 relative group"
                        >
                          {/* User badge */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-xl bg-brand-green/20 text-brand-green flex items-center justify-center font-bold text-xs ring-1 ring-brand-green/40 shrink-0 relative">
                                {initial}
                                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-brand-green rounded-full ring-2 ring-black animate-ping" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                                  {u.name}
                                  {isSuper && (
                                    <Crown className="w-3 h-3 text-amber-300 shrink-0" />
                                  )}
                                </p>
                                <p className="text-[10px] text-white/40 font-mono truncate">{u.email}</p>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-green/15 text-brand-green border border-brand-green/30 shrink-0">
                              Đang xem
                            </span>
                          </div>

                          {/* Movie & Episode Info */}
                          <div className="p-3 rounded-xl bg-black/50 border border-white/5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-white truncate" title={cw.name}>
                                {cw.name}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-white/90 shrink-0">
                                {cw.episodeName || "Tập phim"}
                              </span>
                            </div>

                            {/* Progress bar */}
                            <div className="space-y-1">
                              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-brand-green to-emerald-400 rounded-full transition-all duration-300"
                                  style={{ width: `${cwPercent}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between text-[10px] text-white/50 font-mono">
                                <span>{formatDurationSeconds(cw.currentTime)} / {formatDurationSeconds(cw.duration)}</span>
                                <span className="text-brand-green font-bold">{cwPercent}%</span>
                              </div>
                            </div>
                          </div>

                          {/* Action footer */}
                          <div className="flex items-center justify-between text-[11px] pt-1">
                            <span className="text-white/40 text-[10px]">
                              {formatRelativeTime(cw.watchedAt)}
                            </span>
                            <div className="flex items-center gap-2">
                              <a
                                href={`/watch?slug=${cw.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-green hover:underline cursor-pointer"
                              >
                                <span>Xem tập này</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                              {!isSuper && (
                                <button
                                  onClick={() => openBanModal(u, "temp")}
                                  className="text-[10px] text-red-400 hover:text-red-300 hover:underline cursor-pointer"
                                >
                                  Khóa xem
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Radar Idle State + Recent Active Feed */
                  <div className="space-y-4">
                    <div className="p-6 rounded-2xl bg-black/40 border border-white/5 text-center space-y-2">
                      <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 mx-auto flex items-center justify-center text-white/40">
                        <Radio className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-bold text-white">Chưa có thành viên nào đang xem phim trực tiếp</h4>
                      <p className="text-xs text-white/50 max-w-md mx-auto">
                        Hệ thống radar đang hoạt động. Ngay khi có người dùng đăng nhập và nhấn phát phim, thông tin tập phim và tiến trình thời gian thực sẽ hiển thị tại đây.
                      </p>
                    </div>

                    {/* Top 4 recently active users */}
                    <div>
                      <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2.5">
                        Thành Viên Hoạt Động Gần Đây Nhất
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {usersList.slice(0, 4).map((u) => {
                          const isSuper = u.role === "superadmin";
                          const initial = (u.name || u.email || "U").charAt(0).toUpperCase();

                          return (
                            <div
                              key={u.id}
                              onClick={() => switchTab("users")}
                              className="p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/15 transition-all cursor-pointer space-y-2 group"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                                  isSuper ? "bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40" : "bg-white/10 text-white"
                                }`}>
                                  {initial}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-bold text-white truncate flex items-center gap-1">
                                    {u.name}
                                    {isSuper && <Crown className="w-3 h-3 text-amber-300 shrink-0" />}
                                  </p>
                                  <p className="text-[10px] text-white/40 font-mono truncate">{u.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-[10px] text-white/50 pt-1 border-t border-white/5">
                                <span>{formatRelativeTime(u.lastActiveAt)}</span>
                                <span className="font-semibold text-brand-green group-hover:underline">Chi tiết →</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Interactive Quick Actions Hub (3 Master Control Panels) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Control A: Cache & Sync */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-brand-green font-bold text-xs uppercase tracking-wider">
                      <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
                      <span>Bộ Nhớ Đệm &amp; Đồng Bộ Phim</span>
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed">
                      Làm mới toàn bộ cache trang chủ, bảng xếp hạng và đồng bộ dữ liệu phim mới nhất từ nguồn phát.
                    </p>
                  </div>
                  <button
                    onClick={handleTriggerSync}
                    disabled={isSyncing}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-green/15 hover:bg-brand-green/25 text-brand-green border border-brand-green/35 text-xs font-bold transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                    <span>{isSyncing ? "Đang đồng bộ..." : "Đồng Bộ & Làm Mới Cache Ngay"}</span>
                  </button>
                </div>

                {/* Control B: Maintenance 1-Click Toggle */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                        <Wrench className="w-4 h-4" />
                        <span>Chế Độ Bảo Trì Hệ Thống</span>
                      </div>
                      <span className={`w-2.5 h-2.5 rounded-full ${config.maintenance.enabled ? "bg-amber-400 animate-pulse" : "bg-brand-green"}`} />
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed">
                      {config.maintenance.enabled
                        ? "Hệ thống ĐANG BẢO TRÌ. Khách xem phim sẽ thấy màn hình thông báo bảo trì."
                        : "Hệ thống ĐANG MỞ BÌNH THƯỜNG. Tất cả khách xem phim truy cập ổn định."}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const updated = {
                          ...config,
                          maintenance: { ...config.maintenance, enabled: !config.maintenance.enabled },
                        };
                        setConfig(updated);
                        handleSaveConfig(updated);
                      }}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                        config.maintenance.enabled
                          ? "bg-amber-400 hover:bg-amber-500 text-black shadow-lg shadow-amber-400/20"
                          : "bg-white/5 hover:bg-white/10 text-white/80 border border-white/10"
                      }`}
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>{config.maintenance.enabled ? "TẮT BẢO TRÌ NGAY (Mở Web)" : "BẬT CHẾ ĐỘ BẢO TRÌ"}</span>
                    </button>
                    <div className="flex items-center justify-between text-[11px] text-white/40 pt-1">
                      <Link href="/maintenance" target="_blank" className="hover:text-white underline">
                        Xem thử trang bảo trì
                      </Link>
                      <Link href="/" target="_blank" className="hover:text-brand-green underline">
                        Mở trang chủ (Admin tự vượt bảo trì)
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Control C: Announcement 1-Click Toggle */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-brand-green font-bold text-xs uppercase tracking-wider">
                        <Megaphone className="w-4 h-4" />
                        <span>Banner Thông Báo Toàn Trang</span>
                      </div>
                      <span className={`w-2.5 h-2.5 rounded-full ${config.announcement.enabled ? "bg-brand-green" : "bg-white/30"}`} />
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed truncate" title={config.announcement.text || "Chưa có nội dung thông báo"}>
                      {config.announcement.enabled
                        ? `Đang hiện: "${config.announcement.text || "Thông báo hệ thống"}"`
                        : "Banner thông báo hiện đang ẩn."}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const updated = {
                          ...config,
                          announcement: { ...config.announcement, enabled: !config.announcement.enabled },
                        };
                        setConfig(updated);
                        handleSaveConfig(updated);
                      }}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                        config.announcement.enabled
                          ? "bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40"
                          : "bg-brand-green/20 hover:bg-brand-green/30 text-brand-green border border-brand-green/40"
                      }`}
                    >
                      <Megaphone className="w-3.5 h-3.5" />
                      <span>{config.announcement.enabled ? "ẨN BANNER THÔNG BÁO" : "BẬT BANNER THÔNG BÁO"}</span>
                    </button>
                    <div className="flex items-center justify-between text-[11px] text-white/40 pt-1">
                      <button onClick={() => switchTab("announcement")} className="hover:text-white underline cursor-pointer">
                        Chỉnh sửa nội dung & liên kết →
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Pinned Movies Showcase Preview */}
              <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/10 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                      <Film className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                        Phim Đang Ghim Trên Hero Banner Trang Chủ
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 font-bold">
                          {config.featuredSlugs.length} Phim
                        </span>
                      </h3>
                      <p className="text-xs text-white/50 mt-0.5">
                        Thứ tự phim hiển thị từ trái qua phải trên thanh trượt Banner Hero đầu website.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => switchTab("featured")}
                    className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 text-xs font-bold transition-all cursor-pointer"
                  >
                    <span>Thay đổi thứ tự ghim</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {config.featuredSlugs.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pt-1">
                    {config.featuredSlugs.map((slug, idx) => (
                      <div
                        key={slug}
                        className="p-3.5 rounded-xl bg-black/40 border border-white/10 hover:border-amber-400/30 transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/30 font-black text-xs flex items-center justify-center shrink-0">
                            #{idx + 1}
                          </span>
                          <span className="font-mono text-xs text-white font-bold truncate" title={slug}>
                            {slug}
                          </span>
                        </div>
                        <a
                          href={`/watch?slug=${slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/60 hover:text-brand-green transition-colors cursor-pointer shrink-0"
                          title="Xem thử phim"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-black/40 text-center text-xs text-white/40">
                    Chưa có phim nào được ghim lên trang chủ. Hãy chuyển sang tab &quot;Ghim Phim&quot; để thêm phim mới.
                  </div>
                )}
              </div>

              {/* 6. System Architecture & Environment Specs */}
              <div className="p-6 rounded-3xl bg-white/[0.015] border border-white/5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-white/50">
                  <Cpu className="w-4 h-4 text-brand-green" />
                  <span>Thông Số Hạ Tầng &amp; Công Nghệ Hi Phim</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
                    <p className="text-[10px] text-white/40 uppercase font-bold">Framework Vận Hành</p>
                    <p className="text-xs font-black text-white flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400" /> Next.js 16 App Router
                    </p>
                    <p className="text-[10px] text-white/40 font-mono">Turbopack SSR / RSC</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
                    <p className="text-[10px] text-white/40 uppercase font-bold">Giao Diện &amp; Style</p>
                    <p className="text-xs font-black text-white flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" /> React 19 + Tailwind v4
                    </p>
                    <p className="text-[10px] text-white/40 font-mono">Cinema OLED Glassmorphism</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
                    <p className="text-[10px] text-white/40 uppercase font-bold">Bộ Nhớ &amp; Dữ Liệu</p>
                    <p className="text-xs font-black text-white flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-brand-green" /> Atomic JSON Engine
                    </p>
                    <p className="text-[10px] text-white/40 font-mono">Disk &amp; Cache Sync</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
                    <p className="text-[10px] text-white/40 uppercase font-bold">Bảo Mật Tối Cao</p>
                    <p className="text-xs font-black text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Super Admin Guard
                    </p>
                    <p className="text-[10px] text-white/40 font-mono">OTP &amp; Role-based Moderation</p>
                  </div>
                </div>
              </div>
            </div>
  );
}
