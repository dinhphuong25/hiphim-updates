"use client";

import React from "react";
import {
  Bell,
  Loader2,
  Megaphone,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { SiteConfig } from "@/lib/site-config";
import { formatRelativeTime } from "@/components/admin/admin-utils";

interface AdminAnnouncementTabProps {
  config: SiteConfig;
  setConfig: React.Dispatch<React.SetStateAction<SiteConfig | null>>;
  systemNotifsList: any[];
  isLoadingNotifs: boolean;
  isSendingNotif: boolean;
  newNotifTitle: string;
  setNewNotifTitle: React.Dispatch<React.SetStateAction<string>>;
  newNotifContent: string;
  setNewNotifContent: React.Dispatch<React.SetStateAction<string>>;
  newNotifType: "info" | "warning" | "success" | "update";
  setNewNotifType: React.Dispatch<React.SetStateAction<"info" | "warning" | "success" | "update">>;
  newNotifLink: string;
  setNewNotifLink: React.Dispatch<React.SetStateAction<string>>;
  fetchSystemNotifs: () => void;
  handleSendNotif: (e: React.FormEvent) => void;
  handleDeleteNotif: (id: string) => void;
}

export default function AdminAnnouncementTab({
  config,
  setConfig,
  systemNotifsList,
  isLoadingNotifs,
  isSendingNotif,
  newNotifTitle,
  setNewNotifTitle,
  newNotifContent,
  setNewNotifContent,
  newNotifType,
  setNewNotifType,
  newNotifLink,
  setNewNotifLink,
  fetchSystemNotifs,
  handleSendNotif,
  handleDeleteNotif,
}: AdminAnnouncementTabProps) {
  return (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-white">Banner Thông Báo Toàn Trang</h2>
                <p className="text-xs text-white/50">
                  Hiển thị thanh thông báo nổi bật xuất hiện trên đầu website để thông báo tin tức quan trọng tới khán giả.
                </p>
              </div>

              {/* Enable / Disable Toggle */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-white block">Kích hoạt Banner</span>
                  <span className="text-xs text-white/40 block">Bật hoặc tắt thanh thông báo trên toàn bộ trang web</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.announcement.enabled}
                    onChange={(e) => {
                      const updated = {
                        ...config,
                        announcement: { ...config.announcement, enabled: e.target.checked },
                      };
                      setConfig(updated);
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green" />
                </label>
              </div>

              {/* Banner Type */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/80 block">Phong cách thông báo</label>
                <div className="grid grid-cols-3 gap-3">
                  {(["info", "warning", "success"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          announcement: { ...config.announcement, type },
                        })
                      }
                      className={`p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        config.announcement.type === type
                          ? "bg-white/15 border-brand-green text-white"
                          : "bg-white/[0.02] border-white/10 text-white/50 hover:text-white"
                      }`}
                    >
                      {type === "info" && "Thông tin (Xanh dương)"}
                      {type === "warning" && "Cảnh báo (Vàng hổ phách)"}
                      {type === "success" && "Nổi bật (Xanh lá điện ảnh)"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Banner Text */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/80 block">Nội dung thông báo</label>
                <textarea
                  rows={3}
                  value={config.announcement.text}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      announcement: { ...config.announcement, text: e.target.value },
                    })
                  }
                  placeholder="Nhập thông báo gửi đến người dùng..."
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-3.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-brand-green"
                />
              </div>

              {/* Banner Link */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/80 block">Liên kết đính kèm (Tùy chọn)</label>
                <input
                  type="text"
                  value={config.announcement.link || ""}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      announcement: { ...config.announcement, link: e.target.value },
                    })
                  }
                  placeholder="https://t.me/... hoặc /phim/deadpool"
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-brand-green"
                />
              </div>

              {/* Live Preview Box */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-bold text-white/50 uppercase tracking-wider block">Xem trước hiển thị thực tế</label>
                <div
                  className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                    config.announcement.type === "warning"
                      ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                      : config.announcement.type === "success"
                      ? "bg-brand-green/10 border-brand-green/30 text-brand-green"
                      : "bg-blue-500/10 border-blue-500/30 text-blue-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-4 h-4 shrink-0" />
                    <span>{config.announcement.text || "Chưa có nội dung thông báo"}</span>
                  </div>
                  {config.announcement.link && (
                    <span className="text-[10px] underline ml-2 shrink-0">Xem chi tiết →</span>
                  )}
                </div>
              </div>

              {/* ======================================================== */}
              {/* BROADCAST SYSTEM NOTIFICATIONS TO BELL (PUBLIC TO ALL) */}
              {/* ======================================================== */}
              <div className="pt-8 border-t border-white/10 space-y-6">
                <div>
                  <div className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-brand-green" />
                    <h3 className="text-lg font-extrabold text-white">Phát Thông Báo Vào Chuông Toàn Trang</h3>
                  </div>
                  <p className="text-xs text-white/50 mt-1">
                    Gửi thông báo tin tức, cập nhật phim mới, sự kiện... đến toàn bộ khán giả. Mọi người đều bấm chuông xem được ngay mà không cần phải đăng nhập tài khoản.
                  </p>
                </div>

                {/* Send Notification Form */}
                <form onSubmit={handleSendNotif} className="p-5 rounded-2xl bg-[#0d1410] border border-emerald-500/25 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/80 block">Tiêu đề thông báo *</label>
                    <input
                      type="text"
                      value={newNotifTitle}
                      onChange={(e) => setNewNotifTitle(e.target.value)}
                      placeholder="Ví dụ: Đã cập nhật tập mới phim Spider-Man / Bảo trì máy chủ..."
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-brand-green transition-colors"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/80 block">Nội dung chi tiết *</label>
                    <textarea
                      rows={3}
                      value={newNotifContent}
                      onChange={(e) => setNewNotifContent(e.target.value)}
                      placeholder="Nhập nội dung thông báo gửi đến toàn thể khán giả..."
                      className="w-full bg-black/60 border border-white/15 rounded-xl p-3.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-brand-green transition-colors resize-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-white/80 block">Loại thông báo</label>
                      <select
                        value={newNotifType}
                        onChange={(e) => setNewNotifType(e.target.value as any)}
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-green"
                      >
                        <option value="info">Thông tin chung (Xanh dương)</option>
                        <option value="success">Nổi bật / Phim mới (Xanh lá điện ảnh)</option>
                        <option value="warning">Lưu ý / Bảo trì (Vàng hổ phách)</option>
                        <option value="update">Bản cập nhật tính năng</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-white/80 block">Đường dẫn đính kèm (Tùy chọn)</label>
                      <input
                        type="text"
                        value={newNotifLink}
                        onChange={(e) => setNewNotifLink(e.target.value)}
                        placeholder="Ví dụ: /phim/deadpool hoặc /watch?slug=..."
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-brand-green"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isSendingNotif}
                      className="px-5 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-hover text-black font-extrabold text-xs flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(32,214,107,0.3)] active:scale-95 transition-all disabled:opacity-50"
                    >
                      {isSendingNotif ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Đang gửi thông báo...</span>
                        </>
                      ) : (
                        <>
                          <Megaphone className="w-4 h-4" />
                          <span>Phát Thông Báo Ngay</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Sent Notifications List */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider">
                      Danh sách thông báo đã phát ({systemNotifsList.length})
                    </h4>
                    <button
                      type="button"
                      onClick={fetchSystemNotifs}
                      disabled={isLoadingNotifs}
                      className="text-xs text-brand-green hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isLoadingNotifs ? "animate-spin" : ""}`} />
                      <span>Làm mới</span>
                    </button>
                  </div>

                  {systemNotifsList.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl bg-white/[0.02] border border-white/10 text-white/40 text-xs">
                      Chưa có thông báo nào được phát. Hãy gửi thông báo đầu tiên ở form trên!
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {systemNotifsList.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 flex items-start justify-between gap-3 transition-colors"
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-brand-green/20 text-brand-green border border-brand-green/30">
                                {notif.type}
                              </span>
                              <span className="text-xs font-mono text-white/40">
                                {formatRelativeTime(notif.createdAt)}
                              </span>
                            </div>
                            <h5 className="text-xs sm:text-sm font-bold text-white">{notif.title}</h5>
                            <p className="text-xs text-white/70 leading-relaxed">{notif.content}</p>
                            {notif.link && (
                              <p className="text-[11px] text-brand-green truncate font-mono">
                                Link: {notif.link}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteNotif(notif.id)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 border border-white/10 hover:border-red-500/30 transition-colors shrink-0 cursor-pointer"
                            title="Xóa thông báo này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
  );
}
