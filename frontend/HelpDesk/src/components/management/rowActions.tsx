import { Ban, Pencil, RotateCcw, Trash2 } from "lucide-react";

export function EditButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded bg-[#eceef0] text-[#69707d] transition-colors hover:bg-[#dfe2e6] hover:text-[#202124]"
      aria-label="Editar"
      title="Editar"
    >
      <Pencil size={13} />
    </button>
  );
}

export function DeleteButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded bg-[#fff0f1] text-[#e05c67] transition-colors hover:bg-[#ffe2e5]"
      aria-label="Excluir"
      title="Excluir"
    >
      <Trash2 size={13} />
    </button>
  );
}

export function StatusAction({
  active,
  compact = false,
  onClick,
}: {
  active: boolean;
  compact?: boolean;
  onClick?: () => void;
}) {
  const Icon = active ? Ban : RotateCcw;

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-[10px] text-[#4f5663] hover:text-[#202124]"
      aria-label={active ? "Desativar" : "Reativar"}
    >
      <Icon size={12} />
      {!compact && <span>{active ? "Desativar" : "Reativar"}</span>}
    </button>
  );
}
