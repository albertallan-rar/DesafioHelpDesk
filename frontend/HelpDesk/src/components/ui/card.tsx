import type { HTMLAttributes } from "react";

export function Card({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={[
        "rounded-xl border border-[#e2e4e9] bg-white p-6 shadow-[0_1px_2px_rgba(18,24,40,0.02)]",
        className,
      ].join(" ")}
      {...props}
    />
  );
}
