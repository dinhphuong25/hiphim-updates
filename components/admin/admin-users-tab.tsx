"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCheck,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Download,
  ExternalLink,
  Eye,
  Film,
  Grid,
  Heart,
  KeyRound,
  List,
  Lock,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  Unlock,
  Users,
  X,
} from "lucide-react";
import { toast } from "@/lib/lazy-toast";
import {
  formatBanRemaining,
  formatDurationSeconds,
  formatRelativeTime,
} from "@/components/admin/admin-utils";

interface AdminUsersTabProps {
  usersList: any[];
  isLoadingUsers: boolean;
  userSearchTerm: string;
  setUserSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  userFilter: "all" | "active" | "watching" | "banned" | "verified" | "unverified";
  setUserFilter: React.Dispatch<React.SetStateAction<"all" | "active" | "watching" | "banned" | "verified" | "unverified">>;
  userSort: "recent" | "name" | "activity";
  setUserSort: React.Dispatch<React.SetStateAction<"recent" | "name" | "activity">>;
  userPage: number;
  setUserPage: React.Dispatch<React.SetStateAction<number>>;
  userViewMode: "card" | "table";
  setUserViewMode: React.Dispatch<React.SetStateAction<"card" | "table">>;
  fetchUsers: (forceFresh?: boolean) => void;
  setInspectedUser: React.Dispatch<React.SetStateAction<any | null>>;
  setUserToResetPassword: React.Dispatch<React.SetStateAction<any | null>>;
  setAdminNewPassword: React.Dispatch<React.SetStateAction<string>>;
  openBanModal: (u: any, type: "temp" | "perm") => void;
  openDeleteModal: (u: any) => void;
  handleUnbanUser: (userId: string, userName: string) => void;
  handleRoleChange: (userId: string, newRole: "user" | "admin" | "vip") => void;
  handleVerifyOtpToggle: (userId: string, isVerified: boolean) => void;
  handleClearHistory: (userId: string, userName: string) => void;
}

