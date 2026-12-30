"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Film,
  Megaphone,
  DollarSign,
  Wrench,
  Database,
  Settings,
  Shield,
  Info,
  LogOut,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Sparkles,
  Play,
  Eye,
  Lock,
  Clock,
  Users,
  Crown,
  Search,
  Mail,
  UserCheck,
  Heart,
  Calendar,
  Unlock,
  ShieldAlert,
  Ban,
  UserX,
  Activity,
  X,
  Radio,
  Server,
  Zap,
  Check,
  ArrowRight,
  ShieldCheck,
  Layers,
  Flame,
  Cpu,
  Grid,
  List,
  KeyRound,
  CheckCheck,
  SlidersHorizontal,
  Copy,
  Download,
  Menu,
  ChevronRight,
  Bell,
  Loader2,
} from "lucide-react";
import { toast } from "@/lib/lazy-toast";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { SiteConfig } from "@/lib/site-config";
import {
  formatRelativeTime,
  formatDurationSeconds,
  formatBanRemaining,
} from "@/components/admin/admin-utils";

const AdminAdsTab = dynamic(() => import("@/components/admin/admin-ads-tab"));
const AdminMaintenanceTab = dynamic(() => import("@/components/admin/admin-maintenance-tab"));
const AdminCacheTab = dynamic(() => import("@/components/admin/admin-cache-tab"));
const AdminSettingsTab = dynamic(() => import("@/components/admin/admin-settings-tab"));
const AdminSecurityTab = dynamic(() => import("@/components/admin/admin-security-tab"));
const AdminReportsTab = dynamic(() => import("@/components/admin/admin-reports-tab"));
const AdminOverviewTab = dynamic(() => import("@/components/admin/admin-overview-tab"));
const AdminFeaturedTab = dynamic(() => import("@/components/admin/admin-featured-tab"));
const AdminAnnouncementTab = dynamic(() => import("@/components/admin/admin-announcement-tab"));
const AdminUsersTab = dynamic(() => import("@/components/admin/admin-users-tab"));
const AdminUserModals = dynamic(() => import("@/components/admin/admin-user-modals"));

