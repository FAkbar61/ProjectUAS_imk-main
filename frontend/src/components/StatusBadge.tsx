import React from "react";
import { cn, getStatusLabel } from "@/lib/utils";
import type { LoanStatus } from "@/types";

interface StatusBadgeProps {
  status: LoanStatus;
  className?: string;
  animated?: boolean;
}

export default function StatusBadge({
  status,
  className,
  animated = false,
}: StatusBadgeProps) {
  const variants: Record<LoanStatus, string> = {
    PENDING:
      "bg-yellow-400/15 text-yellow-500 border border-yellow-400/30 ring-1 ring-yellow-400/20",
    APPROVED:
      "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 ring-1 ring-emerald-500/20",
    REJECTED:
      "bg-red-500/15 text-red-500 border border-red-500/30 ring-1 ring-red-500/20",
    RETURNED:
      "bg-blue-500/15 text-blue-500 border border-blue-500/30 ring-1 ring-blue-500/20",
  };

  const dots: Record<LoanStatus, string> = {
    PENDING: "bg-yellow-400",
    APPROVED: "bg-emerald-500",
    REJECTED: "bg-red-500",
    RETURNED: "bg-blue-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
        variants[status],
        className
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          dots[status],
          animated && status === "PENDING" ? "animate-pulse" : ""
        )}
      />
      {getStatusLabel(status)}
    </span>
  );
}