export default function AdminUsersTab({
  usersList,
  isLoadingUsers,
  userSearchTerm,
  setUserSearchTerm,
  userFilter,
  setUserFilter,
  userSort,
  setUserSort,
  userPage,
  setUserPage,
  userViewMode,
  setUserViewMode,
  fetchUsers,
  setInspectedUser,
  setUserToResetPassword,
  setAdminNewPassword,
  openBanModal,
  openDeleteModal,
  handleUnbanUser,
  handleRoleChange,
  handleVerifyOtpToggle,
  handleClearHistory,
}: AdminUsersTabProps) {
            const totalUsersCount = usersList.length;
            const active24hCount = usersList.filter((u) => {
              const ms = u.lastActiveAt ? new Date(u.lastActiveAt).getTime() : 0;
              return ms > 0 && Date.now() - ms < 24 * 3600 * 1000;
            }).length;
            const watchingCount = usersList.filter((u) => Boolean(u.currentWatching)).length;
            const verifiedCount = usersList.filter((u) => Boolean(u.isVerified)).length;
            const unverifiedCount = usersList.filter((u) => !u.isVerified).length;
            const bannedCount = usersList.filter(
              (u) => Boolean(u.isLocked || (u.bannedUntil && u.bannedUntil > Date.now()))
            ).length;

            const stripAccents = (str: string | undefined | null) => {
              if (!str) return "";
              return String(str)
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/đ/g, "d")
                .replace(/Đ/g, "d")
                .toLowerCase()
                .trim();
            };

            const filteredUsers = usersList.filter((u) => {
              const isBanned = Boolean(u.isLocked || (u.bannedUntil && u.bannedUntil > Date.now()));
              const lastActiveMs = u.lastActiveAt ? new Date(u.lastActiveAt).getTime() : 0;
              const isActive24h = lastActiveMs > 0 && Date.now() - lastActiveMs < 24 * 3600 * 1000;
              const isWatching = Boolean(u.currentWatching);

              if (userFilter === "active" && !isActive24h) return false;
              if (userFilter === "watching" && !isWatching) return false;
              if (userFilter === "verified" && !u.isVerified) return false;
              if (userFilter === "unverified" && u.isVerified) return false;
              if (userFilter === "banned" && !isBanned) return false;

              if (!userSearchTerm.trim()) return true;
              const rawTerm = userSearchTerm.trim().toLowerCase();
              const normTerm = stripAccents(rawTerm);

              const nameNorm = stripAccents(u.name);
              const emailNorm = stripAccents(u.email);
              const idNorm = stripAccents(u.id);
              const movieNorm = stripAccents(u.currentWatching?.name);
              const epNorm = stripAccents(u.currentWatching?.episodeName);
              const slugNorm = stripAccents(u.currentWatching?.slug);
              const roleNorm = stripAccents(u.role);
              const banNorm = stripAccents(u.banReason);

              return (
                nameNorm.includes(normTerm) ||
                emailNorm.includes(normTerm) ||
                idNorm.includes(normTerm) ||
                movieNorm.includes(normTerm) ||
                epNorm.includes(normTerm) ||
                slugNorm.includes(normTerm) ||
                roleNorm.includes(normTerm) ||
                banNorm.includes(normTerm) ||
                (u.email && u.email.toLowerCase().includes(rawTerm)) ||
                (u.name && u.name.toLowerCase().includes(rawTerm)) ||
                (u.id && String(u.id).toLowerCase().includes(rawTerm))
              );
            });

            const sortedUsers = [...filteredUsers].sort((a, b) => {
              if (userSort === "name") return String(a.name || a.email).localeCompare(String(b.name || b.email), "vi");
              if (userSort === "activity") {
                return new Date(b.lastActiveAt || 0).getTime() - new Date(a.lastActiveAt || 0).getTime();
              }
              return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
            });
            const usersPerPage = 12;
            const totalUserPages = Math.max(1, Math.ceil(sortedUsers.length / usersPerPage));
            const currentUserPage = Math.min(userPage, totalUserPages);
            const paginatedUsers = sortedUsers.slice(
              (currentUserPage - 1) * usersPerPage,
              currentUserPage * usersPerPage
            );

            const exportUsersCsv = () => {
              const headers = ["Tên", "Email", "Vai trò", "Đã xác thực OTP", "Trạng thái", "Ngày tham gia", "Hoạt động gần nhất"];
              const escapeCsv = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
              const rows = filteredUsers.map((user) => {
                const isBanned = Boolean(user.isLocked || (user.bannedUntil && user.bannedUntil > Date.now()));
                return [
                  user.name,
                  user.email,
                  user.role || "user",
                  user.isVerified ? "Có" : "Chưa",
                  isBanned ? "Bị khóa" : "Bình thường",
                  user.createdAt ? new Date(user.createdAt).toLocaleDateString("vi-VN") : "",
                  user.lastActiveAt ? new Date(user.lastActiveAt).toLocaleString("vi-VN") : "",
                ].map(escapeCsv).join(",");
              });
              const csv = `\uFEFF${[headers.map(escapeCsv).join(","), ...rows].join("\n")}`;
              const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
              const link = document.createElement("a");
              link.href = url;
              link.download = `hiphim-members-${new Date().toISOString().slice(0, 10)}.csv`;
              link.click();
              URL.revokeObjectURL(url);
              toast.success(`Đã xuất ${filteredUsers.length} thành viên`);
            };

            return (
              <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-zinc-400" />
                        Quản Lý Thành Viên
                      </h2>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-zinc-400 border border-white/[0.06]">
                        {totalUsersCount} tài khoản
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Phân quyền (Admin / VIP / User), kích hoạt OTP, đặt lại mật khẩu và kiểm soát bảo mật.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* View Mode Switcher */}
                    <div className="flex items-center bg-white/[0.04] border border-white/[0.08] rounded-lg p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setUserViewMode("card")}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                          userViewMode === "card"
                            ? "bg-white/[0.08] text-white font-medium"
                            : "text-zinc-400 hover:text-white"
                        }`}
                        title="Dạng Thẻ"
                      >
                        <Grid className="w-3.5 h-3.5" />
                        <span>Thẻ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserViewMode("table")}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                          userViewMode === "table"
                            ? "bg-white/[0.08] text-white font-medium"
                            : "text-zinc-400 hover:text-white"
                        }`}
                        title="Dạng Bảng"
                      >
                        <List className="w-3.5 h-3.5" />
                        <span>Bảng</span>
                      </button>
                    </div>

                    {/* Search Box */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="text"
                        value={userSearchTerm}
                        onChange={(e) => {
                          setUserSearchTerm(e.target.value);
                          setUserPage(1);
                        }}
                        placeholder="Tìm tên, email, ID..."
                        className="bg-[#0B0F12] border border-white/[0.08] focus:border-emerald-500/50 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder:text-zinc-500 transition-colors w-48 sm:w-64"
                      />
                      {userSearchTerm && (
                        <button
                          type="button"
                          onClick={() => {
                            setUserSearchTerm("");
                            setUserPage(1);
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white p-0.5 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <select
                      value={userSort}
                      onChange={(e) => {
                        setUserSort(e.target.value as typeof userSort);
                        setUserPage(1);
                      }}
                      className="bg-[#0B0F12] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none cursor-pointer"
                    >
                      <option value="recent">Mới tham gia</option>
                      <option value="activity">Hoạt động gần đây</option>
                      <option value="name">Theo tên</option>
                    </select>

                    <button
                      type="button"
                      onClick={exportUsersCsv}
                      disabled={filteredUsers.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-xs font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5 text-zinc-400" />
                      CSV
                    </button>

                    {/* Refresh Button */}
                    <button
                      type="button"
                      onClick={() => fetchUsers(true)}
                      disabled={isLoadingUsers}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/[0.08] transition-colors cursor-pointer"
                      title="Tải lại danh sách (Lấy dữ liệu mới nhất)"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUsers ? "animate-spin text-emerald-400" : ""}`} />
                    </button>
                  </div>
                </div>

                {/* 5 Clean KPI Metric Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {/* Card 1: Tổng Thành Viên */}
                  <div className="p-3.5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-zinc-400 font-medium">Tổng Thành Viên</span>
                      <Users className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">{totalUsersCount}</p>
                  </div>

                  {/* Card 2: Online (24h) */}
                  <div className="p-3.5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-zinc-400 font-medium">Hoạt Động 24h</span>
                      <Activity className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold font-mono text-zinc-200 tracking-tight">{active24hCount}</p>
                  </div>

                  {/* Card 3: Đang Xem Phim */}
                  <div className="p-3.5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-zinc-400 font-medium">Đang Xem</span>
                      <Film className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold font-mono text-emerald-400 tracking-tight">{watchingCount}</p>
                  </div>

                  {/* Card 4: Đã Xác Thực OTP */}
                  <div className="p-3.5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-zinc-400 font-medium">Đã Xác Thực</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold font-mono text-zinc-200 tracking-tight">
                      {verifiedCount} <span className="text-xs text-zinc-500 font-sans font-normal">({totalUsersCount > 0 ? Math.round((verifiedCount / totalUsersCount) * 100) : 100}%)</span>
                    </p>
                  </div>

                  {/* Card 5: Bị Khóa */}
                  <div className="p-3.5 rounded-xl bg-[#11161A] border border-white/[0.08] hover:border-white/20 transition-all col-span-2 sm:col-span-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-zinc-400 font-medium">Tài Khoản Khóa</span>
                      <ShieldAlert className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <p className={`text-xl sm:text-2xl font-bold font-mono tracking-tight ${bannedCount > 0 ? "text-red-400" : "text-zinc-200"}`}>{bannedCount}</p>
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-2 text-xs text-zinc-500">
                    {filteredUsers.length} / {totalUsersCount} thành viên
                  </span>
                  {[
                    { key: "all", label: `Tất cả (${totalUsersCount})` },
                    { key: "active", label: `Online 24h (${active24hCount})` },
                    { key: "watching", label: `Đang xem (${watchingCount})` },
                    { key: "verified", label: `Đã xác thực (${verifiedCount})` },
                    { key: "unverified", label: `Chưa xác thực (${unverifiedCount})` },
                    { key: "banned", label: `Bị khóa (${bannedCount})` },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => { setUserFilter(tab.key as any); setUserPage(1); }}
                      className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                        userFilter === tab.key
                          ? "bg-white/[0.08] text-white font-medium border border-white/[0.12]"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03] border border-transparent"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Active Search / Filter State Indicator */}
                {userSearchTerm && (
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-white animate-in fade-in">
                    <div className="flex items-center gap-2 min-w-0">
                      <Search className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-white/80 truncate">
                        Kết quả tìm kiếm cho: <strong className="text-emerald-400 font-bold">&quot;{userSearchTerm}&quot;</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold shrink-0">
                        Tìm thấy {filteredUsers.length} / {totalUsersCount} thành viên
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserSearchTerm("");
                        setUserPage(1);
                      }}
                      className="text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:underline shrink-0 cursor-pointer"
                    >
                      Xóa tìm kiếm
                    </button>
                  </div>
                )}

                {/* ======================================================== */}
                {/* 1. CARD VIEW (DEFAULT - FULL AUTHORITY & NEVER CLIPPED)  */}
                {/* ======================================================== */}
                {userViewMode === "card" && (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {paginatedUsers.map((u) => {
                      const isSuper = u.role === "superadmin";
                      const isPermBanned = Boolean(u.isLocked);
                      const isTempBanned = Boolean(u.bannedUntil && u.bannedUntil > Date.now());
                      const isBanned = isPermBanned || isTempBanned;
                      const initial = (u.name || u.email || "U").charAt(0).toUpperCase();

                      const lastActiveMs = u.lastActiveAt ? new Date(u.lastActiveAt).getTime() : 0;
                      const isOnlineNow = lastActiveMs > 0 && Date.now() - lastActiveMs < 15 * 60 * 1000;
                      const isActiveToday = lastActiveMs > 0 && Date.now() - lastActiveMs < 24 * 3600 * 1000;

                      // Current watching progress
                      const cw = u.currentWatching;
                      const cwPercent =
                        cw && cw.duration > 0
                          ? Math.min(100, Math.round((cw.currentTime / cw.duration) * 100))
                          : 0;

                      return (
                        <div
                          key={u.id}
                          className={`rounded-3xl border transition-all duration-300 p-5 sm:p-5.5 flex flex-col justify-between gap-4 backdrop-blur-xl relative overflow-hidden group ${
                            isSuper
                              ? "bg-gradient-to-br from-amber-500/[0.12] via-[#0E1511]/90 to-[#070B09]/90 border-amber-400/35 shadow-[0_0_35px_rgba(251,191,36,0.15)]"
                              : isBanned
                              ? "bg-gradient-to-br from-red-950/30 via-[#0E1210]/90 to-[#070B09]/90 border-red-500/35 shadow-[0_0_30px_rgba(239,68,68,0.12)]"
                              : "bg-gradient-to-b from-[#111A15]/90 via-[#0B100D]/85 to-[#070B09]/90 border-white/10 hover:border-emerald-500/35 hover:shadow-[0_8px_30px_rgba(32,214,107,0.12)] shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
                          }`}
                        >
                          {/* Top Row: User Avatar, Name, Role & OTP Toggle */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-base shrink-0 relative ${
                                  isSuper
                                    ? "bg-gradient-to-tr from-amber-400 to-brand-green text-black ring-2 ring-amber-400/50 shadow-[0_0_15px_rgba(251,191,36,0.4)]"
                                    : isBanned
                                    ? "bg-red-500/20 text-red-400 ring-2 ring-red-500/40"
                                    : isOnlineNow
                                    ? "bg-brand-green/20 text-brand-green ring-2 ring-brand-green/40 shadow-[0_0_12px_rgba(34,197,94,0.3)]"
                                    : "bg-white/10 text-white"
                                }`}
                              >
                                {initial}
                                {isOnlineNow && !isBanned && (
                                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-brand-green rounded-full ring-2 ring-black animate-pulse" />
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-extrabold text-white text-sm truncate">{u.name}</p>
                                  {isSuper && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/40 shadow-sm">
                                      <Crown className="w-3 h-3" /> Super Admin
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <p className="text-xs text-white/50 font-mono truncate">{u.email}</p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(u.email);
                                      toast.success(`Đã sao chép: ${u.email}`);
                                    }}
                                    className="text-white/30 hover:text-white p-0.5 rounded transition-colors"
                                    title="Sao chép email"
                                  >
                                    <Copy className="w-3 h-3" />
                                  </button>
                                </div>
                                <p className="text-[10px] text-white/40 mt-1 flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-white/30" />
                                  Tham gia: {u.createdAt ? new Date(u.createdAt).toLocaleDateString("vi-VN") : "—"}
                                </p>
                              </div>
                            </div>

                            {/* Role Selector & OTP Toggle */}
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              {/* Role Selector */}
                              {isSuper ? (
                                <span className="text-[10px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/30 px-2.5 py-1 rounded-lg">
                                  Quyền Tối Cao
                                </span>
                              ) : (
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] text-white/40 font-semibold hidden sm:inline">Quyền:</span>
                                  <select
                                    value={u.role || "user"}
                                    onChange={(e) => handleRoleChange(u.id, e.target.value as any)}
                                    className="bg-black/70 border border-white/20 hover:border-brand-green rounded-lg px-2 py-1 text-[11px] font-bold text-brand-green focus:outline-none focus:border-brand-green cursor-pointer transition-colors"
                                    title="Thay đổi vai trò thành viên"
                                  >
                                    <option value="user" className="bg-[#181818] text-white">Thành Viên</option>
                                    <option value="vip" className="bg-[#181818] text-amber-300">VIP Member</option>
                                    <option value="admin" className="bg-[#181818] text-emerald-400">Quản Trị Viên</option>
                                  </select>
                                </div>
                              )}

                              {/* OTP Verification Toggle Button */}
                              <button
                                type="button"
                                onClick={() => handleVerifyOtpToggle(u.id, !u.isVerified)}
                                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 cursor-pointer active:scale-95 ${
                                  u.isVerified
                                    ? "bg-teal-500/15 border-teal-500/30 text-teal-300 hover:bg-teal-500/25"
                                    : "bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-500/25"
                                }`}
                                title="Click để chuyển đổi trạng thái xác thực OTP"
                              >
                                {u.isVerified ? (
                                  <>
                                    <CheckCheck className="w-3 h-3 text-teal-400" />
                                    <span>Đã xác thực OTP</span>
                                  </>
                                ) : (
                                  <>
                                    <AlertTriangle className="w-3 h-3 text-amber-400" />
                                    <span>Chưa xác thực OTP</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Middle Section: Live Watching & Activity Status */}
                          <div className="space-y-2.5">
                            {/* Watching Status */}
                            {cw ? (
                              <div className="p-3.5 rounded-2xl bg-[#060D09]/80 border border-emerald-500/25 space-y-2.5 backdrop-blur-md shadow-inner">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="w-2 h-2 rounded-full bg-brand-green animate-ping shrink-0" />
                                    <span className="text-[10px] font-bold text-brand-green uppercase tracking-wider">
                                      Đang phát trực tiếp:
                                    </span>
                                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-brand-green/20 text-brand-green font-bold">
                                      {cw.episodeName || `Tập ${(cw.episodeIndex ?? 0) + 1}`}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <Link
                                      href={`/phim/${cw.slug}`}
                                      target="_blank"
                                      className="text-[10px] text-brand-green hover:underline flex items-center gap-0.5"
                                    >
                                      <span>Xem</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </Link>
                                    <span className="text-white/20">|</span>
                                    <button
                                      type="button"
                                      onClick={() => handleClearHistory(u.id, u.name || u.email)}
                                      className="text-[10px] text-red-400 hover:text-red-300 font-bold transition-colors cursor-pointer"
                                      title="Dừng phiên xem và xóa lịch sử của tài khoản này"
                                    >
                                      Dừng & Xóa LS
                                    </button>
                                  </div>
                                </div>

                                <div>
                                  <p className="text-xs font-bold text-white truncate">{cw.name}</p>
                                  <div className="flex items-center gap-2 mt-1.5">
                                    <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-gradient-to-r from-brand-green to-emerald-400 rounded-full"
                                        style={{ width: `${cwPercent}%` }}
                                      />
                                    </div>
                                    <span className="text-[10px] font-mono text-brand-green shrink-0 font-bold">
                                      {cwPercent}%
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between text-[10px] text-white/40 mt-1 font-mono">
                                    <span>{formatDurationSeconds(cw.currentTime)} / {formatDurationSeconds(cw.duration)}</span>
                                    <span>{formatRelativeTime(cw.watchedAt)}</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="p-3 rounded-2xl bg-white/[0.025] border border-white/5 flex items-center justify-between text-xs text-white/50">
                                <span className="flex items-center gap-1.5 text-[11px]">
                                  <Film className="w-3.5 h-3.5 text-white/30" />
                                  Chưa có phiên xem phim nào đang phát
                                </span>
                                <span className="text-[10px] text-white/40">
                                  {isOnlineNow ? "Đang trực tuyến" : `Truy cập: ${formatRelativeTime(u.lastActiveAt)}`}
                                </span>
                              </div>
                            )}

                            {/* Banned Alert if any */}
                            {isBanned && (
                              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2 text-xs text-red-300">
                                <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                <div className="min-w-0 flex-1">
                                  <p className="font-bold text-red-300 text-[11px]">
                                    {isPermBanned ? "Tài khoản bị KHÓA VĨNH VIỄN" : `Tạm khóa còn: ${formatBanRemaining(u.bannedUntil)}`}
                                  </p>
                                  <p className="text-[10px] text-red-200/60 truncate mt-0.5">
                                    Lý do: {u.banReason || "Vi phạm điều khoản sử dụng website"}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Stats Chips */}
                            <div className="flex items-center justify-between text-[11px] text-white/50 pt-1">
                              <div className="flex items-center gap-3">
                                <span className="inline-flex items-center gap-1" title="Phim trong danh sách yêu thích">
                                  <Heart className="w-3.5 h-3.5 text-red-400" />
                                  <strong className="text-white/80">{u.favoritesCount ?? 0}</strong> yêu thích
                                </span>
                                <span className="inline-flex items-center gap-1" title="Lịch sử xem phim">
                                  <Clock className="w-3.5 h-3.5 text-brand-green" />
                                  <strong className="text-white/80">{u.historyCount ?? 0}</strong> đã xem
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 text-[10px]">
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    isOnlineNow ? "bg-brand-green animate-pulse" : isActiveToday ? "bg-amber-400" : "bg-white/30"
                                  }`}
                                />
                                <span className={isOnlineNow ? "text-brand-green font-bold" : "text-white/40"}>
                                  {isOnlineNow ? "Online" : formatRelativeTime(u.lastActiveAt)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Bottom Action Bar: Full Authority - Completely visible without clipping */}
                          <div className="flex items-center justify-between gap-2 pt-3.5 border-t border-white/10 flex-wrap">
                            <div className="flex items-center gap-1.5">
                              {/* Soi Dữ Liệu */}
                              <button
                                type="button"
                                onClick={() => setInspectedUser(u)}
                                className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/30 text-white/80 border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                                title="Xem toàn bộ lịch sử xem phim và danh sách yêu thích của thành viên"
                              >
                                <Eye className="w-3.5 h-3.5 text-brand-green" />
                                <span>Soi Dữ Liệu</span>
                              </button>

                              {/* Đổi Mật Khẩu */}
                              <button
                                type="button"
                                onClick={() => {
                                  setUserToResetPassword(u);
                                  setAdminNewPassword("");
                                }}
                                className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 hover:text-amber-300 hover:border-amber-500/30 text-white/80 border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                                title="Admin cấp lại mật khẩu trực tiếp cho thành viên"
                              >
                                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                                <span>Đổi MK</span>
                              </button>
                            </div>

                            {/* Moderation Controls */}
                            <div className="flex items-center gap-1.5">
                              {isSuper ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl">
                                  <Shield className="w-3.5 h-3.5" /> Được bảo vệ tối cao
                                </span>
                              ) : isBanned ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleUnbanUser(u.id, u.name || u.email)}
                                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                                    title="Mở khóa tài khoản ngay lập tức"
                                  >
                                    <Unlock className="w-3.5 h-3.5" />
                                    <span>Mở Khóa</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openDeleteModal(u)}
                                    className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-all cursor-pointer active:scale-95"
                                    title="Xóa vĩnh viễn tài khoản"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  {/* Tạm Khóa */}
                                  <button
                                    type="button"
                                    onClick={() => openBanModal(u, "temp")}
                                    className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                    title="Tạm khóa quyền xem phim trong số giờ quy định"
                                  >
                                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                                    <span>Tạm Khóa</span>
                                  </button>

                                  {/* Khóa Vĩnh Viễn */}
                                  <button
                                    type="button"
                                    onClick={() => openBanModal(u, "perm")}
                                    className="px-2.5 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                    title="Khóa vĩnh viễn tài khoản này"
                                  >
                                    <Lock className="w-3.5 h-3.5 text-red-400" />
                                    <span>Khóa</span>
                                  </button>

                                  {/* Xóa Tài Khoản */}
                                  <button
                                    type="button"
                                    onClick={() => openDeleteModal(u)}
                                    className="p-1.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-white/50 hover:text-red-400 border border-white/10 hover:border-red-500/30 transition-all cursor-pointer active:scale-95"
                                    title="Xóa tài khoản khỏi hệ thống"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {isLoadingUsers && filteredUsers.length === 0 && (
                      <div className="col-span-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <div key={i} className="p-4 rounded-xl bg-[#11161A] border border-white/[0.06] animate-pulse space-y-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-white/[0.05]" />
                              <div className="space-y-1.5 flex-1">
                                <div className="h-3.5 bg-white/[0.06] rounded w-24" />
                                <div className="h-2.5 bg-white/[0.04] rounded w-36" />
                              </div>
                            </div>
                            <div className="h-7 bg-white/[0.03] rounded" />
                            <div className="flex justify-between pt-1">
                              <div className="h-4 bg-white/[0.04] rounded w-14" />
                              <div className="h-4 bg-white/[0.04] rounded w-16" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!isLoadingUsers && filteredUsers.length === 0 && (
                      <div className="col-span-full py-12 text-center text-zinc-500 border border-white/[0.06] rounded-xl bg-[#11161A]/50">
                        <div className="space-y-2 max-w-sm mx-auto px-4">
                          <Search className="w-5 h-5 mx-auto text-zinc-500" />
                          <p className="text-xs text-zinc-300 font-medium">
                            {userSearchTerm.trim()
                              ? `Không tìm thấy thành viên nào khớp với "${userSearchTerm.trim()}"`
                              : "Không tìm thấy tài khoản thành viên nào phù hợp bộ lọc."}
                          </p>
                          {userSearchTerm.trim() && (
                            <button
                              type="button"
                              onClick={() => {
                                setUserSearchTerm("");
                                setUserFilter("all");
                              }}
                              className="text-xs text-emerald-400 hover:underline cursor-pointer"
                            >
                              Xóa tìm kiếm
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ======================================================== */}
                {/* 2. TABLE VIEW                                            */}
                {/* ======================================================== */}
                {userViewMode === "table" && (
                  <div className="w-full border border-white/[0.08] rounded-xl overflow-hidden bg-[#11161A]">
                    <div className="overflow-x-auto w-full scrollbar-thin">
                      <table className="w-full min-w-[1000px] text-left text-xs text-zinc-300 divide-y divide-white/[0.06]">
                        <thead className="bg-white/[0.02] text-zinc-400 font-medium uppercase tracking-wider text-[11px] border-b border-white/[0.08]">
                          <tr>
                            <th className="px-4 py-3 min-w-[220px]">Thành Viên</th>
                            <th className="px-4 py-3 min-w-[150px]">Vai Trò &amp; Xác Thực</th>
                            <th className="px-4 py-3 min-w-[150px]">Hoạt Động</th>
                            <th className="px-4 py-3 min-w-[240px]">Đang Xem Phim</th>
                            <th className="px-4 py-3 min-w-[220px] text-right">Thao Tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.04]">
                          {paginatedUsers.map((u) => {
                            const isSuper = u.role === "superadmin";
                            const isPermBanned = Boolean(u.isLocked);
                            const isTempBanned = Boolean(u.bannedUntil && u.bannedUntil > Date.now());
                            const isBanned = isPermBanned || isTempBanned;
                            const initial = (u.name || u.email || "U").charAt(0).toUpperCase();

                            const lastActiveMs = u.lastActiveAt ? new Date(u.lastActiveAt).getTime() : 0;
                            const isOnlineNow = lastActiveMs > 0 && Date.now() - lastActiveMs < 15 * 60 * 1000;
                            const isActiveToday = lastActiveMs > 0 && Date.now() - lastActiveMs < 24 * 3600 * 1000;

                            const cw = u.currentWatching;
                            const cwPercent =
                              cw && cw.duration > 0
                                ? Math.min(100, Math.round((cw.currentTime / cw.duration) * 100))
                                : 0;

                            return (
                              <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                                {/* 1. Member Info */}
                                <td className="px-4 py-3.5 align-middle">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 relative ${
                                        isSuper
                                          ? "bg-gradient-to-tr from-amber-400 to-brand-green text-black ring-2 ring-amber-400/50 shadow-[0_0_12px_rgba(251,191,36,0.3)]"
                                          : isBanned
                                          ? "bg-red-500/20 text-red-400 ring-2 ring-red-500/30"
                                          : isOnlineNow
                                          ? "bg-brand-green/20 text-brand-green ring-2 ring-brand-green/30"
                                          : "bg-white/10 text-white"
                                      }`}
                                    >
                                      {initial}
                                      {isOnlineNow && !isBanned && (
                                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-brand-green rounded-full ring-2 ring-black animate-pulse" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-bold text-white flex items-center gap-1.5 truncate">
                                        {u.name}
                                        {isSuper && (
                                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                            <Crown className="w-3 h-3" /> Super Admin
                                          </span>
                                        )}
                                      </p>
                                      <p className="text-[11px] text-white/50 font-mono truncate">{u.email}</p>
                                      <p className="text-[10px] text-white/30 mt-0.5">
                                        Tham gia: {u.createdAt ? new Date(u.createdAt).toLocaleDateString("vi-VN") : "—"}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                {/* 2. Role & OTP */}
                                <td className="px-4 py-3.5 align-middle">
                                  <div className="space-y-1.5">
                                    {isSuper ? (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                                        Super Admin
                                      </span>
                                    ) : (
                                      <select
                                        value={u.role || "user"}
                                        onChange={(e) => handleRoleChange(u.id, e.target.value as any)}
                                        className="bg-black/60 border border-white/20 rounded-lg px-2 py-1 text-[10px] font-bold text-brand-green focus:outline-none focus:border-brand-green cursor-pointer"
                                      >
                                        <option value="user" className="bg-[#181818] text-white">Member</option>
                                        <option value="vip" className="bg-[#181818] text-amber-300">VIP</option>
                                        <option value="admin" className="bg-[#181818] text-emerald-400">Admin</option>
                                      </select>
                                    )}

                                    <div>
                                      <button
                                        type="button"
                                        onClick={() => handleVerifyOtpToggle(u.id, !u.isVerified)}
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                                          u.isVerified
                                            ? "bg-teal-500/10 text-teal-300 border-teal-500/30 hover:bg-teal-500/20"
                                            : "bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20"
                                        }`}
                                        title="Click để đổi trạng thái OTP"
                                      >
                                        {u.isVerified ? (
                                          <>
                                            <CheckCheck className="w-3 h-3 text-teal-400" />
                                            <span>Đã xác thực OTP</span>
                                          </>
                                        ) : (
                                          <>
                                            <AlertTriangle className="w-3 h-3 text-amber-400" />
                                            <span>Chưa xác thực</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                </td>

                                {/* 3. Last Access & Activity */}
                                <td className="px-4 py-3.5 align-middle">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                      <span
                                        className={`w-2 h-2 rounded-full shrink-0 ${
                                          isOnlineNow
                                            ? "bg-brand-green shadow-[0_0_8px_rgba(34,197,94,0.8)]"
                                            : isActiveToday
                                            ? "bg-amber-400"
                                            : "bg-white/30"
                                        }`}
                                      />
                                      <span
                                        className={`text-xs font-semibold ${
                                          isOnlineNow
                                            ? "text-brand-green"
                                            : isActiveToday
                                            ? "text-amber-300"
                                            : "text-white/60"
                                        }`}
                                      >
                                        {isOnlineNow ? "Đang trực tuyến" : formatRelativeTime(u.lastActiveAt)}
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-white/40 font-mono whitespace-nowrap">
                                      {u.lastActiveAt
                                        ? new Date(u.lastActiveAt).toLocaleString("vi-VN", {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            day: "2-digit",
                                            month: "2-digit",
                                          })
                                        : "—"}
                                    </p>
                                    <div className="flex items-center gap-2 text-[10px] text-white/50">
                                      <span className="flex items-center gap-0.5">
                                        <Heart className="w-3 h-3 text-red-400" /> {u.favoritesCount || 0}
                                      </span>
                                      <span className="flex items-center gap-0.5">
                                        <Clock className="w-3 h-3 text-brand-green" /> {u.historyCount || 0}
                                      </span>
                                    </div>
                                  </div>
                                </td>

                                {/* 4. Watching Now */}
                                <td className="px-4 py-3.5 align-middle">
                                  {cw ? (
                                    <div className="space-y-1.5 max-w-xs">
                                      <div className="flex items-center justify-between gap-2">
                                        <p className="font-bold text-white text-xs truncate" title={cw.name}>
                                          {cw.name}
                                        </p>
                                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-brand-green/20 text-brand-green font-bold shrink-0">
                                          {cw.episodeName || `Tập ${(cw.episodeIndex ?? 0) + 1}`}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-brand-green rounded-full"
                                            style={{ width: `${cwPercent}%` }}
                                          />
                                        </div>
                                        <span className="text-[10px] font-mono text-white/50 shrink-0">{cwPercent}%</span>
                                      </div>

                                      <div className="flex items-center justify-between text-[10px] text-white/40 font-mono">
                                        <span>
                                          {formatDurationSeconds(cw.currentTime)} / {formatDurationSeconds(cw.duration)}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          <Link
                                            href={`/phim/${cw.slug}`}
                                            target="_blank"
                                            className="text-brand-green hover:underline flex items-center gap-0.5"
                                          >
                                            <span>Xem</span>
                                            <ExternalLink className="w-2.5 h-2.5" />
                                          </Link>
                                          <button
                                            type="button"
                                            onClick={() => handleClearHistory(u.id, u.name || u.email)}
                                            className="text-red-400 hover:text-red-300 font-bold"
                                            title="Dừng phiên xem"
                                          >
                                            Dừng
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-white/40 text-[11px] italic">Không trong phiên xem nào</span>
                                  )}
                                </td>

                                {/* 5. Moderation Actions - Never Clipped */}
                                <td className="px-4 py-3.5 align-middle text-right whitespace-nowrap">
                                  {isSuper ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400/80 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
                                      <Shield className="w-3 h-3" /> Được bảo vệ tối cao
                                    </span>
                                  ) : (
                                    <div className="inline-flex items-center gap-1.5 justify-end">
                                      {/* Soi Dữ Liệu */}
                                      <button
                                        type="button"
                                        onClick={() => setInspectedUser(u)}
                                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-all cursor-pointer active:scale-95"
                                        title="Soi dữ liệu xem phim & yêu thích"
                                      >
                                        <Eye className="w-3.5 h-3.5 text-brand-green" />
                                      </button>

                                      {/* Đổi Mật Khẩu */}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setUserToResetPassword(u);
                                          setAdminNewPassword("");
                                        }}
                                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-all cursor-pointer active:scale-95"
                                        title="Đặt lại mật khẩu cho thành viên"
                                      >
                                        <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                                      </button>

                                      {isBanned ? (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => handleUnbanUser(u.id, u.name || u.email)}
                                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                                            title="Mở khóa tài khoản ngay lập tức"
                                          >
                                            <Unlock className="w-3.5 h-3.5" />
                                            <span>Mở Khóa</span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => openDeleteModal(u)}
                                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-all cursor-pointer active:scale-95"
                                            title="Xóa vĩnh viễn tài khoản"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </>
                                      ) : (
                                        <>
                                          {/* Tạm Khóa */}
                                          <button
                                            type="button"
                                            onClick={() => openBanModal(u, "temp")}
                                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[11px] font-semibold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                            title="Tạm thời khóa quyền xem phim (chọn thời hạn)"
                                          >
                                            <Clock className="w-3.5 h-3.5 text-amber-400" />
                                            <span>Tạm Khóa</span>
                                          </button>

                                          {/* Khóa Vĩnh Viễn */}
                                          <button
                                            type="button"
                                            onClick={() => openBanModal(u, "perm")}
                                            className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-[11px] font-semibold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                            title="Khóa vĩnh viễn tài khoản này"
                                          >
                                            <Lock className="w-3.5 h-3.5 text-red-400" />
                                            <span>Khóa</span>
                                          </button>

                                          {/* Xóa Tài Khoản */}
                                          <button
                                            type="button"
                                            onClick={() => openDeleteModal(u)}
                                            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/50 hover:text-red-400 border border-white/10 hover:border-red-500/30 transition-all cursor-pointer active:scale-95"
                                            title="Xóa tài khoản khỏi hệ thống"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}

                          {isLoadingUsers && filteredUsers.length === 0 && (
                            [1, 2, 3, 4, 5].map((i) => (
                              <tr key={i} className="animate-pulse">
                                <td className="px-4 py-3"><div className="h-4 bg-white/[0.05] rounded w-32" /></td>
                                <td className="px-4 py-3"><div className="h-4 bg-white/[0.05] rounded w-20" /></td>
                                <td className="px-4 py-3"><div className="h-4 bg-white/[0.05] rounded w-24" /></td>
                                <td className="px-4 py-3"><div className="h-4 bg-white/[0.05] rounded w-40" /></td>
                                <td className="px-4 py-3 text-right"><div className="h-4 bg-white/[0.05] rounded w-28 ml-auto" /></td>
                              </tr>
                            ))
                          )}
                          {!isLoadingUsers && filteredUsers.length === 0 && (
                            <tr>
                              <td colSpan={5} className="py-12 text-center text-zinc-500">
                                <div className="space-y-2 max-w-sm mx-auto px-4">
                                  <Search className="w-5 h-5 mx-auto text-zinc-500" />
                                  <p className="text-xs text-zinc-300 font-medium">
                                    {userSearchTerm.trim()
                                      ? `Không tìm thấy thành viên nào khớp với "${userSearchTerm.trim()}"`
                                      : "Không tìm thấy tài khoản thành viên nào phù hợp bộ lọc."}
                                  </p>
                                  {userSearchTerm.trim() && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setUserSearchTerm("");
                                        setUserFilter("all");
                                      }}
                                      className="text-xs text-emerald-400 hover:underline cursor-pointer"
                                    >
                                      Xóa tìm kiếm
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {totalUserPages > 1 && (
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="text-xs text-zinc-400 font-medium">
                      Trang <strong className="text-white font-mono">{currentUserPage}</strong> / <span className="font-mono">{totalUserPages}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={currentUserPage === 1}
                        onClick={() => setUserPage((page) => Math.max(1, page - 1))}
                        className="px-3 py-1 rounded-lg border border-white/[0.08] bg-white/[0.04] text-xs font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        ← Trước
                      </button>
                      <button
                        type="button"
                        disabled={currentUserPage === totalUserPages}
                        onClick={() => setUserPage((page) => Math.min(totalUserPages, page + 1))}
                        className="px-3 py-1 rounded-lg border border-white/[0.08] bg-white/[0.04] text-xs font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        Sau →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
}
