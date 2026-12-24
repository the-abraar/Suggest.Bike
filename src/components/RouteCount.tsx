"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { track } from "@/lib/site";

/** count.js counts full page loads only, so client-side navigations (next/link) are counted here. */
export function RouteCount() {
  const pathname = usePathname();
  const last = useRef(pathname); // the first page is count.js's own
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    track(window.location.pathname, false);
  }, [pathname]);
  return null;
}
