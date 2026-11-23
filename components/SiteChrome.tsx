"use client";

import { usePathname } from "next/navigation";
import Tracker from "@/components/analytics/Tracker";
import AssistantPanel from "@/components/assistant/AssistantPanel";
import WhatsAppFab from "@/components/contact/WhatsAppFab";
import ConsentBanner from "@/components/privacy/ConsentBanner";
import Fx3D from "@/components/motion/Fx3D";

/* Site-wide extras for public pages (not shown in the admin dashboard). */
export default function SiteChrome() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <>
      <Tracker />
      <Fx3D />
      <AssistantPanel />
      <WhatsAppFab />
      <ConsentBanner />
    </>
  );
}