type AdminTab =
  | "overview"
  | "featured"
  | "announcement"
  | "ads"
  | "maintenance"
  | "cache"
  | "settings"
  | "security"
  | "users"
  | "reports";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab") as AdminTab | null;
      const validTabs: AdminTab[] = ["overview", "featured", "announcement", "ads", "maintenance", "cache", "settings", "security", "users", "reports"];
      if (tab && validTabs.includes(tab)) {
        return tab;
      }
    }
    return "overview";
  });
  const [renderNow] = useState<number>(() => Date.now());
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Reports Management state
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportFilter, setReportFilter] = useState<"all" | "pending" | "resolved">("all");

  // System Broadcast Notifications state
  const [systemNotifsList, setSystemNotifsList] = useState<any[]>([]);
  const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);
  const [newNotifTitle, setNewNotifTitle] = useState("");
  const [newNotifContent, setNewNotifContent] = useState("");
  const [newNotifType, setNewNotifType] = useState<"info" | "warning" | "success" | "update">("info");
  const [newNotifLink, setNewNotifLink] = useState("");
  const [isSendingNotif, setIsSendingNotif] = useState(false);

  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newSlug, setNewSlug] = useState("");

  // 2FA TOTP Gate state
  const [twoFaStatus, setTwoFaStatus] = useState<"checking" | "required" | "unconfigured" | "verified">("checking");
  const [totpCode, setTotpCode] = useState("");
  const [totpError, setTotpError] = useState("");
  const [isVerifying2fa, setIsVerifying2fa] = useState(false);

  // Cache update test state
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);

  // API Health state
  const [apiPing, setApiPing] = useState<number | null>(null);
  const [isCheckingPing, setIsCheckingPing] = useState(false);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Ads Analytics state
  const [adsAnalytics, setAdsAnalytics] = useState<any>(null);
  const [isLoadingAdsAnalytics, setIsLoadingAdsAnalytics] = useState(false);

  // Health-check state
  const [isScanningHealth, setIsScanningHealth] = useState(false);

  // Users Management state
  const [usersList, setUsersList] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userFilter, setUserFilter] = useState<"all" | "active" | "watching" | "banned" | "verified" | "unverified">("all");
  const [userSort, setUserSort] = useState<"recent" | "name" | "activity">("recent");
  const [userPage, setUserPage] = useState(1);
  const [userViewMode, setUserViewMode] = useState<"card" | "table">("card");

  // Full Authority Modals & Action States
  const [inspectedUser, setInspectedUser] = useState<any | null>(null);
  const [userToResetPassword, setUserToResetPassword] = useState<any | null>(null);
  const [adminNewPassword, setAdminNewPassword] = useState("");
  const [isSubmittingResetPass, setIsSubmittingResetPass] = useState(false);

  // Ban & Delete Modal states
  const [selectedUserForBan, setSelectedUserForBan] = useState<any | null>(null);
  const [banType, setBanType] = useState<"temp" | "perm">("temp");
  const [banDurationHours, setBanDurationHours] = useState<number>(24);
  const [customHours, setCustomHours] = useState<string>("");
  const [banReason, setBanReason] = useState<string>("Tạm khóa quyền xem phim do vi phạm quy chế");
  const [isBanModalOpen, setIsBanModalOpen] = useState(false);
  const [isSubmittingBan, setIsSubmittingBan] = useState(false);

  const [userToDelete, setUserToDelete] = useState<any | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);

  const handleRoleChange = async (userId: string, newRole: "user" | "admin" | "vip") => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "change_role", userId, newRole }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || `Đã đổi vai trò thành ${newRole.toUpperCase()}!`);
        fetchUsers();
        if (inspectedUser && inspectedUser.id === userId) {
          setInspectedUser({ ...inspectedUser, role: newRole });
        }
      } else {
        toast.error(data.error || "Không thể đổi vai trò!");
      }
    } catch {
      toast.error("Lỗi kết nối khi thay đổi vai trò!");
    }
  };

  const handleVerifyOtpToggle = async (userId: string, isVerified: boolean) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify_otp", userId, isVerified }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Đã cập nhật trạng thái OTP!");
        fetchUsers();
        if (inspectedUser && inspectedUser.id === userId) {
          setInspectedUser({ ...inspectedUser, isVerified });
        }
      } else {
        toast.error(data.error || "Lỗi cập nhật OTP!");
      }
    } catch {
      toast.error("Lỗi kết nối khi cập nhật OTP!");
    }
  };

  const handleClearHistory = async (userId: string, userName: string) => {
    if (!confirm(`Bạn có chắc muốn xóa lịch sử xem và dừng phiên phát của "${userName}"?`)) return;
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_history", userId }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Đã xóa lịch sử xem thành công!");
        fetchUsers();
        if (inspectedUser && inspectedUser.id === userId) {
          setInspectedUser({ ...inspectedUser, history: [], historyCount: 0, currentWatching: null });
        }
      } else {
        toast.error(data.error || "Không thể xóa lịch sử!");
      }
    } catch {
      toast.error("Lỗi kết nối khi xóa lịch sử xem!");
    }
  };

  const handleAdminResetPassword = async () => {
    if (!userToResetPassword || !adminNewPassword || adminNewPassword.length < 6) {
      toast.error("Mật khẩu mới phải có ít nhất 6 ký tự!");
      return;
    }
    setIsSubmittingResetPass(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_password",
          userId: userToResetPassword.id,
          newPassword: adminNewPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Đặt lại mật khẩu thành công!");
        setUserToResetPassword(null);
        setAdminNewPassword("");
      } else {
        toast.error(data.error || "Không thể đặt lại mật khẩu!");
      }
    } catch {
      toast.error("Lỗi kết nối khi đặt lại mật khẩu!");
    } finally {
      setIsSubmittingResetPass(false);
    }
  };

  const openBanModal = (u: any, type: "temp" | "perm") => {
    setSelectedUserForBan(u);
    setBanType(type);
    setBanDurationHours(24);
    setCustomHours("");
    setBanReason(
      type === "temp"
        ? "Tạm khóa quyền xem phim do có dấu hiệu vi phạm quy chế website"
        : "Khóa tài khoản vĩnh viễn do vi phạm nghiêm trọng điều khoản sử dụng"
    );
    setIsBanModalOpen(true);
  };

  const handleExecuteBan = async () => {
    if (!selectedUserForBan) return;
    setIsSubmittingBan(true);
    const finalHours = customHours.trim() ? Number(customHours) : banDurationHours;

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: banType === "temp" ? "ban_temp" : "ban_perm",
          userId: selectedUserForBan.id,
          durationHours: finalHours,
          reason: banReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Đã áp dụng hạn chế thành công!");
        setIsBanModalOpen(false);
        fetchUsers();
      } else {
        toast.error(data.error || "Không thể khóa tài khoản!");
      }
    } catch {
      toast.error("Lỗi kết nối khi khóa tài khoản!");
    } finally {
      setIsSubmittingBan(false);
    }
  };

  const handleUnbanUser = async (userId: string, userName: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "unban",
          userId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Đã mở khóa tài khoản cho ${userName} thành công!`);
        fetchUsers();
      } else {
        toast.error(data.error || "Không thể mở khóa tài khoản!");
      }
    } catch {
      toast.error("Lỗi kết nối khi mở khóa tài khoản!");
    }
  };

  const openDeleteModal = (u: any) => {
    setUserToDelete(u);
    setIsDeleteModalOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (!userToDelete) return;
    setIsSubmittingDelete(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          userId: userToDelete.id,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Đã xóa vĩnh viễn tài khoản ${userToDelete.name || userToDelete.email}!`);
        setIsDeleteModalOpen(false);
        setUserToDelete(null);
        fetchUsers();
      } else {
        toast.error(data.error || "Không thể xóa tài khoản!");
      }
    } catch {
      toast.error("Lỗi kết nối khi xóa tài khoản!");
    } finally {
      setIsSubmittingDelete(false);
    }
  };

  const fetchUsers = async (forceFresh = false) => {
    setIsLoadingUsers(true);
    try {
      const url = forceFresh ? "/api/admin/users?fresh=true" : "/api/admin/users";
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setUsersList(data.users || []);
      } else {
        toast.error(data.error || "Không thể tải danh sách người dùng!");
      }
    } catch {
      toast.error("Lỗi khi kết nối API người dùng!");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const fetchReports = async () => {
    setIsLoadingReports(true);
    try {
      const res = await fetch("/api/report");
      const data = await res.json();
      if (data.success) {
        setReportsList(data.reports || []);
      }
    } catch {
      toast.error("Không thể tải danh sách báo lỗi phim!");
    } finally {
      setIsLoadingReports(false);
    }
  };

  const handleToggleReportStatus = async (id: string, currentStatus: "pending" | "resolved") => {
    const nextStatus = currentStatus === "pending" ? "resolved" : "pending";
    try {
      let res = await fetch("/api/report", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (res.status === 405 || !res.ok) {
        const fallbackRes = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "update_status", id, status: nextStatus }),
        });
        if (fallbackRes.ok) res = fallbackRes;
      }
      const data = await res.json().catch(() => null);
      if (data && data.success) {
        setReportsList((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
        );
        toast.success(nextStatus === "resolved" ? "Đã đánh dấu đã sửa lỗi!" : "Đã chuyển về chờ xử lý.");
      } else {
        toast.error((data && data.error) || "Lỗi khi cập nhật trạng thái báo cáo.");
      }
    } catch {
      toast.error("Lỗi khi cập nhật trạng thái báo cáo.");
    }
  };

  const handleDeleteReport = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa báo cáo này không?")) return;
    try {
      const res = await fetch(`/api/report?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setReportsList((prev) => prev.filter((r) => r.id !== id));
        toast.success("Đã xóa báo cáo thành công.");
      }
    } catch {
      toast.error("Lỗi khi xóa báo cáo.");
    }
  };

  // --- Auto-Repair States & Handlers ---
  const [isAutoRepairing, setIsAutoRepairing] = useState(false);
  const [isResolvingAll, setIsResolvingAll] = useState(false);
  const [isClearingResolved, setIsClearingResolved] = useState(false);
  const [showAutoRepairCard, setShowAutoRepairCard] = useState(false);
  const [autoRepairConfig, setAutoRepairConfig] = useState({
    enabled: true,
    autoResolveReports: true,
    ignoreDatacenterFalseAlarm: true,
    notifyOnFix: true,
  });
  const [isSavingAutoRepair, setIsSavingAutoRepair] = useState(false);

  const fetchAutoRepairConfig = async () => {
    try {
      const res = await fetch("/api/admin/reports/auto-fix");
      const data = await res.json();
      if (data.success && data.autoRepair) {
        setAutoRepairConfig((prev) => ({ ...prev, ...data.autoRepair }));
      }
    } catch {}
  };

  const handleRunAutoRepair = async () => {
    setIsAutoRepairing(true);
    try {
      const res = await fetch("/api/admin/reports/auto-fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auto_repair" }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Đã tự động kiểm tra và sửa lỗi báo cáo!");
        await fetchReports();
      } else {
        toast.error(data.error || "Không thể thực hiện tự động sửa!");
      }
    } catch {
      toast.error("Lỗi kết nối đến server tự động sửa!");
    } finally {
      setIsAutoRepairing(false);
    }
  };

  const handleResolveAllReports = async () => {
    if (!confirm("Bạn có chắc muốn đánh dấu TẤT CẢ báo cáo đang chờ xử lý thành ĐÃ SỬA?")) return;
    setIsResolvingAll(true);
    try {
      const res = await fetch("/api/admin/reports/auto-fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve_all" }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Đã đánh dấu đã sửa cho tất cả báo cáo!");
        await fetchReports();
      } else {
        toast.error(data.error || "Lỗi khi xử lý hàng loạt!");
      }
    } catch {
      toast.error("Lỗi kết nối khi đánh dấu tất cả đã sửa!");
    } finally {
      setIsResolvingAll(false);
    }
  };

  const handleClearResolvedReports = async () => {
    if (!confirm("Bạn có chắc chắn muốn xóa tất cả các báo cáo đã hoàn thành sửa chữa không?")) return;
    setIsClearingResolved(true);
    try {
      const res = await fetch("/api/admin/reports/auto-fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_resolved" }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Đã xóa toàn bộ báo cáo đã hoàn thành!");
        await fetchReports();
      } else {
        toast.error(data.error || "Lỗi khi dọn dẹp báo cáo!");
      }
    } catch {
      toast.error("Lỗi kết nối khi dọn dẹp báo cáo!");
    } finally {
      setIsClearingResolved(false);
    }
  };

  const handleSaveAutoRepairConfig = async () => {
    setIsSavingAutoRepair(true);
    try {
      const res = await fetch("/api/admin/reports/auto-fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_config", autoRepair: autoRepairConfig }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Đã lưu thành công cấu hình tự động sửa!");
      } else {
        toast.error(data.error || "Không thể lưu cấu hình!");
      }
    } catch {
      toast.error("Lỗi kết nối khi lưu cấu hình!");
    } finally {
      setIsSavingAutoRepair(false);
    }
  };

  const fetchSystemNotifs = async () => {
    setIsLoadingNotifs(true);
    try {
      const res = await fetch("/api/announcement");
      const data = await res.json();
      if (data.success && Array.isArray(data.notifications)) {
        setSystemNotifsList(data.notifications);
      }
    } catch {
      // Ignore
    } finally {
      setIsLoadingNotifs(false);
    }
  };

  const handleSendNotif = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotifTitle.trim() || !newNotifContent.trim()) {
      toast.error("Vui lòng nhập tiêu đề và nội dung thông báo!");
      return;
    }
    try {
      setIsSendingNotif(true);
      const res = await fetch("/api/announcement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newNotifTitle,
          content: newNotifContent,
          type: newNotifType,
          link: newNotifLink,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Đã phát thông báo toàn trang thành công!");
        setNewNotifTitle("");
        setNewNotifContent("");
        setNewNotifLink("");
        fetchSystemNotifs();
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("system-notification-created", { detail: data.notification })
          );
        }
      } else {
        toast.error(data.error || "Gửi thất bại.");
      }
    } catch {
      toast.error("Lỗi kết nối khi gửi thông báo.");
    } finally {
      setIsSendingNotif(false);
    }
  };

  const handleDeleteNotif = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa thông báo này không?")) return;
    try {
      const res = await fetch(`/api/announcement?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Đã xóa thông báo.");
        setSystemNotifsList((prev) => prev.filter((n) => n.id !== id));
      } else {
        toast.error("Không thể xóa thông báo.");
      }
    } catch {
      toast.error("Lỗi kết nối khi xóa.");
    }
  };

  const switchTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setIsMobileDrawerOpen(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState(null, "", url.toString());
    }
    if (tab === "users" && usersList.length === 0) {
      fetchUsers();
    }
    if (tab === "reports") {
      fetchReports();
      fetchAutoRepairConfig();
    }
    if (tab === "announcement") {
      fetchSystemNotifs();
    }
    if (tab === "ads") {
      fetchAdsAnalytics();
    }
  };

  const fetchAdsAnalytics = async () => {
    setIsLoadingAdsAnalytics(true);
    try {
      const res = await fetch("/api/admin/ads/analytics");
      const data = await res.json();
      if (data.success && data.analytics) {
        setAdsAnalytics(data.analytics);
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingAdsAnalytics(false);
    }
  };

  const handleTriggerHealthCheck = async () => {
    setIsScanningHealth(true);
    try {
      const res = await fetch("/api/admin/health-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: 8 }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        const { totalStreamsChecked, brokenCount, durationMs } = data.result;
        await fetchReports();
        if (brokenCount > 0) {
          toast.warning(
            `Đã quét ${totalStreamsChecked} server phát (${(durationMs / 1000).toFixed(1)}s)! Phát hiện ${brokenCount} link phản hồi lỗi và đã tự động đưa vào danh sách Báo Lỗi.`
          );
        } else {
          toast.success(
            `Tuyệt vời! Đã quét ${totalStreamsChecked} server phát (${(durationMs / 1000).toFixed(1)}s), 100% server đều đang hoạt động tốt!`
          );
        }
      } else {
        toast.error(data.error || "Không thể thực hiện quét link!");
      }
    } catch {
      toast.error("Lỗi khi kết nối đến server kiểm tra!");
    } finally {
      setIsScanningHealth(false);
    }
  };

  const fetchConfig = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/config");
      if (res.status === 401) {
        router.push("/");
        return;
      }
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
      }
    } catch {
      toast.error("Không thể tải cấu hình website!");
    } finally {
      setIsLoading(false);
    }
  };

  const checkApiHealth = async () => {
    setIsCheckingPing(true);
    const start = performance.now();
    try {
      const res = await fetch("https://phimapi.com/danh-sach/phim-moi-cap-nhat-v2?page=1&limit=1", {
        cache: "no-store",
      });
      if (res.ok) {
        setApiPing(Math.round(performance.now() - start));
      } else {
        setApiPing(-1);
      }
    } catch {
      setApiPing(-1);
    } finally {
      setIsCheckingPing(false);
    }
  };

  // Check 2FA OTP gate before loading any admin data
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/verify-2fa", { cache: "no-store" });
        if (res.status === 401) {
          router.push("/");
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        if (!data.totpConfigured) {
          setTwoFaStatus("unconfigured");
        } else if (data.verified) {
          setTwoFaStatus("verified");
        } else {
          setTwoFaStatus("required");
        }
      } catch {
        if (!cancelled) setTwoFaStatus("required");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Load dashboard data only after 2FA OTP is verified
  useEffect(() => {
    if (twoFaStatus !== "verified") return;
    fetchConfig();
    checkApiHealth();
    fetchUsers();
    fetchReports();
    fetchAutoRepairConfig();
    fetchSystemNotifs();
    fetchAdsAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [twoFaStatus]);

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = totpCode.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      setTotpError("Vui lòng nhập đủ 6 chữ số từ ứng dụng Authenticator.");
      return;
    }
    setIsVerifying2fa(true);
    setTotpError("");
    try {
      const res = await fetch("/api/admin/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setTotpError(data.error || "Mã OTP không chính xác.");
        return;
      }
      toast.success("Xác thực 2 lớp thành công!");
      setTwoFaStatus("verified");
    } catch {
      setTotpError("Lỗi kết nối máy chủ.");
    } finally {
      setIsVerifying2fa(false);
    }
  };

  const handleToggleAdOption = async (
    key: keyof NonNullable<SiteConfig["ads"]>,
    val: boolean,
    label: string
  ) => {
    if (!config) return;
    const updated: SiteConfig = {
      ...config,
      ads: {
        ...(config.ads || {}),
        [key]: val,
      },
    };
    setConfig(updated);
    await handleSaveConfig(updated);
    if (val) {
      toast.success(`Đã BẬT ${label}! Website đã được cập nhật tức thì.`);
    } else {
      toast.success(`Đã TẮT ${label}! Website đã được cập nhật tức thì.`);
    }
  };

  const handleSaveConfig = async (overrideConfig?: Partial<SiteConfig>) => {
    if (!config) return;
    setIsSaving(true);
    const dataToSave = overrideConfig ? { ...config, ...overrideConfig } : config;

    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSave),
      });

      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        toast.success("Đã lưu cấu hình thành công! Website đã được cập nhật tức thì.");
      } else {
        toast.error(data.error || "Lỗi khi lưu cấu hình!");
      }
    } catch {
      toast.error("Không thể kết nối đến máy chủ lưu cấu hình!");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });
      toast.success("Đã đăng xuất thành công!");
      window.location.assign(`${window.location.origin}/`);
    } catch {
      window.location.assign(`${window.location.origin}/`);
    }
  };

  // Featured Movies management
  const handleAddSlug = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlug.trim() || !config) return;
    const clean = newSlug.trim().toLowerCase().replace(/\s+/g, "-");
    if (config.featuredSlugs.includes(clean)) {
      toast.error("Phim này đã có trong danh sách ghim!");
      return;
    }
    const updated = { ...config, featuredSlugs: [clean, ...config.featuredSlugs] };
    setConfig(updated);
    setNewSlug("");
    handleSaveConfig(updated);
  };

  const handleRemoveSlug = (slugToRemove: string) => {
    if (!config) return;
    const updated = {
      ...config,
      featuredSlugs: config.featuredSlugs.filter((s) => s !== slugToRemove),
    };
    setConfig(updated);
    handleSaveConfig(updated);
  };

  const handleMoveSlug = (index: number, direction: "up" | "down") => {
    if (!config) return;
    const items = [...config.featuredSlugs];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const temp = items[index];
    items[index] = items[targetIdx];
    items[targetIdx] = temp;

    const updated = { ...config, featuredSlugs: items };
    setConfig(updated);
    handleSaveConfig(updated);
  };

  // Cache & Cron Auto-Update Trigger (uses authenticated Admin session cookie)
  const handleTriggerSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/cron/auto-update", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSyncResult(data);
        toast.success("Đã làm mới toàn bộ bộ nhớ đệm trang web thành công!");
      } else {
        toast.error("Lỗi cập nhật dữ liệu: " + data.error);
      }
    } catch {
      toast.error("Không thể kích hoạt làm mới bộ nhớ đệm!");
    } finally {
      setIsSyncing(false);
    }
  };

  // Change Password Submit
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error("Vui lòng nhập mật khẩu hiện tại và mật khẩu mới!");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Xác nhận mật khẩu mới không trùng khớp!");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Mật khẩu mới phải có ít nhất 6 ký tự!");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Đổi mật khẩu thành công!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.error || "Mật khẩu hiện tại không chính xác!");
      }
    } catch {
      toast.error("Lỗi khi đổi mật khẩu!");
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (twoFaStatus === "checking") {
    return (
      <div className="min-h-screen bg-[#070707] flex flex-col items-center justify-center text-white gap-3">
        <RefreshCw className="w-8 h-8 text-brand-green animate-spin" />
        <p className="text-xs font-bold text-white/60">Đang kiểm tra bảo mật 2 lớp...</p>
      </div>
    );
  }

  if (twoFaStatus === "unconfigured") {
    return (
      <div className="min-h-screen bg-[#070A0D] flex items-center justify-center p-4 text-white">
        <div className="w-full max-w-md rounded-2xl bg-[#0E1317] border border-white/10 p-6 space-y-4 shadow-2xl text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold">Chưa cấu hình mã bảo mật 2FA</h1>
          <p className="text-xs text-white/65 leading-relaxed">
            Vui lòng thêm biến môi trường <code className="text-brand-green">ADMIN_TOTP_SECRET</code> trên Vercel rồi Redeploy để kích hoạt cổng xác thực Authenticator cho trang quản trị.
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold cursor-pointer transition-colors"
          >
            Quay lại trang chủ
          </button>
        </div>
      </div>
    );
  }

  if (twoFaStatus === "required") {
    return (
      <div className="min-h-screen bg-[#070A0D] flex items-center justify-center p-4 text-white">
        <form
          onSubmit={handleVerifyTotp}
          className="w-full max-w-sm rounded-2xl bg-[#0E1317] border border-white/10 p-6 space-y-4 shadow-2xl"
        >
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-brand-green/15 border border-brand-green/35 text-brand-green flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold">Xác thực quản trị (2FA)</h1>
            <p className="text-xs text-white/60">
              Nhập mã OTP 6 số từ ứng dụng Google Authenticator để truy cập trang quản trị.
            </p>
          </div>

          {totpError && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs text-center">
              {totpError}
            </div>
          )}

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            className="w-full h-12 px-4 rounded-xl bg-black/50 border border-white/15 focus:border-brand-green focus:outline-none text-center text-xl font-mono tracking-[0.45em] text-white"
          />

          <button
            type="submit"
            disabled={isVerifying2fa || totpCode.length !== 6}
            className="w-full py-3 rounded-xl bg-brand-green hover:bg-brand-green-hover disabled:opacity-50 text-black font-extrabold text-sm transition-colors cursor-pointer"
          >
            {isVerifying2fa ? "Đang xác thực..." : "Xác nhận vào Quản trị"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-full py-2 text-xs text-white/50 hover:text-white transition-colors cursor-pointer"
          >
            ← Quay lại trang chủ
          </button>
        </form>
      </div>
    );
  }

  if (isLoading || !config) {
    return (
      <div className="min-h-screen bg-[#070707] flex flex-col items-center justify-center text-white gap-3">
        <RefreshCw className="w-8 h-8 text-brand-green animate-spin" />
        <p className="text-xs font-bold text-white/60">Đang tải trung tâm điều khiển...</p>
      </div>
    );
  }

  // Computed live metrics for Dashboard Overview & Sidebar
  const totalUsersCount = usersList.length;
  const verifiedUsersCount = usersList.filter((u) => u.isVerified).length;
  const active24hUsers = usersList.filter((u) => {
    const ms = u.lastActiveAt ? new Date(u.lastActiveAt).getTime() : 0;
    return ms > 0 && renderNow - ms < 24 * 3600 * 1000;
  });
  const active24hCount = active24hUsers.length;
  const watchingUsers = usersList.filter((u) => Boolean(u.currentWatching));
  const watchingCount = watchingUsers.length;
  const bannedUsersCount = usersList.filter(
    (u) => Boolean(u.isLocked || (u.bannedUntil && u.bannedUntil > renderNow))
  ).length;
  const totalWatchHistory = usersList.reduce((acc, u) => acc + (u.historyCount || 0), 0);
  const totalFavorites = usersList.reduce((acc, u) => acc + (u.favoritesCount || u.favoriteCount || 0), 0);

  return (
    <div className="min-h-screen bg-[#0B0F12] text-zinc-200 flex flex-col">
      {/* ======================================================== */}
      {/* 1. TOP COMMAND BAR (RESPONSIVE FOR DESKTOP & MOBILE)     */}
      {/* ======================================================== */}
      <header className="h-14 border-b border-white/[0.08] bg-[#0E1317]/95 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-3 sm:px-6">
        {/* Left: Mobile Toggle + Brand + Breadcrumb */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="lg:hidden p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/[0.08] transition-colors cursor-pointer"
            title="Mở menu điều hướng quản trị"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Logo Brand */}
          <Link href="/" target="_blank" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-black font-black text-base transition-transform group-hover:scale-105">
              H
            </div>
            <div className="hidden xs:block">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-sm tracking-tight text-white">
                  Hi Phim
                </span>
                <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-400 border border-white/[0.06]">
                  ADMIN
                </span>
              </div>
            </div>
          </Link>

          {/* Desktop Breadcrumb Navigation */}
          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-white/[0.08] text-xs">
            <span className="text-zinc-500">Quản Trị</span>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
            <span className="text-zinc-200 font-medium bg-white/[0.05] px-2.5 py-0.5 rounded-md border border-white/[0.06]">
              {activeTab === "overview" && "Tổng Quan"}
              {activeTab === "users" && "Quản Lý Thành Viên"}
              {activeTab === "featured" && "Ghim Tiêu Điểm"}
              {activeTab === "announcement" && "Thông Báo"}
              {activeTab === "ads" && "Quảng Cáo"}
              {activeTab === "cache" && "Bộ Nhớ Đệm"}
              {activeTab === "maintenance" && "Bảo Trì"}
              {activeTab === "settings" && "Cấu Hình Chung"}
              {activeTab === "security" && "Bảo Mật"}
              {activeTab === "reports" && "Báo Lỗi Tập Phim"}
            </span>
          </div>
        </div>

        {/* Center: Super Admin Badge (Desktop) */}
        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-white/[0.03] border border-white/[0.08] text-zinc-300">
            <Crown className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-zinc-500 font-normal hidden lg:inline">Quyền:</span>
              <span className="text-zinc-200 font-mono text-xs">Super Admin</span>
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Đang trực tuyến" />
          </div>
        </div>

        {/* Right: Actions & Tools */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* API Health Status Pill */}
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.08] text-xs font-mono text-zinc-400">
            <span className={`w-1.5 h-1.5 rounded-full ${apiPing && apiPing > 0 ? "bg-emerald-500" : "bg-amber-400"}`} />
            <span>{apiPing && apiPing > 0 ? `${apiPing}ms` : "Ping..."}</span>
          </div>

          {/* View Website Button */}
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/[0.08] transition-colors"
            title="Mở giao diện người dùng trên tab mới"
          >
            <Eye className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Xem Web</span>
            <ExternalLink className="w-3 h-3 text-zinc-500 ml-0.5 hidden sm:inline" />
          </Link>

          {/* Master Save Button */}
          <button
            type="button"
            onClick={() => handleSaveConfig()}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-3.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-black transition-colors disabled:opacity-50 cursor-pointer"
            title="Lưu tất cả thay đổi cấu hình vào hệ thống"
          >
            <Save className={`w-3.5 h-3.5 ${isSaving ? "animate-spin" : ""}`} />
            <span>{isSaving ? "Đang lưu..." : "Lưu"}</span>
          </button>

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-colors cursor-pointer"
            title="Đăng xuất khỏi Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ======================================================== */}
      {/* 2. MOBILE DRAWER NAVIGATION (OFF-CANVAS FOR MOBILE)      */}
      {/* ======================================================== */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsMobileDrawerOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-72 sm:w-80 max-w-[85vw] h-full bg-[#0d0f0e] border-r border-white/10 p-5 flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-left duration-200 overflow-y-auto scrollbar-thin">
            <div className="space-y-5">
              {/* Drawer Top */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-green to-emerald-500 flex items-center justify-center text-black font-black text-base shadow-sm">
                    H
                  </div>
                  <div>
                    <span className="font-extrabold text-sm text-white">Hi Phim <span className="text-brand-green">ADMIN</span></span>
                    <p className="text-[10px] text-white/40 font-mono">Bảng Điều Khiển</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1.5 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Super Admin Info Card */}
              <div className="p-3 rounded-2xl bg-amber-400/[0.05] border border-amber-400/20 flex items-center gap-2.5">
                <Crown className="w-4 h-4 text-amber-300 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-amber-300/80 font-bold uppercase tracking-wider">Super Admin</p>
                  <p className="text-xs font-mono font-bold text-white truncate">Ban Quản Trị Tối Cao</p>
                </div>
              </div>

              {/* Navigation Groups */}
              <nav className="space-y-4">
                {/* Group 1: ĐIỀU HÀNH & GIÁM SÁT */}
                <div className="space-y-0.5">
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Điều Hành & Giám Sát</p>
                  <button
                    type="button"
                    onClick={() => switchTab("overview")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "overview"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 text-zinc-400" />
                    <span>Tổng Quan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("users")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "users"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Users className="w-4 h-4 text-zinc-400" />
                    <span>Thành Viên</span>
                    <div className="ml-auto flex items-center gap-1.5">
                      {watchingCount > 0 && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 font-mono">
                          {watchingCount} xem
                        </span>
                      )}
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.06]">
                        {usersList.length}
                      </span>
                    </div>
                  </button>
                </div>

                {/* Group 2: NỘI DUNG & PHIM ẢNH */}
                <div className="space-y-0.5">
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Nội Dung & Phim Ảnh</p>
                  <button
                    type="button"
                    onClick={() => switchTab("featured")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "featured"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Film className="w-4 h-4 text-zinc-400" />
                    <span>Ghim Tiêu Điểm</span>
                    <span className="ml-auto text-[10px] px-1.5 py-0.2 rounded font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.06]">
                      {config.featuredSlugs.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("cache")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "cache"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Database className="w-4 h-4 text-zinc-400" />
                    <span>Bộ Nhớ Đệm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("reports")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      activeTab === "reports"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400/80" />
                    <span>Báo Lỗi Phim</span>
                    {reportsList.filter((r) => r.status === "pending").length > 0 && (
                      <span className="ml-auto text-[10px] px-1.5 py-0.2 rounded font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {reportsList.filter((r) => r.status === "pending").length}
                      </span>
                    )}
                  </button>
                </div>

                {/* Group 3: TRUYỀN THÔNG */}
                <div className="space-y-0.5">
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Truyền Thông</p>
                  <button
                    type="button"
                    onClick={() => switchTab("announcement")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "announcement"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Megaphone className="w-4 h-4 text-zinc-400" />
                    <span>Thông Báo</span>
                    {config.announcement.enabled && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-auto" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("ads")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "ads"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <DollarSign className="w-4 h-4 text-zinc-400" />
                    <span>Quảng Cáo (Ads)</span>
                    {config.ads?.enabled && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-auto" />
                    )}
                  </button>
                </div>

                {/* Group 4: HỆ THỐNG & BẢO MẬT */}
                <div className="space-y-0.5">
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Hệ Thống & Cấu Hình</p>
                  <button
                    type="button"
                    onClick={() => switchTab("maintenance")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "maintenance"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-zinc-400" />
                    <span>Chế Độ Bảo Trì</span>
                    {config.maintenance.enabled && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-auto" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("settings")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "settings"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Settings className="w-4 h-4 text-zinc-400" />
                    <span>Cấu Hình Chung</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("security")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeTab === "security"
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Shield className="w-4 h-4 text-zinc-400" />
                    <span>Bảo Mật</span>
                  </button>
                </div>
              </nav>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
              <Link
                href="/"
                target="_blank"
                className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-brand-green" />
                <span>Xem Website</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. MAIN WORKSPACE CONTAINER (DESKTOP + TABLET + MOBILE)  */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto p-3 sm:p-5 lg:p-7 gap-6">
        {/* Desktop Sidebar (Categorized & Sticky Glass Container) */}
        <aside className="hidden lg:flex lg:w-60 shrink-0 flex-col gap-4 sticky top-18 self-start max-h-[calc(100vh-5.5rem)] overflow-y-auto scrollbar-thin bg-[#11161A] border border-white/[0.08] rounded-xl p-3">
          {/* Group 1: ĐIỀU HÀNH & GIÁM SÁT */}
          <div className="space-y-0.5">
            <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Điều Hành & Giám Sát
            </div>
            <button
              type="button"
              onClick={() => switchTab("overview")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "overview"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-zinc-400" />
              <span>Tổng Quan</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab("users")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "users"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Users className="w-4 h-4 text-zinc-400" />
              <span>Thành Viên</span>
              <div className="ml-auto flex items-center gap-1.5">
                {watchingCount > 0 && (
                  <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 font-mono" title={`${watchingCount} người đang xem phim`}>
                    <Radio className="w-2.5 h-2.5" />
                    {watchingCount}
                  </span>
                )}
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-400 font-mono border border-white/[0.06]">
                  {usersList.length}
                </span>
              </div>
            </button>
          </div>

          {/* Group 2: NỘI DUNG & PHIM ẢNH */}
          <div className="space-y-0.5">
            <div className="px-3 pt-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Nội Dung & Phim Ảnh
            </div>
            <button
              type="button"
              onClick={() => switchTab("featured")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "featured"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Film className="w-4 h-4 text-zinc-400" />
              <span>Ghim Tiêu Điểm</span>
              <span className="ml-auto text-[10px] px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-400 font-mono border border-white/[0.06]">
                {config.featuredSlugs.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => switchTab("cache")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "cache"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Database className="w-4 h-4 text-zinc-400" />
              <span>Bộ Nhớ Đệm</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab("reports")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "reports"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-amber-400/80" />
              <span>Báo Lỗi Phim</span>
              {reportsList.filter((r) => r.status === "pending").length > 0 && (
                <span className="ml-auto text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 font-mono border border-amber-500/20">
                  {reportsList.filter((r) => r.status === "pending").length}
                </span>
              )}
            </button>
          </div>

          {/* Group 3: TRUYỀN THÔNG */}
          <div className="space-y-0.5">
            <div className="px-3 pt-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Truyền Thông
            </div>
            <button
              type="button"
              onClick={() => switchTab("announcement")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "announcement"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Megaphone className="w-4 h-4 text-zinc-400" />
              <span>Thông Báo</span>
              {config.announcement.enabled && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-auto" />
              )}
            </button>
            <button
              type="button"
              onClick={() => switchTab("ads")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "ads"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <DollarSign className="w-4 h-4 text-zinc-400" />
              <span>Quảng Cáo (Ads)</span>
              {config.ads?.enabled && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-auto" />
              )}
            </button>
          </div>

          {/* Group 4: HỆ THỐNG & BẢO MẬT */}
          <div className="space-y-0.5">
            <div className="px-3 pt-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Hệ Thống & Cấu Hình
            </div>
            <button
              type="button"
              onClick={() => switchTab("maintenance")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "maintenance"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Wrench className="w-4 h-4 text-zinc-400" />
              <span>Chế Độ Bảo Trì</span>
              {config.maintenance.enabled && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-auto" />
              )}
            </button>
            <button
              type="button"
              onClick={() => switchTab("settings")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "settings"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Settings className="w-4 h-4 text-zinc-400" />
              <span>Cấu Hình Chung</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab("security")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                activeTab === "security"
                  ? "bg-white/[0.08] text-white font-medium border border-white/[0.08]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Shield className="w-4 h-4 text-zinc-400" />
              <span>Bảo Mật</span>
            </button>
          </div>

          {/* Super Admin Status Footer Widget in Sidebar */}
          <div className="mt-auto pt-3 border-t border-white/[0.08]">
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-white/[0.05] border border-white/[0.08] text-amber-400/80 flex items-center justify-center shrink-0">
                <Crown className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider">Quyền Hạn Cao Nhất</p>
                <p className="text-xs font-bold text-white truncate">Super Admin</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Tab Content Stage - with bottom padding pb-24 for mobile bottom bar */}
        <main className="flex-1 min-w-0 bg-[#0E1317]/60 border border-white/[0.08] rounded-xl p-4 sm:p-6 pb-24 lg:pb-7">
          
          {/* ======================================================== */}
          {/* TAB 1: TỔNG QUAN HỆ THỐNG                                */}
          {/* ======================================================== */}
          {activeTab === "overview" && (
            <AdminOverviewTab
              config={config}
              setConfig={setConfig}
              apiPing={apiPing}
              isCheckingPing={isCheckingPing}
              isSyncing={isSyncing}
              isLoadingUsers={isLoadingUsers}
              usersList={usersList}
              totalUsersCount={totalUsersCount}
              verifiedUsersCount={verifiedUsersCount}
              active24hCount={active24hCount}
              watchingUsers={watchingUsers}
              watchingCount={watchingCount}
              totalFavorites={totalFavorites}
              totalWatchHistory={totalWatchHistory}
              switchTab={switchTab}
              checkApiHealth={checkApiHealth}
              fetchUsers={fetchUsers}
              handleSaveConfig={handleSaveConfig}
              handleTriggerSync={handleTriggerSync}
              openBanModal={openBanModal}
            />
          )}

          {/* ======================================================== */}
          {/* TAB 2: GHIM PHIM NỔI BẬT (FEATURED MOVIES) */}
          {/* ======================================================== */}
          {activeTab === "featured" && (
            <AdminFeaturedTab
              config={config}
              setConfig={setConfig}
              newSlug={newSlug}
              setNewSlug={setNewSlug}
              handleSaveConfig={handleSaveConfig}
              handleAddSlug={handleAddSlug}
              handleMoveSlug={handleMoveSlug}
              handleRemoveSlug={handleRemoveSlug}
            />
          )}

          {/* ======================================================== */}
          {/* TAB 3: BANNER THÔNG BÁO (ANNOUNCEMENT BANNER) */}
          {/* ======================================================== */}
          {activeTab === "announcement" && (
            <AdminAnnouncementTab
              config={config}
              setConfig={setConfig}
              systemNotifsList={systemNotifsList}
              isLoadingNotifs={isLoadingNotifs}
              isSendingNotif={isSendingNotif}
              newNotifTitle={newNotifTitle}
              setNewNotifTitle={setNewNotifTitle}
              newNotifContent={newNotifContent}
              setNewNotifContent={setNewNotifContent}
              newNotifType={newNotifType}
              setNewNotifType={setNewNotifType}
              newNotifLink={newNotifLink}
              setNewNotifLink={setNewNotifLink}
              fetchSystemNotifs={fetchSystemNotifs}
              handleSendNotif={handleSendNotif}
              handleDeleteNotif={handleDeleteNotif}
            />
          )}

          {/* ======================================================== */}
          {/* TAB: QUẢN LÝ QUẢNG CÁO & KHIÊN CHE VIDEO */}
          {/* ======================================================== */}
          {activeTab === "ads" && (
            <AdminAdsTab
              config={config}
              setConfig={setConfig}
              adsAnalytics={adsAnalytics}
              isLoadingAdsAnalytics={isLoadingAdsAnalytics}
              isSaving={isSaving}
              onFetchAdsAnalytics={fetchAdsAnalytics}
              onToggleAdOption={handleToggleAdOption}
              onSaveConfig={handleSaveConfig}
            />
          )}

          {/* ======================================================== */}
          {/* TAB 4: CHẾ ĐỘ BẢO TRÌ (MAINTENANCE CONTROL) */}
          {/* ======================================================== */}
          {activeTab === "maintenance" && (
            <AdminMaintenanceTab
              config={config}
              setConfig={setConfig}
              onSaveConfig={handleSaveConfig}
            />
          )}

          {/* ======================================================== */}
          {/* TAB 5: CACHE & CRON SYNC */}
          {/* ======================================================== */}
          {activeTab === "cache" && (
            <AdminCacheTab
              isSyncing={isSyncing}
              syncResult={syncResult}
              onTriggerSync={handleTriggerSync}
            />
          )}

          {/* ======================================================== */}
          {/* TAB 6: CẤU HÌNH SEO & CHUNG (GENERAL SETTINGS) */}
          {/* ======================================================== */}
          {activeTab === "settings" && (
            <AdminSettingsTab config={config} setConfig={setConfig} />
          )}

          {/* ======================================================== */}
          {/* TAB 7: BẢO MẬT & ĐỔI MẬT KHẨU (SECURITY) */}
          {/* ======================================================== */}
          {activeTab === "security" && (
            <AdminSecurityTab
              currentPassword={currentPassword}
              newPassword={newPassword}
              confirmPassword={confirmPassword}
              isChangingPassword={isChangingPassword}
              setCurrentPassword={setCurrentPassword}
              setNewPassword={setNewPassword}
              setConfirmPassword={setConfirmPassword}
              onChangePassword={handleChangePassword}
            />
          )}

          {/* ======================================================== */}
          {/* TAB 8: QUẢN LÝ THÀNH VIÊN (USERS & MODERATION) */}
          {/* ======================================================== */}
          {activeTab === "users" && (
            <AdminUsersTab
              usersList={usersList}
              isLoadingUsers={isLoadingUsers}
              userSearchTerm={userSearchTerm}
              setUserSearchTerm={setUserSearchTerm}
              userFilter={userFilter}
              setUserFilter={setUserFilter}
              userSort={userSort}
              setUserSort={setUserSort}
              userPage={userPage}
              setUserPage={setUserPage}
              userViewMode={userViewMode}
              setUserViewMode={setUserViewMode}
              fetchUsers={fetchUsers}
              setInspectedUser={setInspectedUser}
              setUserToResetPassword={setUserToResetPassword}
              setAdminNewPassword={setAdminNewPassword}
              openBanModal={openBanModal}
              openDeleteModal={openDeleteModal}
              handleUnbanUser={handleUnbanUser}
              handleRoleChange={handleRoleChange}
              handleVerifyOtpToggle={handleVerifyOtpToggle}
              handleClearHistory={handleClearHistory}
            />
          )}

          {/* ======================================================== */}
          {/* TAB 9: QUẢN LÝ BÁO LỖI PHIM & LINK HỎNG                  */}
          {/* ======================================================== */}
          {activeTab === "reports" && (
            <AdminReportsTab
              reportsList={reportsList}
              reportFilter={reportFilter}
              setReportFilter={setReportFilter}
              isLoadingReports={isLoadingReports}
              isAutoRepairing={isAutoRepairing}
              isResolvingAll={isResolvingAll}
              isClearingResolved={isClearingResolved}
              isScanningHealth={isScanningHealth}
              showAutoRepairCard={showAutoRepairCard}
              setShowAutoRepairCard={setShowAutoRepairCard}
              autoRepairConfig={autoRepairConfig}
              setAutoRepairConfig={setAutoRepairConfig}
              isSavingAutoRepair={isSavingAutoRepair}
              onRunAutoRepair={handleRunAutoRepair}
              onResolveAllReports={handleResolveAllReports}
              onClearResolvedReports={handleClearResolvedReports}
              onTriggerHealthCheck={handleTriggerHealthCheck}
              onFetchReports={fetchReports}
              onSaveAutoRepairConfig={handleSaveAutoRepairConfig}
              onToggleReportStatus={handleToggleReportStatus}
              onDeleteReport={handleDeleteReport}
            />
          )}

        </main>
      </div>

      {/* ======================================================== */}
      {/* 4. MOBILE BOTTOM NAVIGATION BAR (STICKY ON PHONES)       */}
      {/* ======================================================== */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0c0c0c]/95 backdrop-blur-2xl border-t border-white/10 px-2 py-2 flex items-center justify-around shadow-[0_-4px_30px_rgba(0,0,0,0.8)] select-none">
        <button
          type="button"
          onClick={() => switchTab("overview")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === "overview"
              ? "text-brand-green font-bold"
              : "text-white/50 hover:text-white"
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Tổng Quan</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab("users")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all relative cursor-pointer ${
            activeTab === "users"
              ? "text-brand-green font-bold"
              : "text-white/50 hover:text-white"
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px]">Thành Viên</span>
          {watchingCount > 0 && (
            <span className="absolute top-0 right-1.5 w-2 h-2 rounded-full bg-brand-green animate-ping" />
          )}
        </button>

        <button
          type="button"
          onClick={() => switchTab("featured")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === "featured"
              ? "text-brand-green font-bold"
              : "text-white/50 hover:text-white"
          }`}
        >
          <Film className="w-5 h-5" />
          <span className="text-[10px]">Ghim Phim</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab("maintenance")}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all relative cursor-pointer ${
            activeTab === "maintenance"
              ? "text-brand-green font-bold"
              : "text-white/50 hover:text-white"
          }`}
        >
          <Wrench className="w-5 h-5" />
          <span className="text-[10px]">Bảo Trì</span>
          {config?.maintenance.enabled && (
            <span className="absolute top-0 right-1.5 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl text-white/50 hover:text-white transition-all cursor-pointer"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px]">Menu</span>
        </button>
      </nav>

      {/* ======================================================== */}
      {/* MODAL 1: TẠM KHÓA / KHÓA TÀI KHOẢN */}
      {/* ======================================================== */}
      {(isBanModalOpen || isDeleteModalOpen || Boolean(userToResetPassword) || Boolean(inspectedUser)) && (
        <AdminUserModals
          isBanModalOpen={isBanModalOpen}
          setIsBanModalOpen={setIsBanModalOpen}
          selectedUserForBan={selectedUserForBan}
          banType={banType}
          setBanType={setBanType}
          banDurationHours={banDurationHours}
          setBanDurationHours={setBanDurationHours}
          customHours={customHours}
          setCustomHours={setCustomHours}
          banReason={banReason}
          setBanReason={setBanReason}
          isSubmittingBan={isSubmittingBan}
          handleExecuteBan={handleExecuteBan}
          isDeleteModalOpen={isDeleteModalOpen}
          setIsDeleteModalOpen={setIsDeleteModalOpen}
          userToDelete={userToDelete}
          setUserToDelete={setUserToDelete}
          isSubmittingDelete={isSubmittingDelete}
          handleExecuteDelete={handleExecuteDelete}
          userToResetPassword={userToResetPassword}
          setUserToResetPassword={setUserToResetPassword}
          adminNewPassword={adminNewPassword}
          setAdminNewPassword={setAdminNewPassword}
          isSubmittingResetPass={isSubmittingResetPass}
          handleAdminResetPassword={handleAdminResetPassword}
          inspectedUser={inspectedUser}
          setInspectedUser={setInspectedUser}
          openBanModal={openBanModal}
          openDeleteModal={openDeleteModal}
          handleUnbanUser={handleUnbanUser}
          handleRoleChange={handleRoleChange}
          handleVerifyOtpToggle={handleVerifyOtpToggle}
          handleClearHistory={handleClearHistory}
        />
      )}
    </div>
  );
}
