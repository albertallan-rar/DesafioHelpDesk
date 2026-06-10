import { X } from "lucide-react";
import type { ReactNode } from "react";

type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
};

export function Modal({ title, children, onClose, footer }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-2xl">
        <header className="flex min-h-14 items-center justify-between border-b border-[#e8e9ed] px-5">
          <h2 className="text-sm font-semibold text-[#202124]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#6f7480] hover:bg-[#f1f2f4]"
            aria-label="Fechar"
          >
            <X size={16} />
          </button>
        </header>
        <div className="p-5">{children}</div>
        {footer ? (
          <footer className="border-t border-[#e8e9ed] p-5">{footer}</footer>
        ) : null}
      </div>
    </div>
  );
}
