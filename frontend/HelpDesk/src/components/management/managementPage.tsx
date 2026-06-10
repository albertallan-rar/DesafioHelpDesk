import type { ReactNode } from "react";

type ManagementPageProps = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

export function ManagementPage({
  title,
  action,
  children,
}: ManagementPageProps) {
  return (
    <section className="min-h-full px-4 pb-8 pt-5 sm:px-6 md:px-8 md:pt-8 lg:px-10">
      <div className="mx-auto max-w-[1200px]">
        <header className="mb-5 flex items-center justify-between gap-4">
          <h1 className="text-xl font-semibold tracking-[-0.025em] text-[#243ab5] md:text-2xl">
            {title}
          </h1>
          {action}
        </header>
        {children}
      </div>
    </section>
  );
}

export function NewButton({
  label = "Novo",
  onClick,
}: {
  label?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#202124] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#303136] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#202124]/20"
    >
      <span className="text-base font-normal leading-none">+</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export function TableMessage({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-[#e2e4e9] bg-white px-5 py-10 text-center text-sm text-[#717680]">
      {children}
    </div>
  );
}
