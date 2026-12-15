"use client";

import React from "react";
import { PhoneCall } from "lucide-react";
import { UI_COPY, type UiLanguage } from "@/lib/i18n/translations";

interface EmergencyCallLinkProps {
  lang: UiLanguage;
  /** "solid" for urgent alert actions; "outline" for calm reference banners. */
  variant?: "solid" | "outline";
  showDesktopHint?: boolean;
}

/**
 * Clickable emergency dialer link (`href="tel:1122"`).
 * - Opens the phone dialer on mobile with one tap (never auto-triggers).
 * - Displays `1122` visibly in `tabular-nums` so desktop users can read and dial it easily.
 * - Translates label, aria-label, and hint cleanly when Urdu mode is active.
 */
export function EmergencyCallLink({
  lang,
  variant = "solid",
  showDesktopHint = false,
}: EmergencyCallLinkProps) {
  const t = UI_COPY[lang];
  const isUrdu = lang === "ur";

  const baseClass =
    variant === "solid"
      ? "inline-flex items-center gap-2 rounded-[10px] border border-[#B91C1C] bg-[#B91C1C] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#991B1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FECACA] transition-colors"
      : "inline-flex items-center gap-1.5 rounded-[10px] border border-[#FCA5A5] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FECACA] transition-colors";

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href="tel:1122"
        aria-label={t.callEmergencyAria}
        className={baseClass}
      >
        <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {isUrdu ? (
          <span>
            <span dir="ltr" className="inline-block tabular-nums font-bold">
              1122
            </span>{" "}
            پر کال کریں
          </span>
        ) : (
          <span>
            Call{" "}
            <span dir="ltr" className="inline-block tabular-nums font-bold">
              1122
            </span>
          </span>
        )}
      </a>

      {showDesktopHint && (
        <span className="text-[11px] font-medium text-[#B91C1C]/90">
          {t.callEmergencyDesktopHint}
        </span>
      )}
    </div>
  );
}
