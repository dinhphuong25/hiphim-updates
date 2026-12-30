"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useAuthModal } from "@/context/user-auth-context";
import { TET_EFFECTS_ENABLED } from "@/lib/tet";
import type { AnnouncementData } from "@/components/announcement-banner";

const AuthModal = dynamic(() => import("@/components/auth/auth-modal"), { ssr: false });
const VietnamCopyrightModal = dynamic(
  () => import("@/components/modals/vietnam-copyright-modal"),
  { ssr: false }
);
const PipWrapper = dynamic(() => import("@/components/player/pip-wrapper"), { ssr: false });
const SecurityGuard = dynamic(() => import("@/components/ui/security-guard"), { ssr: false });
const ScrollToTop = dynamic(() => import("@/components/ui/scroll-to-top"), { ssr: false });
const TetBlossoms = dynamic(() => import("@/components/ui/tet-blossoms"), { ssr: false });
const AnnouncementBanner = dynamic(
  () => import("@/components/announcement-banner"),
  { ssr: false }
);
const SpeculationRules = dynamic(
  () => import("@/components/seo/speculation-rules"),
  { ssr: false }
);
const DeferredToaster = dynamic(
  () => import("sonner").then((m) => m.Toaster),
  { ssr: false }
);

interface DeferredGlobalUIProps {
  initialAnnouncement?: AnnouncementData;
}

/**
 * Defers non-critical modals, overlays, and background widgets until after initial paint & hydration.
 * Disabled features (ads, paused Tet effects, removed SW banner) are never downloaded.
 */
export default function DeferredGlobalUI({ initialAnnouncement }: DeferredGlobalUIProps) {
  const { isAuthModalOpen } = useAuthModal();
  const [idleReady, setIdleReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const enable = () => {
      if (!cancelled) setIdleReady(true);
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const id = (window as any).requestIdleCallback(enable, { timeout: 1800 });
      return () => {
        cancelled = true;
        (window as any).cancelIdleCallback?.(id);
      };
    }

    const timer = setTimeout(enable, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {isAuthModalOpen && <AuthModal />}

      {idleReady && (
        <>
          <AnnouncementBanner initialAnnouncement={initialAnnouncement} />
          <SecurityGuard />
          <VietnamCopyrightModal />
          <PipWrapper />
          <SpeculationRules />
          <ScrollToTop />
          {TET_EFFECTS_ENABLED && <TetBlossoms />}
          <DeferredToaster
            position="top-right"
            richColors
            expand={false}
            closeButton
            theme="dark"
            offset={16}
            toastOptions={{
              duration: 4200,
              classNames: {
                toast: "hiphim-toast",
                title: "hiphim-toast-title",
                description: "hiphim-toast-description",
                closeButton: "hiphim-toast-close",
                success: "hiphim-toast-success",
                error: "hiphim-toast-error",
                warning: "hiphim-toast-warning",
                info: "hiphim-toast-info",
              },
            }}
          />
        </>
      )}
    </>
  );
}
