"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Ban,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  Film,
  Heart,
  KeyRound,
  Lock,
  Mail,
  Play,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Unlock,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { toast } from "@/lib/lazy-toast";
import {
  formatBanRemaining,
  formatDurationSeconds,
  formatRelativeTime,
} from "@/components/admin/admin-utils";

interface AdminUserModalsProps {
  isBanModalOpen: boolean;
  setIsBanModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedUserForBan: any | null;
  banType: "temp" | "perm";
  setBanType: React.Dispatch<React.SetStateAction<"temp" | "perm">>;
  banDurationHours: number;
  setBanDurationHours: React.Dispatch<React.SetStateAction<number>>;
  customHours: string;
  setCustomHours: React.Dispatch<React.SetStateAction<string>>;
  banReason: string;
  setBanReason: React.Dispatch<React.SetStateAction<string>>;
  isSubmittingBan: boolean;
  handleExecuteBan: () => void;
  isDeleteModalOpen: boolean;
  setIsDeleteModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  userToDelete: any | null;
  setUserToDelete: React.Dispatch<React.SetStateAction<any | null>>;
  isSubmittingDelete: boolean;
  handleExecuteDelete: () => void;
  userToResetPassword: any | null;
  setUserToResetPassword: React.Dispatch<React.SetStateAction<any | null>>;
  adminNewPassword: string;
  setAdminNewPassword: React.Dispatch<React.SetStateAction<string>>;
  isSubmittingResetPass: boolean;
  handleAdminResetPassword: () => void;
  inspectedUser: any | null;
  setInspectedUser: React.Dispatch<React.SetStateAction<any | null>>;
  openBanModal: (u: any, type: "temp" | "perm") => void;
  openDeleteModal: (u: any) => void;
  handleUnbanUser: (userId: string, userName: string) => void;
  handleRoleChange: (userId: string, newRole: "user" | "admin" | "vip") => void;
  handleVerifyOtpToggle: (userId: string, isVerified: boolean) => void;
  handleClearHistory: (userId: string, userName: string) => void;
}

