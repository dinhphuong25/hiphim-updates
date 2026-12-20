import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bảo trì hệ thống",
  robots: { index: false, follow: false },
};

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
