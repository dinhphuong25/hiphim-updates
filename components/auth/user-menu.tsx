"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  User,
  LogIn,
  Heart,
  History,
  LogOut,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  ChevronDown,
  Crown,
  Shield,
  Users,
  Film,
  Settings,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useUserAuth } from "@/context/user-auth-context";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/lazy-toast";
import { AnimatedUserIcon } from "@/components/ui/animated-header-icons";

export default function UserMenu() {
  const { user, loading, openAuthModal, logout, syncWithServer } = useUserAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await syncWithServer();
    setIsSyncing(false);
    toast.success("Đã đồng bộ phim yêu thích & lịch sử xem!");
  };

  if (loading && !user) {
    return (
      <div className="w-9 sm:w-28 h-9 sm:h-10 rounded-full bg-white/5 flex items-center justify-center gap-1.5 px-3 text-white/30 text-xs shrink-0 animate-pulse">
        <User className="w-4 h-4 opacity-40 shrink-0" />
        <span className="hidden sm:inline text-[11px] font-medium">Đang tải...</span>
      </div>
    );
  }

  // Not logged in -> Show Login button
  if (!user) {
    return (
      <button
        type="button"
        onClick={() => openAuthModal("login")}
        className="pointer-events-auto flex items-center justify-center gap-2 px-3.5 sm:px-4 h-9 sm:h-9.5 rounded-xl bg-brand-green/15 hover:bg-brand-green/25 border border-brand-green/40 hover:border-brand-green/70 text-brand-green hover:text-white shadow-[0_0_15px_rgba(32,214,107,0.15)] text-[12.5px] font-bold group transition-all duration-200 active:scale-95 shrink-0 cursor-pointer"
        aria-label="Đăng nhập tài khoản"
      >
        <User className="w-4 h-4 text-brand-green group-hover:scale-110 transition-transform shrink-0" strokeWidth={2} />
        <span className="font-bold tracking-tight">Đăng Nhập</span>
      </button>
    );
  }

  // Logged in -> Show User Avatar & Dropdown Menu
  const initial = (user.name || user.email || "U").charAt(0).toUpperCase();
  const isSuperAdmin = user.role === "superadmin" || user.role === "admin";
  const isVip = user.role === "vip" || user.role === "admin" || user.role === "superadmin";

  return (
    <div className="relative shrink-0 pointer-events-auto" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 sm:gap-2.5 h-9 sm:h-9.5 pl-1.5 pr-2.5 sm:pr-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-brand-green/50 text-white transition-all duration-200 group active:scale-95 cursor-pointer",
          !isSuperAdmin && isVip && "border-amber-400/35 hover:border-amber-400/70",
          isOpen && "border-brand-green"
        )}
        aria-label="Menu tài khoản"
      >
        {/* Circular Avatar */}
        <div className="w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-lg font-black text-xs sm:text-[13px] flex items-center justify-center shrink-0 relative bg-gradient-to-tr from-brand-green to-emerald-300 text-black">
          {initial}
          {!isSuperAdmin && isVip && (
            <span className="sm:hidden absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 text-black flex items-center justify-center ring-1 ring-[#111714]">
              <Crown className="w-2 h-2 fill-current" />
            </span>
          )}
        </div>

        {/* User Display Name */}
        <span className="hidden sm:inline-block max-w-[120px] md:max-w-[150px] lg:max-w-[180px] xl:max-w-[210px] truncate text-[13px] font-bold text-white/95 group-hover:text-white transition-colors">
          {user.name || user.email.split("@")[0]}
        </span>

        {/* Admin / VIP Badge */}
        {isSuperAdmin ? (
          <span className="inline-flex items-center text-[10.5px] font-bold uppercase px-2 py-0.5 rounded-md bg-brand-green/15 text-brand-green border border-brand-green/35 tracking-wide">
            Admin
          </span>
        ) : isVip ? (
          <span className="hidden md:inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase px-2.5 py-0.5 rounded-md bg-gradient-to-r from-amber-400/25 to-yellow-500/15 text-amber-300 border border-amber-400/40 tracking-wide">
            <Crown className="w-3 h-3 text-amber-300" />
            VIP
          </span>
        ) : null}

        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 text-white/50 group-hover:text-brand-green transition-transform duration-200 ml-0.5",
            isOpen && "rotate-180 text-brand-green"
          )}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-[calc(100vw-24px)] max-w-[260px] rounded-2xl bg-[#0c120e]/95 border border-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.85)] p-2 z-[100] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 select-none">
          {/* Top User Info */}
          <div className="px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/5 mb-1.5">
            <div className="flex items-center gap-2.5">
              <div className={cn(
                "w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shrink-0",
                !isSuperAdmin && isVip
                  ? "bg-gradient-to-tr from-amber-400 to-yellow-500 text-black"
                  : "bg-gradient-to-tr from-brand-green to-emerald-400 text-black"
              )}>
                {initial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold text-white truncate flex items-center gap-1.5">
                  <span className="truncate">{user.name}</span>
                  {isSuperAdmin ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-green shrink-0" />
                  ) : isVip ? (
                    <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-green shrink-0" />
                  )}
                </p>
                <p className="text-[11px] text-white/50 truncate font-mono">{user.email}</p>
                {!isSuperAdmin && isVip && (
                  <span className="inline-flex items-center gap-1 mt-1 text-[9.5px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/30 px-1.5 py-0.5 rounded-md">
                    <Sparkles className="w-2.5 h-2.5" />
                    Thành Viên VIP (Không Quảng Cáo)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Simple Admin Link */}
          {isSuperAdmin && (
            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-white/90 hover:text-white hover:bg-white/[0.06] transition-colors mb-1 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-green" />
                Trang Quản Trị
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-white/40" />
            </Link>
          )}

          <div className="border-t border-white/10 my-1" />

          {/* Logout Button */}
          <button
            type="button"
            onClick={async () => {
              setIsOpen(false);
              await logout();
              if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
                window.location.assign(`${window.location.origin}/`);
              }
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer active:scale-95"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng Xuất</span>
          </button>
        </div>
      )}
    </div>
  );
}
