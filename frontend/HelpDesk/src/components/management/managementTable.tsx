import type { ReactNode } from "react";

export function ManagementTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#e2e4e9] bg-white">
      {children}
    </div>
  );
}

export function TableHeader({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-11 items-center border-b border-[#e8e9ed] px-3 text-[10px] font-medium text-[#7b8190] sm:px-4">
      {children}
    </div>
  );
}

export function TableRow({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-14 items-center border-b border-[#eceef1] px-3 text-xs text-[#202124] last:border-b-0 sm:px-4">
      {children}
    </div>
  );
}

export function UserIdentity({
  name,
  compact = false,
}: {
  name: string;
  compact?: boolean;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3448bd] text-[9px] font-semibold text-white">
        {initials}
      </span>
      <span className="truncate font-medium">
        {compact ? name.split(" ")[0] : name}
      </span>
    </div>
  );
}