export default function AdminUserModals({
  isBanModalOpen,
  setIsBanModalOpen,
  selectedUserForBan,
  banType,
  setBanType,
  banDurationHours,
  setBanDurationHours,
  customHours,
  setCustomHours,
  banReason,
  setBanReason,
  isSubmittingBan,
  handleExecuteBan,
  isDeleteModalOpen,
  setIsDeleteModalOpen,
  userToDelete,
  setUserToDelete,
  isSubmittingDelete,
  handleExecuteDelete,
  userToResetPassword,
  setUserToResetPassword,
  adminNewPassword,
  setAdminNewPassword,
  isSubmittingResetPass,
  handleAdminResetPassword,
  inspectedUser,
  setInspectedUser,
  openBanModal,
  openDeleteModal,
  handleUnbanUser,
  handleRoleChange,
  handleVerifyOtpToggle,
  handleClearHistory,
}: AdminUserModalsProps) {
  const renderNow = Date.now();
  return (
    <>
      {isBanModalOpen && selectedUserForBan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-hidden select-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsBanModalOpen(false);
          }}
        >
          <div
            className="relative bg-[#131514] border border-white/15 sm:border-white/20 rounded-2xl sm:rounded-3xl max-w-lg w-full max-h-[92dvh] sm:max-h-[88vh] flex flex-col shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_50px_rgba(0,0,0,0.8)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 bg-[#161917] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
                    banType === "temp"
                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                  }`}
                >
                  {banType === "temp" ? <Clock className="w-4 h-4 sm:w-5 sm:h-5" /> : <Lock className="w-4 h-4 sm:w-5 sm:h-5" />}
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-white text-sm sm:text-base truncate">
                    {banType === "temp" ? "Tạm Khóa Quyền Xem Phim" : "Khóa Vĩnh Viễn Tài Khoản"}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-white/50 truncate">
                    Áp dụng biện pháp xử lý vi phạm với thành viên
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBanModalOpen(false)}
                className="p-1.5 sm:p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0 ml-2 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 scrollbar-thin scrollbar-thumb-white/20 overscroll-contain">
              {/* Mode Switcher Tabs */}
              <div className="grid grid-cols-2 p-1 bg-black/60 rounded-xl sm:rounded-2xl border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setBanType("temp");
                    if (banReason.includes("vĩnh viễn")) {
                      setBanReason("Tạm khóa quyền xem phim do có dấu hiệu vi phạm quy chế website");
                    }
                  }}
                  className={`py-2 px-2 sm:px-3 rounded-lg sm:rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    banType === "temp"
                      ? "bg-amber-400 text-black shadow-lg shadow-amber-400/20"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Tạm Khóa (Có Hạn)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBanType("perm");
                    if (banReason.includes("Tạm khóa")) {
                      setBanReason("Khóa tài khoản vĩnh viễn do vi phạm nghiêm trọng điều khoản sử dụng");
                    }
                  }}
                  className={`py-2 px-2 sm:px-3 rounded-lg sm:rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    banType === "perm"
                      ? "bg-red-500 text-white shadow-lg shadow-red-500/20"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Khóa Vĩnh Viễn</span>
                </button>
              </div>

              {/* Target Member Info */}
              <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold text-sm text-white shrink-0">
                  {(selectedUserForBan.name || selectedUserForBan.email || "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-white text-xs sm:text-sm truncate">{selectedUserForBan.name}</p>
                  <p className="text-[10px] sm:text-[11px] text-white/50 font-mono truncate">{selectedUserForBan.email}</p>
                </div>
              </div>

              {/* If Temporary: Duration Selection */}
              {banType === "temp" && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/80 block">
                    Thời lượng tạm khóa không cho xem:
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {[
                      { label: "1 Giờ", hours: 1 },
                      { label: "6 Giờ", hours: 6 },
                      { label: "12 Giờ", hours: 12 },
                      { label: "24 Giờ", hours: 24 },
                      { label: "3 Ngày", hours: 72 },
                      { label: "7 Ngày", hours: 168 },
                      { label: "30 Ngày", hours: 720 },
                    ].map((preset) => (
                      <button
                        key={preset.hours}
                        type="button"
                        onClick={() => {
                          setBanDurationHours(preset.hours);
                          setCustomHours("");
                        }}
                        className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          banDurationHours === preset.hours && !customHours
                            ? "bg-amber-400/20 border-amber-400 text-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.2)]"
                            : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <div className="pt-1">
                    <input
                      type="number"
                      min="1"
                      placeholder="Hoặc nhập số giờ tùy chỉnh (VD: 48)..."
                      value={customHours}
                      onChange={(e) => setCustomHours(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Reason Selection & Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/80 block">
                  Lý do khóa tài khoản <span className="text-red-400">*</span>:
                </label>

                {/* Quick Reason Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Spam bình luận / Quảng cáo",
                    "Chia sẻ tài khoản bất thường",
                    "Vi phạm quy tắc ứng xử",
                    "Gian lận / Lạm dụng hệ thống",
                    "Tạm ngưng theo yêu cầu",
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setBanReason(chip)}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 hover:border-white/20 transition-colors cursor-pointer"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2.5}
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Nhập lý do cụ thể hiển thị cho thành viên biết khi mở phim..."
                  required
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-3 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-brand-green leading-relaxed resize-none"
                />
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3 sm:py-3.5 border-t border-white/10 bg-[#161917] shrink-0">
              <button
                type="button"
                onClick={() => setIsBanModalOpen(false)}
                disabled={isSubmittingBan}
                className="px-4 py-2 sm:py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 font-bold text-xs transition-colors cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={handleExecuteBan}
                disabled={isSubmittingBan || !banReason.trim()}
                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 sm:gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-50 cursor-pointer ${
                  banType === "temp"
                    ? "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-500/20"
                    : "bg-red-500 hover:bg-red-600 text-white shadow-red-500/20"
                }`}
              >
                {isSubmittingBan ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang xử lý...</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Xác Nhận {banType === "temp" ? "Tạm Khóa" : "Khóa Vĩnh Viễn"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: XÁC NHẬN XÓA TÀI KHOẢN */}
      {/* ======================================================== */}
      {isDeleteModalOpen && userToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-hidden select-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsDeleteModalOpen(false);
              setUserToDelete(null);
            }
          }}
        >
          <div
            className="relative bg-[#180909] border border-red-500/30 rounded-2xl sm:rounded-3xl max-w-md w-full max-h-[92dvh] sm:max-h-[88vh] flex flex-col shadow-[0_25px_60px_rgba(239,68,68,0.25)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 bg-[#1f0b0b] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0 shadow-md">
                  <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-sm sm:text-base">Xóa Vĩnh Viễn Tài Khoản</h3>
                  <p className="text-[10px] sm:text-[11px] text-red-300/60">Hành động này không thể hoàn tác</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setUserToDelete(null);
                }}
                className="p-1.5 sm:p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5 text-xs text-white/80 scrollbar-thin">
              <div className="p-3.5 rounded-xl sm:rounded-2xl bg-black/40 border border-red-500/20 space-y-2">
                <p>
                  Bạn có chắc chắn muốn xóa thành viên <strong className="text-white">{userToDelete.name}</strong> (
                  <span className="font-mono text-red-300">{userToDelete.email}</span>)?
                </p>
                <p className="text-[11px] text-white/50 leading-relaxed">
                  Toàn bộ dữ liệu tài khoản bao gồm lịch sử xem phim ({userToDelete.historyCount || 0} phim) và danh sách yêu thích ({userToDelete.favoritesCount || 0} phim) sẽ bị xóa sạch khỏi hệ thống.
                </p>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3 sm:py-3.5 border-t border-white/10 bg-[#1f0b0b] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setUserToDelete(null);
                }}
                disabled={isSubmittingDelete}
                className="px-4 py-2 sm:py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 font-bold text-xs transition-colors cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={handleExecuteDelete}
                disabled={isSubmittingDelete}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingDelete ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang xóa...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xác Nhận Xóa</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: ĐẶT LẠI MẬT KHẨU THÀNH VIÊN */}
      {/* ======================================================== */}
      {userToResetPassword && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-hidden select-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setUserToResetPassword(null);
              setAdminNewPassword("");
            }
          }}
        >
          <div
            className="relative bg-[#141414] border border-amber-500/30 rounded-2xl sm:rounded-3xl max-w-md w-full max-h-[92dvh] sm:max-h-[88vh] flex flex-col shadow-[0_25px_60px_rgba(251,191,36,0.15)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 bg-[#181818] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-md">
                  <KeyRound className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-sm sm:text-base">Đặt Lại Mật Khẩu Thành Viên</h3>
                  <p className="text-[10px] sm:text-[11px] text-white/50">Cấp mật khẩu mới trực tiếp từ quản trị viên</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserToResetPassword(null);
                  setAdminNewPassword("");
                }}
                className="p-1.5 sm:p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 scrollbar-thin">
              {/* Target Member Info */}
              <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold text-sm text-white shrink-0">
                  {(userToResetPassword.name || userToResetPassword.email || "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-white text-xs sm:text-sm truncate">{userToResetPassword.name}</p>
                  <p className="text-[10px] sm:text-[11px] text-white/50 font-mono truncate">{userToResetPassword.email}</p>
                </div>
              </div>

              {/* Input Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white/80">Mật khẩu mới:</label>
                  <button
                    type="button"
                    onClick={() => {
                      const rand = "Phim@" + Math.floor(100000 + Math.random() * 900000);
                      setAdminNewPassword(rand);
                      toast.info(`Đã tạo mật khẩu mẫu: ${rand}`);
                    }}
                    className="text-[10px] text-brand-green hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Tạo ngẫu nhiên</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={adminNewPassword}
                  onChange={(e) => setAdminNewPassword(e.target.value)}
                  placeholder="Nhập ít nhất 6 ký tự..."
                  className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400 font-mono tracking-wider"
                />
                <p className="text-[10px] text-white/40">
                  Mật khẩu này sẽ được mã hóa an toàn và áp dụng ngay lập tức cho tài khoản.
                </p>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3 sm:py-3.5 border-t border-white/10 bg-[#181818] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUserToResetPassword(null);
                  setAdminNewPassword("");
                }}
                disabled={isSubmittingResetPass}
                className="px-4 py-2 sm:py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 font-bold text-xs transition-colors cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={handleAdminResetPassword}
                disabled={isSubmittingResetPass || !adminNewPassword.trim() || adminNewPassword.length < 6}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-400/20 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingResetPass ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang cập nhật...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Xác Nhận Đổi Mật Khẩu</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: CHI TIẾT DỮ LIỆU & TOÀN QUYỀN THÀNH VIÊN */}
      {/* ======================================================== */}
      {inspectedUser && (() => {
        const isSuper = inspectedUser.role === "superadmin";
        const isPermBanned = Boolean(inspectedUser.isLocked);
        const isTempBanned = Boolean(inspectedUser.bannedUntil && inspectedUser.bannedUntil > renderNow);
        const isBanned = isPermBanned || isTempBanned;
        const initial = (inspectedUser.name || inspectedUser.email || "U").charAt(0).toUpperCase();

        const historyItems = inspectedUser.history || [];
        const favoriteItems = inspectedUser.favorites || [];

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-hidden select-none"
            onClick={(e) => {
              if (e.target === e.currentTarget) setInspectedUser(null);
            }}
          >
            <div
              className="relative bg-[#121413] border border-white/15 sm:border-white/20 rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[92dvh] sm:max-h-[88vh] flex flex-col shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Sticky Header */}
              <div className="flex items-start justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 bg-[#161917] shrink-0">
                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 ${
                      isSuper
                        ? "bg-gradient-to-tr from-amber-400 to-brand-green text-black ring-2 ring-amber-400/60 shadow-[0_0_20px_rgba(251,191,36,0.3)]"
                        : isBanned
                        ? "bg-red-500/20 text-red-400 ring-2 ring-red-500/40"
                        : "bg-brand-green/20 text-brand-green ring-2 ring-brand-green/30"
                    }`}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-black text-white text-base truncate">{inspectedUser.name}</h3>
                      {isSuper && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40">
                          Super Admin
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-white/60 font-mono truncate">{inspectedUser.email}</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(inspectedUser.email);
                          toast.success(`Đã sao chép: ${inspectedUser.email}`);
                        }}
                        className="text-white/30 hover:text-white p-0.5 rounded transition-colors"
                        title="Sao chép email"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-[10px] text-white/40 mt-1">
                      ID: <span className="font-mono">{inspectedUser.id}</span> • Tham gia:{" "}
                      {inspectedUser.createdAt ? new Date(inspectedUser.createdAt).toLocaleDateString("vi-VN") : "—"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectedUser(null)}
                  className="p-2 rounded-2xl text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content Body */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4 sm:space-y-5 scrollbar-thin scrollbar-thumb-white/20 overscroll-contain">
                {/* 1. Full Authority Quick Controls */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                  <p className="text-xs font-bold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-brand-green" />
                    Thiết Lập Quyền Hạn & Trạng Thái
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Role Selector */}
                    <div className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-white/50 font-bold">Vai Trò Hệ Thống</p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          {isSuper ? "Super Admin Tối Cao" : inspectedUser.role === "admin" ? "Quản Trị Viên" : inspectedUser.role === "vip" ? "Thành Viên VIP" : "Thành Viên Tiêu Chuẩn"}
                        </p>
                      </div>

                      {isSuper ? (
                        <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-1 rounded">Bất tử</span>
                      ) : (
                        <select
                          value={inspectedUser.role || "user"}
                          onChange={(e) => handleRoleChange(inspectedUser.id, e.target.value as any)}
                          className="bg-black/80 border border-white/20 hover:border-brand-green rounded-lg px-2.5 py-1 text-xs font-bold text-brand-green cursor-pointer focus:outline-none"
                        >
                          <option value="user" className="bg-[#181818] text-white">Member</option>
                          <option value="vip" className="bg-[#181818] text-amber-300">VIP</option>
                          <option value="admin" className="bg-[#181818] text-emerald-400">Admin</option>
                        </select>
                      )}
                    </div>

                    {/* OTP Toggle */}
                    <div className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-white/50 font-bold">Xác Thực OTP Email</p>
                        <p className="text-xs font-bold mt-0.5 text-white">
                          {inspectedUser.isVerified ? "Đã Xác Minh" : "Chưa Xác Minh"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleVerifyOtpToggle(inspectedUser.id, !inspectedUser.isVerified)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                          inspectedUser.isVerified
                            ? "bg-teal-500/20 text-teal-300 border-teal-500/40 hover:bg-teal-500/30"
                            : "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                        }`}
                      >
                        {inspectedUser.isVerified ? "Hủy OTP" : "Kích Hoạt OTP"}
                      </button>
                    </div>
                  </div>

                  {/* Banned Alert if any */}
                  {isBanned && (
                    <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-200">
                      <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-red-300">
                          {isPermBanned ? "Tài khoản đang bị KHÓA VĨNH VIỄN" : `Tạm khóa: Còn lại ${formatBanRemaining(inspectedUser.bannedUntil)}`}
                        </p>
                        <p className="text-[11px] text-red-200/70 mt-0.5">
                          Lý do: {inspectedUser.banReason || "Không có lý do cụ thể"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Currently Watching Live */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5 text-brand-green" />
                      Phiên Xem Hiện Tại (Real-time Stream)
                    </p>
                    {inspectedUser.currentWatching && (
                      <button
                        type="button"
                        onClick={() => handleClearHistory(inspectedUser.id, inspectedUser.name || inspectedUser.email)}
                        className="text-[10px] text-red-400 hover:text-red-300 font-bold cursor-pointer"
                      >
                        Dừng & Xóa Lịch Sử
                      </button>
                    )}
                  </div>

                  {inspectedUser.currentWatching ? (
                    <div className="p-3 rounded-xl bg-black/60 border border-brand-green/30 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-white text-xs truncate">
                          {inspectedUser.currentWatching.name}
                        </p>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-green/20 text-brand-green font-bold">
                          {inspectedUser.currentWatching.episodeName || "Tập phim"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-white/50 font-mono">
                        <span>
                          {formatDurationSeconds(inspectedUser.currentWatching.currentTime)} /{" "}
                          {formatDurationSeconds(inspectedUser.currentWatching.duration)}
                        </span>
                        <Link
                          href={`/phim/${inspectedUser.currentWatching.slug}`}
                          target="_blank"
                          className="text-brand-green hover:underline flex items-center gap-1 text-[11px]"
                        >
                          <span>Mở trang phim</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-white/40 italic py-1">Không có phiên xem nào đang phát trực tiếp.</p>
                  )}
                </div>

                {/* 3. Watch History (up to 50 films) */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brand-green" />
                      Lịch Sử Xem Phim ({historyItems.length})
                    </p>
                    {historyItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleClearHistory(inspectedUser.id, inspectedUser.name || inspectedUser.email)}
                        className="text-[10px] text-red-400 hover:text-red-300 font-bold cursor-pointer"
                      >
                        Xóa Toàn Bộ Lịch Sử
                      </button>
                    )}
                  </div>

                  {historyItems.length > 0 ? (
                    <div className="max-h-52 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                      {historyItems.map((h: any, idx: number) => {
                        const hTime = h.watchedAt || h.timestamp || 0;
                        const hPercent =
                          h.duration > 0 ? Math.min(100, Math.round(((h.currentTime || 0) / h.duration) * 100)) : 0;

                        return (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-white truncate">{h.name || h.slug}</p>
                              <p className="text-[10px] text-white/40 mt-0.5">
                                {h.episodeName || (typeof h.episodeIndex === "number" ? `Tập ${h.episodeIndex + 1}` : "Tập 1")} • {hPercent}% • {formatRelativeTime(hTime)}
                              </p>
                            </div>
                            <Link
                              href={`/phim/${h.slug}`}
                              target="_blank"
                              className="text-[11px] text-brand-green hover:underline flex items-center gap-1 shrink-0"
                            >
                              <span>Xem</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-white/40 italic py-1">Người dùng này chưa có lịch sử xem phim nào.</p>
                  )}
                </div>

                {/* 4. Favorites List */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                  <p className="text-xs font-bold text-white/70 uppercase tracking-wider flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-red-400" />
                    Danh Sách Yêu Thích ({favoriteItems.length})
                  </p>

                  {favoriteItems.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1 scrollbar-thin">
                      {favoriteItems.map((fav: any, idx: number) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-bold text-white truncate">{fav.name || fav.slug}</span>
                          <Link
                            href={`/phim/${fav.slug}`}
                            target="_blank"
                            className="text-[10px] text-brand-green hover:underline flex items-center gap-0.5 shrink-0"
                          >
                            <span>Xem</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-white/40 italic py-1">Người dùng này chưa thêm phim yêu thích nào.</p>
                  )}
                </div>
              </div>

              {/* Modal Footer Controls */}
              <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 sm:py-3.5 border-t border-white/10 bg-[#161917] shrink-0 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUserToResetPassword(inspectedUser);
                      setAdminNewPassword("");
                    }}
                    className="px-3 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>Đổi Mật Khẩu</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {!isSuper && (
                    <>
                      {isBanned ? (
                        <button
                          type="button"
                          onClick={() => {
                            handleUnbanUser(inspectedUser.id, inspectedUser.name || inspectedUser.email);
                            setInspectedUser(null);
                          }}
                          className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Mở Khóa</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              openBanModal(inspectedUser, "temp");
                              setInspectedUser(null);
                            }}
                            className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Tạm Khóa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              openBanModal(inspectedUser, "perm");
                              setInspectedUser(null);
                            }}
                            className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Khóa</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          openDeleteModal(inspectedUser);
                          setInspectedUser(null);
                        }}
                        className="px-3 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 border border-white/10 hover:border-red-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => setInspectedUser(null)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
