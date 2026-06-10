import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  fullWidth?: boolean;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#202124] text-white shadow-sm hover:bg-[#303136] focus-visible:ring-[#202124]/25",
  secondary:
    "bg-[#e9eaed] text-[#202124] hover:bg-[#dfe1e5] focus-visible:ring-[#5a6ee5]/25",
  ghost:
    "bg-transparent text-[#3448bd] hover:bg-[#eef1ff] focus-visible:ring-[#5a6ee5]/25",
};

export function Button({
  className = "",
  variant = "primary",
  fullWidth = false,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex min-h-11 items-center justify-center rounded-md px-5 text-sm font-semibold",
        "transition-[transform,background-color,box-shadow] duration-200",
        "hover:-translate-y-px active:translate-y-0 disabled:pointer-events-none disabled:opacity-55",
        "focus-visible:outline-none focus-visible:ring-4",
        variantClasses[variant],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...props}
    />
  );
}
